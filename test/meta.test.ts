import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { Hono } from "hono";
import { testWorld } from "./helpers/app";
import {
  META_GRAPH_VERSION, facebookPublish, instagramPublish, metaAuthUrl, metaConnect, metaFailure,
  fetchFacebookStats, fetchInstagramStats, verifyMeta,
} from "../src/publish/channels/meta";
import { readLinkedinState, readMetaState, signLinkedinState, signMetaState } from "../src/routes/connections";
import { needsHand, publishToChannel } from "../src/publish/connector";
import { resolveConnection } from "../src/publish/resolve";
import { encryptSecret } from "../src/crypto/secrets";
import { upsertConnection } from "../src/db/connections";
import { lapseMetaConnection } from "../src/notify/meta-expiry";
import { checkMediaLink, mediaLinkRoutes, signedMediaUrl, MEDIA_LINK_TTL_MS } from "../src/mw/media-link";
import { runMetricsSync } from "../src/measure/sync";
import { checkSchedulable } from "../src/publish/publishable";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => vi.unstubAllGlobals());

const G = `https://graph.facebook.com/${META_GRAPH_VERSION}`;
const creds = { pageId: "111", pageName: "Nimbus Coffee", pageToken: "PT", igUserId: "999", igUsername: "nimbus", expiresAt: 0 };
type Call = { url: string; init: any };
function fake(responses: ((c: Call) => Response)[]) {
  const calls: Call[] = [];
  const f = (async (url: any, init: any) => { const c = { url: String(url), init }; calls.push(c); return responses[calls.length - 1](c); }) as any;
  return { f, calls };
}
const never = (async () => { throw new Error("must not be called"); }) as any;
const err = (status: number, code: number, extra = {}) => () => Response.json({ error: { message: "nope", code, ...extra } }, { status });
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const metaEnv = (w) => Object.assign(w.env, { META_APP_ID: "app", META_APP_SECRET: "sec" });

describe("sign-in state", () => {
  it("is bound to who started it, short-lived, and not interchangeable with LinkedIn's", async () => {
    const s = await signMetaState("k", "acct", "user", 1000);
    expect(await readMetaState("k", s, 2000)).toEqual({ accountId: "acct", userId: "user" });
    expect(await readMetaState("other", s, 2000)).toBeNull();
    expect(await readMetaState("k", s.replace("acct", "evil"), 2000)).toBeNull();
    expect(await readMetaState("k", s.slice(0, -2) + "xx", 2000)).toBeNull();
    expect(await readMetaState("k", s, 1000 + 11 * 60_000)).toBeNull();
    expect(await readMetaState("k", await signLinkedinState("k", "acct", "user", 1000), 2000)).toBeNull();
    expect(await readLinkedinState("k", s, 2000)).toBeNull();
  });
  it("asks for the permissions, or a Login for Business configuration", () => {
    const u = new URL(metaAuthUrl("app", "https://app.test/cb", "st"));
    expect(u.origin + u.pathname).toBe(`https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth`);
    expect(u.searchParams.get("scope")).toContain("instagram_content_publish");
    const cfg = new URL(metaAuthUrl("app", "https://app.test/cb", "st", "cfg1"));
    expect(cfg.searchParams.get("config_id")).toBe("cfg1");
    expect(cfg.searchParams.get("scope")).toBeNull();
  });
});

describe("metaConnect", () => {
  it("swaps the code for a long-lived token and lists the Pages with their Instagram accounts", async () => {
    const { f, calls } = fake([
      () => Response.json({ access_token: "short" }),
      () => Response.json({ access_token: "long", expires_in: 5183944 }),
      () => Response.json({ data: [
        { id: "111", name: "Nimbus Coffee", access_token: "PT1", instagram_business_account: { id: "999", username: "nimbus" } },
        { id: "222", name: "Side Page", access_token: "PT2" },
      ] }),
    ]);
    const r = await metaConnect({ appId: "app", appSecret: "sec", redirectUri: "https://app.test/cb", code: "C" }, f);
    expect(r).toEqual({ ok: true, pages: [
      { id: "111", name: "Nimbus Coffee", accessToken: "PT1", igUserId: "999", igUsername: "nimbus" },
      { id: "222", name: "Side Page", accessToken: "PT2", igUserId: null, igUsername: null },
    ] });
    expect(calls[0].url).toContain("code=C");
    expect(calls[1].url).toContain("grant_type=fb_exchange_token");
    expect(calls[1].url).toContain("fb_exchange_token=short");
    expect(calls[2].url).toContain(`${G}/me/accounts`);
    expect(calls[2].init.headers.authorization).toBe("Bearer long");
  });
  it("says so when Facebook refuses the code", async () => {
    const { f } = fake([err(400, 100)]);
    expect(await metaConnect({ appId: "a", appSecret: "s", redirectUri: "r", code: "bad" }, f)).toMatchObject({ ok: false });
  });
});

