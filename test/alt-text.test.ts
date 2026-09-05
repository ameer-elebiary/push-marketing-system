import { describe, it, expect } from "vitest";
import { ALT_MAX_CHARS, altTextFromPrompt } from "../src/ai/alt-text";

// Alt text has to describe the PICTURE. Passing the post copy satisfies
// Bluesky's lexicon while telling a screen-reader user nothing they did not
// already hear from the post itself.

const REAL_PROMPT =
  "Social media photo for an instagram post. On-brand, vibrant, no text overlay. " +
  "Post copy: Weekend sale on all coffee beans — 20% off Saturday only!";

describe("altTextFromPrompt", () => {
  it("drops the instructions aimed at the image generator", () => {
    const alt = altTextFromPrompt("Social media photo for an instagram post. On-brand, vibrant, no text overlay. A flat lay of coffee beans on linen.");
    expect(alt).toBe("A flat lay of coffee beans on linen.");
  });

  it("drops the post copy that was appended for context", () => {
    // The copy is what the reader already has; repeating it is the bug.
    const alt = altTextFromPrompt(REAL_PROMPT, "Weekend sale on all coffee beans");
    expect(alt).not.toContain("20% off");
    expect(alt).not.toContain("Post copy");
  });

  it("falls back to the copy when nothing describing the image is left", () => {
    // Better than an empty alt attribute, which reads as an unlabelled image.
    const alt = altTextFromPrompt(REAL_PROMPT, "Weekend sale on all coffee beans");
    expect(alt).toBe("Weekend sale on all coffee beans");
  });

  it("returns null when there is nothing at all to say", () => {
    expect(altTextFromPrompt("", "")).toBeNull();
    expect(altTextFromPrompt(null as never)).toBeNull();
    expect(altTextFromPrompt("   ", "  ")).toBeNull();
  });

  it("starts with a capital and collapses whitespace", () => {
    expect(altTextFromPrompt("a  mug\n\non   a  table")).toBe("A mug on a table");
  });

  it("keeps alt text short enough to be read aloud", () => {
    const alt = altTextFromPrompt("x".repeat(600))!;
    expect(alt.length).toBeLessThanOrEqual(ALT_MAX_CHARS);
  });

  it("cuts on a word boundary rather than mid-word", () => {
    const words = ("barista pouring latte art ".repeat(30)).trim();
    const alt = altTextFromPrompt(words)!;
    expect(alt.length).toBeLessThanOrEqual(ALT_MAX_CHARS);
    // the function capitalises the first letter, so compare the rest verbatim
    expect(words.slice(1).startsWith(alt.slice(1))).toBe(true);
    expect(alt.endsWith(" ")).toBe(false);
    // and it stopped at a word boundary, not mid-word
    expect(words.slice(alt.length, alt.length + 1)).toMatch(/\s|^$/);
  });
});
