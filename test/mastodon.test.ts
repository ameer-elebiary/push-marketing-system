import { describe, it, expect } from "vitest";
import { MASTODON_MAX_CHARS, isMastodonInstance, mastodonPublish } from "../src/publish/channels/mastodon";
import { verifyConnection } from "../src/publish/verify";

const creds = { instanceUrl: "https://mastodon.social", accessToken: "tok_abc123" };
const IMG = { bytes: new Uint8Array([1, 2, 3]), contentType: "image/jpeg", alt: "Coffee beans on linen" };
const okJson = (body: any, status = 200) =>
  ({ ok: status < 400, status, json: async () => body, text: async () => "" }) as any;

describe("isMastodonInstance", () => {
  it("accepts an https origin", () => {
    expect(isMastodonInstance("https://mastodon.social")).toBe(true);
    expect(isMastodonInstance("https://mastodon.social/")).toBe(true);
  });

  it("rejects a profile URL, which is what people paste by mistake", () => {
    expect(isMastodonInstance("https://mastodon.social/@acme")).toBe(false);
  });

  it("rejects plaintext and junk", () => {
    for (const bad of ["http://mastodon.social", "mastodon.social", "", null, undefined]) {
      expect(isMastodonInstance(bad as never), String(bad)).toBe(false);
    }
  });
});

describe("mastodonPublish", () => {
  it("posts the status to the customer's own instance", async () => {
    let seen: any = null;
    const res = await mastodonPublish(creds, "hello fediverse", "p1", (async (url, init) => {
      seen = { url, init };
      return okJson({ url: "https://mastodon.social/@acme/1", id: "1" });
    }) as never);
    expect(seen.url).toBe("https://mastodon.social/api/v1/statuses");
    expect(seen.init.headers.authorization).toBe("Bearer tok_abc123");
    expect(JSON.parse(seen.init.body)).toEqual({ status: "hello fediverse" });
    expect(res).toEqual({ ok: true, externalId: "https://mastodon.social/@acme/1" });
  });

  it("sends an idempotency key, so a retry cannot double-post", async () => {
    // Mastodon holds the key for an hour; without it a timeout followed by the
    // publish retry would post the same thing twice.
    let key = "";
    await mastodonPublish(creds, "hi", "p1",
      (async (_u, init) => { key = init.headers["idempotency-key"]; return okJson({ id: "1" }); }) as never);
    expect(key).toBe("push-p1");
  });

  it("uploads the image and attaches it, with the alt text as description", async () => {
    const calls: any[] = [];
    await mastodonPublish(creds, "hi", "p1", (async (url, init) => {
      calls.push({ url, init });
      if (url.includes("/api/v2/media")) return okJson({ id: "media9" });
      return okJson({ id: "1" });
    }) as never, IMG);

    const upload = calls.find((c) => c.url.includes("/api/v2/media"));
    expect(upload.init.body.get("description")).toBe("Coffee beans on linen");
    expect(JSON.parse(calls.at(-1)!.init.body).media_ids).toEqual(["media9"]);
  });

  it("waits for a still-processing upload before posting", async () => {
    // v2/media answers 202 while transcoding, and posting an id that is not
    // ready is a 422.
    let checks = 0;
    const calls: string[] = [];
    await mastodonPublish(creds, "hi", "p1", (async (url) => {
      calls.push(url);
      if (url.includes("/api/v2/media")) return okJson({ id: "m1" }, 202);
      if (url.includes("/api/v1/media/m1")) { checks++; return okJson({ id: "m1" }, checks >= 2 ? 200 : 206); }
      return okJson({ id: "1" });
    }) as never, IMG);
    expect(checks).toBeGreaterThanOrEqual(2);
    // and it only posted once it had a ready id
    const status = calls.filter((u) => u.endsWith("/api/v1/statuses"));
    expect(status).toHaveLength(1);
    expect(calls.indexOf(status[0])).toBe(calls.length - 1);
  });

  it("posts the text anyway when the upload never becomes ready", async () => {
    const res = await mastodonPublish(creds, "hi", "p1", (async (url) => {
      if (url.includes("/api/v2/media")) return okJson({ id: "m1" }, 202);
      if (url.includes("/api/v1/media/")) return okJson({}, 206);   // never finishes
      return okJson({ id: "1" });
    }) as never, IMG);
    expect(res.ok).toBe(true);
  });

  it("refuses an over-length post", async () => {
    const res = await mastodonPublish(creds, "x".repeat(MASTODON_MAX_CHARS + 1), "p1",
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain(String(MASTODON_MAX_CHARS));
  });

  it("never echoes the access token", async () => {
    const res = await mastodonPublish(creds, "hi", "p1",
      (async () => ({ ok: false, status: 401, text: async () => `bad token ${creds.accessToken}` })) as never);
    expect(res.ok).toBe(false);
    expect(res.error).not.toContain(creds.accessToken);
  });

  it("requires a valid instance URL and a token", async () => {
    const noop = (async () => { throw new Error("must not be called"); }) as never;
    expect((await mastodonPublish({ accessToken: "t" }, "hi", "p1", noop)).ok).toBe(false);
    expect((await mastodonPublish({ instanceUrl: "https://m.social" }, "hi", "p1", noop)).ok).toBe(false);
  });
});

describe("mastodon verification", () => {
  it("reads verify_credentials and posts nothing", async () => {
    const urls: string[] = [];
    const res = await verifyConnection("mastodon", creds, (async (url) => {
      urls.push(url);
      return okJson({ username: "acme" });
    }) as never);
    expect(urls).toEqual(["https://mastodon.social/api/v1/accounts/verify_credentials"]);
    expect(res.ok).toBe(true);
    expect(res.detail).toContain("@acme@mastodon.social");
  });

  it("fails a revoked token without echoing it", async () => {
    const res = await verifyConnection("mastodon", creds,
      (async () => ({ ok: false, status: 401, json: async () => ({}), text: async () => creds.accessToken })) as never);
    expect(res.ok).toBe(false);
    expect(res.error).not.toContain(creds.accessToken);
  });
});
