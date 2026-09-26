import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";

vi.setConfig({ testTimeout: 30_000 });

// The demo is the first thing a prospect sees. It must not show a Live post on a
// channel mrkd cannot publish to, or money on a post that never went out.
describe("demo data and Live posts", () => {
  it("seeds Live posts only on real channels, numbers only on Live posts, and Live text is locked", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    expect((await a.b.req("POST", "/api/account/seed-demo")).status).toBe(200);

    const posts = w.db.sqlite.prepare("SELECT id, platform, status FROM posts WHERE account_id = ?").all(a.accountId) as any[];
    const live = posts.filter((p) => p.status === "published");
    expect(live.length).toBeGreaterThan(0);
    for (const p of live) expect(["telegram", "bluesky", "mastodon", "discord"]).toContain(p.platform);

    const measured = w.db.sqlite.prepare("SELECT DISTINCT post_id FROM metrics WHERE account_id = ?").all(a.accountId) as any[];
    for (const m of measured) expect(live.map((p) => p.id)).toContain(m.post_id);

    const r = await a.b.req("PATCH", `/api/studio/posts/${live[0].id}`, { body: "new words" });
    expect([r.status, r.json]).toEqual([409, expect.anything()]);
  });
});
