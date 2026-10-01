import { describe, it, expect, vi, afterEach } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { encryptSecret } from "../src/crypto/secrets";
import { upsertConnection } from "../src/db/connections";

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => vi.unstubAllGlobals());

// Two cron sweeps that overlap must not both send the same due post.
describe("overlapping publish sweeps", () => {
  it("send each due post once", async () => {
    const { runScheduledPublish } = await import("../src/index");
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "telegram", "g", ["one", "two"]);
    w.db.sqlite.prepare("UPDATE posts SET status = 'scheduled', scheduled_at = ?").run(Date.now() - 60_000);
    await upsertConnection(w.db, a.accountId, "telegram", await encryptSecret(JSON.stringify({ botToken: "t", chatId: "c" }), w.env.CREDENTIALS_KEY));
    let sent = 0;
    vi.stubGlobal("fetch", (async () => {
      sent++;
      await new Promise((r) => setTimeout(r, 20));
      return Response.json({ ok: true, result: { message_id: sent } });
    }) as any);
    const [x, y] = await Promise.all([runScheduledPublish(w.env), runScheduledPublish(w.env)]);
    expect(sent).toBe(2);
    expect(x + y).toBe(2);
    const rows = w.db.sqlite.prepare("SELECT status FROM posts").all() as any[];
    expect(rows.map((r) => r.status)).toEqual(["published", "published"]);
  });
});
