import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { parseOrder, withLinkCode } from "../src/measure/sales";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });

const CODE = "Ab3dEf7h";

describe("parseOrder", () => {
  it("reads a Shopify order, landing_site and all", () => {
    expect(parseOrder({ id: 5001, total_price: "42.50", currency: "USD", financial_status: "paid", updated_at: "2026-09-01T10:00:00Z", landing_site: `/products/beans?utm_source=telegram&utm_content=${CODE}` }, "USD", { "x-shopify-shop-domain": "nimbus.myshopify.com" }))
      .toEqual({ ok: true, source: "shopify:nimbus.myshopify.com", orderId: "5001", amountCents: 4250, code: CODE, modifiedAt: Date.parse("2026-09-01T10:00:00Z") });
    // After a partial refund Shopify reports the current total.
    expect(parseOrder({ id: 5001, total_price: "42.50", current_total_price: "30.00", financial_status: "partially_refunded" })).toMatchObject({ ok: true, amountCents: 3000 });
    expect(parseOrder({ id: 5001, total_price: "42.50", financial_status: "refunded" })).toMatchObject({ ok: true, amountCents: 0 });
  });
  it("reads a WooCommerce order through its order-attribution meta, net of refunds", () => {
    expect(parseOrder({ id: 77, total: "19.00", currency: "USD", status: "processing", meta_data: [{ key: "_wc_order_attribution_utm_content", value: CODE }] }))
      .toMatchObject({ ok: true, source: "woo:", orderId: "77", amountCents: 1900, code: CODE });
    expect(parseOrder({ id: 77, total: "19.00", status: "completed", refunds: [{ total: "-4.00" }], meta_data: [] })).toMatchObject({ amountCents: 1500 });
    expect(parseOrder({ id: 77, total: "19.00", status: "cancelled", meta_data: [] })).toMatchObject({ amountCents: 0 });
  });
  it("reads the generic shape", () => {
    expect(parseOrder({ order_id: "A-1", amount: "1,212.50", landing_url: `https://shop.example/x?utm_content=${CODE}` }))
      .toEqual({ ok: true, source: "gen", orderId: "A-1", amountCents: 121250, code: CODE, modifiedAt: null });
  });
  it("skips, never refuses, orders it cannot count", () => {
    expect(parseOrder({ order_id: 1, amount: 10, currency: "EGP" })).toMatchObject({ ok: false, skip: true });
    expect(parseOrder({ order_id: 1, amount: 10, currency: "EGP" }, "EGP")).toMatchObject({ ok: true });
    expect(parseOrder({ id: 1, total_price: "10", financial_status: "pending" })).toMatchObject({ ok: false, skip: true });
    expect(parseOrder({ order_id: 1, amount: -5 })).toMatchObject({ ok: false, skip: true });
    expect(parseOrder({ order_id: 1, amount_cents: 12.5 })).toMatchObject({ ok: false, skip: true });
    expect(parseOrder({ order_id: 1, amount: "1e3" })).toMatchObject({ ok: false, skip: true });
    expect(parseOrder({ amount: 5 })).toMatchObject({ ok: false, skip: true });
    expect(parseOrder([1])).toMatchObject({ ok: false, skip: false, status: 400 });
  });
  it("ignores a code that is not a valid link code", () => {
    expect(parseOrder({ order_id: 1, amount: 5, utm_content: "spring-sale" })).toMatchObject({ ok: true, code: null });
  });
});

describe("withLinkCode", () => {
  it("adds utm_content unless the author set one", () => {
    expect(withLinkCode("https://shop.example/a?x=1#top", CODE)).toBe(`https://shop.example/a?x=1&utm_content=${CODE}#top`);
    expect(withLinkCode("https://shop.example/a?utm_content=mine", CODE)).toBe("https://shop.example/a?utm_content=mine");
  });
});

