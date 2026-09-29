import type { Env } from "../types";
import type { StripeSession } from "../types";

// src/billing/stripe.ts
export async function createCheckout(env: Env, opts, fetchImpl = fetch) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const form2 = new URLSearchParams();
  form2.set("mode", "subscription");
  form2.set("line_items[0][price]", opts.priceId);
  form2.set("line_items[0][quantity]", "1");
  form2.set("success_url", opts.successUrl);
  form2.set("cancel_url", opts.cancelUrl);
  form2.set("client_reference_id", opts.accountId);
  if (opts.customerEmail) form2.set("customer_email", opts.customerEmail);
  try {
    const res = await fetchImpl("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { "authorization": `Bearer ${env.STRIPE_SECRET_KEY}`, "content-type": "application/x-www-form-urlencoded" },
      body: form2.toString()
    });
    if (!res.ok) return null;
    const data = await res.json<StripeSession>();
    return data.url ? { url: data.url } : null;
  } catch {
    return null;
  }
}
export async function createPortalSession(env: Env, opts, fetchImpl = fetch) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const form2 = new URLSearchParams();
  form2.set("customer", opts.customerId);
  form2.set("return_url", opts.returnUrl);
  try {
    const res = await fetchImpl("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: { "authorization": `Bearer ${env.STRIPE_SECRET_KEY}`, "content-type": "application/x-www-form-urlencoded" },
      body: form2.toString()
    });
    if (!res.ok) return null;
    const data = await res.json<StripeSession>();
    return data.url ? { url: data.url } : null;
  } catch {
    return null;
  }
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
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return v1s.some((v1) => {
    if (hex.length !== v1.length) return false;
    let diff = 0;
    for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i);
    return diff === 0;
  });
}