describe("facebookPublish", () => {
  it("posts text to the Page feed, with the first link as the link", async () => {
    const { f, calls } = fake([() => Response.json({ id: "111_5" })]);
    const r = await facebookPublish(creds, { body: "New beans https://nimbus.example/beans today" }, f);
    expect(r).toEqual({ ok: true, externalId: "111_5" });
    expect(calls[0].url).toBe(`${G}/111/feed`);
    expect(calls[0].init.headers.authorization).toBe("Bearer PT");
    expect(JSON.parse(calls[0].init.body)).toEqual({ message: "New beans https://nimbus.example/beans today", link: "https://nimbus.example/beans" });
  });
  it("posts a photo with the copy as its caption", async () => {
    const { f, calls } = fake([() => Response.json({ id: "photo1", post_id: "111_6" })]);
    const media = { kind: "image", bytes: JPEG, contentType: "image/jpeg", alt: null } as any;
    const r = await facebookPublish(creds, { body: "Hi" }, f, media);
    expect(r).toEqual({ ok: true, externalId: "111_6" });
    expect(calls[0].url).toBe(`${G}/111/photos`);
    const form = calls[0].init.body as FormData;
    expect(form.get("caption")).toBe("Hi");
    expect(form.get("source")).toBeInstanceOf(Blob);
  });
  it("refuses a post with video, before calling Facebook", async () => {
    const r = await facebookPublish(creds, { body: "x", video_key: "a/v.mp4" }, never);
    expect(r).toMatchObject({ ok: false, permanent: true });
    expect(r.error).toMatch(/video/);
  });
});

describe("instagramPublish", () => {
  const media = { kind: "image", bytes: JPEG, contentType: "image/jpeg", alt: "A cup", url: "https://app.test/ml/1/s/a/p.jpg" } as any;
  const post = { body: "Fresh #coffee", image_key: "a/p.jpg" };
  it("creates a container, waits for it, then publishes", async () => {
    const { f, calls } = fake([
      () => Response.json({ id: "C1" }),
      () => Response.json({ status_code: "IN_PROGRESS" }),
      () => Response.json({ status_code: "FINISHED" }),
      () => Response.json({ id: "M1" }),
    ]);
    const sleeps: number[] = [];
    const r = await instagramPublish(creds, post, f, media, { sleep: async (ms) => sleeps.push(ms) });
    expect(r).toEqual({ ok: true, externalId: "M1" });
    expect(calls[0].url).toBe(`${G}/999/media`);
    expect(JSON.parse(calls[0].init.body)).toEqual({ image_url: media.url, caption: "Fresh #coffee", alt_text: "A cup" });
    expect(calls[1].url).toBe(`${G}/C1?fields=status_code`);
    expect(calls[3].url).toBe(`${G}/999/media_publish`);
    expect(JSON.parse(calls[3].init.body)).toEqual({ creation_id: "C1" });
    expect(sleeps).toEqual([2000]);
  });
  it("retries later when the container is still processing; gives up on ERROR", async () => {
    const busy = fake([() => Response.json({ id: "C1" }), ...Array(4).fill(() => Response.json({ status_code: "IN_PROGRESS" }))]);
    const r1 = await instagramPublish(creds, post, busy.f, media, { sleep: async () => {} });
    expect(r1.ok).toBe(false);
    expect(r1.permanent).toBeUndefined();
    const bad = fake([() => Response.json({ id: "C1" }), () => Response.json({ status_code: "ERROR" })]);
    expect(await instagramPublish(creds, post, bad.f, media, { sleep: async () => {} })).toMatchObject({ ok: false, permanent: true });
  });
  it("refuses what Instagram cannot take, without calling it", async () => {
    const png = { ...media, contentType: "image/png" };
    expect((await instagramPublish(creds, post, never, png)).error).toMatch(/JPEG/);
    expect((await instagramPublish(creds, { body: "x" }, never, null)).error).toMatch(/needs an image/);
    expect((await instagramPublish(creds, { ...post, video_key: "a/v.mp4" }, never, media)).error).toMatch(/video/);
    expect((await instagramPublish(creds, post, never, { ...media, url: undefined })).permanent).toBe(true);
  });
});

