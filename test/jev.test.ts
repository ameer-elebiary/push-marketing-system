import { afterEach, describe, expect, it, vi } from "vitest";
import { contentCheck, isArabic, questionsFor, warningsFor } from "../src/jev/content-check";
import brandPack from "../src/jev-packs/content-brand-check.json";
import arabicPack from "../src/jev-packs/arabic-content-qa.json";

const noul = (n: number) => ({ type: "noul", noul: n });
const choice = (c: string) => ({ type: "choice", choice: c, confidence: 1, probabilities: { [c]: 1 } });
const score = (s: number) => ({ type: "score", score: s, confidence: 0.7, legend: {}, probabilities: {} });

/** Answers every question by type; overrides win. Records what was sent. */
function stubJev(overrides: Record<string, unknown> = {}) {
  const calls: any[] = [];
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init: any) => {
    const body = JSON.parse(init.body);
    calls.push(body);
    const answers: Record<string, unknown> = {};
    for (const [id, q] of Object.entries<any>(body.questions))
      answers[id] = overrides[id] ?? (q.type === "noul" ? noul(0.8) : q.type === "choice" ? choice(Object.keys(q.criteria)[0]) : score(3));
    return new Response(JSON.stringify({ model: "jev-test", answers, usage: { input_tokens: 1, output_tokens: 1 } }), { status: 200 });
  }));
  return calls;
}
const env = (key = "apikey_test") => ({ TYPESAFE_API_KEY: key }) as never;

afterEach(() => vi.unstubAllGlobals());

describe("isArabic", () => {
  it("detects Arabic script by share of letters, ignoring digits, emoji and links", () => {
    expect(isArabic("عروض الصيف وصلت! خصم ٢٠٪ على كل المنتجات")).toBe(true);
    expect(isArabic("Summer offers are here. 20% off everything.")).toBe(false);
    expect(isArabic("Launch day 🚀 https://x.com/abc 2026")).toBe(false);
    expect(isArabic("")).toBe(false);
    // Mixed copy with a mostly-English body stays English; a mostly-Arabic body is Arabic.
    expect(isArabic("Big news: our new store opens Friday. تابعونا")).toBe(false);
    expect(isArabic("افتتاح الفرع الجديد يوم الجمعة — Cairo Festival City")).toBe(true);
  });
});

describe("questionsFor", () => {
  it("is the shared brand pack, plus the Arabic pack only for Arabic copy, with prefixed ids", () => {
    expect(Object.keys(questionsFor("Plain English copy."))).toEqual(Object.keys(brandPack.questions).map((k) => `brand.${k}`));
    const ar = Object.keys(questionsFor("نص عربي للتجربة"));
    expect(ar).toEqual([...Object.keys(brandPack.questions).map((k) => `brand.${k}`), ...Object.keys(arabicPack.questions).map((k) => `ar.${k}`)]);
  });
});

describe("warningsFor", () => {
  it("is empty for a clean post and names each failing flag", () => {
    expect(warningsFor({ on_brand: 0.9, ai_sounding: 0.1, clarity: 3.4, cta_present: 0.8, platform_fit: "instagram" }, "instagram")).toEqual([]);
    expect(warningsFor({ on_brand: 0.2, ai_sounding: 0.7, clarity: 1.2, cta_present: 0.1, platform_fit: "linkedin" }, "instagram"))
      .toEqual(["off brand", "sounds AI-written", "unclear", "no call to action", "reads like linkedin"]);
    expect(warningsFor({ on_brand: 0.9, ai_sounding: 0.1, clarity: 3, cta_present: 0.9, platform_fit: "other" }, "x")).toEqual([]);
    expect(warningsFor({ on_brand: 0.9, ai_sounding: 0.1, clarity: 3, cta_present: 0.9, platform_fit: "instagram",
      arabic: { dialect_matches_market: 0.2, register: "mixed", sounds_translated: 0.8, sounds_ai_generated: 0.1, digit_convention: "mixed", tone_matches_brief: 0.9 } }))
      .toEqual(["dialect does not match market", "sounds translated", "mixed digit styles"]);
  });
});

