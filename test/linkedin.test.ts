import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { testWorld } from "./helpers/app";
import { linkedinConnect, linkedinPublish, linkedinText } from "../src/publish/channels/linkedin";
import { readLinkedinState, signLinkedinState } from "../src/routes/connections";
import { IMPLEMENTED_PLATFORMS, needsHand } from "../src/publish/connector";
import { resolveConnection } from "../src/publish/resolve";

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => vi.unstubAllGlobals());

const creds = { accessToken: "tok", personUrn: "urn:li:person:abc", name: "Mona", expiresAt: Date.now() + 86_400_000 };
type Call = { url: string; init: any };
function fake(responses: ((c: Call) => Response)[]) {
  const calls: Call[] = [];
  const f = (async (url: any, init: any) => { const c = { url: String(url), init }; calls.push(c); return responses[calls.length - 1](c); }) as any;
  return { f, calls };
}

describe("linkedinText", () => {
  it("escapes LinkedIn markup and keeps hashtags, Arabic ones too", () => {
    expect(linkedinText("Sale (today) @ 50% off_now #coffee #قهوة")).toBe("Sale \\(today\\) \\@ 50% off\\_now {hashtag|\\#|coffee} {hashtag|\\#|قهوة}");
    expect(linkedinText("a#b")).toBe("a\\#b");
  });
});

describe("linkedinPublish", () => {
  it("posts to the member's profile with the versioned headers", async () => {
    const { f, calls } = fake([() => new Response(null, { status: 201, headers: { "x-restli-id": "urn:li:share:9" } })]);
    const r = await linkedinPublish(creds, "Hello (world)", f);
    expect(r).toEqual({ ok: true, externalId: "urn:li:share:9" });
    expect(calls[0].url).toBe("https://api.linkedin.com/rest/posts");
    expect(calls[0].init.headers).toMatchObject({ authorization: "Bearer tok", "x-restli-protocol-version": "2.0.0" });
    expect(calls[0].init.headers["linkedin-version"]).toMatch(/^\d{6}$/);
    expect(JSON.parse(calls[0].init.body)).toMatchObject({ author: "urn:li:person:abc", commentary: "Hello \\(world\\)", visibility: "PUBLIC", lifecycleState: "PUBLISHED" });
  });
  it("uploads an image first and attaches it", async () => {
    const { f, calls } = fake([
      () => Response.json({ value: { uploadUrl: "https://upload.example/x", image: "urn:li:image:1" } }),
      () => new Response(null, { status: 201 }),
      () => new Response(null, { status: 201, headers: { "x-restli-id": "urn:li:share:2" } }),
    ]);
    const media = { kind: "image", bytes: new Uint8Array(10), contentType: "image/png", alt: "A cup" } as any;
    const r = await linkedinPublish(creds, "x", f, media);
    expect(r.ok).toBe(true);
    expect(calls[1]).toMatchObject({ url: "https://upload.example/x", init: { method: "PUT" } });
    expect(JSON.parse(calls[2].init.body).content).toEqual({ media: { id: "urn:li:image:1", altText: "A cup" } });
  });
  it("an expired or refused sign-in is permanent and says reconnect", async () => {
    const past = await linkedinPublish({ ...creds, expiresAt: 1 }, "x", (() => { throw new Error("no call"); }) as any);
    expect(past).toMatchObject({ ok: false, permanent: true });
    expect(past.error).toContain("reconnect");
    const { f } = fake([() => new Response("{}", { status: 401 })]);
    expect(await linkedinPublish(creds, "x", f)).toMatchObject({ ok: false, permanent: true });
    const { f: f2 } = fake([() => Response.json({ message: "boom" }, { status: 500 })]);
    expect(await linkedinPublish(creds, "x", f2)).toEqual({ ok: false, error: "linkedin 500: boom" });
  });
});

describe("linkedinConnect", () => {
  it("turns a code into a stored profile credential", async () => {
    const { f, calls } = fake([() => Response.json({ access_token: "T", expires_in: 100 }), () => Response.json({ sub: "p1", name: "Mona" })]);
    const r = await linkedinConnect({ clientId: "id", clientSecret: "s", redirectUri: "https://app.test/cb", code: "C" }, f, 1000);
    expect(r).toEqual({ ok: true, creds: { accessToken: "T", personUrn: "urn:li:person:p1", name: "Mona", expiresAt: 101_000 } });
    expect(String(calls[0].init.body)).toContain("code=C");
  });
});

