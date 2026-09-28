import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { runResultsNudge } from "../src/index";

vi.setConfig({ testTimeout: 30_000 });
const DAY = 86_400_000;

// Three days after a post goes out, if nobody has entered how it did and mrkd
// cannot read the numbers itself, the team is asked once.
describe("How did it do?", () => {
  it("asks once, only where numbers are missing and cannot arrive by themselves", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    const now = 100 * DAY;
    const mk = async (platform: string, body: string, publishedAt: number | null) => {
      await insertDrafts(w.db, a.accountId, brand.id, platform, "g", [body]);
      const id = (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = ?").get(body) as any).id;
      if (publishedAt != null) w.db.sqlite.prepare("UPDATE posts SET status = 'published', published_at = ? WHERE id = ?").run(publishedAt, id);
      return id;
    };
    const due = await mk("instagram", "Weekend beans", now - 4 * DAY);
    const fresh = await mk("instagram", "Just posted", now - 1 * DAY);
    const old = await mk("telegram", "Last month", now - 30 * DAY);
    const synced = await mk("bluesky", "Bluesky reads itself", now - 4 * DAY);
    const entered = await mk("telegram", "Already has numbers", now - 4 * DAY);
    const onlySales = await mk("x", "Only store sales so far", now - 4 * DAY);
    await mk("instagram", "Still a draft", null);
    const row = w.db.sqlite.prepare("INSERT INTO metrics (id, account_id, post_id, revenue_cents, recorded_at) VALUES (?,?,?,?,1)");
    row.run("hand-1", a.accountId, entered, 100);
    row.run("so:1", a.accountId, onlySales, 500);
    row.run("lt:1", a.accountId, onlySales, 0);

    expect(await runResultsNudge(w.env, now)).toBe(2);
    const asked = (w.db.sqlite.prepare("SELECT entity_id, kind, title FROM notifications WHERE user_id = ? ORDER BY entity_id").all(a.userId) as any[]);
    expect(asked.map((n) => n.entity_id).sort()).toEqual([due, onlySales].sort());
    expect(asked.find((n) => n.entity_id === due)).toMatchObject({ kind: "post.results_due", title: "How did your Instagram post do?" });
    // Once only.
    expect(await runResultsNudge(w.env, now + DAY)).toBe(0);
    void fresh; void old; void synced;
  });
});
