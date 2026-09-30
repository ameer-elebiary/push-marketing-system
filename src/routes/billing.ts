import type { AppEnv, Env } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { INTERVALS, PAID_PLANS, PLANS, planFor, priceIdFor, type Interval, type Provider } from "../billing/plans";
import { changeStripePlan, createCheckout, createPortalSession, fetchStripeSubscription, stripeSubscriptionToBilling, verifyStripeSignature } from "../billing/stripe";
import { changePaddlePlan, createPaddleCheckout, createPaddlePortal, paddlePayHtml, paddleSubscriptionToBilling, PADDLE_PAY_CSP, verifyPaddleSignature } from "../billing/paddle";
import { applyPlan, billingProvider, checkoutAccount, eventDone, markEventDone, recordCheckout } from "../billing/state";
import { currentPeriod, getUsage } from "../billing/usage";
import { findAccountByCustomer, findAccountByPaddleSubscription, findUserById, getAccountBilling, listMembers, setPaddleIds, setStripeIds } from "../db/accounts";
import { auditAsSystem } from "../db/audit-actor";
import { listBrands } from "../db/brands";
import { listConnections } from "../db/connections";

// src/routes/billing.ts
export var billingRoutes = new Hono<AppEnv>();

const OFF = { error: "billing not configured yet", configured: false };

/** The subscription id this account holds with a provider. */
function subscriptionOf(billing, provider: Provider | null) {
  if (provider === "stripe") return billing.stripe_subscription_id ?? null;
  if (provider === "paddle") return billing.paddle_subscription_id ?? null;
  return null;
}

/** Paying now (or about to be asked to): a second checkout would bill twice. */
function isLiveSubscription(billing, provider: Provider | null) {
  return !!subscriptionOf(billing, provider) && billing.plan !== "free" &&
    (billing.plan_status === "active" || billing.plan_status === "past_due" || billing.plan_status === "canceling");
}

/**
 * The provider holding this account's live subscription, whichever is switched
 * on now. After BILLING_PROVIDER changes, a Stripe payer must still see their
 * subscription, be refused a second checkout, and reach Stripe's portal.
 * Stripe first: it was the only provider before Paddle.
 */
function liveProvider(billing): Provider | null {
  return isLiveSubscription(billing, "stripe") ? "stripe" : isLiveSubscription(billing, "paddle") ? "paddle" : null;
}

/** Which intervals have a price set for each paid plan, for the current provider. */
function availablePrices(env: Env, provider: Provider | null) {
  const out: Record<string, Record<Interval, boolean>> = {};
  for (const plan of PAID_PLANS) {
    out[plan] = { monthly: false, annual: false };
    for (const i of INTERVALS) out[plan][i] = !!provider && !!priceIdFor(env, provider, plan, i);
  }
  return out;
}

/** Plan and interval from the request, validated against what can be bought. Never a client price. */
async function readChoice(c) {
  const body = await c.req.json().catch(() => ({}));
  const plan = body?.plan;
  const interval: Interval = body?.interval === "annual" ? "annual" : "monthly";
  if (!PAID_PLANS.includes(plan)) return { error: c.json({ error: "unknown plan" }, 400) };
  const provider = billingProvider(c.env);
  const priceId = provider ? priceIdFor(c.env, provider, plan, interval) : undefined;
  if (!provider || !priceId) return { error: c.json(OFF, 503) };
  return { plan, interval, provider, priceId };
}

billingRoutes.get("/status", requireAuth, requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const billing = await getAccountBilling(c.env.DB, accountId);
  const plan = planFor(billing.plan);
  const provider = billingProvider(c.env);
  const [used, brands, members, connections] = await Promise.all([
    getUsage(c.env.DB, accountId, currentPeriod(Date.now())),
    listBrands(c.env.DB, accountId),
    listMembers(c.env.DB, accountId),
    listConnections(c.env.DB, accountId)
  ]);
  return c.json({
    configured: !!provider,
    provider,
    plan: plan.key,
    planName: plan.name,
    status: billing.plan_status,
    hasSubscription: !!(liveProvider(billing) ?? subscriptionOf(billing, provider)),
    subscribed: !!liveProvider(billing),
    subscriptionProvider: liveProvider(billing),
    limits: plan.limits,
    usage: {
      generations: used,
      brands: brands.length,
      members: members.length,
      connections: connections.length
    },
    plans: Object.values(PLANS),
    prices: availablePrices(c.env, provider)
  });
});

