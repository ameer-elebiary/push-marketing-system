import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { upsertScrollMetric } from "../src/db/metrics";

// tools/cleanup-scroll-duplicates.sql removes the running-total rows old Scroll
// syncs piled up, and only where a current sc: row already holds the total.
describe("tools/cleanup-scroll-duplicates.sql", () => {
  it("drops old Scroll rows on re-synced posts and nothing else", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["p1", "p2", "p3"]);
    const idOf = (body: string) => (w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ? AND body = ?").get(a.accountId, body) as any).id;
    const [p1, p2, p3] = ["p1", "p2", "p3"].map(idOf);
    const push = w.db.sqlite.prepare("INSERT INTO scroll_pushes (id, account_id, post_id, scroll_post_id, created_at) VALUES (?,?,?,?,?)");
    push.run("sp1", a.accountId, p1, "s1", 1);
    push.run("sp2", a.accountId, p2, "s2", 1);
    const row = w.db.sqlite.prepare("INSERT INTO metrics (id, account_id, post_id, revenue_cents, likes, recorded_at) VALUES (?,?,?,?,?,1)");
    // Three old syncs of a running total on p1, then one sync since the fix.
    row.run("old1", a.accountId, p1, 1000, 0); row.run("old2", a.accountId, p1, 2000, 0); row.run("old3", a.accountId, p1, 3000, 0);
    await upsertScrollMetric(w.db, a.accountId, p1, { revenue_cents: 3000 });
    row.run("so:x", a.accountId, p1, 500, 0);        // a store sale: stays
    row.run("liked", a.accountId, p1, 0, 7);         // hand-entered engagement: stays
    row.run("old4", a.accountId, p2, 900, 0);        // no sc: row yet: stays
    row.run("hand", a.accountId, p3, 400, 0);        // not a Scroll post: stays

    w.db.sqlite.exec(readFileSync(new URL("../tools/cleanup-scroll-duplicates.sql", import.meta.url), "utf8"));

    const ids = (w.db.sqlite.prepare("SELECT id FROM metrics WHERE account_id = ?").all(a.accountId) as any[]).map((r) => r.id).sort();
    expect(ids).toEqual(["hand", "liked", "old4", "sc:" + p1, "so:x"].sort());
    const rev = (w.db.sqlite.prepare("SELECT SUM(revenue_cents) AS c FROM metrics WHERE post_id = ?").get(p1) as any).c;
    expect(rev).toBe(3500);
  });
});
