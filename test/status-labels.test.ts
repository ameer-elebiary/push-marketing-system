import { describe, it, expect } from "vitest";
import { STATUS_LABEL, UI_JS, statusLabel } from "../src/ui/design";
import * as pages from "../src/ui/pages";

// People read words, not column values: one map turns every status into them.
describe("status labels", () => {
  it("covers every post status in plain words", () => {
    expect(statusLabel("pending_review")).toBe("In review");
    expect(statusLabel("published")).toBe("Live");
    expect(statusLabel("failed")).toBe("Failed");
    expect(Object.values(STATUS_LABEL).every((l) => /^[A-Z][a-z ]+$/.test(l))).toBe(true);
  });

  it("the page script reads the same map, including for failed and rejected pills", () => {
    const run = new Function("document", "window", UI_JS + "\nreturn { pmStatus, pmSteps };")({ addEventListener() {}, querySelector() { return null; } }, {});
    expect(run.pmStatus("pending_review")).toBe("In review");
    expect(run.pmSteps("failed")).toContain(">Failed<");
    expect(run.pmSteps("rejected")).toContain(">Rejected<");
  });

  it("the Studio filter and the ROI results never show a raw status", async () => {
    const studio = String(await (pages.AppShell({}) as any));
    const filter = studio.slice(studio.indexOf('id="fltStatus"'), studio.indexOf("</select>", studio.indexOf('id="fltStatus"')));
    expect(filter).toContain('<option value="pending_review">In review</option>');
    expect(filter).not.toMatch(/>[a-z_]+</);
    const roi = String(await (pages.Dashboard({}) as any));
    expect(roi).toContain("esc(pmStatus(p.status))");
    expect(roi).not.toContain("esc(p.status)");
  });
});
