import { describe, it, expect, vi, afterEach } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { runWeeklyDigest } from "../src/digest/weekly";

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => vi.unstubAllGlobals());

describe("weekly digest", () => {
  it("tells the owner what is waiting on the team", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    const now = Date.now();
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["due"]);
    await insertDrafts(w.db, a.accountId, brand.id, "x", "g", ["out"]);
    w.db.sqlite.prepare("UPDATE posts SET status='scheduled', scheduled_at=?, handoff_notified_at=? WHERE body='due'").run(now - 1000, now);
    w.db.sqlite.prepare("UPDATE posts SET status='published', published_at=? WHERE body='out'").run(now - 4 * 86_400_000);
    const sent: any[] = [];
    vi.stubGlobal("fetch", (async (_u: any, init: any) => { sent.push(JSON.parse(init.body)); return Response.json({ id: "e" }); }) as any);
    Object.assign(w.env, { RESEND_API_KEY: "re_test", EMAIL_FROM: "mrkd <hi@mrkd.test>" });
    await runWeeklyDigest(w.env, "https://app.test");
    expect(sent).toHaveLength(1);
    expect(sent[0].html).toContain("1 post is due and still to be posted by hand.");
    expect(sent[0].html).toContain("1 published post has no results yet");
    expect(sent[0].text).toContain("1 to post by hand. 1 without results.");
  });
});
