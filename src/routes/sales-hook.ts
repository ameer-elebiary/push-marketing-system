import type { AppEnv } from "../types";
import { accountCurrency } from "../measure/currency";
import { Hono } from "hono";
import { parseOrder, recordSale, salesTokenHash } from "../measure/sales";
import { isValidCode } from "../publish/tracking";
import { rateLimit } from "../mw/ratelimit";

// src/routes/sales-hook.ts
// POST /hooks/sales/:token -- a store reports an order. Public by design (stores
// call it), so the long random token in the URL is the whole credential; only
// its hash is stored. Anything that is not a countable, attributable sale is
// answered 202 with the reason, not an error: stores send every order, and one
// with no mrkd link on it is normal, not a failure to retry.
export var salesHookRoutes = new Hono<AppEnv>();

salesHookRoutes.post(
  "/:token",
  rateLimit({ limit: 1200, windowSec: 3600, keyFn: (c) => `sales:${String(c.req.param("token")).slice(0, 16)}` }),
  async (c) => {
    const token = c.req.param("token");
    if (!/^[A-Za-z0-9]{32,64}$/.test(token)) return c.json({ error: "not found" }, 404);
    const row = await c.env.DB.prepare("SELECT account_id FROM settings WHERE sales_token_hash = ?").bind(await salesTokenHash(token)).first();
    if (!row) return c.json({ error: "not found" }, 404);
    const accountId = String(row.account_id);

    const text = await c.req.text();
    let body: any = null;
    try { body = JSON.parse(text); } catch {
      // WooCommerce pings a new webhook with a form body (webhook_id=...). Say yes.
      if (/^webhook_id=/.test(text)) return c.json({ ok: true, ping: true });
      return c.json({ error: "send the order as JSON" }, 400);
    }
    const order = parseOrder(body, await accountCurrency(c.env.DB, accountId));
    if (!order.ok) {
      const bad = order as { status: number; error: string };
      if (bad.status === 202) return c.json({ ok: true, recorded: false, reason: bad.error }, 202);
      return c.json({ error: bad.error }, bad.status as 400 | 422);
    }
    const sale = order as { orderId: string; amountCents: number; code: string | null };
    if (!sale.code) return c.json({ ok: true, recorded: false, reason: "no mrkd link on this order" }, 202);
    const link = isValidCode(sale.code)
      ? await c.env.DB.prepare("SELECT post_id FROM tracked_links WHERE code = ? AND account_id = ?").bind(sale.code, accountId).first()
      : null;
    if (!link) return c.json({ ok: true, recorded: false, reason: "that link is not one of this account's" }, 202);
    const added = await recordSale(c.env.DB, accountId, String(link.post_id), sale.orderId, sale.amountCents);
    return c.json({ ok: true, recorded: added, duplicate: !added, post_id: link.post_id });
  }
);
