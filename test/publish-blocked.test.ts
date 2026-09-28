import { describe, it, expect } from "vitest";
import { publishBlocker, publishToChannel } from "../src/publish/connector";
import { recordPublishFailure } from "../src/db/posts";
import { MAX_PUBLISH_ATTEMPTS } from "../src/publish/failure";
import { encryptSecret } from "../src/crypto/secrets";
import { MEDIA_LIMITS } from "../src/publish/media";

// The failure this file exists to prevent: a post reported as published when
// nothing was sent. It used to happen two ways -- a platform with no connector,
// and a platform the account never connected -- and both wrote a green tick
// into an append-only audit log.

const post = (over = {}) => ({ id: "p1", platform: "telegram", body: "hi", ...over });
const never = (async () => { throw new Error("must not be called"); }) as never;

describe("publishBlocker", () => {
  it("names the platform that has no connector", () => {
    expect(publishBlocker(post({ platform: "instagram" }), null))
      .toMatch(/instagram publishing is not available yet/);
  });

  it("asks for a connection when the platform could publish but none is set up", () => {
    expect(publishBlocker(post({ platform: "telegram" }), null))
      .toMatch(/no telegram connection/);
  });

  it("catches a connection stored against a different platform", () => {
    const creds = { platform: "discord", creds: {} };
    expect(publishBlocker(post({ platform: "telegram" }), creds))
      .toMatch(/connection is for discord, not telegram/);
  });

  it("passes a platform that can publish and is connected", () => {
    expect(publishBlocker(post(), { platform: "telegram", creds: {} })).toBeNull();
  });
});

describe("a blocked publish", () => {
  it("never returns an externalId, so nothing can be recorded as sent", async () => {
    for (const platform of ["instagram", "telegram"]) {
      const res = await publishToChannel(post({ platform }), null, never);
      expect(res.ok, platform).toBe(false);
      expect(res.externalId, platform).toBeUndefined();
    }
  });

  it("does not call out to the network", async () => {
    // `never` throws if touched. A blocked publish must decide locally.
    await expect(publishToChannel(post({ platform: "instagram" }), null, never))
      .resolves.toMatchObject({ ok: false });
  });
});

// A fake D1 that reports one row changed and remembers the SQL it ran.
function fakeDb() {
  const runs: { sql: string; args: any[] }[] = [];
  return {
    runs,
    prepare(sql: string) {
      return {
        bind(...args: any[]) {
          return { async run() { runs.push({ sql, args }); return { meta: { changes: 1 } }; } };
        },
      };
    },
  } as any;
}

describe("recordPublishFailure", () => {
  it("retries an ordinary failure", async () => {
    const db = fakeDb();
    const out = await recordPublishFailure(db, post(), new Error("chat not found"), 1000);
    expect(out.abandoned).toBe(false);
    expect(out.attempts).toBe(1);
    expect(out.nextAttemptAt).toBeGreaterThan(1000);
  });

  it("abandons a permanent failure on the first attempt", async () => {
    // Retrying cannot conjure a connector or a connection. Five attempts over
    // two days only delays the notification that says so.
    const db = fakeDb();
    const out = await recordPublishFailure(db, post(), new Error("not available yet"), 1000, true);
    expect(out.abandoned).toBe(true);
    expect(out.attempts).toBe(1);
    expect(out.attempts).toBeLessThan(MAX_PUBLISH_ATTEMPTS);
    expect(out.nextAttemptAt).toBeNull();
    expect(db.runs[0].sql).toContain("status = 'failed'");
  });

  it("marks the post failed, never published", async () => {
    const db = fakeDb();
    await recordPublishFailure(db, post(), new Error("x"), 1000, true);
    expect(db.runs[0].sql).not.toContain("published");
  });
});

