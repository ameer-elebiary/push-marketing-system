import { describe, it, expect, vi, afterEach } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { parseInsights, readInsights } from "../src/measure/insights";

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => vi.unstubAllGlobals());
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);

describe("reading insights screenshots", () => {
  it("keeps only clear, whole, non-negative numbers", () => {
    expect(parseInsights('Here: {"impressions": 1200, "clicks": null, "likes": "3,400", "comments": -2, "shares": 1.6}'))
      .toEqual({ impressions: 1200, clicks: null, likes: 3400, comments: null, shares: 2 });
    expect(parseInsights("not json")).toEqual({ impressions: null, clicks: null, likes: null, comments: null, shares: null });
  });

  it("sends the image to the model as base64 and reads the reply", async () => {
    let sent: any;
    const out = await readInsights({ apiKey: "k", bytes: PNG, mediaType: "image/png" }, async (p: any) => { sent = p; return '{"impressions":10,"likes":2}'; });
    expect(out).toMatchObject({ impressions: 10, likes: 2, comments: null });
    expect(sent.user[0]).toMatchObject({ type: "image", source: { type: "base64", media_type: "image/png" } });
  });

  it("the route checks the bytes, the size and the post, and saves nothing", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["x"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    const send = (bytes: Uint8Array, id = post.id) => {
      const fd = new FormData(); fd.append("image", new Blob([bytes], { type: "image/png" }), "s.png");
      return w.app.request(`https://app.test/api/metrics/${id}/read-screenshot`, { method: "POST", body: fd, headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    };
    expect((await send(PNG)).status).toBe(503);
    Object.assign(w.env, { ANTHROPIC_API_KEY: "k" });
    vi.stubGlobal("fetch", (async () => Response.json({ content: [{ type: "text", text: '{"impressions":3100,"likes":260,"comments":41,"shares":12,"clicks":null}' }] })) as any);
    expect((await send(new TextEncoder().encode("<svg onload=alert(1)>"))).status).toBe(415);
    expect((await send(PNG, "nope")).status).toBe(404);
    const ok = await send(PNG);
    expect(await ok.json()).toEqual({ read: { impressions: 3100, clicks: null, likes: 260, comments: 41, shares: 12 }, found: 4 });
    expect((w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM metrics").get() as any).n).toBe(0);
  });
});
