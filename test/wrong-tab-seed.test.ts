import { describe, it, expect } from "vitest";
import app from "../src/index";
import { UI_JS } from "../src/ui/design";
import { testWorld } from "./helpers/app";

// The wrong-tab guard (X-Account-Id, 409 on mismatch) only protects a request
// that carries the header. The tab must know its account from the moment it
// loads -- not from a later /api/account read, which another tab's switch
// could already have changed, and which the page's own first requests beat.

describe("a logged-in page knows its account before it makes a request", () => {
  it("is rendered with the session's account in it; public pages are not", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const ctx: any = { waitUntil() {}, passThroughOnException() {} };
    const get = (path: string, headers: Record<string, string> = {}) =>
      (app as any).fetch(new Request(`https://app.test${path}`, { headers }), w.env, ctx) as Promise<Response>;
    const page = await get("/team", { cookie: `sid=${a.b.sid}` });
    expect(page.status).toBe(200);
    expect(await page.text()).toContain(`<meta name="pm-account" content="${a.accountId}"`);
    // Rendered per request: the next person's page carries their account, never the last one's.
    const b = await w.signup("bravo");
    const other = await (await get("/settings", { cookie: `sid=${b.b.sid}` })).text();
    expect(other).toContain(`<meta name="pm-account" content="${b.accountId}"`);
    expect(other).not.toContain(a.accountId);
    const login = await get("/login");
    expect(await login.text()).not.toContain('<meta name="pm-account" content=');
  });

  it("sends that account on the very first /api/ call, before anything else has loaded", async () => {
    const sent: Array<{ url: string; account: string | null }> = [];
    const window: any = {
      fetch: async (url: string, init: any) => {
        sent.push({ url, account: new Headers(init?.headers).get("X-Account-Id") });
        return new Response("{}", { status: 200 });
      },
    };
    const document: any = {
      querySelector: (sel: string) => (sel === 'meta[name="pm-account"]' ? { content: "acct-seeded" } : null),
      getElementById: () => null,
      addEventListener: () => {},
    };
    const location = { href: "https://app.test/app", origin: "https://app.test" };
    new Function("window", "document", "location", "fetch", UI_JS)(window, document, location, window.fetch);

    await window.fetch("/api/studio/posts", { method: "POST" });
    await window.fetch("https://elsewhere.example/api/x");
    await window.fetch("/auth/switch", { method: "POST" });
    expect(sent).toEqual([
      { url: "/api/studio/posts", account: "acct-seeded" },
      { url: "https://elsewhere.example/api/x", account: null },   // never to another origin
      { url: "/auth/switch", account: null },                       // switching works from any tab
    ]);
  });
});
