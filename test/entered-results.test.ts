import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });

// Results a person types are the post's totals so far. Saving them again, or
// correcting them, must replace, never add: a post re-entered three times
// used to count three times.
describe("entered results are totals", () => {
  it("replace on every save, keep store sales and clicks, and absorb old rows", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["Beans"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    const row = w.db.sqlite.prepare("INSERT INTO metrics (id, account_id, post_id, impressions, likes, revenue_cents, recorded_at) VALUES (?,?,?,?,?,?,?)");
    // Two batches from the old add-a-row form, a store sale and link clicks.
    row.run("old-a", a.accountId, post.id, 100, 5, 0, 500);
    row.run("old-b", a.accountId, post.id, 50, 2, 1000, 900);
    row.run("so:x", a.accountId, post.id, 0, 0, 4200, 700);
    row.run("lt:y", a.accountId, post.id, 0, 0, 0, 700);

    const before = await a.b.req("GET", "/api/metrics/entered");
    expect(before.json.results[post.id]).toMatchObject({ impressions: 150, likes: 7, revenue_cents: 1000 });

    const put = (body: any) => a.b.req("PUT", `/api/metrics/${post.id}/entered`, body);
    expect((await put({ impressions: 400, likes: 30, revenue_cents: 1000 })).json.results).toMatchObject({ impressions: 400, likes: 30 });
    await put({ impressions: 400, likes: 30, revenue_cents: 1000 });
    const rows = w.db.sqlite.prepare("SELECT id, impressions, likes, revenue_cents, recorded_at FROM metrics WHERE post_id = ? ORDER BY id").all(post.id) as any[];
    expect(rows.map((r) => r.id)).toEqual(["en:" + post.id, "lt:y", "so:x"].sort());
    const en = rows.find((r) => r.id.startsWith("en:"));
    // Keeps the day it was first entered.
    expect(en).toMatchObject({ impressions: 400, likes: 30, revenue_cents: 1000, recorded_at: 500 });
    const sum = w.db.sqlite.prepare("SELECT SUM(revenue_cents) AS r FROM metrics WHERE post_id = ?").get(post.id) as any;
    expect(sum.r).toBe(5200);

    expect((await put({ likes: -1 })).status).toBe(400);
    expect((await put({ likes: "9" })).status).toBe(400);
    expect((await a.b.req("PUT", `/api/metrics/nope/entered`, {})).status).toBe(404);
    // Another account cannot write to this post.
    const b = await w.signup("other");
    expect((await b.b.req("PUT", `/api/metrics/${post.id}/entered`, { likes: 1 })).status).toBe(404);
  });
});

describe("results CSV", () => {
  it("one row per published post, money in the account currency, formulas neutralised", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["=HYPERLINK(\"x\") beans"]);
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["still a draft"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE platform = 'instagram'").get() as any;
    w.db.sqlite.prepare("UPDATE posts SET status='published', published_at=?, external_id=? WHERE id=?").run(Date.UTC(2026, 8, 20), "https://instagram.com/p/1", post.id);
    await a.b.req("PUT", `/api/metrics/${post.id}/entered`, { impressions: 3100, likes: 260, spend_cents: 1000, revenue_cents: 4550 });
    const res = await w.app.request("https://app.test/api/metrics/export.csv", { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    expect(res.headers.get("content-disposition")).toContain("mrkd-results.csv");
    const lines = (await res.text()).replace(/^﻿/, "").split("\r\n");
    expect(lines[0]).toBe("published,channel,campaign,post,impressions,clicks,likes,comments,shares,spend_USD,revenue_USD,roi_pct,revenue_from,link");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBe('"2026-09-20","instagram","","\'=HYPERLINK(""x"") beans","3100","0","260","0","0","10.00","45.50","355","entered","https://instagram.com/p/1"');
  });
});

describe("review fixes", () => {
  it("a partial save keeps the fields it did not send, and shows what arrived on its own", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["Beans"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    await a.b.req("PUT", `/api/metrics/${post.id}/entered`, { impressions: 400, likes: 30 });
    await a.b.req("PUT", `/api/metrics/${post.id}/entered`, { revenue_cents: 500 });
    w.db.sqlite.prepare("INSERT INTO metrics (id, account_id, post_id, clicks, revenue_cents, recorded_at) VALUES (?,?,?,?,?,1)").run("lt:z", a.accountId, post.id, 12, 0);
    const got = (await a.b.req("GET", "/api/metrics/entered")).json;
    expect(got.results[post.id]).toMatchObject({ impressions: 400, likes: 30, revenue_cents: 500 });
    expect(got.auto[post.id]).toMatchObject({ clicks: 12 });
    // The old add-a-row endpoint is gone.
    expect((await a.b.req("POST", `/api/metrics/${post.id}`, { likes: 1 })).status).toBe(404);
  });
});
