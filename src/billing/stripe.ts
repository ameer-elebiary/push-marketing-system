import type { Env } from "../types";
import type { StripeSession } from "../types";
import { planForPrice } from "./plans";

// src/billing/stripe.ts

async function stripeCall(env: Env, method: string, path: string, form: URLSearchParams | null, idempotencyKey: string | null, fetchImpl = fetch) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const headers: Record<string, string> = { authorization: `Bearer ${env.STRIPE_SECRET_KEY}` };
  if (form) headers["content-type"] = "application/x-www-form-urlencoded";
  // Business-derived keys: a double click or a retried request lands on the
  // same Stripe object instead of making a second one.
  if (idempotencyKey) headers["idempotency-key"] = idempotencyKey;
  try {
    const res = await fetchImpl("https://api.stripe.com/v1" + path, { method, headers, body: form ? form.toString() : undefined });
    if (!res.ok) return null;
    return await res.json<any>();
  } catch {
    return null;
  }
}

/** A minute bucket: repeats within it are the same request; a real retry later is not. */
const minute = (now: number) => Math.floor(now / 60000);

export async function createCheckout(env: Env, opts, fetchImpl = fetch, now = Date.now()) {
  const form2 = new URLSearchParams();
  form2.set("mode", "subscription");
  form2.set("line_items[0][price]", opts.priceId);
  form2.set("line_items[0][quantity]", "1");
  form2.set("success_url", opts.successUrl);
  form2.set("cancel_url", opts.cancelUrl);
  form2.set("client_reference_id", opts.accountId);
  form2.set("subscription_data[metadata][account_id]", opts.accountId);
  // Founding offer and other coupons are promotion codes made in the dashboard.
  form2.set("allow_promotion_codes", "true");
  // Tax evidence (docs/tax-uae-ksa.md section 4): address and the buyer's VAT number.
  form2.set("billing_address_collection", "required");
  form2.set("tax_id_collection[enabled]", "true");
  if (env.STRIPE_AUTOMATIC_TAX === "1") form2.set("automatic_tax[enabled]", "true");
  if (opts.customerId) {
    form2.set("customer", opts.customerId);
    form2.set("customer_update[name]", "auto");
    form2.set("customer_update[address]", "auto");
  } else if (opts.customerEmail) {
    form2.set("customer_email", opts.customerEmail);
  }
  const data: StripeSession & { id?: string } = await stripeCall(env, "POST", "/checkout/sessions", form2,
    `checkout-${opts.accountId}-${opts.priceId}-${minute(now)}`, fetchImpl);
  return data?.url && data.id ? { url: data.url, ref: data.id } : null;
}

export async function createPortalSession(env: Env, opts, fetchImpl = fetch) {
  const form2 = new URLSearchParams();
  form2.set("customer", opts.customerId);
  form2.set("return_url", opts.returnUrl);
  const data: StripeSession = await stripeCall(env, "POST", "/billing_portal/sessions", form2, null, fetchImpl);
  return data?.url ? { url: data.url } : null;
}

export async function fetchStripeSubscription(env: Env, subscriptionId: string, fetchImpl = fetch) {
  return await stripeCall(env, "GET", `/subscriptions/${encodeURIComponent(subscriptionId)}`, null, null, fetchImpl);
}

/**
 * Move an existing subscription to another price, charging the difference now
 * (memo: "invoice the difference immediately"). The webhook that follows sets
 * the plan; this only asks Stripe. True when Stripe accepted it.
 */
export async function changeStripePlan(env: Env, subscriptionId: string, priceId: string, fetchImpl = fetch, now = Date.now()) {
  const sub = await fetchStripeSubscription(env, subscriptionId, fetchImpl);
  const itemId = sub?.items?.data?.[0]?.id;
  if (!itemId) return false;
  const form2 = new URLSearchParams();
  form2.set("items[0][id]", itemId);
  form2.set("items[0][price]", priceId);
  form2.set("proration_behavior", "always_invoice");
  // Stripe's default (allow_incomplete) switches the price even when the
  // prorated invoice fails, so a declining card would get the bigger plan.
  form2.set("payment_behavior", "error_if_incomplete");
  form2.set("cancel_at_period_end", "false");
  const r = await stripeCall(env, "POST", `/subscriptions/${encodeURIComponent(subscriptionId)}`, form2,
    `change-${subscriptionId}-${priceId}-${minute(now)}`, fetchImpl);
  return !!r;
}

/**
 * A paying subscription whose price no env var names: throw, so the webhook
 * answers 500 and the provider retries until the owner fixes the price config.
 * Mapping it to free would strip a paying customer's plan and open the door to
 * a second subscription.
 */
export function knownPlan(env: Env, provider: "stripe" | "paddle", priceId: unknown) {
  const plan = planForPrice(env, provider, priceId as string);
  if (!plan) throw new Error(`${provider} price ${String(priceId)} is not set in any ${provider.toUpperCase()}_PRICE_* variable`);
  return plan;
}

/** A Stripe subscription object to the plan and status mrkd stores. */
export function stripeSubscriptionToBilling(env: Env, obj) {
  const priceId = obj?.items?.data?.[0]?.price?.id;
  const stripeStatus = obj?.status;
  const cancelAtPeriodEnd = obj?.cancel_at_period_end === true;
  if (stripeStatus === "active" || stripeStatus === "trialing") {
    return { plan: knownPlan(env, "stripe", priceId), status: cancelAtPeriodEnd ? "canceling" : "active" };
  }
  if (stripeStatus === "past_due") {
    return { plan: knownPlan(env, "stripe", priceId), status: "past_due" };
  }
  // unpaid: Stripe has stopped retrying the card. Paid features stop; a later
  // payment makes it active again and the plan comes back.
  if (stripeStatus === "unpaid") return { plan: "free", status: "past_due" };
  // incomplete (first payment or 3DS not done yet), incomplete_expired, canceled, paused.
  return { plan: "free", status: stripeStatus === "incomplete" ? "incomplete" : "canceled" };
}

/**
 * Stripe's scheme: HMAC of "t.payload", in one or more v1= entries (several
 * while a secret is being rolled). The timestamp must be within five minutes,
 * or a captured event could be replayed later (say, to restore a cancelled plan).
 */
export const STRIPE_TOLERANCE_SEC = 300;
export async function verifyStripeSignature(payload, sigHeader, secret, nowMs = Date.now()) {
  if (!sigHeader) return false;
  let t = "";
  const v1s: string[] = [];
  for (const kv of String(sigHeader).split(",")) {
    const i = kv.indexOf("=");
    if (i < 0) continue;
    const k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
    if (k === "t") t = v;
    else if (k === "v1") v1s.push(v);
  }
  if (!/^\d+$/.test(t) || v1s.length === 0) return false;
  if (Math.abs(nowMs / 1000 - Number(t)) > STRIPE_TOLERANCE_SEC) return false;
  return anyHmacMatches(secret, `${t}.${payload}`, v1s);
}

/** Constant-time compare of HMAC-SHA256(secret, message) against any candidate hex. */
export async function anyHmacMatches(secret: string, message: string, candidates: string[]) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return candidates.some((v1) => {
    if (hex.length !== v1.length) return false;
    let diff = 0;
    for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i);
    return diff === 0;
  });
}
