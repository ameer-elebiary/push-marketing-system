import { describe, it, expect } from "vitest";
import { runMediaSweep } from "../src/retention/media-sweep";

// The sweep deletes R2 objects on a cron. Every test here is really asking the
// same question: can this remove something a user still owns? The fakes are
// deliberately dumb -- they record what was asked of them so the assertions can
// be about behaviour rather than about SQL.

const DAY = 86_400_000;
const NOW = 1_700_000_000_000;
const OLD = NOW - 5 * DAY;
const RECENT = NOW - 60_000;

function fakeBucket(objects: Array<{ key: string; uploaded: number }>) {
  const deleted: string[] = [];
  return {
    deleted,
    async list() {
      return {
        objects: objects.map((o) => ({ key: o.key, uploaded: new Date(o.uploaded) })),
        truncated: false,
        cursor: undefined,
      };
    },
    async delete(keys: string[]) {
      deleted.push(...keys);
    },
  };
}

/** `referenced` is the set of keys still pointed at by a posts/settings row. */
function fakeDb(referenced: string[], opts: { postsIndex?: boolean; logoIndex?: boolean; videos?: string[] } = {}) {
  const audits: any[] = [];
  const ref = new Set(referenced);
  // Keys held by posts.video_key, answered only to a video_key lookup -- so a
  // sweep that never asks about videos cannot pass by accident.
  const vids = new Set(opts.videos ?? []);
  const db: any = {
    audits,
    prepare(sql: string) {
      const stmt = {
        _sql: sql,
        _args: [] as any[],
        bind(...args: any[]) { stmt._args = args; return stmt; },
        async first() {
          if (sql.includes("FROM posts")) return { n: (opts.postsIndex ?? true) ? 1 : 0 };
          if (sql.includes("FROM settings")) return { n: (opts.logoIndex ?? true) ? 1 : 0 };
          return null;
        },
        async all() {
          const pool = sql.includes("video_key") ? vids : ref;
          return { results: stmt._args.filter((a) => pool.has(a)).map((k) => ({ k })) };
        },
        async run() {
          if (sql.startsWith("INSERT INTO audit_log")) audits.push(stmt._args);
          return { success: true };
        },
      };
      return stmt;
    },
  };
  return db;
}

function fakeKv() {
  const store = new Map<string, string>();
  return {
    store,
    async get(k: string) { return store.get(k) ?? null; },
    async put(k: string, v: string) { store.set(k, v); },
    async delete(k: string) { store.delete(k); },
  };
}

const sweep = (bucket: any, db: any, kv: any = fakeKv(), opts: any = {}) =>
  runMediaSweep({ MEDIA: bucket, DB: db, RL: kv } as never, { now: NOW, ...opts });

describe("media sweep: what it deletes", () => {
  it("deletes an old post image that no row points at", async () => {
    const bucket = fakeBucket([{ key: "acct1/orphan.jpg", uploaded: OLD }]);
    const report = await sweep(bucket, fakeDb([]));
    expect(bucket.deleted).toEqual(["acct1/orphan.jpg"]);
    expect(report.deleted).toBe(1);
    expect(report.complete).toBe(true);
  });

  it("never deletes a video a post still references", async () => {
    // Every generated clip used to be deleted the first Monday after it was
    // made: only image_key was looked up.
    const bucket = fakeBucket([
      { key: "acct1/p1.jpg", uploaded: OLD },
      { key: "acct1/p1.mp4", uploaded: OLD },
      { key: "acct1/old.mp4", uploaded: OLD },
    ]);
    await sweep(bucket, fakeDb(["acct1/p1.jpg"], { videos: ["acct1/p1.mp4"] }));
    expect(bucket.deleted).toEqual(["acct1/old.mp4"]);
  });

  it("never deletes an image a post still references", async () => {
    const bucket = fakeBucket([
      { key: "acct1/kept.jpg", uploaded: OLD },
      { key: "acct1/orphan.jpg", uploaded: OLD },
    ]);
    await sweep(bucket, fakeDb(["acct1/kept.jpg"]));
    expect(bucket.deleted).toEqual(["acct1/orphan.jpg"]);
  });

  it("never deletes inside the grace period, however orphaned", async () => {
    // An image is written to R2 before the post row that references it. Without
    // the grace window the sweep would race that gap and delete it.
    const bucket = fakeBucket([{ key: "acct1/just-uploaded.jpg", uploaded: RECENT }]);
    const report = await sweep(bucket, fakeDb([]));
    expect(bucket.deleted).toEqual([]);
    expect(report.skippedRecent).toBe(1);
  });

  it("sweeps white-label logos under their own key shape", async () => {
    const bucket = fakeBucket([
      { key: "wl/acct1.png", uploaded: OLD },
      { key: "wl/acct2.png", uploaded: OLD },
    ]);
    await sweep(bucket, fakeDb(["wl/acct1.png"]));
    expect(bucket.deleted).toEqual(["wl/acct2.png"]);
  });

  it("leaves keys it does not recognise entirely alone", async () => {
    const bucket = fakeBucket([
      { key: "no-slash-at-all", uploaded: OLD },
      { key: "/leading-slash", uploaded: OLD },
      { key: "trailing/", uploaded: OLD },
      { key: "wl/nested/path.png", uploaded: OLD },
      { key: "wl/notapng.jpg", uploaded: OLD },
    ]);
    const report = await sweep(bucket, fakeDb([]));
    expect(bucket.deleted).toEqual([]);
    expect(report.unrecognised).toBe(5);
  });
});

