import type { AppEnv, Env } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { PLANS, planFor } from "../billing/plans";
import { createCheckout, createPortalSession, verifyStripeSignature } from "../billing/stripe";
import { currentPeriod, getUsage } from "../billing/usage";
import { findAccountByCustomer, findUserById, getAccountBilling, listMembers, setAccountPlan, setStripeIds } from "../db/accounts";
import { auditAsSystem } from "../db/audit-actor";
import { listBrands } from "../db/brands";
import { listConnections } from "../db/connections";

// src/routes/billing.ts
export var billingRoutes = new Hono<AppEnv>();
function statusAction(status) {
  switch (status) {
    case "past_due":
      return "plan.past_due";
    case "canceling":
      return "plan.canceling";
    case "canceled":
      return "plan.canceled";
    case "active":
      return "plan.renewed";
    default:
      return "plan.status_changed";
  }
}
async function applyPlan(db, accountId, plan, status) {
  const before = await getAccountBilling(db, accountId).catch(() => null);
  await setAccountPlan(db, accountId, plan, status);
  const samePlan = before?.plan === plan;
  const sameStatus = before?.plan_status === status;
  if (samePlan && sameStatus) return;
  const fromPlan = before?.plan ?? "unknown";
  const fromStatus = before?.plan_status ?? "unknown";
  const action = samePlan ? statusAction(status) : "plan.changed";
  const summary = samePlan ? `Subscription ${fromStatus} \u2192 ${status} (plan ${plan})` : `Plan changed from ${fromPlan} to ${plan}`;
  await auditAsSystem(db, accountId, {
    action,
    entity_type: "account",
    entity_id: accountId,
    summary,
    // `from`/`to` are the plan keys (kept for existing readers); status fields are additive.
    meta: { from: fromPlan, to: plan, from_status: fromStatus, status }
  });
}
function subscriptionToBilling(env: Env, obj) {
  const priceId = obj.items?.data?.[0]?.price?.id;
  const planKey = priceId === env.STRIPE_PRICE_PRO ? "pro" : priceId === env.STRIPE_PRICE_STARTER ? "starter" : "free";
  const stripeStatus = obj.status;
  const cancelAtPeriodEnd = obj.cancel_at_period_end === true;
  if (stripeStatus === "active" || stripeStatus === "trialing") {
    return { plan: planKey, status: cancelAtPeriodEnd ? "canceling" : "active" };
  }
  if (stripeStatus === "past_due" || stripeStatus === "unpaid") {
    return { plan: planKey, status: "past_due" };
  }
  return { plan: "free", status: "canceled" };
}
billingRoutes.get("/status", requireAuth, requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const billing = await getAccountBilling(c.env.DB, accountId);
  const plan = planFor(billing.plan);
  const [used, brands, members, connections] = await Promise.all([
    getUsage(c.env.DB, accountId, currentPeriod(Date.now())),
    listBrands(c.env.DB, accountId),
    listMembers(c.env.DB, accountId),
    listConnections(c.env.DB, accountId)
  ]);
  return c.json({
    configured: !!c.env.STRIPE_SECRET_KEY,
    plan: plan.key,
    planName: plan.name,
    status: billing.plan_status,
    hasSubscription: !!billing.stripe_subscription_id,
    limits: plan.limits,
    usage: {
      generations: used,
      brands: brands.length,
      members: members.length,
      connections: connections.length
    },
    plans: Object.values(PLANS)
  });
});
billingRoutes.post("/checkout", requireAuth, requireRole("admin"), async (c) => {
  const { plan } = await c.req.json().catch(() => ({}));
  if (plan !== "pro" && plan !== "starter") return c.json({ error: "unknown plan" }, 400);
  const priceId = plan === "pro" ? c.env.STRIPE_PRICE_PRO : c.env.STRIPE_PRICE_STARTER;
  if (!c.env.STRIPE_SECRET_KEY || !priceId) return c.json({ error: "billing not configured yet", configured: false }, 503);
  const user = await findUserById(c.env.DB, c.get("userId"));
  const origin = new URL(c.req.url).origin;
  const session = await createCheckout(c.env, {
    accountId: c.get("accountId"),
    priceId,
    successUrl: origin + "/settings?upgraded=1",
    cancelUrl: origin + "/settings",
    customerEmail: user?.email
  });
  if (!session) return c.json({ error: "billing not configured yet", configured: false }, 503);
  return c.json({ url: session.url });
});
billingRoutes.post("/portal", requireAuth, requireRole("admin"), async (c) => {
  if (!c.env.STRIPE_SECRET_KEY) return c.json({ error: "billing not configured yet", configured: false }, 503);
  const accountId = c.get("accountId");
  const billing = await getAccountBilling(c.env.DB, accountId);
  if (!billing.stripe_customer_id) {
    return c.json({ error: "no subscription yet \u2014 subscribe to a paid plan first", subscribe: true }, 400);
  }
  const origin = new URL(c.req.url).origin;
  const session = await createPortalSession(c.env, {
    customerId: billing.stripe_customer_id,
    returnUrl: origin + "/settings"
  });
  if (!session) return c.json({ error: "billing not configured yet", configured: false }, 503);
  return c.json({ url: session.url });
});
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
  const obj = event.data?.object ?? {};
  if (event.type === "checkout.session.completed") {
    const accountId = obj.client_reference_id;
    const customerId = obj.customer;
    const subscriptionId = obj.subscription ?? null;
    if (accountId && customerId) await setStripeIds(c.env.DB, accountId, customerId, subscriptionId);
  } else if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) {
      const { plan, status } = subscriptionToBilling(c.env, obj);
      await applyPlan(c.env.DB, acct.id, plan, status);
    }
  } else if (event.type === "customer.subscription.deleted") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) await applyPlan(c.env.DB, acct.id, "free", "canceled");
  } else if (event.type === "invoice.payment_failed") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) {
      const current = await getAccountBilling(c.env.DB, acct.id);
      await applyPlan(c.env.DB, acct.id, current.plan, "past_due");
    }
  } else if (event.type === "invoice.payment_succeeded") {
    const acct = await findAccountByCustomer(c.env.DB, obj.customer);
    if (acct) {
      const current = await getAccountBilling(c.env.DB, acct.id);
      const nextStatus = current.plan_status === "canceling" ? "canceling" : "active";
      await applyPlan(c.env.DB, acct.id, current.plan, nextStatus);
    }
  }
  return c.json({ received: true });
});
