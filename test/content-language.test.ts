import { describe, it, expect } from "vitest";
import { assembleBrainContext, CONTENT_LANGUAGES, isContentLanguage } from "../src/brain/assembler";

const facts = [{ kind: "voice", content: "warm, playful" }];

describe("content language in the brand context", () => {
  it("adds nothing for English, so existing brands generate exactly as before", () => {
    expect(assembleBrainContext("Acme", facts, "en")).toBe(assembleBrainContext("Acme", facts));
    expect(assembleBrainContext("Acme", facts)).not.toContain("LANGUAGE:");
  });

  it("briefs each Arabic register against its own failure mode", () => {
    const eg = assembleBrainContext("Acme", facts, "ar-eg");
    expect(eg).toContain("LANGUAGE:");
    expect(eg).toMatch(/Egyptian Arabic/);
    expect(eg).toMatch(/not Modern Standard/);
    expect(eg).toMatch(/never Arabizi/);
    expect(assembleBrainContext("Acme", facts, "ar-sa")).toMatch(/never Egyptian expressions/);
    expect(assembleBrainContext("Acme", facts, "ar-msa")).toMatch(/never archaic/);
    expect(assembleBrainContext("Acme", facts, "bilingual")).toMatch(/Arabic version first/);
  });

  it("puts the language before the brand facts, where it frames them", () => {
    const ctx = assembleBrainContext("Acme", facts, "ar-sa");
    expect(ctx.indexOf("LANGUAGE:")).toBeLessThan(ctx.indexOf("warm, playful"));
  });

  it("an unknown language falls back to no instruction rather than a broken one", () => {
    expect(assembleBrainContext("Acme", facts, "klingon")).not.toContain("LANGUAGE:");
  });
});

describe("isContentLanguage", () => {
  it("accepts exactly the offered set", () => {
    for (const k of Object.keys(CONTENT_LANGUAGES)) expect(isContentLanguage(k), k).toBe(true);
    for (const bad of ["ar", "AR-EG", "", null, 3, "__proto__"]) expect(isContentLanguage(bad), String(bad)).toBe(false);
  });
});

describe("Arabic briefs, per the Arabic content review", () => {
  it("every Arabic register carries the culture rules; English does not", async () => {
    const { assembleBrainContext, marketForLanguage } = await import("../src/brain/assembler");
    for (const l of ["ar-eg", "ar-sa", "ar-msa", "bilingual"]) expect(assembleBrainContext("Acme", [], l)).toContain("CULTURE:");
    expect(assembleBrainContext("Acme", [], "en")).not.toContain("CULTURE:");
    expect(assembleBrainContext("Acme", [], "ar-sa")).toContain("شامل الضريبة");
    expect(assembleBrainContext("Acme", [], "bilingual")).toMatch(/never Egyptian slang/);
    expect([marketForLanguage("ar-eg"), marketForLanguage("ar-sa"), marketForLanguage("ar-msa"), marketForLanguage("en")])
      .toEqual(["egypt", "saudi", "pan_arab", undefined]);
  });
});
