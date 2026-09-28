import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts, listDuePosts, markHandoffNotified, schedulePost } from "../src/db/posts";
import { notifyHandoffDue } from "../src/db/notifications";
import { HANDOFF_PLATFORMS, handoffOpenUrl, isHandoff } from "../src/publish/connector";

vi.setConfig({ testTimeout: 30_000 });

// Instagram, TikTok, LinkedIn, Facebook, X and Threads need the platform's app
// review before mrkd can post to them. Until then a person posts them: mrkd
// schedules, reminds, hands over the final words, and records the result.
async function world(platform = "instagram") {
  const w = testWorld();
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, platform, "g", ["New beans are in https://shop.example/beans"]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  // Approval is on by default; this post has been through it.
  w.db.sqlite.prepare("UPDATE posts SET status = 'approved' WHERE id = ?").run(post.id);
  return { w, a, post };
}

describe("hand-posted channels", () => {
  it("are the review-gated channels, and the Studio script agrees", () => {
    expect(HANDOFF_PLATFORMS).toEqual(["instagram", "linkedin", "tiktok", "facebook", "x", "threads"]);
    expect(isHandoff("telegram")).toBe(false);
    const page = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    const literal = /var __handoff=\[([^\]]*)\]/.exec(page)![1].split(",").map((s) => s.trim().replace(/'/g, ""));
    expect(literal).toEqual(HANDOFF_PLATFORMS);
    expect(handoffOpenUrl("x", "a b")).toBe("https://x.com/intent/post?text=a%20b");
    expect(handoffOpenUrl("instagram", "x")).toBe("https://www.instagram.com/");
  });

  it("can be scheduled without a connection", async () => {
    const { a, post } = await world();
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/schedule`, { when: Date.now() + 3_600_000 });
    expect(r.status).toBe(200);
  });

  it("fall due once: the team is told, then the scheduler leaves the post alone", async () => {
    const { w, a, post } = await world();
    await schedulePost(w.db, a.accountId, post.id, 1000);
    expect((await listDuePosts(w.db, 2000)).map((p: any) => p.id)).toEqual([post.id]);
    const fresh = w.db.sqlite.prepare("SELECT * FROM posts WHERE id = ?").get(post.id) as any;
    await notifyHandoffDue(w.db, fresh, "Time to post on Instagram", "New beans");
    await notifyHandoffDue(w.db, fresh, "Time to post on Instagram", "New beans");
    await markHandoffNotified(w.db, post.id, 2000);
    expect(await listDuePosts(w.db, 3000)).toEqual([]);
    const n = w.db.sqlite.prepare("SELECT kind, entity_id FROM notifications WHERE account_id = ? AND user_id = ?").all(a.accountId, a.userId);
    expect(n).toEqual([{ kind: "post.handoff_due", entity_id: post.id }]);
    // Moving it to another time brings the reminder back.
    await schedulePost(w.db, a.accountId, post.id, 2500);
    expect((await listDuePosts(w.db, 3000)).map((p: any) => p.id)).toEqual([post.id]);
  });

  it("hands over the final words, then records the post as published", async () => {
    const { w, a, post } = await world("x");
    const h = await a.b.req("POST", `/api/studio/posts/${post.id}/handoff`);
    expect(h.status).toBe(200);
    expect(h.json).toMatchObject({ platform: "x", name: "X", media: null });
    expect(h.json.body).toContain("New beans are in");
    expect(h.json.openUrl).toBe("https://x.com/intent/post?text=" + encodeURIComponent(h.json.body));

    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/posted`, { url: "javascript:alert(1)" })).status).toBe(400);
    const done = await a.b.req("POST", `/api/studio/posts/${post.id}/posted`, { url: "https://x.com/acme/status/1" });
    expect(done.status).toBe(200);
    const row = w.db.sqlite.prepare("SELECT status, external_id, published_at FROM posts WHERE id = ?").get(post.id) as any;
    expect([row.status, row.external_id, row.published_at > 0]).toEqual(["published", "https://x.com/acme/status/1", true]);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/posted`, {})).status).toBe(409);
    const audit = w.db.sqlite.prepare("SELECT summary FROM audit_log WHERE entity_id = ? AND action = 'post.published'").get(post.id) as any;
    expect(audit.summary).toBe("Posted to X by hand");
  });

  it("keeps the approval gate, and refuses channels mrkd posts to itself", async () => {
    const { w, a, post } = await world();
    w.db.sqlite.prepare("UPDATE posts SET status = 'draft' WHERE id = ?").run(post.id);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/handoff`)).status).toBe(409);
    const brand = w.db.sqlite.prepare("SELECT id FROM brands WHERE account_id = ?").get(a.accountId) as any;
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["tg"]);
    const tg = w.db.sqlite.prepare("SELECT id FROM posts WHERE platform = 'telegram'").get() as any;
    const r = await a.b.req("POST", `/api/studio/posts/${tg.id}/handoff`);
    expect(r.status).toBe(409);
    expect(r.json.error).toContain("Publish now");
  });
});

describe("post reminder emails", () => {
  it("email approvers who have not turned them off, with their own unsubscribe", async () => {
    const { emailHandoffDue } = await import("../src/notify/handoff");
    const { setNotifyPrefs, getNotifyPrefs } = await import("../src/db/notifications");
    const { unsubscribeUrl, verifyUnsubscribeToken } = await import("../src/notify/unsubscribe");
    const { w, a, post } = await world();
    const b = await w.signup("bea");
    w.addSeat(b.userId, a.accountId, "approver");
    const ed = await w.signup("ed");
    w.addSeat(ed.userId, a.accountId, "editor");
    const sent: any[] = [];
    vi.stubGlobal("fetch", (async (_u: any, init: any) => { sent.push(JSON.parse(init.body)); return Response.json({ id: "e1" }); }) as any);
    Object.assign(w.env, { RESEND_API_KEY: "re_test", EMAIL_FROM: "mrkd <hi@mrkd.test>" });
    await setNotifyPrefs(w.db, a.accountId, b.userId, { post_reminders: false });

    expect(await emailHandoffDue(w.env, post, "New beans are in")).toBe(1);
    expect(sent.map((m) => m.to[0])).toEqual([a.email]);
    expect(sent[0].subject).toBe("Time to post on Instagram");
    expect(sent[0].html).toContain(`/app#post-${post.id}`);
    vi.unstubAllGlobals();

    // The link turns off post reminders only.
    const link = await unsubscribeUrl("https://app.test", w.env.CREDENTIALS_KEY, "reminders", a.accountId, a.userId);
    const claim = await verifyUnsubscribeToken(w.env.CREDENTIALS_KEY, link!.split("/unsubscribe/")[1]);
    expect(claim).toMatchObject({ kind: "reminders" });
    await setNotifyPrefs(w.db, a.accountId, a.userId, { post_reminders: false });
    expect(await getNotifyPrefs(w.db, a.accountId, a.userId)).toEqual({ approval_digest: true, weekly_digest: true, post_reminders: false });
  });
});
