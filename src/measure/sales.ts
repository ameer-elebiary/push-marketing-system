import { isValidCode } from "../publish/tracking";
import { sha256Hex } from "../auth/reset-token";

// src/measure/sales.ts
// Orders in, revenue on the right post out. A buyer who clicked a mrkd short
// link lands with utm_content=<link code> (added at redirect, see /l/:code); the
// store keeps that on the order and sends it here. The code names the link, the
// link names the post.
//
// Three shapes are read as they come, so no glue service is needed:
//   Shopify    order webhook: id, current_total_price|total_price, currency,
//              financial_status, landing_site, updated_at
//   WooCommerce order webhook: id, total, refunds[], currency, status,
//              meta_data (order attribution), date_modified_gmt
//   Generic    { order_id, amount | amount_cents, currency, code | utm_content | landing_url }
//
// The amount is the order total the store reports, tax and shipping included.
// An order is written again whenever the store updates it: the newest version
// wins, and a cancelled or refunded order drops to zero.

export type ParsedOrder =
  | { ok: true; source: string; orderId: string; amountCents: number; code: string | null; modifiedAt: number | null }
  // "skip" orders parsed but cannot be counted: they are acknowledged (202), never
  // refused, because a store turns a webhook off after repeated failures.
  | { ok: false; skip: true; reason: string }
  | { ok: false; skip: false; status: 400; error: string };

var MAX_CENTS = 10_000_000; // 100,000 in the major unit: a typo guard, not a business limit

function codeFromUrl(u: unknown): string | null {
  if (typeof u !== "string" || !u) return null;
  try {
    // Shopify's landing_site is a path ("/products/x?utm_content=..."): give it a base.
    const v = new URL(u, "https://store.invalid").searchParams.get("utm_content");
    return v && isValidCode(v) ? v : null;
  } catch {
    return null;
  }
}
function codeFromValue(v: unknown): string | null {
  return typeof v === "string" && isValidCode(v) ? v : null;
}
/** "1,234.50" or 1234.5 -> 123450. Anything else -> null. */
export function toCents(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? Math.round(v * 100) : null;
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/,/g, "");
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}
function toMs(v: unknown, utc = false): number | null {
  if (typeof v !== "string" || !v) return null;
  const t = Date.parse(utc && !/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? v + "Z" : v);
  return Number.isFinite(t) ? t : null;
}
function skip(reason: string): ParsedOrder { return { ok: false, skip: true, reason }; }

export function parseOrder(body: any, accountCurrency = "USD", headers: Record<string, string | undefined> = {}): ParsedOrder {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, skip: false, status: 400, error: "send the order as JSON" };
  const currency = body.currency ?? body.presentment_currency ?? null;
  // Every figure in an account is in its one reporting currency. Adding another
  // currency's number to them would make the totals wrong.
  if (currency != null && String(currency).toUpperCase() !== accountCurrency)
    return skip(`this account reports in ${accountCurrency}; the order is in ${String(currency).slice(0, 8)}`);

  let source: string, orderId: unknown, cents: number | null, code: string | null, modifiedAt: number | null;
  if (body.total_price !== undefined || body.landing_site !== undefined || body.financial_status !== undefined) {
    source = "shopify:" + String(headers["x-shopify-shop-domain"] ?? "").slice(0, 100);
    // A store's test order is not revenue.
    if (body.test === true) return skip("test order");
    const fs = String(body.financial_status ?? "paid");
    if (["pending", "authorized", "expired"].includes(fs)) return skip("not paid yet");
    orderId = body.id;
    cents = ["refunded", "voided"].includes(fs) || body.cancelled_at ? 0 : toCents(body.current_total_price ?? body.total_price);
    code = codeFromUrl(body.landing_site) ?? codeFromUrl(body.landing_site_ref);
    modifiedAt = toMs(body.updated_at);
  } else if (body.total !== undefined && Array.isArray(body.meta_data)) {
    source = "woo:" + String(headers["x-wc-webhook-source"] ?? "").slice(0, 100);
    const st = String(body.status ?? "processing");
    if (["pending", "on-hold", "checkout-draft"].includes(st)) return skip("not paid yet");
    orderId = body.id;
    const total = toCents(body.total);
    const refunded = (Array.isArray(body.refunds) ? body.refunds : []).reduce((a: number, r: any) => a + Math.abs(toCents(r?.total) ?? 0), 0);
    cents = ["cancelled", "refunded", "failed", "trash"].includes(st) ? 0 : total == null ? null : Math.max(0, total - refunded);
    const meta = (k: string) => body.meta_data.find((m: any) => m && m.key === k)?.value;
    code = codeFromValue(meta("_wc_order_attribution_utm_content")) ?? codeFromUrl(meta("_wc_order_attribution_session_entry"));
    modifiedAt = toMs(body.date_modified_gmt, true);
  } else {
    source = "gen";
    orderId = body.order_id ?? body.id;
    if (body.amount_cents !== undefined) cents = Number.isInteger(body.amount_cents) ? body.amount_cents : null;
    else cents = toCents(body.amount);
    code = codeFromValue(body.code) ?? codeFromValue(body.utm_content) ?? codeFromUrl(body.landing_url);
    modifiedAt = null;
  }
  if (orderId == null || String(orderId).trim() === "") return skip("the order has no id");
  if (cents == null || cents < 0 || cents > MAX_CENTS) return skip("the order amount is missing or out of range");
  return { ok: true, source, orderId: String(orderId).slice(0, 120), amountCents: cents, code, modifiedAt };
}

