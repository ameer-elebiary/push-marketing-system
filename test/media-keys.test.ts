import { describe, it, expect, vi, afterEach } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { duplicatePost, insertDrafts, setImageKey } from "../src/db/posts";
import { encryptSecret } from "../src/crypto/secrets";
import { upsertConnection } from "../src/db/connections";

vi.setConfig({ testTimeout: 30_000 });

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]);
const MP4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0, 0, 2, 0]);

function r2() {
  const m = new Map<string, Uint8Array>();
  return {
    m,
    async put(k: string, v: Uint8Array) { m.set(k, v); },
    async get(k: string) { return m.has(k) ? { arrayBuffer: async () => m.get(k)!.buffer } : null; },
    async delete(keys: string | string[]) { for (const k of [keys].flat()) m.delete(k); },
    async list() { return { objects: [], truncated: false }; },
  };
}

async function world() {
  const w = testWorld();
  const media = r2();
  w.env.MEDIA = media;
  // Text answers for the image brief, a JPEG for the image itself.
  w.env.AI = { run: async (_m: string, o: any) => (o.messages ? { response: "A cup of coffee on a wooden table." } : { image: Buffer.from(JPEG).toString("base64") }) };
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["New beans are in"]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  const row = (id = post.id) => w.db.sqlite.prepare("SELECT * FROM posts WHERE id = ?").get(id) as any;
  const approve = (status: string) => {
    w.db.sqlite.prepare("UPDATE posts SET status = ?, scheduled_at = ? WHERE id = ?").run(status, status === "scheduled" ? Date.now() + 1e6 : null, post.id);
    w.db.sqlite.prepare("INSERT OR REPLACE INTO post_approvals (id, account_id, post_id, user_id, decision, created_at) VALUES ('ap1', ?, ?, ?, 'approved', 1)").run(a.accountId, post.id, a.userId);
  };
  return { w, a, post, media, row, approve };
}

afterEach(() => vi.unstubAllGlobals());

describe("deleting a post", () => {
  it("leaves files a duplicate still uses, alone and in bulk", async () => {
    const { w, a, post, media, row } = await world();
    const key = `${a.accountId}/${post.id}.jpg`;
    await media.put(key, JPEG);
    await setImageKey(w.db, a.accountId, post.id, key);
    const copy = await duplicatePost(w.db, a.accountId, post.id);
    const copy2 = await duplicatePost(w.db, a.accountId, post.id);
    expect((await a.b.req("DELETE", `/api/studio/posts/${post.id}`)).status).toBe(200);
    expect((await a.b.req("POST", "/api/studio/posts/bulk", { ids: [copy], action: "delete" })).json.affected).toBe(1);
    expect(media.m.has(key)).toBe(true);
    expect(row(copy2).image_key).toBe(key);
  });
});

describe("POST /api/studio/posts/:id/image", () => {
  it("stores under a fresh key, so a duplicate keeps its own image", async () => {
    const { w, a, post, media, row } = await world();
    const first = await a.b.req("POST", `/api/studio/posts/${post.id}/image`);
    expect(first.status).toBe(200);
    expect(first.json.image_key).toMatch(new RegExp(`^${a.accountId}/${post.id}-\\d+\\.jpg$`));
    const copy = await duplicatePost(w.db, a.accountId, post.id);
    await new Promise((r) => setTimeout(r, 2));
    const second = await a.b.req("POST", `/api/studio/posts/${post.id}/image`);
    expect(second.json.image_key).not.toBe(first.json.image_key);
    expect(row(copy).image_key).toBe(first.json.image_key);
    expect(media.m.has(first.json.image_key)).toBe(true);
  });
  it("sends an approved, ready or scheduled post back to draft", async () => {
    for (const status of ["approved", "ready", "scheduled"]) {
      const { w, a, post, row, approve } = await world();
      approve(status);
      const r = await a.b.req("POST", `/api/studio/posts/${post.id}/image`);
      expect([r.status, r.json.status, row().status]).toEqual([200, "draft", "draft"]);
      expect(w.db.sqlite.prepare("SELECT COUNT(*) n FROM post_approvals WHERE post_id = ?").get(post.id)).toEqual({ n: 0 });
      const audit = w.db.sqlite.prepare("SELECT meta FROM audit_log WHERE entity_id = ? AND action = 'post.unapproved_by_edit'").get(post.id) as any;
      expect(JSON.parse(audit.meta)).toMatchObject({ from: status, reason: "image" });
    }
  });
  it("refuses a live post and stores nothing", async () => {
    const { w, a, post, media, row } = await world();
    w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/image`)).status).toBe(409);
    expect(media.m.size).toBe(0);
    expect(row().image_key).toBeNull();
  });
});

describe("POST /api/studio/posts/:id/video", () => {
  async function videoWorld() {
    const ww = await world();
    ww.w.env.VIDEO_ENDPOINT = "https://video.test/";
    vi.stubGlobal("fetch", async () => new Response(MP4, { headers: { "content-type": "video/mp4" } }));
    const img = `${ww.a.accountId}/${ww.post.id}.jpg`;
    await ww.media.put(img, JPEG);
    await setImageKey(ww.w.db, ww.a.accountId, ww.post.id, img);
    return ww;
  }
  it("stores under a fresh key, so a duplicate keeps its own video, and unapproves", async () => {
    const { w, a, post, row, approve } = await videoWorld();
    const first = await a.b.req("POST", `/api/studio/posts/${post.id}/video`);
    expect(first.status).toBe(200);
    expect(first.json.video_key).toMatch(new RegExp(`^${a.accountId}/${post.id}-\\d+\\.mp4$`));
    const copy = await duplicatePost(w.db, a.accountId, post.id);
    approve("approved");
    await new Promise((r) => setTimeout(r, 2));
    const second = await a.b.req("POST", `/api/studio/posts/${post.id}/video`);
    expect(second.json.video_key).not.toBe(first.json.video_key);
    expect([second.json.status, row().status]).toEqual(["draft", "draft"]);
    expect(row(copy).video_key).toBe(first.json.video_key);
  });
  it("refuses a live post", async () => {
    const { w, a, post, row } = await videoWorld();
    w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/video`)).status).toBe(409);
    expect(row().video_key).toBeNull();
  });
  it("Send to Scroll keeps a rendered video under a fresh key and unapproves, but never on a live post", async () => {
    const { w, a, post, row, approve } = await videoWorld();
    const creds = { ingestUrl: "https://scroll.workers.dev/api/ingest", ingestKey: "k" };
    await upsertConnection(w.db, a.accountId, "scroll", await encryptSecret(JSON.stringify(creds), w.env.CREDENTIALS_KEY));
    w.env.SCROLL = { fetch: async () => Response.json({ id: 1 }) };
    approve("approved");
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/to-scroll`)).status).toBe(200);
    expect(row().video_key).toMatch(new RegExp(`^${a.accountId}/${post.id}-\\d+\\.mp4$`));
    expect(row().status).toBe("draft");
    w.db.sqlite.prepare("UPDATE posts SET status = 'published', video_key = NULL WHERE id = ?").run(post.id);
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/to-scroll`)).status).toBe(200);
    expect(row().video_key).toBeNull();
  });
});
