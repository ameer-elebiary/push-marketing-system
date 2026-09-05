// src/billing/stripe.ts
async function createCheckout(env, opts, fetchImpl = fetch) {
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
    const data = await res.json();
    return data.url ? { url: data.url } : null;
  } catch {
    return null;
  }
}
__name(createCheckout, "createCheckout");
async function createPortalSession(env, opts, fetchImpl = fetch) {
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
    const data = await res.json();
    return data.url ? { url: data.url } : null;
  } catch {
    return null;
  }
}
__name(createPortalSession, "createPortalSession");
async function verifyStripeSignature(payload, sigHeader, secret) {
  if (!sigHeader) return false;
  const parts = Object.fromEntries(sigHeader.split(",").map((kv) => kv.split("=")));
  const t = parts["t"];
  const v1 = parts["v1"];
  if (!t || !v1) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (hex.length !== v1.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i);
  return diff === 0;
}
__name(verifyStripeSignature, "verifyStripeSignature");