billingRoutes.post("/checkout", requireAuth, requireRole("admin"), async (c) => {
  const choice = await readChoice(c);
  if (choice.error) return choice.error;
  const { plan, provider, priceId } = choice;
  const accountId = c.get("accountId");
  const billing = await getAccountBilling(c.env.DB, accountId);
  if (liveProvider(billing)) {
    return c.json({ error: "you already have a subscription — switch plan instead", change: true }, 409);
  }
  const origin = new URL(c.req.url).origin;
  let session: { url: string; ref: string } | null;
  if (provider === "stripe") {
    const user = await findUserById(c.env.DB, c.get("userId"));
    session = await createCheckout(c.env, {
      accountId,
      priceId,
      successUrl: origin + "/settings?upgraded=1",
      cancelUrl: origin + "/settings",
      customerId: billing.stripe_customer_id,
      customerEmail: user?.email
    });
  } else {
    session = await createPaddleCheckout(c.env, {
      accountId,
      priceId,
      customerId: billing.paddle_customer_id,
      payUrl: origin + "/billing/pay"
    });
  }
  if (!session) return c.json(OFF, 503);
  await recordCheckout(c.env.DB, provider, session.ref, accountId, plan);
  return c.json({ url: session.url });
});

// Upgrade or downgrade an existing subscription. The provider's webhook sets
// the new plan once it has charged; nothing here changes the plan directly.
billingRoutes.post("/change", requireAuth, requireRole("admin"), async (c) => {
  const choice = await readChoice(c);
  if (choice.error) return choice.error;
  const { provider, priceId } = choice;
  const billing = await getAccountBilling(c.env.DB, c.get("accountId"));
  const holder = liveProvider(billing);
  if (holder && holder !== provider) {
    return c.json({ error: "your subscription is with our previous payment provider — use Manage subscription to change it" }, 409);
  }
  const subId = subscriptionOf(billing, provider);
  if (!isLiveSubscription(billing, provider) || !subId) {
    return c.json({ error: "no subscription yet — subscribe to a paid plan first", subscribe: true }, 400);
  }
  const ok = provider === "stripe"
    ? await changeStripePlan(c.env, subId, priceId)
    : await changePaddlePlan(c.env, subId, priceId);
  if (!ok) return c.json({ error: "the payment provider refused the change — try again, or use Manage subscription" }, 502);
  return c.json({ ok: true, pending: true });
});

billingRoutes.post("/portal", requireAuth, requireRole("admin"), async (c) => {
  const billing = await getAccountBilling(c.env.DB, c.get("accountId"));
  // The portal of whoever is charging the card, even if new checkouts go elsewhere.
  const provider = liveProvider(billing) ?? billingProvider(c.env);
  if (!provider) return c.json(OFF, 503);
  const customerId = provider === "stripe" ? billing.stripe_customer_id : billing.paddle_customer_id;
  if (!customerId) {
    return c.json({ error: "no subscription yet — subscribe to a paid plan first", subscribe: true }, 400);
  }
  const origin = new URL(c.req.url).origin;
  const session = provider === "stripe"
    ? await createPortalSession(c.env, { customerId, returnUrl: origin + "/settings" })
    : await createPaddlePortal(c.env, customerId, billing.paddle_subscription_id);
  if (!session) return c.json(OFF, 503);
  return c.json({ url: session.url });
});

/**
 * Shared webhook shape: verified already; an event handled to the end before is
 * a no-op; if handling throws, answer 500 so the provider retries. The event is
 * marked done only after the handler finished (see markEventDone).
 */
async function handleOnce(c, provider: Provider, eventId: unknown, handle: () => Promise<void>) {
  if (typeof eventId !== "string" || !eventId) return c.json({ error: "bad payload" }, 400);
  if (await eventDone(c.env.DB, provider, eventId)) return c.json({ received: true, duplicate: true });
  try {
    await handle();
  } catch (e) {
    console.error(`billing webhook ${provider} ${eventId} failed`, e);
    return c.json({ error: "handler failed" }, 500);
  }
  await markEventDone(c.env.DB, provider, eventId);
  return c.json({ received: true });
}

/** A second subscription for an account that already had one: a person must refund one. */
async function flagDuplicate(db, accountId, provider: Provider, oldId, newId) {
  if (!oldId || oldId === newId) return;
  await auditAsSystem(db, accountId, {
    action: "billing.duplicate_subscription",
    entity_type: "account",
    entity_id: accountId,
    summary: `A second ${provider} subscription (${newId}) replaced ${oldId}. Cancel and refund the old one in the ${provider} dashboard.`,
    meta: { provider, old: oldId, new: newId }
  });
}

// Stripe: /api/billing/webhook (the URL the Stripe dashboard already points at).
billingRoutes.post("/webhook", async (c) => {
  const secret = c.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return c.json({ error: "not configured" }, 503);
  const payload = await c.req.text();
  const ok = await verifyStripeSignature(payload, c.req.header("stripe-signature") ?? null, secret);
  if (!ok) return c.json({ error: "bad signature" }, 400);
  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return c.json({ error: "bad payload" }, 400);
  }
  return handleOnce(c, "stripe", event?.id, () => handleStripeEvent(c.env, event));
});