describe("POST /hooks/sales/:token", () => {
  it("records a sale once, on the post whose link brought the buyer", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["Buy beans https://shop.example/beans"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    w.db.sqlite.prepare("INSERT INTO tracked_links (code, account_id, post_id, url, clicks, created_at) VALUES (?,?,?,?,0,?)")
      .run(CODE, a.accountId, post.id, "https://shop.example/beans", Date.now());

    const made = await a.b.req("POST", "/api/account/sales-webhook");
    expect(made.status).toBe(200);
    const path = new URL(made.json.url).pathname;
    // Only the hash is stored.
    const token = path.split("/").pop()!;
    expect(JSON.stringify(w.db.sqlite.prepare("SELECT * FROM settings").all())).not.toContain(token);

    const hook = w.browser();
    const shop = { "x-shopify-shop-domain": "nimbus.myshopify.com" };
    const order = { id: 9001, total_price: "42.50", currency: "USD", financial_status: "paid", updated_at: "2026-09-01T10:00:00Z", landing_site: `/beans?utm_content=${CODE}` };
    const revenue = () => (w.db.sqlite.prepare("SELECT SUM(revenue_cents) AS c FROM metrics WHERE post_id = ?").get(post.id) as any).c;
    const r1 = await hook.req("POST", path, order, shop);
    expect([r1.status, r1.json.result]).toEqual([200, "recorded"]);
    expect((await hook.req("POST", path, order, shop)).json.result).toBe("unchanged");
    expect(revenue()).toBe(4250);
    // The same order number from another store is a different sale.
    expect((await hook.req("POST", path, order, { "x-shopify-shop-domain": "other.myshopify.com" })).json.result).toBe("recorded");
    expect(revenue()).toBe(8500);
    // A refund updates the sale; a late, older copy does not undo it.
    const refunded = { ...order, financial_status: "refunded", updated_at: "2026-09-02T10:00:00Z" };
    expect((await hook.req("POST", path, refunded, shop)).json.result).toBe("updated");
    expect((await hook.req("POST", path, order, shop)).json.result).toBe("stale");
    expect(revenue()).toBe(4250);
    // Another currency is acknowledged, not refused (a store would switch the webhook off).
    expect((await hook.req("POST", path, { ...order, id: 9003, currency: "EGP" }, shop)).status).toBe(202);

    // Unattributed and foreign orders are acknowledged, not recorded.
    expect((await hook.req("POST", path, { order_id: 1, amount: 5 })).status).toBe(202);
    expect((await hook.req("POST", path, { order_id: 2, amount: 5, code: "Zz9Zz9Zz" })).status).toBe(202);
    // A wrong token is not found; a replaced token stops working.
    expect((await hook.req("POST", "/hooks/sales/" + "0".repeat(48), order)).status).toBe(404);
    await a.b.req("POST", "/api/account/sales-webhook");
    expect((await hook.req("POST", path, { ...order, id: 9002 }, shop)).status).toBe(404);
  });
});

describe("signed sales", () => {
  it("once a signing secret is set, only correctly signed orders count", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["Buy https://shop.example"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    w.db.sqlite.prepare("INSERT INTO tracked_links (code, account_id, post_id, url, clicks, created_at) VALUES (?,?,?,?,0,?)")
      .run(CODE, a.accountId, post.id, "https://shop.example", Date.now());
    const path = new URL((await a.b.req("POST", "/api/account/sales-webhook")).json.url).pathname;
    const secret = "shpss_" + "k".repeat(32);
    expect((await a.b.req("PUT", "/api/account/sales-webhook/secret", { secret })).status).toBe(200);
    expect((await a.b.req("GET", "/api/account/sales-webhook")).json).toEqual({ enabled: true, signed: true });
    // Stored encrypted, not in the clear.
    expect(JSON.stringify(w.db.sqlite.prepare("SELECT * FROM settings").all())).not.toContain(secret);

    const order = { id: 1, total_price: "10.00", currency: "USD", financial_status: "paid", landing_site: `/?utm_content=${CODE}` };
    const raw = JSON.stringify(order);
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)))));
    const hook = w.browser();
    expect((await hook.req("POST", path, order)).status).toBe(401);
    expect((await hook.req("POST", path, order, { "x-shopify-hmac-sha256": btoa("forged") })).status).toBe(401);
    const ok = await hook.req("POST", path, order, { "x-shopify-hmac-sha256": sig });
    expect([ok.status, ok.json.result]).toEqual([200, "recorded"]);
  });
});