export type SaleResult = "recorded" | "updated" | "unchanged" | "stale" | "nothing";

/**
 * Write one sale on a post. The metric id is derived from the account, the store
 * and the order, so retries (every store retries) land on the same row, and two
 * stores' order #1001 do not. The newest version of an order wins; an older one
 * arriving late is ignored. A zero (cancelled, refunded) with no earlier row is
 * not worth a row.
 */
export async function recordSale(db, accountId: string, postId: string, sale: { source: string; orderId: string; amountCents: number; modifiedAt: number | null }, now = Date.now()): Promise<SaleResult> {
  const id = "so:" + (await sha256Hex(accountId + "\n" + sale.source + "\n" + sale.orderId)).slice(0, 40);
  const at = sale.modifiedAt ?? now;
  const prev = await db.prepare("SELECT revenue_cents, COALESCE(source_updated_at, recorded_at) AS v FROM metrics WHERE id = ?").bind(id).first();
  if (!prev && sale.amountCents === 0) return "nothing";
  if (prev && at < Number(prev.v)) return "stale";
  if (prev && Number(prev.revenue_cents) === sale.amountCents) return "unchanged";
  // One statement, so two deliveries of the same order arriving together cannot
  // lose the newer amount: the insert or the update happens atomically, and an
  // older version never overwrites a newer one. recorded_at (the day the sale
  // counts on) is set once; only the amount and the store's version move.
  const r = await db.prepare(
    `INSERT INTO metrics (id,account_id,post_id,impressions,clicks,spend_cents,revenue_cents,likes,comments,shares,recorded_at,source_updated_at)
     VALUES (?,?,?,0,0,0,?,0,0,0,?,?)
     ON CONFLICT(id) DO UPDATE SET revenue_cents = excluded.revenue_cents, source_updated_at = excluded.source_updated_at
     WHERE excluded.source_updated_at >= COALESCE(metrics.source_updated_at, metrics.recorded_at)`
  ).bind(id, accountId, postId, sale.amountCents, now, at).run();
  if ((r.meta?.changes ?? 0) === 0) return "stale";
  return prev ? "updated" : "recorded";
}

/** Tag a destination with the link's code, unless the author set utm_content. */
export function withLinkCode(url: string, code: string): string {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return url;
    if (!u.searchParams.has("utm_content")) u.searchParams.set("utm_content", code);
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * Check a webhook signature: base64 HMAC-SHA256 of the raw body, which is what
 * Shopify (X-Shopify-Hmac-Sha256) and WooCommerce (X-WC-Webhook-Signature) send.
 * crypto.subtle.verify compares in constant time.
 */
export async function validSignature(secret: string, rawBody: string, signatureB64: string | undefined | null) {
  if (!secret || !signatureB64) return false;
  let sig: Uint8Array;
  try { sig = Uint8Array.from(atob(signatureB64.trim()), (ch) => ch.charCodeAt(0)); } catch { return false; }
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  return await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(rawBody));
}

export async function salesTokenHash(token: string) {
  return await sha256Hex("sales:" + token);
}
