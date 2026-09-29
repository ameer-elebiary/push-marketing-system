import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { readFileSync } from "node:fs";
import { requirePage } from "../src/auth/middleware";

// A link from an email to a page (or a post) must come back there after login.
describe("logged-out page visits", () => {
  it("go to login with the page to return to", async () => {
    const app = new Hono();
    app.get("*", requirePage, (c) => c.text("ok"));
    const env: any = { DB: { prepare: () => ({ bind: () => ({ first: async () => null }) }) } };
    const go = async (path: string) => (await app.request(`https://app.test${path}`, {}, env)).headers.get("location");
    expect(await go("/dashboard?x=1")).toBe("/login?next=%2Fdashboard%3Fx%3D1");
    expect(await go("/app")).toBe("/login");
  });

  it("the login page keeps a post's #anchor", () => {
    const page = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    const raw = /function nextUrl\(\)\{[\s\S]*?\n      \}/.exec(page)![0];
    // Exactly as the browser gets it: evaluated as the template literal it sits in.
    const src = new Function("return `" + raw.replace(/`/g, "\\`") + "`")();
    const run = (search: string, hash: string) => new Function("location", "URL", "URLSearchParams", `${src}; return nextUrl();`)(
      { search, hash, origin: "https://app.test" }, URL, URLSearchParams);
    expect(run("", "#post-abc")).toBe("/app#post-abc");
    expect(run("?next=%2Fdashboard", "#res-1")).toBe("/dashboard#res-1");
    expect(run("?next=%2F%2Fevil.example", "")).toBe("/app");
    expect(run("", "#<x>")).toBe("/app");
  });
});
