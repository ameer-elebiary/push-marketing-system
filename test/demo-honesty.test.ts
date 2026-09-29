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
    // Live only where mrkd posts, or where a person posts by hand; a hand-posted
    // post claims no revenue (that could only come from a store).
    for (const p of live) expect(["telegram", "bluesky", "mastodon", "discord", "instagram"]).toContain(p.platform);
    const measured = w.db.sqlite.prepare("SELECT post_id, SUM(revenue_cents) AS rev FROM metrics WHERE account_id = ? GROUP BY post_id").all(sampleId) as any[];
    for (const m of measured) expect(live.map((p) => p.id)).toContain(m.post_id);
    const handLive = live.filter((p) => p.platform === "instagram").map((p) => p.id);
    expect(handLive.length).toBe(1);
    for (const m of measured) if (handLive.includes(m.post_id)) expect(m.rev).toBe(0);
    expect(posts.some((p) => p.platform === "instagram" && p.status === "scheduled")).toBe(true);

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

describe("a sample seat never keeps a person alive", () => {
  const sampleOf = (w: ReturnType<typeof testWorld>, userId: string) =>
    w.db.sqlite.prepare("SELECT id FROM accounts WHERE sample_user_id = ?").get(userId) as any;
  const userExists = (w: ReturnType<typeof testWorld>, userId: string) =>
    !!w.db.sqlite.prepare("SELECT 1 FROM users WHERE id = ?").get(userId);

  it("deleting your only account deletes your login and your sample", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    await a.b.req("POST", "/auth/sample");
    const sampleId = sampleOf(w, a.userId).id;
    // Back in the real account (the delete must name the account you are in).
    w.db.sqlite.prepare("UPDATE sessions SET account_id = ? WHERE user_id = ?").run(a.accountId, a.userId);
    expect((await a.b.req("DELETE", "/api/account", { accountId: a.accountId })).status).toBe(200);
    expect(userExists(w, a.userId)).toBe(false);
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM accounts WHERE id = ?").get(sampleId)).toEqual({ n: 0 });
    expect((w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM posts WHERE account_id = ?").get(sampleId) as any).n).toBe(0);
    const again = w.browser();
    expect((await again.req("POST", "/auth/login", { email: a.email, password: a.password })).status).toBe(401);
  });

  it("a member removed from their last real account goes, sample and all", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");
    w.addSeat(x.userId, a.accountId, "editor");
    // xavier's own account goes; the seat in acme and a sample remain.
    w.db.sqlite.prepare("UPDATE sessions SET account_id = ? WHERE user_id = ?").run(x.accountId, x.userId);
    await x.b.req("POST", "/auth/sample");
    w.db.sqlite.prepare("UPDATE sessions SET account_id = ? WHERE user_id = ?").run(x.accountId, x.userId);
    expect((await x.b.req("DELETE", "/api/account", { accountId: x.accountId })).status).toBe(200);
    expect(userExists(w, x.userId)).toBe(true);
    expect(sampleOf(w, x.userId)).toBeTruthy();
    expect((await a.b.req("DELETE", `/api/team/${x.userId}`)).status).toBe(200);
    expect(userExists(w, x.userId)).toBe(false);
    expect(sampleOf(w, x.userId)).toBeUndefined();
  });

  it("parallel requests build one sample, not several", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const rs = await Promise.all([1, 2, 3].map(() => a.b.req("POST", "/auth/sample")));
    expect(rs.some((r) => r.status === 200)).toBe(true);
    for (const r of rs) expect([200, 409]).toContain(r.status);
    expect((w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM accounts WHERE is_sample = 1").get() as any).n).toBe(1);
  });

  it("/auth/switch will not enter a sample", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const sampleId = (await a.b.req("POST", "/auth/sample")).json.accountId;
    expect((await a.b.req("POST", "/auth/switch", { accountId: sampleId })).status).toBe(404);
  });
});