// checkSchedulable is the gate the schedule route calls. It must refuse before
// a post is queued, rather than letting the cron discover it days later.
describe("checkSchedulable", () => {
  const schedEnv = (conn: any = null) => ({
    CREDENTIALS_KEY: "",
    DB: {
      prepare(sql: string) {
        const stmt: any = {
          bind: () => stmt,
          async first() {
            if (sql.includes("FROM settings")) return { utm_enabled: 0, utm_medium: "social" };
            if (sql.includes("connections")) return conn;
            return null;
          },
          async all() { return { results: [] }; },
        };
        return stmt;
      },
    },
  }) as never;

  const p = (over = {}) => ({
    id: "p1", account_id: "a1", platform: "bluesky", body: "short",
    image_key: null, campaign_id: null, ...over,
  });

  it("refuses a channel the account has not connected", async () => {
    const { checkSchedulable } = await import("../src/publish/publishable");
    const res = await checkSchedulable(schedEnv(), p());
    expect(res.ok).toBe(false);
    expect(res.blocked).toBe(true);
    expect(res.error).toMatch(/no bluesky connection/);
  });

  it("refuses a platform that has no connector at all", async () => {
    const { checkSchedulable } = await import("../src/publish/publishable");
    const res = await checkSchedulable(schedEnv(), p({ platform: "myspace" }));
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/not available yet/);
  });

  it("does not block a hand-posted channel: a person posts it when due", async () => {
    const { checkSchedulable } = await import("../src/publish/publishable");
    const res: any = await checkSchedulable(schedEnv(), p({ platform: "instagram" }));
    expect(res.blocked).toBeUndefined();
  });

  it("warns at schedule time when the image will be dropped, instead of after", async () => {
    // A connected Bluesky account scheduling a post whose image is over the
    // 976 KB cap. The post is accepted -- the image, not the post, is what
    // gets dropped -- but the author hears it now.
    const KEY = Buffer.alloc(32, 7).toString("base64");
    const row = { credentials: await encryptSecret(JSON.stringify({ identifier: "a", appPassword: "p" }), KEY) };
    const env = {
      ...(schedEnv(row) as any),
      CREDENTIALS_KEY: KEY,
      MEDIA: { async head(k: string) { const o: any = await (this as any).get(k); if (!o) return null; const b = await o.arrayBuffer(); return { size: b.byteLength, httpMetadata: o.httpMetadata }; }, async get() { return { arrayBuffer: async () => new Uint8Array(MEDIA_LIMITS.bluesky + 1).buffer, httpMetadata: {} }; } },
    } as never;
    const { checkSchedulable } = await import("../src/publish/publishable");
    const res = await checkSchedulable(env, p({ image_key: "acct/p1.jpg" }));
    expect(res.ok).toBe(true);
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings![0]).toMatch(/bluesky allows 976 KB/);
  });

  it("no warning when the image fits", async () => {
    const KEY = Buffer.alloc(32, 7).toString("base64");
    const row = { credentials: await encryptSecret(JSON.stringify({ identifier: "a", appPassword: "p" }), KEY) };
    const env = {
      ...(schedEnv(row) as any),
      CREDENTIALS_KEY: KEY,
      MEDIA: { async head(k: string) { const o: any = await (this as any).get(k); if (!o) return null; const b = await o.arrayBuffer(); return { size: b.byteLength, httpMetadata: o.httpMetadata }; }, async get() { return { arrayBuffer: async () => new Uint8Array(10).buffer, httpMetadata: {} }; } },
    } as never;
    const { checkSchedulable } = await import("../src/publish/publishable");
    const res = await checkSchedulable(env, p({ image_key: "acct/p1.jpg" }));
    expect(res).toEqual({ ok: true });
  });

  it("warns about a dead link in the body, using the injected fetch", async () => {
    const KEY = Buffer.alloc(32, 7).toString("base64");
    const row = { credentials: await encryptSecret(JSON.stringify({ identifier: "a", appPassword: "p" }), KEY) };
    const env = { ...(schedEnv(row) as any), CREDENTIALS_KEY: KEY } as never;
    const { checkSchedulable } = await import("../src/publish/publishable");
    const seen: string[] = [];
    const fakeFetch = (async (url: string) => { seen.push(url); return { ok: false, status: 404 } as any; }) as any;
    const res = await checkSchedulable(env, p({ body: "Sale on now: https://acme.com/sael." }), fakeFetch);
    expect(res.ok).toBe(true);
    expect(res.warnings).toEqual(["https://acme.com/sael returned 404"]);
    // The trailing full stop stayed with the sentence, not the link.
    expect(seen).toEqual(["https://acme.com/sael"]);
  });
});
