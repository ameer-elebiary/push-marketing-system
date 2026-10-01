import { describe, it, expect } from "vitest";
import { publishToChannel, IMPLEMENTED_PLATFORMS, hasConnector } from "../src/publish/connector";
import {
  DISCORD_MAX_CHARS, isDiscordWebhook, isSlackWebhook, discordPublish, slackPublish,
} from "../src/publish/channels/webhook";
import { BLUESKY_MAX_GRAPHEMES, blueskyPublish, graphemeLength } from "../src/publish/channels/bluesky";

const post = (over = {}) => ({ id: "p1", platform: "telegram", body: "hello world", ...over });
const okJson = (body: any) => ({ ok: true, status: 200, json: async () => body, text: async () => "" }) as any;
const failJson = (status: number, text = "") =>
  ({ ok: false, status, json: async () => ({}), text: async () => text }) as any;

describe("the connector registry", () => {
  it("implements the platforms that are free and need no review", () => {
    // Facebook and Instagram have a connector, but it only runs for an account
    // that connected a Page through the operator's reviewed Meta app.
    expect(IMPLEMENTED_PLATFORMS.sort()).toEqual(["bluesky", "discord", "facebook", "instagram", "linkedin", "mastodon", "slack", "telegram"]);
  });

  it("still stubs the platforms that need app review", () => {
    // TikTok, X and Threads all need platform approval. LinkedIn landed for a
    // member's own profile ("Share on LinkedIn" needs no review); Facebook and
    // Instagram behind META_APP_ID/SECRET (src/publish/channels/meta.ts).
    // When another lands, this test must be updated deliberately.
    for (const p of ["tiktok", "x", "threads"]) {
      expect(hasConnector(p), p).toBe(false);
    }
  });

  it("refuses, rather than reporting success, when nothing is connected", async () => {
    const res = await publishToChannel(post({ platform: "discord" }), null, (async () => {
      throw new Error("must not be called");
    }) as never);
    expect(res.ok).toBe(false);
    expect(res.permanent).toBe(true);
    expect(res.error).toMatch(/no discord connection/);
  });

  it("does not send through a connection belonging to another platform", async () => {
    const res = await publishToChannel(
      post({ platform: "slack" }),
      { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/x" } },
      (async () => { throw new Error("must not be called"); }) as never,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/connection is for discord, not slack/);
  });
});

describe("webhook URL validation", () => {
  it("accepts only https discord.com URLs", () => {
    expect(isDiscordWebhook("https://discord.com/api/webhooks/1/abc")).toBe(true);
    expect(isDiscordWebhook("https://discordapp.com/api/webhooks/1/abc")).toBe(true);
    for (const bad of [
      "http://discord.com/api/webhooks/1/abc",   // plaintext
      "https://evil.com/api/webhooks/1/abc",
      "https://discord.com.evil.com/x",          // suffix trick
      "not a url", "", null, undefined,
    ]) {
      expect(isDiscordWebhook(bad as never), String(bad)).toBe(false);
    }
  });

  it("accepts only https slack.com URLs", () => {
    expect(isSlackWebhook("https://hooks.slack.com/services/T/B/x")).toBe(true);
    expect(isSlackWebhook("https://hooks.slack.com.evil.com/x")).toBe(false);
    expect(isSlackWebhook("http://hooks.slack.com/services/T/B/x")).toBe(false);
  });
});

describe("discordPublish", () => {
  it("posts the body as content", async () => {
    let seen: any = null;
    const res = await discordPublish(
      { webhookUrl: "https://discord.com/api/webhooks/1/abc" }, "hello", "p1",
      (async (url, init) => { seen = { url, body: JSON.parse(init.body) }; return okJson({}); }) as never,
    );
    expect(seen.body).toEqual({ content: "hello" });
    expect(res).toEqual({ ok: true, externalId: "discord-p1" });
  });

  it("refuses an over-length post instead of truncating it", async () => {
    // Silently cutting marketing copy is worse than refusing: the operator is
    // notified and can shorten it themselves.
    const res = await discordPublish(
      { webhookUrl: "https://discord.com/api/webhooks/1/abc" }, "x".repeat(DISCORD_MAX_CHARS + 1), "p1",
      (async () => { throw new Error("must not be called"); }) as never,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toContain(String(DISCORD_MAX_CHARS));
  });

  it("never echoes the webhook URL into the error", async () => {
    // The URL IS the credential.
    const url = "https://discord.com/api/webhooks/1/SUPERSECRETTOKEN";
    const res = await discordPublish({ webhookUrl: url }, "hi", "p1",
      (async () => failJson(401, `bad token for ${url}`)) as never);
    expect(res.ok).toBe(false);
    expect(res.error).not.toContain("SUPERSECRETTOKEN");
  });

  it("turns a network error into a failed result", async () => {
    const res = await discordPublish({ webhookUrl: "https://discord.com/api/webhooks/1/a" }, "hi", "p1",
      (async () => { throw new Error("connection reset"); }) as never);
    expect(res).toEqual({ ok: false, error: "connection reset" });
  });

  it("rejects a bad URL before making any request", async () => {
    const res = await discordPublish({ webhookUrl: "https://evil.com/x" }, "hi", "p1",
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
  });
});

describe("slackPublish", () => {
  it("posts the body as text", async () => {
    let body: any = null;
    const res = await slackPublish({ webhookUrl: "https://hooks.slack.com/services/T/B/x" }, "hello", "p1",
      (async (_u, init) => { body = JSON.parse(init.body); return okJson({}); }) as never);
    expect(body).toEqual({ text: "hello" });
    expect(res.externalId).toBe("slack-p1");
  });
});

describe("graphemeLength", () => {
  it("counts what Bluesky counts, not UTF-16 units", () => {
    expect(graphemeLength("hello")).toBe(5);
    // A flag is two code points and one grapheme; String.length says 4.
    expect(graphemeLength("🇪🇬")).toBe(1);
    expect(graphemeLength("👨‍👩‍👧")).toBe(1);
  });
});

describe("blueskyPublish", () => {
  const creds = { identifier: "acme.bsky.social", appPassword: "abcd-efgh-ijkl-mnop" };

  it("signs in, then posts with the returned token and did", async () => {
    const calls: any[] = [];
    const res = await blueskyPublish(creds, "hello world", "p1", (async (url, init) => {
      calls.push({ url, init });
      if (url.includes("createSession")) return okJson({ accessJwt: "jwt123", did: "did:plc:abc" });
      return okJson({ uri: "at://did:plc:abc/app.bsky.feed.post/xyz" });
    }) as never, () => new Date("2026-09-05T10:00:00Z"));

    expect(calls[0].url).toBe("https://bsky.social/xrpc/com.atproto.server.createSession");
    expect(JSON.parse(calls[0].init.body)).toEqual({ identifier: creds.identifier, password: creds.appPassword });

    expect(calls[1].url).toBe("https://bsky.social/xrpc/com.atproto.repo.createRecord");
    expect(calls[1].init.headers.authorization).toBe("Bearer jwt123");
    expect(JSON.parse(calls[1].init.body)).toEqual({
      repo: "did:plc:abc",
      collection: "app.bsky.feed.post",
      record: {
        $type: "app.bsky.feed.post",
        text: "hello world",
        createdAt: "2026-09-05T10:00:00.000Z",
      },
    });
    expect(res).toEqual({ ok: true, externalId: "at://did:plc:abc/app.bsky.feed.post/xyz" });
  });

  it("refuses a post over the grapheme limit before signing in", async () => {
    const res = await blueskyPublish(creds, "x".repeat(BLUESKY_MAX_GRAPHEMES + 1), "p1",
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("300");
  });

  it("counts emoji as Bluesky does, so a valid post is not wrongly refused", async () => {
    // 300 flags is 1200 UTF-16 units. Length-based counting would reject it.
    let posted = false;
    const res = await blueskyPublish(creds, "🇪🇬".repeat(300), "p1", (async (url) => {
      if (url.includes("createSession")) return okJson({ accessJwt: "j", did: "d" });
      posted = true;
      return okJson({ uri: "at://x" });
    }) as never);
    expect(res.ok).toBe(true);
    expect(posted).toBe(true);
  });

  it("never leaks the app password when sign-in fails", async () => {
    const res = await blueskyPublish(creds, "hi", "p1",
      (async () => failJson(401, `invalid password ${creds.appPassword}`)) as never);
    expect(res.ok).toBe(false);
    expect(res.error).not.toContain(creds.appPassword);
    expect(res.error).toContain("401");
  });

  it("fails cleanly when sign-in returns no token", async () => {
    const res = await blueskyPublish(creds, "hi", "p1", (async () => okJson({})) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("no token");
  });

  it("requires a handle and an app password", async () => {
    for (const bad of [{}, { identifier: "a" }, { appPassword: "b" }, { identifier: "  ", appPassword: "b" }]) {
      const res = await blueskyPublish(bad, "hi", "p1",
        (async () => { throw new Error("must not be called"); }) as never);
      expect(res.ok, JSON.stringify(bad)).toBe(false);
    }
  });

  it("honours a self-hosted PDS but ignores a non-https one", async () => {
    const seen: string[] = [];
    const run = async (service: string) => {
      seen.length = 0;
      await blueskyPublish({ ...creds, service }, "hi", "p1", (async (url) => {
        seen.push(url);
        return url.includes("createSession") ? okJson({ accessJwt: "j", did: "d" }) : okJson({ uri: "u" });
      }) as never);
      return seen[0];
    };
    expect(await run("https://pds.example.com")).toContain("https://pds.example.com/xrpc/");
    expect(await run("http://insecure.example.com")).toContain("https://bsky.social/xrpc/");
    expect(await run("not a url")).toContain("https://bsky.social/xrpc/");
  });

  it("routes through publishToChannel end to end", async () => {
    const res = await publishToChannel(
      post({ platform: "bluesky", body: "from the queue" }),
      { platform: "bluesky", creds },
      (async (url) => url.includes("createSession")
        ? okJson({ accessJwt: "j", did: "d" })
        : okJson({ uri: "at://done" })) as never,
    );
    expect(res).toEqual({ ok: true, externalId: "at://done" });
  });
});