describe("Graph errors", () => {
  it("auth and permission errors are permanent and ask for a reconnect; throttling retries", async () => {
    for (const [status, code] of [[401, 190], [400, 10], [403, 200], [400, 102]]) {
      expect(metaFailure(status, { error: { code } }, "Facebook"), `${code}`).toMatchObject({ ok: false, permanent: true, reconnect: true });
    }
    for (const [status, code] of [[400, 4], [400, 17], [400, 32], [400, 613], [500, 2], [400, 368], [400, 9]]) {
      const f = metaFailure(status, { error: { code } }, "Instagram");
      expect(f.permanent, `${code}`).toBeUndefined();
      expect(f.reconnect, `${code}`).toBeUndefined();
    }
    expect(metaFailure(400, { error: { code: 100, message: "bad aspect" } }, "Instagram")).toEqual({ ok: false, error: "instagram 400: bad aspect", permanent: true });
    expect(metaFailure(503, null, "Facebook")).toEqual({ ok: false, error: "facebook 503" });
  });
  it("a publish refused for auth says reconnect", async () => {
    const { f } = fake([err(401, 190)]);
    const r = await facebookPublish(creds, { body: "x" }, f);
    expect(r).toMatchObject({ ok: false, permanent: true, reconnect: true });
    expect(r.error).toMatch(/reconnect/);
    const { f: f2 } = fake([err(400, 4)]);
    expect(await instagramPublish(creds, { body: "x", image_key: "k" }, f2, { kind: "image", bytes: JPEG, contentType: "image/jpeg", alt: null, url: "u" } as any))
      .toMatchObject({ ok: false });
  });
  it("a lapsed connection is not tried", async () => {
    expect(await facebookPublish({ ...creds, expiresAt: 1 }, { body: "x" }, never)).toMatchObject({ ok: false, permanent: true });
  });
  it("Check reads the Page, posting nothing", async () => {
    const { f, calls } = fake([() => Response.json({ name: "Nimbus Coffee", instagram_business_account: { id: "999", username: "nimbus" } })]);
    expect(await verifyMeta("instagram", creds, f)).toEqual({ ok: true, detail: "posting to @nimbus" });
    expect(calls[0].init?.method).toBeUndefined();
    const { f: f2 } = fake([() => Response.json({ name: "Nimbus Coffee" })]);
    expect((await verifyMeta("instagram", creds, f2)).ok).toBe(false);
  });
});

describe("signed media links", () => {
  const SECRET = "secret";
  const app = new Hono();
  app.route("/", mediaLinkRoutes);
  const bucket = { async get(k: string) { return k === "acct/p1.jpg" ? { body: JPEG, size: JPEG.length, httpMetadata: { contentType: "image/jpeg" } } : null; } };
  const env = { CREDENTIALS_KEY: SECRET, MEDIA: bucket } as any;
  const get = (url: string) => app.request(url, {}, env);

  it("serves exactly that file for an hour, with the safe media headers", async () => {
    const url = await signedMediaUrl(SECRET, "https://app.test/", "acct/p1.jpg");
    expect(url).toMatch(/^https:\/\/app\.test\/ml\/\d+\/[\w-]+\/acct\/p1\.jpg$/);
    const res = await get(url);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/jpeg");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("content-security-policy")).toContain("sandbox");
  });
  it("refuses an expired, tampered or re-pointed link", async () => {
    const old = await signedMediaUrl(SECRET, "https://app.test", "acct/p1.jpg", Date.now() - MEDIA_LINK_TTL_MS - 1000);
    expect((await get(old)).status).toBe(404);
    const url = await signedMediaUrl(SECRET, "https://app.test", "acct/p1.jpg");
    const [, , , , exp, sig] = url.split("/");
    expect((await get(url.replace(sig, sig.slice(0, -2) + (sig.endsWith("AA") ? "BB" : "AA")))).status).toBe(404);
    expect((await get(url.replace(`/${exp}/`, `/${Number(exp) + 1000}/`))).status).toBe(404);
    expect((await get(url.replace("acct/p1.jpg", "acct/other.jpg"))).status).toBe(404);
    expect((await get(url.replace("acct/p1.jpg", "other-acct/p1.jpg"))).status).toBe(404);
    expect(await checkMediaLink("other-secret", "acct/p1.jpg", exp, sig)).toBe(false);
  });
});