export async function handleStripeEvent(env: Env, event) {
  const db = env.DB;
  const obj = event.data?.object ?? {};
  const at = Number(event.created) * 1000 || Date.now();
  if (event.type === "checkout.session.completed") {
    // Only a checkout this server started can bind a customer to an account.
    const accountId = await checkoutAccount(db, "stripe", obj.id);
    if (!accountId || !obj.customer) return;
    const before = await getAccountBilling(db, accountId);
    const subscriptionId = obj.subscription ?? null;
    if (isLiveSubscription(before, "stripe")) await flagDuplicate(db, accountId, "stripe", before.stripe_subscription_id, subscriptionId);
    await setStripeIds(db, accountId, obj.customer, subscriptionId);
    if (!subscriptionId) return;
    // Subscription events may have arrived before this one and been skipped
    // (not bound yet), so read the subscription as it is now.
    const sub = await fetchStripeSubscription(env, subscriptionId);
    if (!sub) throw new Error("could not read subscription " + subscriptionId);
    const { plan, status } = stripeSubscriptionToBilling(env, sub);
    await applyPlan(db, accountId, plan, status, at, "stripe");
    return;
  }
  const isSub = event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted";
  const isInvoice = event.type === "invoice.payment_failed" || event.type === "invoice.payment_succeeded";
  if (!isSub && !isInvoice) return;
  const acct = await findAccountByCustomer(db, obj.customer);
  if (!acct) return;
  const current = await getAccountBilling(db, acct.id);
  // Only the subscription bound to the account moves its plan: a stale one
  // ending (say, after a resubscribe) must not downgrade a paying account.
  const subId = isSub ? obj.id : obj.subscription;
  if (!subId || subId !== current.stripe_subscription_id) return;
  if (event.type === "customer.subscription.deleted") {
    await applyPlan(db, acct.id, "free", "canceled", at, "stripe");
  } else if (isSub) {
    const { plan, status } = stripeSubscriptionToBilling(env, obj);
    await applyPlan(db, acct.id, plan, status, at, "stripe");
  } else if (event.type === "invoice.payment_failed") {
    await applyPlan(db, acct.id, current.plan, "past_due", at, "stripe");
  } else {
    const nextStatus = current.plan_status === "canceling" ? "canceling" : "active";
    await applyPlan(db, acct.id, current.plan, nextStatus, at, "stripe");
  }
}

// Paddle: /api/billing/paddle/webhook.
billingRoutes.post("/paddle/webhook", async (c) => {
  const secret = c.env.PADDLE_WEBHOOK_SECRET;
  if (!secret) return c.json({ error: "not configured" }, 503);
  const payload = await c.req.text();
  const ok = await verifyPaddleSignature(payload, c.req.header("paddle-signature") ?? null, secret);
  if (!ok) return c.json({ error: "bad signature" }, 400);
  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return c.json({ error: "bad payload" }, 400);
  }
  return handleOnce(c, "paddle", event?.event_id, () => handlePaddleEvent(c.env, event));
});

export async function handlePaddleEvent(env: Env, event) {
  // Every subscription.* event carries the whole subscription, so each one is
  // applied as a full state, never as a delta.
  if (!String(event?.event_type ?? "").startsWith("subscription.")) return;
  const db = env.DB;
  const sub = event.data ?? {};
  if (!sub.id) return;
  const at = Date.parse(event.occurred_at) || Date.now();
  let accountId = (await findAccountByPaddleSubscription(db, sub.id))?.id ?? null;
  if (!accountId) {
    // First sight of this subscription: bind it only through a transaction
    // this server created (custom_data alone is not proof).
    // ponytail: an update that beats subscription.created is skipped; created
    // carries the state as of creation. Re-fetch from the API if that bites.
    accountId = await checkoutAccount(db, "paddle", sub.transaction_id);
    if (!accountId) return;
    const before = await getAccountBilling(db, accountId);
    if (isLiveSubscription(before, "paddle")) await flagDuplicate(db, accountId, "paddle", before.paddle_subscription_id, sub.id);
    await setPaddleIds(db, accountId, sub.customer_id ?? null, sub.id);
  }
  const { plan, status } = paddleSubscriptionToBilling(env, sub);
  await applyPlan(db, accountId, plan, status, at, "paddle");
}

/** GET /billing/pay: Paddle's default payment link. Its own CSP lets Paddle.js in. */
export async function paddlePayPage(c) {
  if (!c.env.PADDLE_CLIENT_TOKEN) return c.text("Billing isn't turned on yet.", 503);
  const origin = c.env.APP_ORIGIN || new URL(c.req.url).origin;
  return c.html(paddlePayHtml(c.env, origin), 200, {
    "Content-Security-Policy": PADDLE_PAY_CSP,
    "Permissions-Policy": 'payment=(self "https://buy.paddle.com" "https://sandbox-buy.paddle.com")',
    "Cache-Control": "no-store",
  });
}
