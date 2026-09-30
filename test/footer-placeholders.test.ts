import { describe, it, expect } from "vitest";
import app from "../src/index";
import { CONTACT_EMAIL, JURISDICTION, REGISTERED_ADDRESS } from "../src/brand/identity";

// The footer is on every public page: an unset identity value hides its row there.
// The legal documents keep the bracket, because there it marks an unfinished clause.
const get = (path: string): Promise<Response> => (app as any).fetch(new Request(`https://app.test${path}`), { APP_ORIGIN: "https://app.test" }, { waitUntil() {}, passThroughOnException() {} });
const footer = (h: string) => h.slice(h.indexOf('<footer class="pm-foot'));

describe("footer placeholders", () => {
  it.skipIf(!!(CONTACT_EMAIL && REGISTERED_ADDRESS && JURISDICTION))("no bracket reaches a footer while values are unset", async () => {
    for (const p of ["/", "/pricing", "/ar", "/ar/eg", "/help"]) {
      const f = footer(await (await get(p)).text());
      expect(f, p).toContain("pm-foot");
      expect(f, p).not.toMatch(/\[(CONTACT EMAIL|REGISTERED ADDRESS|JURISDICTION)\]/);
      expect(f, p).not.toMatch(/Operated from\s*\./);
    }
  });

  it.skipIf(!!CONTACT_EMAIL)("the Terms still show what is left to fill", async () => {
    const h = await (await get("/terms")).text();
    expect(h.slice(0, h.indexOf('<footer class="pm-foot'))).toContain("[CONTACT EMAIL]");
  });
});
