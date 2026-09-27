import { isValidCode } from "../publish/tracking";
import { sha256Hex } from "../auth/reset-token";

// src/measure/sales.ts
// Orders in, revenue on the right post out. A buyer who clicked a mrkd short
// link lands with utm_content=<link code> (added at redirect, see /l/:code); the
// store keeps that on the order and sends it here. The code names the link, the
// link names the post.
//
// Three shapes are read as they come, so no glue service is needed:
//   Shopify    order webhook: id, total_price, currency, landing_site, financial_status
//   WooCommerce order webhook: id, total, currency, status, meta_data (order attribution)
//   Generic    { order_id, amount | amount_cents, currency, code | utm_content | landing_url }

export type ParsedOrder =
  | { ok: true; orderId: string; amountCents: number; code: string | null }
  | { ok: false; status: number; error: string };

var MAX_CENTS = 100_000_000; // $1,000,000: a typo guard, not a business limit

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
function toCents(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100);
}

export function parseOrder(body: any, accountCurrency = "USD"): ParsedOrder {
  if (!body || typeof body !== "object") return { ok: false, status: 400, error: "send the order as JSON" };
  const currency = body.currency ?? body.presentment_currency ?? null;
  // Every figure in an account is in its one reporting currency. Adding another
  // currency's number to them would make the totals wrong, so it is refused, out loud.
  if (currency != null && String(currency).toUpperCase() !== accountCurrency)
    return { ok: false, status: 422, error: `this account reports in ${accountCurrency}; the order is in ${String(currency).slice(0, 8)}. Change the reporting currency in Settings, or send ${accountCurrency} amounts.` };

  let orderId: unknown, cents: number | null, code: string | null;
  if (body.total_price !== undefined || body.landing_site !== undefined) {
    // Shopify. Only paid orders count as revenue.
    if (body.financial_status && !["paid", "partially_refunded"].includes(String(body.financial_status)))
      return { ok: false, status: 202, error: "not paid yet" };
    orderId = body.id ?? body.order_number;
    cents = toCents(body.total_price);
    code = codeFromUrl(body.landing_site) ?? codeFromUrl(body.landing_site_ref);
  } else if (body.total !== undefined && Array.isArray(body.meta_data)) {
    // WooCommerce. Processing or completed means paid.
    if (body.status && !["processing", "completed"].includes(String(body.status)))
      return { ok: false, status: 202, error: "not paid yet" };
    orderId = body.id;
    cents = toCents(body.total);
    const meta = (k: string) => body.meta_data.find((m: any) => m && m.key === k)?.value;
    code = codeFromValue(meta("_wc_order_attribution_utm_content")) ?? codeFromUrl(meta("_wc_order_attribution_session_entry"));
  } else {
    orderId = body.order_id ?? body.id;
    cents = body.amount_cents !== undefined ? Math.round(Number(body.amount_cents)) : toCents(body.amount);
    code = codeFromValue(body.code) ?? codeFromValue(body.utm_content) ?? codeFromUrl(body.landing_url);
  }
  if (orderId == null || String(orderId).trim() === "") return { ok: false, status: 400, error: "the order has no id" };
  if (cents == null || !Number.isFinite(cents) || cents <= 0 || cents > MAX_CENTS)
    return { ok: false, status: 400, error: "the order amount is missing or out of range" };
  return { ok: true, orderId: String(orderId).slice(0, 120), amountCents: cents, code };
}

/**
 * Record one sale on a post. The metric id is derived from the account and the
 * order, so a store that retries (they all do) cannot count a sale twice.
 * Returns false when this order was already recorded.
 */
export async function recordSale(db, accountId: string, postId: string, orderId: string, amountCents: number, now = Date.now()) {
  const id = "so:" + (await sha256Hex(accountId + "\n" + orderId)).slice(0, 40);
  const r = await db.prepare(
    "INSERT OR IGNORE INTO metrics (id,account_id,post_id,impressions,clicks,spend_cents,revenue_cents,likes,comments,shares,recorded_at) VALUES (?,?,?,0,0,0,?,0,0,0,?)"
  ).bind(id, accountId, postId, amountCents, now).run();
  return (r.meta?.changes ?? 0) === 1;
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

export async function salesTokenHash(token: string) {
  return await sha256Hex("sales:" + token);
}
