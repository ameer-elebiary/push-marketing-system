import { describe, it, expect } from "vitest";
import { testWorld } from "./helpers/app";
import { whitelabelRoutes } from "../src/routes/account";

// A white-label logo is served publicly from this origin. An SVG with a script
// in it would run as the app for anyone who opened its link.
describe("white-label logo upload", () => {
  it("accepts only real PNG, JPEG or WebP bytes, whatever the upload claims", async () => {
    const w = testWorld();
    const puts: any[] = [];
    w.env.MEDIA = { async put(k: string, _b: any, o: any) { puts.push({ k, type: o?.httpMetadata?.contentType }); }, async get() { return null; }, async delete() {} };
    w.app.route("/api/whitelabel", whitelabelRoutes);
    const a = await w.signup("acme");
    const send = (bytes: Uint8Array, type: string, name: string) => {
      const fd = new FormData(); fd.append("logo", new Blob([bytes], { type }), name);
      return w.app.request("https://app.test/api/whitelabel/logo", { method: "POST", body: fd, headers: { cookie: `sid=${a.b.sid}` } }, w.env);
    };
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    expect((await send(svg, "image/svg+xml", "logo.svg")).status).toBe(400);
    // Lying about the type does not help either.
    expect((await send(svg, "image/png", "logo.png")).status).toBe(400);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect((await send(png, "application/octet-stream", "x")).status).toBe(200);
    expect(puts).toEqual([{ k: `wl/${a.accountId}.png`, type: "image/png" }]);
  });
});