describe("revenue sources and Scroll totals", () => {
  it("labels where each post's revenue came from", async () => {
    const { revenueSources } = await import("../src/measure/roi");
    expect(revenueSources([{ id: "so:1", revenue_cents: 100 }, { id: "abc", revenue_cents: 50 }, { id: "lt:x", revenue_cents: 0 }]).sort()).toEqual(["entered", "store"]);
    expect(revenueSources([{ id: "sc:p", revenue_cents: 10 }])).toEqual(["scroll"]);
  });
  it("a second Scroll sync replaces the first instead of adding to it", async () => {
    const { upsertScrollMetric } = await import("../src/db/metrics");
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["x"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    await upsertScrollMetric(w.db, a.accountId, post.id, { revenue_cents: 5000, spend_cents: 1000 });
    await upsertScrollMetric(w.db, a.accountId, post.id, { revenue_cents: 7000, spend_cents: 1200 });
    const r = w.db.sqlite.prepare("SELECT COUNT(*) AS n, SUM(revenue_cents) AS rev FROM metrics WHERE post_id = ?").get(post.id) as any;
    expect([r.n, r.rev]).toEqual([1, 7000]);
  });
});

describe("sale notifications", () => {
  it("one notification per post per day for owners, updated as sales add up", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["Buy beans"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    w.db.sqlite.prepare("INSERT INTO tracked_links (code, account_id, post_id, url, clicks, created_at) VALUES (?,?,?,?,0,?)")
      .run(CODE, a.accountId, post.id, "https://shop.example", Date.now());
    const path = new URL((await a.b.req("POST", "/api/account/sales-webhook")).json.url).pathname;
    const hook = w.browser();
    await hook.req("POST", path, { order_id: "o1", amount: 20, code: CODE });
    await hook.req("POST", path, { order_id: "o2", amount: 30, code: CODE });
    const rows = w.db.sqlite.prepare("SELECT kind, title, read_at FROM notifications WHERE account_id = ? AND user_id = ?").all(a.accountId, a.userId) as any[];
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: "sale.recorded", read_at: null });
    expect(rows[0].title).toBe("2 sales, $50 today, from your Telegram post");
  });
});

