import { describe, it, expect } from "vitest";
import { VERIFIABLE, verifyConnection } from "../src/publish/verify";

const json = (status: number, body: any) =>
  ({ ok: status < 400, status, json: async () => body, text: async () => JSON.stringify(body) }) as any;

describe("verifyConnection — scroll", () => {
  it("adds scroll to the list of platforms with a check", () => {
    expect(VERIFIABLE.includes("scroll")).toBe(true);
    expect(VERIFIABLE).toEqual(["telegram", "discord", "slack", "bluesky", "mastodon", "linkedin", "scroll", "facebook", "instagram"]);
  });

  it("reads the ingest URL rather than posting to it", async () => {
    let method: string | undefined = "POST";
    const creds = { ingestUrl: "https://scroll.example.com/ingest", ingestKey: "k" };
    const res = await verifyConnection("scroll", creds, (async (_u: string, init: any) => {
      method = init?.method;
      return json(200, { ok: true, paused: false });
    }) as never);
    expect(method).toBe("GET");
    expect(res.ok).toBe(true);
    expect(res.detail).toContain("scroll");
  });

  it("reports a reachable but paused ingest as a warning, not a failure", async () => {
    const creds = { ingestUrl: "https://scroll.example.com/ingest", ingestKey: "k" };
    const res = await verifyConnection("scroll", creds, (async () => json(200, { ok: true, paused: true })) as never);
    expect(res.ok).toBe(false);
    expect(res.unverified).toBeUndefined();
    expect(res.error).toContain("paused");
  });

  it("reports a non-200 ingest as a failure", async () => {
    const creds = { ingestUrl: "https://scroll.example.com/ingest", ingestKey: "k" };
    const res = await verifyConnection("scroll", creds, (async () => json(503, { ok: false })) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("503");
  });

  it("rejects a non-http ingest URL without making a request", async () => {
    const res = await verifyConnection("scroll", { ingestUrl: "not-a-url", ingestKey: "k" },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("URL");
  });

  it("rejects when the ingest URL looks fine but no key is set", async () => {
    const res = await verifyConnection("scroll", { ingestUrl: "https://scroll.example.com/ingest" },
      (async () => { throw new Error("must not be called"); }) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("key");
  });

  it("keeps the ingest URL out of the error when the service rejects it", async () => {
    const url = "https://scroll.example.com/ingest";
    const creds = { ingestUrl: url, ingestKey: "k" };
    const res = await verifyConnection("scroll", creds, (async () => json(403, { error: `rejected ${url}` })) as never);
    expect(res.error).not.toContain(url);
    expect(res.error).toContain("403");
  });

  it("turns a network error into a result rather than raising", async () => {
    const creds = { ingestUrl: "https://scroll.example.com/ingest", ingestKey: "k" };
    const res = await verifyConnection("scroll", creds, (async () => { throw new Error("connection reset"); }) as never);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("connection reset");
  });

  it("accepts a plain reachable response with no payload fields", async () => {
    const creds = { ingestUrl: "https://scroll.example.com/ingest", ingestKey: "k" };
    const res = await verifyConnection("scroll", creds, (async () => json(200, { hey: "there" })) as never);
    expect(res.ok).toBe(true);
    expect(res.detail).toContain("reachable");
  });
});