describe("insights", () => {
  it("reads a Page post's reactions, comments, shares and views", async () => {
    const { f, calls } = fake([
      () => Response.json({ shares: { count: 3 }, comments: { summary: { total_count: 4 } }, reactions: { summary: { total_count: 12 } } }),
      () => Response.json({ data: [{ name: "post_media_view", period: "lifetime", values: [{ value: 340 }] }] }),
    ]);
    expect(await fetchFacebookStats("PT", "111_5", f)).toEqual({ impressions: 340, likes: 12, comments: 4, shares: 3 });
    expect(calls[1].url).toBe(`${G}/111_5/insights?metric=post_media_view`);
  });
  it("reads an Instagram post's views, likes, comments and shares", async () => {
    const { f } = fake([() => Response.json({ data: [
      { name: "views", values: [{ value: 500 }] }, { name: "likes", values: [{ value: 40 }] },
      { name: "comments", total_value: { value: 5 } }, { name: "shares", values: [{ value: 2 }] },
    ] })]);
    expect(await fetchInstagramStats("PT", "M1", f)).toEqual({ impressions: 500, likes: 40, comments: 5, shares: 2 });
    const { f: f2 } = fake([err(401, 190)]);
    expect(await fetchInstagramStats("PT", "M1", f2)).toEqual({ reconnect: true });
  });

  it("keeps one synced row per post, replaced each time, inside the metrics sync", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["fb post"]);
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["ig post"]);
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["hand posted"]);
    const id = (b: string) => (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = ?").get(b) as any).id;
    const now = Date.now();
    const pub = w.db.sqlite.prepare("UPDATE posts SET status='published', published_at=?, external_id=? WHERE id=?");
    pub.run(now - 3_600_000, "111_5", id("fb post"));
    pub.run(now - 3_600_000, "17890", id("ig post"));
    pub.run(now - 3_600_000, "https://facebook.com/x/posts/1", id("hand posted"));
    const enc = await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY);
    await upsertConnection(w.db, a.accountId, "facebook", enc);
    await upsertConnection(w.db, a.accountId, "instagram", enc);
    const graph = (likes: number) => (async (url: string) => {
      if (url.includes("/insights?metric=post_media_view")) return Response.json({ data: [{ name: "post_media_view", values: [{ value: 100 }] }] });
      if (url.includes("111_5")) return Response.json({ reactions: { summary: { total_count: likes } } });
      if (url.includes("17890/insights")) return Response.json({ data: [{ name: "likes", values: [{ value: likes * 2 }] }, { name: "views", values: [{ value: 50 }] }] });
      throw new Error("unexpected " + url);
    }) as any;
    expect(await runMetricsSync(w.env, now, graph(3))).toEqual({ due: 3, synced: 2 });
    expect(await runMetricsSync(w.env, now + 2 * 3_600_000, graph(7))).toEqual({ due: 3, synced: 2 });
    const rows = w.db.sqlite.prepare("SELECT id, impressions, likes FROM metrics ORDER BY id").all();
    expect(rows).toEqual([
      { id: `sync:${id("fb post")}`, impressions: 100, likes: 7 },
      { id: `sync:${id("ig post")}`, impressions: 50, likes: 14 },
    ].sort((x, y) => x.id.localeCompare(y.id)));
  });
});

describe("when Meta refuses the token", () => {
  it("marks both channels lapsed, so they go back to being posted by hand, and tells the admins once", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const enc = await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY);
    await upsertConnection(w.db, a.accountId, "facebook", enc);
    await upsertConnection(w.db, a.accountId, "instagram", enc);
    const before = await resolveConnection(w.env, a.accountId, "instagram");
    expect(needsHand("instagram", before)).toBe(false);
    expect(await lapseMetaConnection(w.env, a.accountId, 5000)).toBe(true);
    expect(await lapseMetaConnection(w.env, a.accountId, 6000)).toBe(false);
    for (const p of ["facebook", "instagram"]) {
      const conn = await resolveConnection(w.env, a.accountId, p);
      expect(conn!.creds.expiresAt).toBe(5000);
      expect(needsHand(p, conn)).toBe(true);
    }
    const notes = w.db.sqlite.prepare("SELECT title FROM notifications WHERE user_id = ?").all(a.userId) as any[];
    expect(notes.map((n) => n.title)).toEqual(["Facebook & Instagram need reconnecting"]);
    const list = await a.b.req("GET", "/api/connections");
    expect(list.json.connections.find((c) => c.platform === "facebook")).toMatchObject({ name: "Nimbus Coffee", expires_at: 5000 });
  });
});

describe("Publish now, refused by Meta", () => {
  it("answers reconnect and drops the channel back to hand-posting", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["Hello Page"]);
    const id = (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = 'Hello Page'").get() as any).id;
    w.db.sqlite.prepare("UPDATE posts SET status = 'approved' WHERE id = ?").run(id);
    await upsertConnection(w.db, a.accountId, "facebook", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    vi.stubGlobal("fetch", fake([err(401, 190)]).f);
    const r = await a.b.req("POST", `/api/studio/posts/${id}/publish`);
    expect(r.status).toBe(409);
    expect(r.json.error).toMatch(/reconnect/);
    expect(needsHand("facebook", await resolveConnection(w.env, a.accountId, "facebook"))).toBe(true);
    expect((w.db.sqlite.prepare("SELECT status FROM posts WHERE id = ?").get(id) as any).status).toBe("approved");
  });
});

