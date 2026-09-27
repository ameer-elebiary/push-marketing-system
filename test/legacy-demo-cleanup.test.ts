import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { testWorld } from "./helpers/app";
import { seedDemo } from "../src/demo/seed";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });

// tools/cleanup-legacy-demo.sql removes demo data that the old "Load demo data"
// button wrote into real accounts. It must take only that, never a real brand,
// and never a sample workspace.
describe("tools/cleanup-legacy-demo.sql", () => {
  it("removes the legacy demo brand from real accounts and nothing else", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    // The old behaviour: demo data inside the real account, beside a real brand.
    await seedDemo(w.env, a.accountId, a.userId);
    const real = await createBrand(w.db, a.accountId, "Acme Real");
    await insertDrafts(w.db, a.accountId, real.id, "telegram", "real goal", ["A real post"]);
    // A sample workspace, which must survive.
    const sampleId = (await a.b.req("POST", "/auth/sample")).json.accountId;

    const count = (sql: string, ...args: any[]) => (w.db.sqlite.prepare(sql).get(...args) as any).n;
    const demoPostsIn = (acct: string) => count(
      "SELECT COUNT(*) AS n FROM posts p JOIN brands b ON b.id = p.brand_id WHERE p.account_id = ? AND b.name = 'Demo — Nimbus Coffee'", acct);
    expect(demoPostsIn(a.accountId)).toBeGreaterThan(0);
    const samplePostsBefore = count("SELECT COUNT(*) AS n FROM posts WHERE account_id = ?", sampleId);
    expect(samplePostsBefore).toBeGreaterThan(0);

    w.db.sqlite.exec(readFileSync(new URL("../tools/cleanup-legacy-demo.sql", import.meta.url), "utf8"));

    expect(demoPostsIn(a.accountId)).toBe(0);
    expect(count("SELECT COUNT(*) AS n FROM brands WHERE account_id = ? AND name = 'Demo — Nimbus Coffee'", a.accountId)).toBe(0);
    expect(count("SELECT COUNT(*) AS n FROM metrics WHERE account_id = ?", a.accountId)).toBe(0);
    expect(count("SELECT COUNT(*) AS n FROM research_reports WHERE account_id = ?", a.accountId)).toBe(0);
    // The real brand and its post stay.
    expect(count("SELECT COUNT(*) AS n FROM posts WHERE brand_id = ?", real.id)).toBe(1);
    // The sample workspace is untouched.
    expect(count("SELECT COUNT(*) AS n FROM posts WHERE account_id = ?", sampleId)).toBe(samplePostsBefore);
    expect(w.db.sqlite.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
  });
});
