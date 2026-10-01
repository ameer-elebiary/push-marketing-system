import { describe, it, expect } from "vitest";
import { VERIFIABLE, verifyConnection } from "../src/publish/verify";

// The point of these checks is that they are READ-ONLY. A customer has to be
// able to press Check on a live channel without anything appearing in it.

const json = (status: number, body: any) =>
  ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) }) as any;

describe("verifyConnection", () => {
  it("covers every platform with a connector", () => {
    expect(VERIFIABLE.sort()).toEqual(["bluesky", "discord", "facebook", "instagram", "linkedin", "mastodon", "scroll", "slack", "telegram"]);
  });

  it("refuses a platform it has no check for", async () => {
    const res = await verifyConnection("tiktok", {}, (async () => {
      throw new Error("must not be called");
    }) as never);
    expect(res.ok).toBe(false);
  });
});

describe("telegram", () => {
  const creds = { botToken: "123:abc", chatId: "@acme" };

  it("checks the token and the channel, and posts nothing", async () => {
    const urls: string[] = [];
    const res = await verifyConnection("telegram", creds, (async (url) => {
      urls.push(url);
      if (url.includes("getMe")) return json(200, { ok: true, result: { username: "acmebot" } });
      return json(200, { ok: true, result: { title: "Acme News" } });
    }) as never);

    expect(urls.some((u) => u.includes("/getMe"))).toBe(true);
    expect(urls.some((u) => u.includes("/getChat"))).toBe(true);
    expect(urls.some((u) => u.includes("sendMessage") || u.includes("sendPhoto"))).toBe(false);
    expect(res.ok).toBe(true);
    expect(res.detail).toContain("acmebot");
    expect(res.detail).toContain("Acme News");
  });

  it("reports a bad token in Telegram's own words", async () => {
    const res = await verifyConnection("telegram", creds,
      (async () => json(401, { ok: false, description: "Unauthorized" })) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("Unauthorized");
  });

  it("catches the half people get wrong: valid token, no channel access", async () => {
    const res = await verifyConnection("telegram", creds, (async (url) =>
      url.includes("getMe")
        ? json(200, { ok: true, result: { username: "acmebot" } })
        : json(400, { ok: false, description: "chat not found" })) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("chat not found");
  });

  it("never returns the bot token in the error", async () => {
    const res = await verifyConnection("telegram", creds,
      (async () => json(401, { ok: false, description: `bad token 123:abcdef1234567890abcdef` })) as never);
    expect(res.error).not.toContain("abcdef1234567890abcdef");
  });
});

describe("discord", () => {
  it("reads the webhook rather than posting to it", async () => {
    let method: string | undefined = "POST";
    const res = await verifyConnection("discord", { webhookUrl: "https://discord.com/api/webhooks/1/a" },
      (async (_u, init) => { method = init?.method; return json(200, { name: "marketing" }); }) as never);
    expect(method).toBeUndefined();          // a plain GET
    expect(res.ok).toBe(true);
    expect(res.detail).toContain("marketing");
  });

  it("fails a deleted webhook", async () => {
    const res = await verifyConnection("discord", { webhookUrl: "https://discord.com/api/webhooks/1/a" },
      (async () => json(404, {})) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("404");
  });

  it("rejects a non-discord host without any request", async () => {
    const res = await verifyConnection("discord", { webhookUrl: "https://evil.com/x" },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
  });
});

describe("bluesky", () => {
  const creds = { identifier: "acme.bsky.social", appPassword: "abcd-efgh-ijkl-mnop" };

  it("signs in and stops there", async () => {
    const urls: string[] = [];
    const res = await verifyConnection("bluesky", creds, (async (url) => {
      urls.push(url);
      return json(200, { accessJwt: "jwt", did: "did:plc:x", handle: "acme.bsky.social" });
    }) as never);
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain("createSession");
    expect(res.ok).toBe(true);
    expect(res.detail).toContain("acme.bsky.social");
  });

  it("fails a wrong app password without echoing it", async () => {
    const res = await verifyConnection("bluesky", creds,
      (async () => json(401, { error: `bad password ${creds.appPassword}` })) as never);
    expect(res.ok).toBe(false);
    expect(res.error).not.toContain(creds.appPassword);
  });

  it("requires both fields", async () => {
    const res = await verifyConnection("bluesky", { identifier: "a" },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
  });
});

describe("slack", () => {
  it("validates the URL but flags that it was never exercised", async () => {
    // An incoming webhook has no read endpoint. Reporting a plain tick here
    // would claim a check that never happened.
    const res = await verifyConnection("slack", { webhookUrl: "https://hooks.slack.com/services/T/B/x" },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(true);
    expect(res.unverified).toBe(true);
    expect(res.detail).toContain("cannot be tested");
  });

  it("still rejects a URL that is not Slack's", async () => {
    const res = await verifyConnection("slack", { webhookUrl: "https://evil.com/x" },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
  });
});

describe("failures in general", () => {
  it("turns a network error into a result rather than raising", async () => {
    const res = await verifyConnection("telegram", { botToken: "t", chatId: "c" },
      (async () => { throw new Error("connection reset"); }) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("connection reset");
  });
});

describe("linkedin", () => {
  const future = Date.now() + 30 * 86_400_000;
  const creds = { accessToken: "tok", personUrn: "urn:li:person:abc", name: "Sara", expiresAt: future };

  it("reads who the token belongs to, with a GET only, and says until when", async () => {
    const calls: any[] = [];
    const res = await verifyConnection("linkedin", creds, (async (url, init) => {
      calls.push([url, init?.method ?? "GET", init?.headers?.authorization]);
      return json(200, { sub: "abc", name: "Sara Ali" });
    }) as never);
    expect(calls).toEqual([["https://api.linkedin.com/v2/userinfo", "GET", "Bearer tok"]]);
    expect(res.ok).toBe(true);
    expect(res.detail).toBe(`signed in as Sara Ali, until ${new Date(future).toISOString().slice(0, 10)}`);
  });

  it("says to sign in again when the token is expired or refused", async () => {
    const expired = await verifyConnection("linkedin", { ...creds, expiresAt: Date.now() - 1 },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(expired).toMatchObject({ ok: false });
    expect(expired.error).toContain("Sign in again");
    const refused = await verifyConnection("linkedin", creds, (async () => json(401, {})) as never);
    expect(refused.ok).toBe(false);
    expect(refused.error).toContain("Sign in again");
    const other = await verifyConnection("linkedin", creds, (async () => json(200, { sub: "zzz" })) as never);
    expect(other.ok).toBe(false);
  });
});
