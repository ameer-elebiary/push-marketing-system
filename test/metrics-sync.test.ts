import { describe, it, expect } from "vitest";
import { fetchBlueskyStats, fetchMastodonStats, mastodonStatusId, runMetricsSync } from "../src/measure/sync";

const ok = (body: any) => ({ ok: true, status: 200, json: async () => body }) as any;

describe("fetchBlueskyStats", () => {
  it("maps like, reply, repost and quote counts by URI", async () => {
    let url = "";
    const m = await fetchBlueskyStats(["at://did:plc:a/app.bsky.feed.post/1"], (async (u: string) => {
      url = u;
      return ok({ posts: [{ uri: "at://did:plc:a/app.bsky.feed.post/1", likeCount: 7, replyCount: 2, repostCount: 3, quoteCount: 1 }] });
    }) as any);
    expect(url).toContain("public.api.bsky.app");
    expect(m.get("at://did:plc:a/app.bsky.feed.post/1")).toEqual({ likes: 7, comments: 2, shares: 4 });
  });
  it("treats junk counts as zero and a failed call as no data", async () => {
    const m = await fetchBlueskyStats(["at://x"], (async () => ok({ posts: [{ uri: "at://x", likeCount: "lots", replyCount: -3 }] })) as any);
    expect(m.get("at://x")).toEqual({ likes: 0, comments: 0, shares: 0 });
    expect((await fetchBlueskyStats(["at://x"], (async () => ({ ok: false, status: 502 })) as any)).size).toBe(0);
  });
});

describe("mastodon", () => {
  it("finds the status id in a status URL or a bare id", () => {
    expect(mastodonStatusId("https://mastodon.social/@acme/113245678901234567")).toBe("113245678901234567");
    expect(mastodonStatusId("113245678901234567")).toBe("113245678901234567");
    expect(mastodonStatusId("mastodon-p1")).toBeNull();
  });
  it("reads favourites, replies and reblogs with the connection's token", async () => {
    let auth = "";
    const e = await fetchMastodonStats("https://m.example/", "tok", "42", (async (_u: string, init: any) => {
      auth = init.headers.authorization;
      return ok({ favourites_count: 5, replies_count: 1, reblogs_count: 2 });
    }) as any);
    expect(auth).toBe("Bearer tok");
    expect(e).toEqual({ likes: 5, comments: 1, shares: 2 });
  });
});

describe("runMetricsSync", () => {
  it("replaces one row per post, and stamps every due post so a dead one is not retried each tick", async () => {
    const writes: any[] = [];
    let stamped: any[] = [];
    const db = {
      prepare(sql: string) {
        return {
          bind: (...a: any[]) => ({
            async all() {
              return { results: [
                { id: "p1", account_id: "a", platform: "bluesky", external_id: "at://1" },
                { id: "p2", account_id: "a", platform: "bluesky", external_id: "at://gone" },
              ] };
            },
            async run() {
              if (sql.includes("INSERT INTO metrics")) writes.push({ sql, a });
              if (sql.startsWith("UPDATE posts SET metrics_synced_at")) stamped = a.slice(1);
              return {};
            },
          }),
        };
      },
    };
    const out = await runMetricsSync({ DB: db } as any, 1_000_000_000_000,
      (async () => ok({ posts: [{ uri: "at://1", likeCount: 3 }] })) as any);
    expect(out).toEqual({ due: 2, synced: 1 });
    expect(writes).toHaveLength(1);
    expect(writes[0].a[0]).toBe("sync:p1");
    expect(writes[0].sql).toContain("ON CONFLICT(id) DO UPDATE SET likes = excluded.likes");
    expect(stamped).toEqual(["p1", "p2"]);
  });
});