describe("media sweep: the safety rails", () => {
  it("deletes nothing when the posts index looks empty", async () => {
    // If a migration or a bad deploy left posts.image_key all NULL, every image
    // in the bucket looks orphaned. Aborting is the difference between a quiet
    // no-op and destroying every customer's media.
    const bucket = fakeBucket([
      { key: "acct1/a.jpg", uploaded: OLD },
      { key: "acct1/b.jpg", uploaded: OLD },
    ]);
    const report = await sweep(bucket, fakeDb([], { postsIndex: false }));
    expect(bucket.deleted).toEqual([]);
    expect(report.aborted).toContain("posts-index-empty");
  });

  it("deletes nothing when the logo index looks empty", async () => {
    const bucket = fakeBucket([{ key: "wl/acct1.png", uploaded: OLD }]);
    const report = await sweep(bucket, fakeDb([], { logoIndex: false }));
    expect(bucket.deleted).toEqual([]);
    expect(report.aborted).toContain("logo-index-empty");
  });

  it("aborting one kind does not stop the other", async () => {
    const bucket = fakeBucket([
      { key: "acct1/a.jpg", uploaded: OLD },
      { key: "wl/acct1.png", uploaded: OLD },
    ]);
    await sweep(bucket, fakeDb([], { postsIndex: false, logoIndex: true }));
    expect(bucket.deleted).toEqual(["wl/acct1.png"]);
  });

  it("stops at the delete budget and leaves the rest for the next run", async () => {
    const bucket = fakeBucket(
      Array.from({ length: 10 }, (_, i) => ({ key: `acct1/o${i}.jpg`, uploaded: OLD })),
    );
    const kv = fakeKv();
    const report = await sweep(bucket, fakeDb([]), kv, { maxDeletes: 3 });
    expect(bucket.deleted).toHaveLength(3);
    expect(report.deleted).toBe(3);
    expect(report.complete).toBe(false);
  });

  it("clears the cursor once a sweep completes, so the next one starts fresh", async () => {
    const kv = fakeKv();
    kv.store.set("media-sweep:cursor", "left-over-from-last-time");
    await sweep(fakeBucket([]), fakeDb([]), kv);
    expect(kv.store.has("media-sweep:cursor")).toBe(false);
  });

  it("survives a KV that is unavailable", async () => {
    const broken = {
      async get() { throw new Error("kv down"); },
      async put() { throw new Error("kv down"); },
      async delete() { throw new Error("kv down"); },
    };
    const bucket = fakeBucket([{ key: "acct1/orphan.jpg", uploaded: OLD }]);
    await expect(sweep(bucket, fakeDb([]), broken)).resolves.toBeTruthy();
  });
});

describe("media sweep: the audit trail", () => {
  it("records one entry per affected account, attributed to the system", async () => {
    const bucket = fakeBucket([
      { key: "acct1/a.jpg", uploaded: OLD },
      { key: "acct1/b.jpg", uploaded: OLD },
      { key: "acct2/c.jpg", uploaded: OLD },
    ]);
    const db = fakeDb([]);
    await sweep(bucket, db);
    expect(db.audits).toHaveLength(2);
    for (const args of db.audits) {
      expect(args).toContain("media.swept");
      expect(args).toContain("system@cron");
    }
  });

  it("writes nothing when it deleted nothing", async () => {
    const db = fakeDb([]);
    await sweep(fakeBucket([{ key: "acct1/recent.jpg", uploaded: RECENT }]), db);
    expect(db.audits).toHaveLength(0);
  });
});
