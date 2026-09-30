import type { Env } from "../types";
import { planForPrice } from "./plans";
import { anyHmacMatches } from "./stripe";

// src/billing/paddle.ts — Paddle Billing (merchant of record).
//
// Checked against developer.paddle.com on 2026-09-30:
//   /webhooks/signature-verification            Paddle-Signature: ts=..;h1=..
//   /api-reference/transactions/create-transaction   data.checkout.url
//   /api-reference/customer-portals/create-customer-portal-session
//   /webhooks/subscriptions/subscription-created     carries transaction_id
//   /build/transactions/custom-data   transaction custom_data is copied to the subscription

function apiBase(env: Env) {
  return env.PADDLE_ENV === "sandbox" ? "https://sandbox-api.paddle.com" : "https://api.paddle.com";
}

async function paddleCall(env: Env, method: string, path: string, body: unknown, fetchImpl = fetch) {
  if (!env.PADDLE_API_KEY) return null;
  try {
    const res = await fetchImpl(apiBase(env) + path, {
      method,
      headers: { authorization: `Bearer ${env.PADDLE_API_KEY}`, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!res.ok) return null;
    return await res.json<any>();
  } catch {
    return null;
  }
}

/**
 * A transaction for one price, opened on our /billing/pay page (Paddle.js reads
 * ?_ptxn and shows the checkout). The account id rides in custom_data for
 * reference only; the webhook binds through the recorded transaction id.
 */
export async function createPaddleCheckout(env: Env, opts, fetchImpl = fetch) {
  const body: any = {
    items: [{ price_id: opts.priceId, quantity: 1 }],
    collection_mode: "automatic",
    custom_data: { account_id: opts.accountId },
    checkout: { url: opts.payUrl },
  };
  if (opts.customerId) body.customer_id = opts.customerId;
  const r = await paddleCall(env, "POST", "/transactions", body, fetchImpl);
  const id = r?.data?.id, url = r?.data?.checkout?.url;
  return id && url ? { url, ref: id } : null;
}

/** Move a subscription to another price, charging the prorated difference now. */
export async function changePaddlePlan(env: Env, subscriptionId: string, priceId: string, fetchImpl = fetch) {
  const r = await paddleCall(env, "PATCH", `/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    items: [{ price_id: priceId, quantity: 1 }],
    proration_billing_mode: "prorated_immediately",
  }, fetchImpl);
  return !!r;
}

/** Paddle's customer portal: cancel, update card, see invoices. Links are short-lived; never store them. */
export async function createPaddlePortal(env: Env, customerId: string, subscriptionId: string | null, fetchImpl = fetch) {
  const r = await paddleCall(env, "POST", `/customers/${encodeURIComponent(customerId)}/portal-sessions`,
    subscriptionId ? { subscription_ids: [subscriptionId] } : {}, fetchImpl);
  const url = r?.data?.urls?.general?.overview;
  return url ? { url } : null;
}

/** A Paddle subscription entity to the plan and status mrkd stores. */
export function paddleSubscriptionToBilling(env: Env, sub) {
  const planKey = planForPrice(env, "paddle", sub?.items?.[0]?.price?.id) ?? "free";
  const cancelling = sub?.scheduled_change?.action === "cancel";
  switch (sub?.status) {
    case "active":
    case "trialing":
      return { plan: planKey, status: cancelling ? "canceling" : "active" };
    case "past_due":
      return { plan: planKey, status: "past_due" };
    case "paused":
      return { plan: "free", status: "paused" };
    default:
      return { plan: "free", status: "canceled" };
  }
}

/**
 * Paddle-Signature: "ts=<unix>;h1=<hex>" (more than one h1 while a secret is
 * rotated). Signed payload is `${ts}:${rawBody}`, HMAC-SHA256 with the
 * endpoint's secret key.
 *
 * Tolerance: Paddle's SDKs default to 5 seconds. This uses 5 minutes, the same
 * as Stripe: every event id is stored for good (billing_events), so a replay
 * inside the window is a no-op, while a clock or queue hiccup of a few seconds
 * would otherwise drop a real payment on the floor.
 */
export const PADDLE_TOLERANCE_SEC = 300;
export async function verifyPaddleSignature(payload: string, sigHeader: string | null, secret: string, nowMs = Date.now()) {
  if (!sigHeader) return false;
  let ts = "";
  const h1s: string[] = [];
  for (const kv of String(sigHeader).split(";")) {
    const i = kv.indexOf("=");
    if (i < 0) continue;
    const k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
    if (k === "ts") ts = v;
    else if (k === "h1") h1s.push(v);
  }
  if (!/^\d+$/.test(ts) || h1s.length === 0) return false;
  if (Math.abs(nowMs / 1000 - Number(ts)) > PADDLE_TOLERANCE_SEC) return false;
  return anyHmacMatches(secret, `${ts}:${payload}`, h1s);
}

/** Paddle.js opens the checkout for ?_ptxn= on this page (the "default payment link"). */
export function paddlePayHtml(env: Env, origin: string) {
  const js = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Checkout</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:10vh auto;padding:0 16px;color:#111;background:#fff}a{color:#1d4ed8}</style>
</head><body>
<p>Opening secure checkout. If nothing opens, <a href="/settings">go back to Settings</a> and try again.</p>
<!-- No SRI: Paddle requires loading the current Paddle.js from its CDN. -->
<script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script>
<script>
${env.PADDLE_ENV === "sandbox" ? 'Paddle.Environment.set("sandbox");' : ""}
Paddle.Initialize({ token: ${js(env.PADDLE_CLIENT_TOKEN ?? "")}, checkout: { settings: { displayMode: "overlay", successUrl: ${js(origin + "/settings?upgraded=1")} } } });
</script>
</body></html>`;
}

export const PADDLE_PAY_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://cdn.paddle.com",
  "style-src 'self' 'unsafe-inline' https://cdn.paddle.com",
  "img-src 'self' data: https://*.paddle.com",
  "connect-src 'self' https://*.paddle.com",
  "frame-src https://buy.paddle.com https://sandbox-buy.paddle.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");