describe("review fixes", () => {
  async function world() {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["Buy https://shop.example"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    w.db.sqlite.prepare("INSERT INTO tracked_links (code, account_id, post_id, url, clicks, created_at) VALUES (?,?,?,?,0,?)")
      .run(CODE, a.accountId, post.id, "https://shop.example", Date.now());
    const path = new URL((await a.b.req("POST", "/api/account/sales-webhook")).json.url).pathname;
    return { w, a, post, path };
  }
  const raw = (w: any, path: string, body: string, headers: Record<string, string> = {}) =>
    w.app.request(`https://app.test${path}`, { method: "POST", headers, body }, w.env);

  it("two copies of one order arriving together keep the newer amount", async () => {
    const { recordSale } = await import("../src/measure/sales");
    const { w, a, post } = await world();
    const sale = (amountCents: number, modifiedAt: number) => ({ source: "gen", orderId: "r1", amountCents, modifiedAt });
    await Promise.all([recordSale(w.db, a.accountId, post.id, sale(1000, 1), 50), recordSale(w.db, a.accountId, post.id, sale(700, 2), 50)]);
    await Promise.all([recordSale(w.db, a.accountId, post.id, sale(1000, 1), 60), recordSale(w.db, a.accountId, post.id, sale(700, 2), 60)]);
    const rows = w.db.sqlite.prepare("SELECT revenue_cents, recorded_at FROM metrics WHERE post_id = ?").all(post.id) as any[];
    expect(rows).toEqual([{ revenue_cents: 700, recorded_at: 50 }]);
  });

  it("a sale stays on the day it was first seen when the store edits it later", async () => {
    const { recordSale } = await import("../src/measure/sales");
    const { w, a, post } = await world();
    expect(await recordSale(w.db, a.accountId, post.id, { source: "gen", orderId: "d1", amountCents: 900, modifiedAt: 10 }, 1000)).toBe("recorded");
    expect(await recordSale(w.db, a.accountId, post.id, { source: "gen", orderId: "d1", amountCents: 0, modifiedAt: 99_999 }, 99_999)).toBe("updated");
    expect(w.db.sqlite.prepare("SELECT revenue_cents, recorded_at FROM metrics WHERE post_id = ?").get(post.id)).toEqual({ revenue_cents: 0, recorded_at: 1000 });
  });

  it("skips Shopify test orders", async () => {
    const { w, path } = await world();
    const r = await w.browser().req("POST", path, { id: 5, total_price: "10.00", currency: "USD", financial_status: "paid", test: true, landing_site: `/?utm_content=${CODE}` });
    expect(r.status).toBe(202);
    expect((w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM metrics").get() as any).n).toBe(0);
  });

  it("answers the WooCommerce ping, and counts a signed WooCommerce order", async () => {
    const { w, a, path } = await world();
    const secret = "woo-secret-" + "s".repeat(24);
    expect((await a.b.req("PUT", "/api/account/sales-webhook/secret", { secret })).status).toBe(200);
    const ping = await raw(w, path, "webhook_id=12", { "content-type": "application/x-www-form-urlencoded" });
    expect([ping.status, (await ping.json()).ping]).toEqual([200, true]);
    const body = JSON.stringify({ id: 88, total: "19.00", currency: "USD", status: "processing", meta_data: [{ key: "_wc_order_attribution_utm_content", value: CODE }] });
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)))));
    const headers = { "content-type": "application/json", "x-wc-webhook-source": "https://shop.example/" };
    expect((await raw(w, path, body, headers)).status).toBe(401);
    const ok = await raw(w, path, body, { ...headers, "x-wc-webhook-signature": sig });
    expect([ok.status, (await ok.json()).result]).toEqual([200, "recorded"]);
  });

  it("a rate-limit store outage lets the order through", async () => {
    const { w, path } = await world();
    w.env.RL = { async get() { throw new Error("kv down"); }, async put() { throw new Error("kv down"); }, async delete() {} };
    const r = await w.browser().req("POST", path, { order_id: "k1", amount: 5, code: CODE });
    expect([r.status, r.json.result]).toEqual([200, "recorded"]);
  });

  it("Scroll results in another currency are refused, not mixed in", async () => {
    const { encryptSecret } = await import("../src/crypto/secrets");
    const { upsertConnection } = await import("../src/db/connections");
    const { recordScrollPush } = await import("../src/db/scroll");
    const { w, a, post } = await world();
    const creds = { ingestUrl: "https://scroll.workers.dev/api/ingest", ingestKey: "k" };
    await upsertConnection(w.db, a.accountId, "scroll", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    await recordScrollPush(w.db, a.accountId, post.id, "s1");
    w.env.SCROLL = { fetch: async () => Response.json({ revenue_cents: 5000, spend_cents: 0, impressions: 1, taps: 1 }) };
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/sync-scroll`);
    expect(r.status).toBe(409);
    expect(r.json.error).toContain("EGP");
    w.db.sqlite.prepare("UPDATE settings SET currency = 'EGP' WHERE account_id = ?").run(a.accountId);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/sync-scroll`)).status).toBe(200);
  });
});
