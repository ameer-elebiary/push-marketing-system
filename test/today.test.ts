import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });
const DAY = 86_400_000;

// The Studio's Today strip: what needs a person now.
describe("GET /api/studio/today", () => {
  it("lists hand posts, failures, reviews and missing results, by role", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    const mk = async (platform: string, body: string, set: string, ...args: any[]) => {
      await insertDrafts(w.db, a.accountId, brand.id, platform, "g", [body]);
      const id = (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = ?").get(body) as any).id;
      w.db.sqlite.prepare(`UPDATE posts SET ${set} WHERE id = ?`).run(...args, id);
      return id;
    };
    const now = Date.now();
    const hand = await mk("instagram", "Weekend beans are here", "status = 'scheduled', scheduled_at = ?, handoff_notified_at = ?", now - 1000, now);
    await mk("instagram", "Later this week", "status = 'scheduled', scheduled_at = ?", now + DAY);
    const failed = await mk("telegram", "Broken bot", "status = 'failed', publish_failed_at = ?", now);
    await mk("telegram", "Please review", "status = 'pending_review'");
    await mk("x", "Out four days, no numbers", "status = 'published', published_at = ?", now - 4 * DAY);
    await mk("bluesky", "Bluesky syncs itself", "status = 'published', published_at = ?", now - 4 * DAY);

    const t = (await a.b.req("GET", "/api/studio/today")).json;
    expect(t.hand).toEqual([{ id: hand, platform: "instagram", snippet: "Weekend beans are here", due_at: now - 1000, assignee_id: null }]);
    expect(t.hand_count).toBe(1);
    expect(t.failed.map((p: any) => p.id)).toEqual([failed]);
    expect([t.review, t.results]).toEqual([1, 1]);

    // A viewer is shown nothing to act on: no reviews, no results, and no
    // hand posts, since none are assigned to them.
    const v = await w.signup("vic");
    w.addSeat(v.userId, a.accountId, "viewer");
    await v.b.req("POST", "/auth/switch", { accountId: a.accountId });
    const tv = (await v.b.req("GET", "/api/studio/today")).json;
    expect([tv.review, tv.results, tv.hand.length]).toEqual([0, 0, 0]);
  });
});