describe("the scheduler, refused by Meta", () => {
  it("does not abandon the post: it lapses the connection and the next sweep hands it to a person", async () => {
    const { runScheduledPublish } = await import("../src/index");
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["Due on the Page"]);
    const id = (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = 'Due on the Page'").get() as any).id;
    w.db.sqlite.prepare("UPDATE posts SET status = 'scheduled', scheduled_at = ? WHERE id = ?").run(Date.now() - 60_000, id);
    await upsertConnection(w.db, a.accountId, "facebook", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    vi.stubGlobal("fetch", fake([err(401, 190)]).f);
    expect(await runScheduledPublish(w.env)).toBe(0);
    const row = () => w.db.sqlite.prepare("SELECT status, publish_attempts, handoff_notified_at FROM posts WHERE id = ?").get(id) as any;
    expect(row()).toMatchObject({ status: "scheduled", publish_attempts: 0, handoff_notified_at: null });
    vi.stubGlobal("fetch", never);
    await runScheduledPublish(w.env);
    expect(row().status).toBe("scheduled");
    expect(row().handoff_notified_at).not.toBeNull();
  });
});

describe("connecting", () => {
  it("signs in, lets the admin pick a Page, and stores Facebook and Instagram", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const start = await w.app.request("https://app.test/api/connections/meta/start", { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    const to = new URL(start.headers.get("location")!);
    expect(to.origin + to.pathname).toBe(`https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth`);
    expect(to.searchParams.get("redirect_uri")).toBe("https://app.test/api/connections/meta/callback");
    const state = to.searchParams.get("state")!;
    vi.stubGlobal("fetch", fake([
      () => Response.json({ access_token: "short" }),
      () => Response.json({ access_token: "long" }),
      () => Response.json({ data: [
        { id: "111", name: "Nimbus Coffee", access_token: "PT1", instagram_business_account: { id: "999", username: "nimbus" } },
        { id: "222", name: "Side Page", access_token: "PT2" },
      ] }),
    ]).f);
    const cb = await w.app.request(`https://app.test/api/connections/meta/callback?code=C&state=${encodeURIComponent(state)}`, { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    expect(cb.headers.get("location")).toBe("/settings?meta=pick#s-channels");
    const pages = await a.b.req("GET", "/api/connections/meta/pages");
    expect(pages.json.pages).toEqual([{ id: "111", name: "Nimbus Coffee", instagram: "nimbus" }, { id: "222", name: "Side Page", instagram: null }]);
    expect(JSON.stringify(pages.json)).not.toContain("PT1");
    expect((await a.b.req("POST", "/api/connections/meta/pages", { pageId: "333" })).status).toBe(400);
    expect((await a.b.req("POST", "/api/connections/meta/pages", { pageId: "111" })).json).toEqual({ ok: true, page: "Nimbus Coffee", instagram: "nimbus" });
    const ig = await resolveConnection(w.env, a.accountId, "instagram");
    expect(ig!.creds).toMatchObject({ pageId: "111", pageToken: "PT1", igUserId: "999", expiresAt: 0 });
    const list = await a.b.req("GET", "/api/connections");
    expect(list.json.meta_ready).toBe(true);
    expect(list.json.connections.map((c) => [c.platform, c.name])).toEqual([["facebook", "Nimbus Coffee"], ["instagram", "@nimbus"]]);
    // The pick is single-use.
    expect((await a.b.req("GET", "/api/connections/meta/pages")).status).toBe(404);
    // A pasted token is never accepted.
    expect((await a.b.req("POST", "/api/connections/facebook", { pageToken: "x" })).status).toBe(400);
    // A state from another account is refused.
    const b = await w.signup("other");
    const stolen = await w.app.request(`https://app.test/api/connections/meta/callback?code=C&state=${encodeURIComponent(state)}`, { headers: { cookie: `sid=${b.b.sid}` } }, w.env);
    expect(stolen.headers.get("location")).toBe("/settings?meta=expired#s-channels");
    // Disconnect removes both.
    expect((await a.b.req("DELETE", "/api/connections/meta")).status).toBe(200);
    expect((await a.b.req("GET", "/api/connections")).json.connections).toEqual([]);
  });
  it("connects a single Page straight away, without Instagram when none is linked", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const start = await w.app.request("https://app.test/api/connections/meta/start", { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    const state = new URL(start.headers.get("location")!).searchParams.get("state")!;
    vi.stubGlobal("fetch", fake([() => Response.json({ access_token: "s" }), () => Response.json({ access_token: "l" }), () => Response.json({ data: [{ id: "222", name: "Side Page", access_token: "PT2" }] })]).f);
    const cb = await w.app.request(`https://app.test/api/connections/meta/callback?code=C&state=${encodeURIComponent(state)}`, { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    expect(cb.headers.get("location")).toBe("/settings?meta=connected#s-channels");
    expect((await a.b.req("GET", "/api/connections")).json.connections.map((c) => c.platform)).toEqual(["facebook"]);
  });
  it("is admin only", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const ed = await w.member("ed", a.accountId, "editor");
    const r = await w.app.request("https://app.test/api/connections/meta/start", { headers: { cookie: `sid=${ed.b.sid}` } }, w.env);
    expect(r.status).toBe(403);
  });
});

describe("scheduling to a connected Instagram", () => {
  it("hands a video (reel), no image, or a non-JPEG to a person at schedule time, as the Studio shows it", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    await upsertConnection(w.db, a.accountId, "instagram", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    const types: Record<string, string> = { "k/a.jpg": "image/jpeg", "k/a.png": "image/png" };
    w.env.MEDIA.head = async (k: string) => (types[k] ? { size: 1000, httpMetadata: { contentType: types[k] } } : null);
    const post = (over = {}) => ({ id: "p1", account_id: a.accountId, platform: "instagram", body: "Hi", ...over });
    // needsHand(platform, conn, now, post) says a person posts these; scheduling agrees
    // rather than refusing a reel the Studio offers to hand-post.
    for (const over of [{}, { image_key: "k/a.png" }, { image_key: "k/a.jpg", video_key: "k/v.mp4" }]) {
      expect(needsHand("instagram", { creds }, Date.now(), post(over))).toBe(true);
      expect((await checkSchedulable(w.env, post(over), never)).ok, JSON.stringify(over)).toBe(true);
    }
    expect(needsHand("instagram", { creds }, Date.now(), post({ image_key: "k/a.jpg" }))).toBe(false);
    expect((await checkSchedulable(w.env, post({ image_key: "k/a.jpg" }), never)).ok).toBe(true);
    // Hand-posted (switched off): no such refusal.
    delete w.env.META_APP_ID;
    expect((await checkSchedulable(w.env, post(), never)).ok).toBe(true);
  });
});

describe("switched off (no META_APP_ID / META_APP_SECRET)", () => {
  it("changes nothing: no card, no connection, still posted by hand", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    // Even a row left from before reads as not connected.
    await upsertConnection(w.db, a.accountId, "facebook", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    expect(await resolveConnection(w.env, a.accountId, "facebook")).toBeNull();
    expect(needsHand("facebook", null)).toBe(true);
    const list = await a.b.req("GET", "/api/connections");
    expect(list.json.meta_ready).toBe(false);
    expect(list.json.connections).toEqual([]);
    const start = await w.app.request("https://app.test/api/connections/meta/start", { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    expect(start.headers.get("location")).toBe("/settings?meta=unavailable#s-channels");
    expect((await a.b.req("GET", "/api/connections/meta/pages")).status).toBe(404);
    expect(await publishToChannel({ id: "p", platform: "facebook", body: "x" }, await resolveConnection(w.env, a.accountId, "facebook"), never)).toMatchObject({ ok: false, permanent: true });
    // The Settings card ships hidden and only the page script reveals it on meta_ready.
    const page = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    expect(page).toMatch(/<div id="metaCard" hidden/);
    expect(page).toContain("if(d.meta_ready){ document.getElementById('metaCard').hidden=false;");
  });
});

describe("never posting twice", () => {
  const media = { kind: "image", bytes: JPEG, contentType: "image/jpeg", alt: null, url: "https://app.test/ml/1/s/a/p.jpg" } as any;
  const post = { id: "p9", body: "Fresh #coffee", image_key: "a/p.jpg" };
  const memStore = () => { const m = new Map<string, string>(); return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, delete: async (k) => { m.delete(k); } }; };

  it("Instagram: a lost publish answer is found live on retry, not posted again", async () => {
    const store = memStore();
    const first = fake([() => Response.json({ id: "C1" }), () => Response.json({ status_code: "FINISHED" }), () => { throw new Error("connection reset"); }]);
    const r1 = await instagramPublish(creds, post, first.f, media, { store, sleep: async () => {} });
    expect(r1).toMatchObject({ ok: false });
    expect(r1.permanent).toBeUndefined();
    expect(store.m.get("igc:p9")).toBe("C1");
    const second = fake([
      () => Response.json({ status_code: "PUBLISHED" }),
      () => Response.json({ data: [{ id: "M7", caption: "Fresh #coffee" }, { id: "M6", caption: "older" }] }),
    ]);
    expect(await instagramPublish(creds, post, second.f, media, { store, sleep: async () => {} })).toEqual({ ok: true, externalId: "M7" });
    expect(second.calls.some((c) => c.url.endsWith("/media") || c.url.includes("media_publish"))).toBe(false);
    expect(store.m.has("igc:p9")).toBe(false);
  });
  it("Instagram: a FINISHED container is published again, an EXPIRED one is replaced", async () => {
    const store = memStore();
    store.m.set("igc:p9", "C1");
    const again = fake([() => Response.json({ status_code: "FINISHED" }), () => Response.json({ id: "M8" })]);
    expect(await instagramPublish(creds, post, again.f, media, { store })).toEqual({ ok: true, externalId: "M8" });
    expect(JSON.parse(again.calls[1].init.body)).toEqual({ creation_id: "C1" });
    store.m.set("igc:p9", "C1");
    const fresh = fake([() => Response.json({ status_code: "EXPIRED" }), () => Response.json({ id: "C2" }), () => Response.json({ status_code: "FINISHED" }), () => Response.json({ id: "M9" })]);
    expect(await instagramPublish(creds, post, fresh.f, media, { store })).toEqual({ ok: true, externalId: "M9" });
    expect(fresh.calls[1].url).toBe(`${G}/999/media`);
  });
  it("Instagram without a store: an unclear publish answer stops, it does not retry", async () => {
    const { f } = fake([() => Response.json({ id: "C1" }), () => Response.json({ status_code: "FINISHED" }), () => Response.json({ error: { code: 2 } }, { status: 500 })]);
    const r = await instagramPublish(creds, post, f, media, { sleep: async () => {} });
    expect(r).toMatchObject({ ok: false, permanent: true });
    expect(r.error).toMatch(/may be live/);
  });
  it("Facebook: an unclear answer is permanent ('check the Page'); a duplicate counts as live", async () => {
    for (const resp of [() => { throw new Error("reset"); }, () => Response.json({ error: { code: 1 } }, { status: 500 }), () => Response.json({ error: { code: 2 } }, { status: 400 }), () => new Response("bad gateway", { status: 502 })]) {
      const r = await facebookPublish(creds, { body: "x" }, fake([resp as any]).f);
      expect(r).toMatchObject({ ok: false, permanent: true });
      expect(r.error).toMatch(/check the Page/);
    }
    expect(await facebookPublish(creds, { body: "x" }, fake([err(400, 506)]).f)).toEqual({ ok: true });
    // Throttling was refused before posting: safe to retry.
    const t = await facebookPublish(creds, { body: "x" }, fake([err(400, 4)]).f);
    expect(t.ok).toBe(false);
    expect(t.permanent).toBeUndefined();
  });
});

describe("posts mrkd cannot carry, on a connected channel", () => {
  it("go to a person (reminder, Post it yourself), never to an abandoned publish", async () => {
    const { runScheduledPublish } = await import("../src/index");
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["png one", "jpeg one"]);
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["video one"]);
    const id = (b: string) => (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = ?").get(b) as any).id;
    const set = w.db.sqlite.prepare("UPDATE posts SET image_key = ?, video_key = ? WHERE id = ?");
    set.run(`${a.accountId}/x.png`, null, id("png one"));
    set.run(`${a.accountId}/y.jpg`, null, id("jpeg one"));
    set.run(null, `${a.accountId}/v.mp4`, id("video one"));
    const enc = await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY);
    await upsertConnection(w.db, a.accountId, "facebook", enc);
    await upsertConnection(w.db, a.accountId, "instagram", enc);
    expect(needsHand("instagram", { creds }, Date.now(), { image_key: "a/x.png" })).toBe(true);
    expect(needsHand("instagram", { creds }, Date.now(), { image_key: "a/y.jpg" })).toBe(false);
    expect(needsHand("facebook", { creds }, Date.now(), { video_key: "a/v.mp4" })).toBe(true);
    const list = await a.b.req("GET", "/api/studio/posts");
    const hand = Object.fromEntries(list.json.posts.map((p) => [p.body, p.needs_hand]));
    expect(hand).toEqual({ "png one": true, "jpeg one": false, "video one": true });

    w.db.sqlite.prepare("UPDATE posts SET status = 'scheduled', scheduled_at = ? WHERE body IN ('png one', 'video one')").run(Date.now() - 60_000);
    vi.stubGlobal("fetch", never);
    await runScheduledPublish(w.env);
    const rows = w.db.sqlite.prepare("SELECT status, publish_attempts, handoff_notified_at FROM posts WHERE body IN ('png one', 'video one')").all() as any[];
    for (const r of rows) {
      expect(r.status).toBe("scheduled");
      expect(r.publish_attempts).toBe(0);
      expect(r.handoff_notified_at).not.toBeNull();
    }
  });
});

describe("stats errors", () => {
  it("only a dead token lapses; a permission error on one post just means no numbers", async () => {
    expect(await fetchFacebookStats("PT", "111_5", fake([err(400, 10)]).f)).toBeNull();
    expect(await fetchFacebookStats("PT", "111_5", fake([err(403, 200)]).f)).toBeNull();
    expect(await fetchInstagramStats("PT", "M1", fake([err(400, 100)]).f)).toBeNull();
    expect(await fetchFacebookStats("PT", "111_5", fake([err(400, 102)]).f)).toEqual({ reconnect: true });
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["old post"]);
    w.db.sqlite.prepare("UPDATE posts SET status='published', published_at=?, external_id='111_1'").run(Date.now() - 3_600_000);
    await upsertConnection(w.db, a.accountId, "facebook", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    await runMetricsSync(w.env, Date.now(), fake([err(400, 10)]).f);
    expect(needsHand("facebook", await resolveConnection(w.env, a.accountId, "facebook"))).toBe(false);
  });
  it("asks for pages_read_user_content, which comment counts need", () => {
    expect(new URL(metaAuthUrl("app", "https://app.test/cb", "st")).searchParams.get("scope")).toContain("pages_read_user_content");
  });
});

describe("switched off: sync and plan limits", () => {
  it("does not sync Facebook/Instagram posts, and hidden rows do not use up the plan", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "facebook", "g", ["fb post"]);
    w.db.sqlite.prepare("UPDATE posts SET status='published', published_at=?, external_id='111_5'").run(Date.now() - 3_600_000);
    expect(await runMetricsSync(w.env, Date.now(), never)).toEqual({ due: 0, synced: 0 });
    const enc = await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY);
    // Fill the plan with real channels, then add hidden Meta rows on top.
    let n = 0;
    for (const p of ["telegram", "discord", "slack", "bluesky", "mastodon"]) {
      const body = p === "telegram" ? { botToken: "t", chatId: "c" } : p === "discord" ? { webhookUrl: "https://discord.com/api/webhooks/1/x" }
        : p === "slack" ? { webhookUrl: "https://hooks.slack.com/services/x" } : p === "bluesky" ? { identifier: "a", appPassword: "p" } : { instanceUrl: "https://m.example", accessToken: "t" };
      if ((await a.b.req("POST", `/api/connections/${p}`, body)).status !== 200) break;
      n++;
    }
    w.db.sqlite.prepare("DELETE FROM connections WHERE account_id = ?").run(a.accountId);
    await upsertConnection(w.db, a.accountId, "facebook", enc);
    await upsertConnection(w.db, a.accountId, "instagram", enc);
    // The same number of real channels still fits.
    const ok = ["telegram", "discord", "slack", "bluesky", "mastodon"].slice(0, n);
    for (const p of ok) {
      const body = p === "telegram" ? { botToken: "t", chatId: "c" } : p === "discord" ? { webhookUrl: "https://discord.com/api/webhooks/1/x" }
        : p === "slack" ? { webhookUrl: "https://hooks.slack.com/services/x" } : p === "bluesky" ? { identifier: "a", appPassword: "p" } : { instanceUrl: "https://m.example", accessToken: "t" };
      expect((await a.b.req("POST", `/api/connections/${p}`, body)).status, p).toBe(200);
    }
  });
});

describe("hashtags on a connected Instagram", () => {
  it("more than 30 is refused at schedule time, not just warned", async () => {
    const w = testWorld(); metaEnv(w);
    const a = await w.signup("acme");
    w.env.MEDIA.head = async () => ({ size: 1000, httpMetadata: { contentType: "image/jpeg" } });
    const body = Array.from({ length: 31 }, (_, i) => `#tag${i}`).join(" ");
    const post = { id: "p1", account_id: a.accountId, platform: "instagram", body, image_key: "k/a.jpg" };
    const hand = await checkSchedulable(w.env, post, never);
    expect(hand.ok).toBe(true);
    expect(hand.warnings?.join(" ")).toMatch(/30 hashtags/);
    await upsertConnection(w.db, a.accountId, "instagram", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    const auto = await checkSchedulable(w.env, post, never);
    expect(auto.ok).toBe(false);
    expect(auto.error).toMatch(/30 hashtags and this has 31/);
  });
});
