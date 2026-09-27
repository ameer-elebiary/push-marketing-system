import type { AppEnv } from "../types";
import { Hono } from "hono";
import { parseOrder, recordSale, salesTokenHash, validSignature } from "../measure/sales";
import { decryptSecret } from "../crypto/secrets";
import { isValidCode } from "../publish/tracking";
import { checkRate, rateLimited } from "../mw/ratelimit";
import { accountCurrency, formatMoney } from "../measure/currency";
import { notifySales } from "../db/notifications";
import { platformName } from "../email/templates";

// src/routes/sales-hook.ts
// POST /hooks/sales/:token -- a store reports an order. Public by design (stores
// call it), so the long random token in the URL is the whole credential; only
// its hash is stored.
//
// Answers: 404 for a bad token, 400 only for a body that is not JSON, and 2xx
// for everything else. An order that cannot be counted (no mrkd link, another
// currency, not paid yet) gets 202 and the reason: WooCommerce switches a
// webhook off after five failed deliveries, so one odd order must not stop them all.
export var salesHookRoutes = new Hono<AppEnv>();

salesHookRoutes.post("/:token", async (c) => {
  const token = c.req.param("token");
  // Format first, then the token itself: nothing is spent on a guess.
  if (!/^[0-9a-f]{48}$/.test(token)) return c.json({ error: "not found" }, 404);
  const row = await c.env.DB.prepare("SELECT account_id, sales_signing_secret_enc FROM settings WHERE sales_token_hash = ?").bind(await salesTokenHash(token)).first();
  if (!row) return c.json({ error: "not found" }, 404);
  const accountId = String(row.account_id);
  // Per account, and generous: a flash sale must not trip it (a 429 counts as a failure).
  // KV takes about one write per second per key; in a sales burst checkRate can
  // throw. Let the order through rather than answer 500, which a store counts
  // as a failed delivery (and WooCommerce disables the webhook after five).
  let rl: { ok: boolean; retryAfter: number } = { ok: true, retryAfter: 0 };
  try { rl = await checkRate(c.env.RL, `sales:${accountId}`, 5000, 3600); } catch {}
  if (!rl.ok) return rateLimited(c, rl.retryAfter);

  const text = await c.req.text();
  let body: any = null;
  try { body = JSON.parse(text); } catch {
    // WooCommerce pings a new webhook with a form body (webhook_id=...). Say yes:
    // it records nothing, so it needs no signature.
    if (/^webhook_id=/.test(text)) return c.json({ ok: true, ping: true });
    return c.json({ error: "send the order as JSON" }, 400);
  }
  // With a signing secret set, the URL alone is not enough: every sale must be
  // signed by the store (or, for other systems, X-Mrkd-Signature, same scheme).
  if (row.sales_signing_secret_enc) {
    const secret = await decryptSecret(String(row.sales_signing_secret_enc), c.env.CREDENTIALS_KEY).catch(() => "");
    const sig = c.req.header("x-shopify-hmac-sha256") ?? c.req.header("x-wc-webhook-signature") ?? c.req.header("x-mrkd-signature");
    if (!await validSignature(secret, text, sig)) return c.json({ error: "signature does not match" }, 401);
  }
  const order = parseOrder(body, await accountCurrency(c.env.DB, accountId), {
    "x-shopify-shop-domain": c.req.header("x-shopify-shop-domain"),
    "x-wc-webhook-source": c.req.header("x-wc-webhook-source")
  });
  if (!order.ok) {
    const bad = order as { skip: boolean; reason?: string; status?: number; error?: string };
    if (bad.skip) return c.json({ ok: true, recorded: false, reason: bad.reason }, 202);
    return c.json({ error: bad.error }, 400);
  }
  const sale = order as { source: string; orderId: string; amountCents: number; code: string | null; modifiedAt: number | null };
  if (!sale.code) return c.json({ ok: true, recorded: false, reason: "no mrkd link on this order" }, 202);
  const link = isValidCode(sale.code)
    ? await c.env.DB.prepare("SELECT post_id FROM tracked_links WHERE code = ? AND account_id = ?").bind(sale.code, accountId).first()
    : null;
  if (!link) return c.json({ ok: true, recorded: false, reason: "that link is not one of this account's" }, 202);
  const result = await recordSale(c.env.DB, accountId, String(link.post_id), sale);
  // A new sale is the moment the product proves itself: tell the people who
  // run the account, once per post per day, with the running total.
  if (result === "recorded") {
    const dayStart = Date.parse(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
    const today = await c.env.DB.prepare(
      "SELECT COUNT(*) AS n, COALESCE(SUM(revenue_cents),0) AS c FROM metrics WHERE post_id = ? AND account_id = ? AND id LIKE 'so:%' AND revenue_cents > 0 AND recorded_at >= ?"
    ).bind(link.post_id, accountId, dayStart).first();
    const post = await c.env.DB.prepare("SELECT platform, body FROM posts WHERE id = ? AND account_id = ?").bind(link.post_id, accountId).first();
    const n = Math.max(1, Number(today?.n) || 1);
    const total = formatMoney(Number(today?.c) || sale.amountCents, await accountCurrency(c.env.DB, accountId));
    await notifySales(c.env.DB, accountId, String(link.post_id),
      `${n === 1 ? "A sale" : `${n} sales`}, ${total} today, from your ${platformName(post?.platform)} post`,
      post?.body ? String(post.body).slice(0, 140) : null);
  }
  return c.json({ ok: true, result, recorded: result === "recorded" || result === "updated", post_id: link.post_id });
});
