import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { needsHand } from "../src/publish/connector";
import { encryptSecret } from "../src/crypto/secrets";
import { upsertConnection } from "../src/db/connections";

vi.setConfig({ testTimeout: 30_000 });

// A connector that cannot send video would post the image or text alone: the
// approved reel would be dropped without a word. Such a post goes to a person.
const VID = { video_key: "a/v.mp4", image_key: "a/i.jpg" };
const conn = { creds: {} };

async function linkedinVideoPost() {
  const w = testWorld();
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, "linkedin", "g", ["Reel day"]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  w.db.sqlite.prepare("UPDATE posts SET status = 'approved', video_key = ? WHERE id = ?").run(`${a.accountId}/v.mp4`, post.id);
  await upsertConnection(w.db, a.accountId, "linkedin", await encryptSecret(JSON.stringify({ accessToken: "t", authorUrn: "urn:li:person:1" }), w.env.CREDENTIALS_KEY));
  const row = () => w.db.sqlite.prepare("SELECT * FROM posts WHERE id = ?").get(post.id) as any;
  return { w, a, post, row };
}

describe("a post with a video", () => {
  it("goes to a person where the connector cannot send video, and nowhere else", () => {
    for (const p of ["linkedin", "slack", "bluesky"]) expect(needsHand(p, conn, Date.now(), VID), p).toBe(true);
    for (const p of ["telegram", "discord", "mastodon"]) expect(needsHand(p, conn, Date.now(), VID), p).toBe(false);
    for (const p of ["linkedin", "slack", "bluesky"]) expect(needsHand(p, conn, Date.now(), { image_key: "a/i.jpg" }), p).toBe(false);
  });

  it("is not auto-sent by the scheduler on a connected LinkedIn; a person is reminded", async () => {
    const { runScheduledPublish } = await import("../src/index");
    const { w, post, row } = await linkedinVideoPost();
    w.db.sqlite.prepare("UPDATE posts SET status = 'scheduled', scheduled_at = ? WHERE id = ?").run(Date.now() - 60_000, post.id);
    const sent = vi.fn(async () => Response.json({ id: "x" }, { status: 201 }));
    vi.stubGlobal("fetch", sent);
    try {
      expect(await runScheduledPublish(w.env)).toBe(0);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(sent).not.toHaveBeenCalled();
    expect(row().status).toBe("scheduled");
    expect(row().handoff_notified_at).not.toBeNull();
  });

  it("is refused by Publish now with a 409, and the hand-post window offers the video", async () => {
    const { a, post } = await linkedinVideoPost();
    const sent = vi.fn(async () => Response.json({ id: "x" }, { status: 201 }));
    vi.stubGlobal("fetch", sent);
    try {
      const r = await a.b.req("POST", `/api/studio/posts/${post.id}/publish`);
      expect(r.status).toBe(409);
      expect(r.json.error).toMatch(/video/);
    } finally {
      vi.unstubAllGlobals();
    }
    expect(sent).not.toHaveBeenCalled();
    const h = await a.b.req("POST", `/api/studio/posts/${post.id}/handoff`);
    expect(h.status).toBe(200);
    expect(h.json.media.kind).toBe("video");
  });
});
