import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { parseOrder, withLinkCode } from "../src/measure/sales";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });

const CODE = "Ab3dEf7h";

describe("parseOrder", () => {
  it("reads a Shopify order, landing_site and all", () => {
    expect(parseOrder({ id: 5001, total_price: "42.50", currency: "USD", financial_status: "paid", landing_site: `/products/beans?utm_source=telegram&utm_content=${CODE}` }))
      .toEqual({ ok: true, orderId: "5001", amountCents: 4250, code: CODE });
  });
  it("reads a WooCommerce order through its order-attribution meta", () => {
    expect(parseOrder({ id: 77, total: "19.00", currency: "USD", status: "processing", meta_data: [{ key: "_wc_order_attribution_utm_content", value: CODE }] }))
      .toEqual({ ok: true, orderId: "77", amountCents: 1900, code: CODE });
  });
  it("reads the generic shape", () => {
    expect(parseOrder({ order_id: "A-1", amount: 12, landing_url: `https://shop.example/x?utm_content=${CODE}` }))
      .toEqual({ ok: true, orderId: "A-1", amountCents: 1200, code: CODE });
  });
  it("refuses other currencies, unpaid orders and nonsense amounts", () => {
    expect(parseOrder({ order_id: 1, amount: 10, currency: "EGP" })).toMatchObject({ ok: false, status: 422 });
    expect(parseOrder({ id: 1, total_price: "10", financial_status: "pending" })).toMatchObject({ ok: false, status: 202 });
    expect(parseOrder({ id: 1, total: "10", status: "cancelled", meta_data: [] })).toMatchObject({ ok: false, status: 202 });
    expect(parseOrder({ order_id: 1, amount: -5 })).toMatchObject({ ok: false, status: 400 });
    expect(parseOrder({ amount: 5 })).toMatchObject({ ok: false, status: 400 });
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
    const order = { id: 9001, total_price: "42.50", currency: "USD", financial_status: "paid", landing_site: `/beans?utm_content=${CODE}` };
    const r1 = await hook.req("POST", path, order);
    expect([r1.status, r1.json.recorded]).toEqual([200, true]);
    const r2 = await hook.req("POST", path, order);
    expect([r2.status, r2.json.duplicate]).toEqual([200, true]);
    const rev = w.db.sqlite.prepare("SELECT SUM(revenue_cents) AS c FROM metrics WHERE post_id = ?").get(post.id) as any;
    expect(rev.c).toBe(4250);

    // Unattributed and foreign orders are acknowledged, not recorded.
    expect((await hook.req("POST", path, { order_id: 1, amount: 5 })).status).toBe(202);
    expect((await hook.req("POST", path, { order_id: 2, amount: 5, code: "Zz9Zz9Zz" })).status).toBe(202);
    // A wrong token is not found; a replaced token stops working.
    expect((await hook.req("POST", "/hooks/sales/" + "0".repeat(48), order)).status).toBe(404);
    await a.b.req("POST", "/api/account/sales-webhook");
    expect((await hook.req("POST", path, { ...order, id: 9002 })).status).toBe(404);
  });
});
