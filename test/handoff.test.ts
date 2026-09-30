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
    expect(HANDOFF_PLATFORMS).toEqual(["instagram", "linkedin", "tiktok", "facebook", "x", "threads", "whatsapp"]);
    expect(handoffOpenUrl("whatsapp", "Eid offer")).toBe("https://wa.me/?text=Eid%20offer");
    expect(isHandoff("telegram")).toBe(false);
    // The Studio no longer keeps its own list: each post says whether a person posts it.
    const page = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    expect(page).not.toContain("var __handoff=");
    expect(page).toContain("p.needs_hand && (p.status==='approved'");
    expect(page).toContain("p.status==='published'||p.needs_hand||__autoPost.indexOf(p.platform)<0");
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
    expect(await markHandoffNotified(w.db, post.id, 1000, 2000)).toBe(true);
    // A second, overlapping sweep does not get to remind again.
    expect(await markHandoffNotified(w.db, post.id, 1000, 2000)).toBe(false);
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
    vi.stubGlobal("fetch", (async (u: any, init: any) => { expect(String(u)).toBe("https://api.resend.com/emails/batch"); sent.push(...JSON.parse(init.body)); return Response.json({ data: [] }); }) as any);
    Object.assign(w.env, { RESEND_API_KEY: "re_test", EMAIL_FROM: "mrkd <hi@mrkd.test>" });
    await setNotifyPrefs(w.db, a.accountId, b.userId, { post_reminders: false });

    expect(await emailHandoffDue(w.env, post, "New beans are in", "New beans are in https://mrkd.test/l/Abc2Def3")).toBe(1);
    expect(sent.map((m) => m.to[0])).toEqual([a.email]);
    expect(sent[0].subject).toBe("Time to post on Instagram");
    expect(sent[0].html).toContain(`/app#post-${post.id}`);
    expect(sent[0].html).toContain("ready to copy");
    expect(sent[0].text).toContain("https://mrkd.test/l/Abc2Def3");
    vi.unstubAllGlobals();

    // The link turns off post reminders only.
    const link = await unsubscribeUrl("https://app.test", w.env.CREDENTIALS_KEY, "reminders", a.accountId, a.userId);
    const claim = await verifyUnsubscribeToken(w.env.CREDENTIALS_KEY, link!.split("/unsubscribe/")[1]);
    expect(claim).toMatchObject({ kind: "reminders" });
    await setNotifyPrefs(w.db, a.accountId, a.userId, { post_reminders: false });
    expect(await getNotifyPrefs(w.db, a.accountId, a.userId)).toEqual({ approval_digest: true, weekly_digest: true, post_reminders: false, decision_emails: true });
  });
});

describe("review fixes", () => {
  it("a reschedule between listing and reminding wins: no reminder for the old time", async () => {
    const { w, a, post } = await world();
    await schedulePost(w.db, a.accountId, post.id, 1000);
    const listed = (await listDuePosts(w.db, 2000))[0] as any;
    await schedulePost(w.db, a.accountId, post.id, 50_000);
    expect(await markHandoffNotified(w.db, listed.id, listed.scheduled_at, 2100)).toBe(false);
    expect((await listDuePosts(w.db, 60_000)).map((p: any) => p.id)).toEqual([post.id]);
  });

  it("a connected LinkedIn post is not handed over, and an expired sign-in is", async () => {
    const { encryptSecret } = await import("../src/crypto/secrets");
    const { upsertConnection } = await import("../src/db/connections");
    const { needsHand } = await import("../src/publish/connector");
    const { w, a, post } = await world("linkedin");
    // Not signed in: a person posts it.
    expect((await a.b.req("GET", "/api/studio/posts")).json.posts[0].needs_hand).toBe(true);
    const save = async (expiresAt: number) => upsertConnection(w.db, a.accountId, "linkedin",
      await encryptSecret(JSON.stringify({ accessToken: "t", personUrn: "urn:li:person:1", expiresAt }), w.env.CREDENTIALS_KEY));
    await save(Date.now() + 86_400_000);
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/handoff`);
    expect(r.status).toBe(409);
    expect(r.json.error).toContain("connected");
    const handFlag = async () => (await a.b.req("GET", "/api/studio/posts")).json.posts.find((p: any) => p.id === post.id).needs_hand;
    expect(await handFlag()).toBe(false);
    await save(Date.now() - 1000);
    expect(await handFlag()).toBe(true);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/handoff`)).status).toBe(200);
    expect(needsHand("linkedin", { creds: { expiresAt: 5 } }, 10)).toBe(true);
    expect(needsHand("linkedin", { creds: { expiresAt: 50 } }, 10)).toBe(false);
  });

  it("a post is published once: the first record stands", async () => {
    const { markPublished, markPublishedById } = await import("../src/db/posts");
    const { w, a, post } = await world();
    expect(await markPublished(w.db, a.accountId, post.id, 1, "https://first")).toBe(true);
    expect(await markPublishedById(w.db, post.id, 2, "second")).toBe(false);
    expect(w.db.sqlite.prepare("SELECT external_id, published_at FROM posts WHERE id = ?").get(post.id)).toEqual({ external_id: "https://first", published_at: 1 });
  });
});