describe("sign-in state", () => {
  it("is bound to who started it, and short-lived", async () => {
    const s = await signLinkedinState("k", "acct", "user", 1000);
    expect(await readLinkedinState("k", s, 2000)).toEqual({ accountId: "acct", userId: "user" });
    expect(await readLinkedinState("other", s, 2000)).toBeNull();
    expect(await readLinkedinState("k", s.replace("acct", "evil"), 2000)).toBeNull();
    expect(await readLinkedinState("k", s, 1000 + 11 * 60_000)).toBeNull();
  });
});

describe("LinkedIn in the product", () => {
  it("LinkedIn posts go to a person only when no profile is connected", () => {
    expect(needsHand("linkedin", null)).toBe(true);
    expect(needsHand("linkedin", { platform: "linkedin", creds })).toBe(false);
    expect(needsHand("instagram", { platform: "instagram", creds: {} })).toBe(true);
    expect(needsHand("telegram", null)).toBe(false);
    const page = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    const auto = /var __autoPost=\[([^\]]*)\]/.exec(page)![1].split(",").map((s) => s.trim().replace(/'/g, ""));
    expect(auto).toEqual(IMPLEMENTED_PLATFORMS);
  });

  it("connects through LinkedIn's sign-in, never a pasted token", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    expect((await a.b.req("POST", "/api/connections/linkedin", { accessToken: "x" })).status).toBe(400);
    // Not configured: back to Settings with a plain message.
    const off = await w.app.request("https://app.test/api/connections/linkedin/start", { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    expect(off.headers.get("location")).toBe("/settings?linkedin=unavailable#s-channels");

    Object.assign(w.env, { LINKEDIN_CLIENT_ID: "cid", LINKEDIN_CLIENT_SECRET: "sec" });
    const start = await w.app.request("https://app.test/api/connections/linkedin/start", { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    const to = new URL(start.headers.get("location")!);
    expect(to.origin + to.pathname).toBe("https://www.linkedin.com/oauth/v2/authorization");
    expect(to.searchParams.get("redirect_uri")).toBe("https://app.test/api/connections/linkedin/callback");
    const state = to.searchParams.get("state")!;

    vi.stubGlobal("fetch", fake([() => Response.json({ access_token: "T", expires_in: 5_184_000 }), () => Response.json({ sub: "p1", name: "Mona" })]).f);
    const cb = await w.app.request(`https://app.test/api/connections/linkedin/callback?code=C&state=${encodeURIComponent(state)}`, { headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    expect(cb.headers.get("location")).toBe("/settings?linkedin=connected#s-channels");
    const conn = await resolveConnection(w.env, a.accountId, "linkedin");
    expect(conn!.creds).toMatchObject({ accessToken: "T", personUrn: "urn:li:person:p1", name: "Mona" });
    const list = await a.b.req("GET", "/api/connections");
    expect(list.json.connections[0]).toMatchObject({ platform: "linkedin", name: "Mona" });
    expect(list.json.linkedin_ready).toBe(true);

    // A state from another account is refused.
    const b = await w.signup("other");
    const stolen = await w.app.request(`https://app.test/api/connections/linkedin/callback?code=C&state=${encodeURIComponent(state)}`, { headers: { cookie: `sid=${b.b.sid}` } }, w.env);
    expect(stolen.headers.get("location")).toBe("/settings?linkedin=expired#s-channels");
  });
});

describe("sign-in expiry warnings", () => {
  it("warn owners once a week before, and once when it lapses", async () => {
    const { runLinkedinExpiryCheck } = await import("../src/notify/linkedin-expiry");
    const { encryptSecret } = await import("../src/crypto/secrets");
    const { upsertConnection } = await import("../src/db/connections");
    const w = testWorld();
    const a = await w.signup("acme");
    const DAY = 86_400_000, exp = 100 * DAY;
    await upsertConnection(w.db, a.accountId, "linkedin", await encryptSecret(JSON.stringify({ ...creds, expiresAt: exp }), w.env.CREDENTIALS_KEY));
    expect(await runLinkedinExpiryCheck(w.env, exp - 10 * DAY)).toBe(0);
    expect(await runLinkedinExpiryCheck(w.env, exp - 6 * DAY)).toBe(1);
    expect(await runLinkedinExpiryCheck(w.env, exp - 5 * DAY)).toBe(0);
    expect(await runLinkedinExpiryCheck(w.env, exp + DAY)).toBe(1);
    expect(await runLinkedinExpiryCheck(w.env, exp + 2 * DAY)).toBe(0);
    const titles = (w.db.sqlite.prepare("SELECT title FROM notifications WHERE user_id = ? ORDER BY created_at").all(a.userId) as any[]).map((n) => n.title);
    expect(titles).toEqual([`LinkedIn sign-in ends on ${new Date(exp).toISOString().slice(0, 10)}`, "LinkedIn sign-in has expired"]);
  });
});
