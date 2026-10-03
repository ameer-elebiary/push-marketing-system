import { describe, it, expect, vi } from "vitest";
import { foreignWords, stripForeign } from "../src/ai/script-guard";
import { generatePosts, guardScript } from "../src/ai/generate";

describe("foreignWords", () => {
  it("flags Cyrillic, Chinese and Vietnamese words", () => {
    expect(foreignWords("عرض خاص привет اليوم")).toEqual(["привет"]);
    expect(foreignWords("قهوة 你好 لذيذة")).toEqual(["你好"]);
    expect(foreignWords("اشتري دلوقتي cảm ơn đi")).toEqual(["cảm", "ơn", "đi"]);
  });

  it("does not eat Arabic glued to a foreign word", () => {
    expect(foreignWords("مرحباпривет")).toEqual(["привет"]);
  });

  it("allows Latin brand names, hashtags, URLs, handles, emoji and digits", () => {
    const post = "خصم ٥٠٪ على iPhone 15 من Nike 🔥 #عروض_مصر #Sale @mrkd https://mrkd.app/offer?x=1 café";
    expect(foreignWords(post)).toEqual([]);
  });
});

describe("stripForeign", () => {
  it("drops foreign words and tidies the spaces", () => {
    expect(stripForeign("عرض  خاص привет اليوم\nمن Nike 你好 فقط")).toBe("عرض خاص اليوم\nمن Nike فقط");
  });
});

describe("guardScript", () => {
  it("never checks an English post", async () => {
    const model = vi.fn();
    expect(await guardScript(["Big sale today привет"], model)).toEqual(["Big sale today привет"]);
    expect(model).not.toHaveBeenCalled();
  });

  it("leaves a clean Arabic post alone", async () => {
    const model = vi.fn();
    expect(await guardScript(["عرض خاص من Nike اليوم"], model)).toEqual(["عرض خاص من Nike اليوم"]);
    expect(model).not.toHaveBeenCalled();
  });

  it("rewrites a bad post once and keeps the clean rewrite", async () => {
    const model = vi.fn(async () => '["عرض خاص اليوم"]');
    expect(await guardScript(["عرض خاص привет اليوم"], model)).toEqual(["عرض خاص اليوم"]);
    expect(model).toHaveBeenCalledTimes(1);
    expect(model.mock.calls[0][1]).toContain("foreign-script words: привет");
  });

  it("strips when the rewrite is still foreign", async () => {
    const model = vi.fn(async () => '["عرض خاص 你好 اليوم"]');
    expect(await guardScript(["عرض خاص привет اليوم"], model)).toEqual(["عرض خاص اليوم"]);
    expect(model).toHaveBeenCalledTimes(1);
  });

  it("strips the original when the rewrite call fails", async () => {
    const model = vi.fn(async () => { throw new Error("down"); });
    expect(await guardScript(["عرض خاص привет اليوم"], model)).toEqual(["عرض خاص اليوم"]);
  });

  it("runs inside generatePosts, one retry per bad post", async () => {
    const model = vi.fn()
      .mockResolvedValueOnce('["عرض خاص привет اليوم", "Clean English post", "قهوة لذيذة"]')
      .mockResolvedValueOnce('["عرض خاص اليوم"]');
    const posts = await generatePosts({ brandContext: "Brand: X", platform: "instagram", goal: "sales", count: 3 }, model);
    expect(posts).toEqual(["عرض خاص اليوم", "Clean English post", "قهوة لذيذة"]);
    expect(model).toHaveBeenCalledTimes(2);
  });
});
