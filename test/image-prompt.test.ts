import { describe, it, expect } from "vitest";
import { imagePrompt, readsAsEnglish } from "../src/ai/image-prompt";

// The image prompt used to be the post copy. Arabic copy came back as a desert
// lake; English words in it came back as garbled lettering on the picture.

const FACTS = [
  { kind: "offer", content: "Specialty coffee subscription, roasted every week" },
  { kind: "voice", content: "warm, short, confident" },
];
const ARABIC = { goal: "إطلاق قهوة الهيل الباردة", body: "جربوا قهوة الهيل الباردة الجديدة هالويكند #قهوة" };
const ENGLISH = { goal: "launch our pistachio croissant", body: "Flaky and buttery. Try it now! https://nimbus.example #croissant 🥐" };

describe("imagePrompt", () => {
  it("asks the text model for an English scene and tells the image model to draw no text", async () => {
    let seen = "";
    const model = async (_s: string, user: string) => { seen = user; return "A glass of iced cardamom cold brew on a wooden bar in morning light."; };
    const { prompt, scene } = await imagePrompt(ARABIC, FACTS, model);
    expect(seen).toContain("قهوة الهيل");
    expect(seen).toContain("Specialty coffee subscription");
    expect(scene).toBe("A glass of iced cardamom cold brew on a wooden bar in morning light.");
    expect(prompt).toContain("iced cardamom cold brew on a wooden bar in morning light. Realistic photograph");
    expect(prompt).toMatch(/No text, letters, words.*logos.*watermarks/);
    // Arabic never reaches the image model: it cannot read it.
    expect(readsAsEnglish(prompt)).toBe(true);
    expect(prompt).not.toMatch(/\p{Script=Arabic}/u);
  });

  it("uses English copy directly when the text model fails, minus links, tags and emoji", async () => {
    const { prompt, scene } = await imagePrompt(ENGLISH, FACTS, async () => { throw new Error("down"); });
    expect(scene).toContain("launch our pistachio croissant. Flaky and buttery");
    expect(prompt).not.toMatch(/https?:|#croissant|🥐/u);
  });

  it("ignores a model reply that is not English", async () => {
    const { scene } = await imagePrompt(ENGLISH, FACTS, async () => "صورة كرواسون");
    expect(scene).toContain("pistachio croissant");
  });

  it("falls back to what the business sells when nothing is in English", async () => {
    const { prompt } = await imagePrompt(ARABIC, FACTS);
    expect(prompt).toContain("Specialty coffee subscription");
    expect(prompt).not.toMatch(/\p{Script=Arabic}/u);
  });

  it("keeps the scene short and on one line", async () => {
    const { scene } = await imagePrompt(ENGLISH, [], async () => "A croissant on a plate.\nSure! Here is more.");
    expect(scene).toBe("A croissant on a plate.");
  });
});

describe("readsAsEnglish", () => {
  it("tells English from Arabic, tolerating a few loan words", () => {
    expect(readsAsEnglish("Our new latte")).toBe(true);
    expect(readsAsEnglish("قهوة سبانيش لاتيه delivery")).toBe(false);
    expect(readsAsEnglish("")).toBe(false);
  });
});