describe("calendar", () => {
  it("marks the posts a person posts", async () => {
    const { w, a, post } = await world();
    await schedulePost(w.db, a.accountId, post.id, Date.now() + 60_000);
    const brand = w.db.sqlite.prepare("SELECT id FROM brands WHERE account_id = ?").get(a.accountId) as any;
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["tg"]);
    const tg = w.db.sqlite.prepare("SELECT id FROM posts WHERE platform = 'telegram'").get() as any;
    await schedulePost(w.db, a.accountId, tg.id, Date.now() + 60_000);
    const items = (await a.b.req("GET", "/api/studio/calendar")).json.items;
    expect(Object.fromEntries(items.map((i: any) => [i.platform, i.hand]))).toEqual({ instagram: true, telegram: false });
  });
});

describe("who posts it", () => {
  it("an assignee is the only one reminded, and may post it as an editor", async () => {
    const { w, a, post } = await world();
    const ed = await w.signup("ed");
    w.addSeat(ed.userId, a.accountId, "editor");
    const vic = await w.signup("vic");
    w.addSeat(vic.userId, a.accountId, "viewer");
    const put = (userId: string | null) => a.b.req("PUT", `/api/studio/posts/${post.id}/assignee`, { userId });
    expect((await put(vic.userId)).status).toBe(400);
    expect((await put("stranger")).status).toBe(400);
    expect((await put(ed.userId)).json).toEqual({ ok: true, assignee_id: ed.userId });

    await schedulePost(w.db, a.accountId, post.id, 1000);
    const fresh = w.db.sqlite.prepare("SELECT * FROM posts WHERE id = ?").get(post.id) as any;
    await notifyHandoffDue(w.db, fresh, "Time to post on Instagram", "x");
    const who = (w.db.sqlite.prepare("SELECT user_id FROM notifications WHERE kind = 'post.handoff_due'").all() as any[]).map((r) => r.user_id);
    expect(who).toEqual([ed.userId]);

    // The editor it is assigned to may post it; another editor may not.
    await ed.b.req("POST", "/auth/switch", { accountId: a.accountId });
    expect((await ed.b.req("POST", `/api/studio/posts/${post.id}/handoff`)).status).toBe(200);
    await put(null);
    expect((await ed.b.req("POST", `/api/studio/posts/${post.id}/handoff`)).status).toBe(403);
    await put(ed.userId);
    expect((await ed.b.req("POST", `/api/studio/posts/${post.id}/posted`, {})).status).toBe(200);
  });
});

describe("instagram hashtags", () => {
  it("warns when a caption has more than 30", async () => {
    const { w, a, post } = await world();
    const many = "Beans " + Array.from({ length: 31 }, (_, i) => `#tag${i}`).join(" ");
    w.db.sqlite.prepare("UPDATE posts SET body = ? WHERE id = ?").run(many, post.id);
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/schedule`, { when: Date.now() + 3_600_000 });
    expect(r.status).toBe(200);
    expect(r.json.warnings.join(" ")).toContain("Instagram allows 30 hashtags and this has 31");
  });
});

describe("who posts it: review fixes", () => {
  it("only approvers assign, an editor never posts an unapproved post, and a demoted assignee falls back", async () => {
    const { w, a, post } = await world();
    const ed = await w.signup("ed");
    w.addSeat(ed.userId, a.accountId, "editor");
    await ed.b.req("POST", "/auth/switch", { accountId: a.accountId });
    // An editor cannot hand themselves a post.
    expect((await ed.b.req("PUT", `/api/studio/posts/${post.id}/assignee`, { userId: ed.userId })).status).toBe(403);

    // Approval off, post a draft, assigned by an approver: the editor still cannot post it.
    w.db.sqlite.prepare("UPDATE settings SET social_requires_approval = 0 WHERE account_id = ?").run(a.accountId);
    w.db.sqlite.prepare("UPDATE posts SET status = 'draft' WHERE id = ?").run(post.id);
    expect((await a.b.req("PUT", `/api/studio/posts/${post.id}/assignee`, { userId: ed.userId })).status).toBe(200);
    expect((await ed.b.req("POST", `/api/studio/posts/${post.id}/posted`, {})).status).toBe(409);
    // The assignee was told.
    expect((w.db.sqlite.prepare("SELECT title FROM notifications WHERE user_id = ? AND kind = 'post.assigned'").get(ed.userId) as any).title).toBe("You post this on Instagram");

    // Their Today list shows only what is theirs.
    w.db.sqlite.prepare("UPDATE posts SET status = 'scheduled', scheduled_at = 1, handoff_notified_at = 2 WHERE id = ?").run(post.id);
    expect((await ed.b.req("GET", "/api/studio/today")).json.hand.map((p: any) => p.id)).toEqual([post.id]);

    // Demoted to viewer: the reminder goes to approvers instead.
    w.db.sqlite.prepare("UPDATE memberships SET role = 'viewer' WHERE user_id = ? AND account_id = ?").run(ed.userId, a.accountId);
    w.db.sqlite.prepare("DELETE FROM notifications").run();
    const fresh = w.db.sqlite.prepare("SELECT * FROM posts WHERE id = ?").get(post.id) as any;
    await notifyHandoffDue(w.db, fresh, "Time", "x");
    expect((w.db.sqlite.prepare("SELECT user_id FROM notifications").all() as any[]).map((r) => r.user_id)).toEqual([a.userId]);
  });
});
