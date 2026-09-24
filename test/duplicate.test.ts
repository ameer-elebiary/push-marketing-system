import { describe, it, expect } from "vitest";
import { duplicatePost, insertDrafts, listPostsByIds } from "../src/db/posts";

// A tiny posts table behind the three SQL shapes these helpers use.
function fakeDb() {
  const rows: any[] = [];
  const db: any = {
    rows,
    prepare(sql: string) {
      return {
        bind: (...a: any[]) => ({
          async run() {
            if (sql.includes("SELECT ?, account_id")) {
              const src = rows.find((r) => r.id === a[2] && r.account_id === a[3]);
              if (!src) return { meta: { changes: 0 } };
              rows.push({ ...src, id: a[0], status: "draft", created_at: a[1], published_at: null, scheduled_at: null });
              return { meta: { changes: 1 } };
            }
            return { meta: { changes: 0 } };
          },
          async all() {
            const [acct, ...ids] = a;
            return { results: rows.filter((r) => r.account_id === acct && ids.includes(r.id)) };
          },
        }),
      };
    },
    async batch(stmts: any[]) { for (const s of stmts) await s.run(); },
  };
  return db;
}

describe("insertDrafts", () => {
  it("returns the ids it created, one per body", async () => {
    const ids = await insertDrafts({ prepare: () => ({ bind: () => ({ run: async () => ({}) }) }), batch: async () => {} } as any,
      "a", "b", "bluesky", "g", ["one", "two", "three"]);
    expect(ids).toHaveLength(3);
    expect(new Set(ids).size).toBe(3);
  });
});

describe("duplicatePost", () => {
  it("copies content and media as a fresh draft, never as published", async () => {
    const db = fakeDb();
    db.rows.push({ id: "p1", account_id: "a", body: "hi", platform: "bluesky", status: "published",
      published_at: 5, image_key: "a/p1.png", video_key: "a/p1.mp4" });
    const id = await duplicatePost(db, "a", "p1");
    const [copy] = await listPostsByIds(db, "a", [id!]);
    expect(copy).toMatchObject({ body: "hi", status: "draft", image_key: "a/p1.png", video_key: "a/p1.mp4", published_at: null });
    expect(copy.id).not.toBe("p1");
  });

  it("cannot copy another account's post", async () => {
    const db = fakeDb();
    db.rows.push({ id: "p1", account_id: "other", body: "secret" });
    expect(await duplicatePost(db, "a", "p1")).toBeNull();
  });
});

describe("listPostsByIds", () => {
  it("returns only this account's rows, and nothing for no ids", async () => {
    const db = fakeDb();
    db.rows.push({ id: "x", account_id: "a" }, { id: "y", account_id: "b" });
    expect((await listPostsByIds(db, "a", ["x", "y"])).map((r: any) => r.id)).toEqual(["x"]);
    expect(await listPostsByIds(db, "a", [])).toEqual([]);
  });
});
