import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { sniffReel } from "../src/routes/studio";
import { mediaHeaders } from "../src/mw/media-response";

vi.setConfig({ testTimeout: 30_000 });

const MP4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0, 0, 2, 0]);
const WEBM = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 1]);
const HTML = new TextEncoder().encode("<html><script>alert(1)</script></html>");

function r2() {
  const m = new Map<string, { bytes: Uint8Array; type: string }>();
  return {
    m,
    async put(k: string, v: Uint8Array, o: any) { m.set(k, { bytes: v, type: o?.httpMetadata?.contentType }); },
    async get(k: string) { return m.has(k) ? { arrayBuffer: async () => m.get(k)!.bytes.buffer } : null; },
    async head(k: string) { return m.has(k) ? { size: m.get(k)!.bytes.byteLength } : null; },
    async delete() {},
    async list() { return { objects: [], truncated: false }; },
  };
}

async function world() {
  const w = testWorld();
  const media = r2();
  w.env.MEDIA = media;
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["New beans are in"]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  const send = (sid: string | null, body: Uint8Array, headers: Record<string, string> = {}) =>
    w.app.request(`https://app.test/api/studio/posts/${post.id}/reel`, {
      method: "POST",
      headers: { "content-type": "video/mp4", ...(sid ? { cookie: `sid=${sid}` } : {}), ...headers },
      body,
    }, w.env);
  return { w, a, post, media, send };
}

describe("sniffReel", () => {
  it("knows MP4 and WebM by their bytes, and nothing else", () => {
    expect(sniffReel(MP4)).toBe("video/mp4");
    expect(sniffReel(WEBM)).toBe("video/webm");
    expect(sniffReel(HTML)).toBeNull();
    expect(sniffReel(new Uint8Array([0x1a, 0x45]))).toBeNull();
  });
  it("WebM is served as itself, still sandboxed", () => {
    expect(mediaHeaders("video/webm")["content-type"]).toBe("video/webm");
    expect(mediaHeaders("video/webm")["content-security-policy"]).toContain("sandbox");
  });
});

describe("POST /api/studio/posts/:id/reel", () => {
  it("stores an MP4 as the post's video, under the post's own key, and audits it", async () => {
    const { w, a, post, media, send } = await world();
    const r = await send(a.b.sid, MP4);
    expect(r.status).toBe(200);
    const key = `${a.accountId}/${post.id}.mp4`;
    expect(await r.json()).toMatchObject({ ok: true, video_key: key, type: "video/mp4" });
    expect(media.m.get(key)!.type).toBe("video/mp4");
    expect((w.db.sqlite.prepare("SELECT video_key FROM posts WHERE id = ?").get(post.id) as any).video_key).toBe(key);
    const audit = w.db.sqlite.prepare("SELECT summary, meta FROM audit_log WHERE entity_id = ? AND action = 'post.reel_made'").get(post.id) as any;
    expect(audit.summary).toBe("Reel made in browser");
    expect(JSON.parse(audit.meta)).toMatchObject({ bytes: MP4.byteLength, type: "video/mp4" });
  });

  it("takes WebM from browsers without an H.264 encoder, by the bytes not the header", async () => {
    const { a, post, media, send } = await world();
    const r = await send(a.b.sid, WEBM, { "content-type": "video/mp4" });
    expect(r.status).toBe(200);
    expect(media.m.get(`${a.accountId}/${post.id}.webm`)!.type).toBe("video/webm");
  });

  it("refuses bytes that are not a video, whatever they claim", async () => {
    const { w, a, post, media, send } = await world();
    expect((await send(a.b.sid, HTML)).status).toBe(415);
    expect((await send(a.b.sid, new Uint8Array(0))).status).toBe(415);
    expect(media.m.size).toBe(0);
    expect((w.db.sqlite.prepare("SELECT video_key FROM posts WHERE id = ?").get(post.id) as any).video_key).toBeNull();
  });

  it("refuses over 40 MB, from the header before reading and from the bytes after", async () => {
    const { a, media, send } = await world();
    expect((await send(a.b.sid, MP4, { "content-length": String(41 * 1024 * 1024) })).status).toBe(413);
    const big = new Uint8Array(40 * 1024 * 1024 + 1);
    big.set(MP4);
    expect((await send(a.b.sid, big)).status).toBe(413);
    expect(media.m.size).toBe(0);
  });

  it("is for editors and up: a viewer, a stranger and another account are refused", async () => {
    const { w, a, post, media, send } = await world();
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await send(viewer.b.sid, MP4)).status).toBe(403);
    expect((await send(null, MP4)).status).toBe(401);
    const other = await w.signup("rival");
    expect((await send(other.b.sid, MP4)).status).toBe(404);
    const editor = await w.member("eddie", a.accountId, "editor");
    expect((await send(editor.b.sid, MP4)).status).toBe(200);
    expect([...media.m.keys()]).toEqual([`${a.accountId}/${post.id}.mp4`]);
  });
});
