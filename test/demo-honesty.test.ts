import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";

vi.setConfig({ testTimeout: 30_000 });

// The demo is the first thing a prospect sees. It lives in its own read-only
// sample workspace, never in a real account, and it must not show a Live post on
// a channel mrkd cannot publish to, or money on a post that never went out.
describe("sample workspace", () => {
  it("is a separate read-only account with honest demo data, and login never lands in it", async () => {
    const w = testWorld();
    const a = await w.signup("acme");

    const open = await a.b.req("POST", "/auth/sample");
    expect(open.status).toBe(200);
    const sampleId = open.json.accountId;
    expect(sampleId).not.toBe(a.accountId);

    const me = (await a.b.req("GET", "/api/account")).json;
    expect([me.accountId, me.sample, me.role]).toEqual([sampleId, true, "viewer"]);

    // The same account on a second visit, not a second copy.
    expect((await a.b.req("POST", "/auth/sample")).json.accountId).toBe(sampleId);

    const count = (id: string) => (w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM posts WHERE account_id = ?").get(id) as any).n;
    expect(count(a.accountId)).toBe(0);

    const posts = w.db.sqlite.prepare("SELECT id, platform, status FROM posts WHERE account_id = ?").all(sampleId) as any[];
    const live = posts.filter((p) => p.status === "published");
    expect(live.length).toBeGreaterThan(0);
    for (const p of live) expect(["telegram", "bluesky", "mastodon", "discord"]).toContain(p.platform);
    const measured = w.db.sqlite.prepare("SELECT DISTINCT post_id FROM metrics WHERE account_id = ?").all(sampleId) as any[];
    for (const m of measured) expect(live.map((p) => p.id)).toContain(m.post_id);

    // Read-only: a viewer cannot change it.
    expect((await a.b.req("PATCH", `/api/studio/posts/${live[0].id}`, { body: "new words" })).status).toBe(403);
    // Even with edit rights, a Live post's words are locked.
    w.db.sqlite.prepare("UPDATE memberships SET role = 'editor' WHERE account_id = ?").run(sampleId);
    expect((await a.b.req("PATCH", `/api/studio/posts/${live[0].id}`, { body: "new words" })).status).toBe(409);

    // A fresh login lands in the real account, not the sample.
    const again = w.browser();
    expect((await again.req("POST", "/auth/login", { email: a.email, password: a.password })).status).toBe(200);
    expect((await again.req("GET", "/api/account")).json.accountId).toBe(a.accountId);
  });
});