describe("contentCheck", () => {
  it("returns null without a key and never calls out", async () => {
    const calls = stubJev();
    expect(await contentCheck(env(""), { copy: "hi", brand_brief: "b" })).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it("sends copy, brief and platform; maps the brand answers to flags", async () => {
    const calls = stubJev({ "brand.on_brand": noul(0.92), "brand.ai_sounding": noul(0.15), "brand.clarity": score(3.6), "brand.cta_present": noul(0.88), "brand.platform_fit": choice("instagram") });
    const r = await contentCheck(env(), { copy: "New menu drops Friday. Book a table: link in bio.", brand_brief: "Warm, direct. Cairo cafe.", intended_platform: "instagram" });
    expect(r).not.toBeNull();
    expect(r!.arabic).toBe(false);
    expect(r!.flags).toEqual({ on_brand: 0.92, ai_sounding: 0.15, clarity: 3.6, cta_present: 0.88, platform_fit: "instagram" });
    expect(r!.warnings).toEqual([]);
    expect(r!.model).toBe("jev-test");
    expect(calls[0].model).toBe("jev-latest");
    expect(calls[0].state).toEqual({ copy: "New menu drops Friday. Book a table: link in bio.", brand_brief: "Warm, direct. Cairo cafe.", intended_platform: "instagram" });
    expect(calls[0].state.target_market).toBeUndefined();
  });

  it("adds the Arabic pack, market and channel for Arabic copy", async () => {
    const calls = stubJev({ "brand.ai_sounding": noul(0.1), "brand.platform_fit": choice("instagram"), "ar.register": choice("egyptian_colloquial"), "ar.digit_convention": choice("mixed"), "ar.sounds_translated": noul(0.05), "ar.sounds_ai_generated": noul(0.1) });
    const r = await contentCheck(env(), { copy: "المنيو الجديد نازل الجمعة. احجز ترابيزتك من اللينك", brand_brief: "brief", intended_platform: "instagram", target_market: "egypt" });
    expect(r!.arabic).toBe(true);
    expect(r!.flags.arabic).toMatchObject({ register: "egyptian_colloquial", digit_convention: "mixed", sounds_translated: 0.05 });
    expect(r!.warnings).toEqual(["mixed digit styles"]);
    expect(calls[0].state).toMatchObject({ target_market: "egypt", brief: "brief", channel: "instagram" });
    expect(Object.keys(calls[0].questions)).toContain("ar.register");
  });

  it("returns null on an API failure instead of throwing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("no", { status: 401 })));
    expect(await contentCheck(env(), { copy: "hello", brand_brief: "b" })).toBeNull();
  });
});

describe.skipIf(!process.env.TYPESAFE_API_KEY)("contentCheck (live TypeSafe API)", () => {
  it("flags generic AI copy and passes specific Arabic copy", async () => {
    vi.unstubAllGlobals();
    const live = env(process.env.TYPESAFE_API_KEY);
    const brief = "PUSH Holding client: a Cairo bakery. Voice: warm, specific, short sentences, no hype words. Audience: families in Maadi. Always say what to do next.";
    const generic = await contentCheck(live, { copy: "In today's fast-paced world, unlock the next level of taste! Our seamless experience will elevate your day. 🚀✨🍰", brand_brief: brief, intended_platform: "instagram" });
    expect(generic!.flags.ai_sounding).toBeGreaterThan(0.5);
    const ar = await contentCheck(live, { copy: "الكرواسون بيخرج من الفرن الساعة ٧ الصبح. اللي بيجي بدري بياخده سخن. فرعنا في المعادي، شارع ٩.", brand_brief: brief, intended_platform: "instagram", target_market: "egypt" });
    expect(ar!.arabic).toBe(true);
    expect(ar!.flags.arabic!.dialect_matches_market).toBeGreaterThan(0.5);
    expect(ar!.flags.arabic!.digit_convention).toBe("eastern");
  }, 30_000);
});
