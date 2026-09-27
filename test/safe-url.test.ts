import { describe, it, expect } from "vitest";
import { safeHttpUrl } from "../src/research/url";

// Cited sources come from the model, which reads fetched pages: only web links pass.
describe("safeHttpUrl", () => {
  it("keeps http and https, drops everything else", () => {
    expect(safeHttpUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(safeHttpUrl("http://example.com")).toBe("http://example.com/");
    for (const bad of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,<b>x</b>", "vbscript:x", "/relative", "", null, 42])
      expect(safeHttpUrl(bad)).toBeNull();
  });
});
