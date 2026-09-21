// Content QA with TypeSafe AI's Jev: the content-brand-check pack over a draft, plus arabic-content-qa
// when the copy is Arabic. One request, both packs (ids prefixed so keys cannot collide).
// No key or an API failure → `null`; callers keep behaving exactly as before Jev existed.
import type { Env } from "../types";
import { Jev, type Answer, type Question } from "./jev";
import brandPack from "../jev-packs/content-brand-check.json";
import arabicPack from "../jev-packs/arabic-content-qa.json";

export type ContentCheckInput = {
  copy: string;
  brand_brief: string;
  /** Where the copy will run (instagram, linkedin, ...) — the pack judges the fit. */
  intended_platform?: string;
  /** egypt | saudi | gulf | uae | pan_arab — Arabic dialect target; defaults to pan_arab. */
  target_market?: string;
  /** Tone / audience notes for the Arabic QA; defaults to the brand brief. */
  brief?: string;
};

export type ContentFlags = {
  on_brand: number;        // 0–1
  ai_sounding: number;     // 0–1
  clarity: number;         // 0–4
  cta_present: number;     // 0–1
  platform_fit: string;    // linkedin | instagram | x | website | email | other
  arabic?: {
    dialect_matches_market: number;
    register: string;
    sounds_translated: number;
    sounds_ai_generated: number;
    digit_convention: string;
    tone_matches_brief: number;
  };
};

export type ContentCheck = {
  arabic: boolean;
  flags: ContentFlags;
  /** Plain-language warnings for a badge or a toast; empty when the copy passes. */
  warnings: string[];
  answers: Record<string, Answer>;
  model: string;
  usage: { input_tokens: number; output_tokens: number };
  ms: number;
};

const MAX_COPY = 6000;
const MAX_BRIEF = 4000;
let warned = false;

/** Arabic when at least 30% of the letters are in the Arabic block (U+0600–U+06FF, U+0750–U+077F). */
export function isArabic(text: string): boolean {
  let arabic = 0, letters = 0;
  for (const ch of text) {
    if (/\p{L}/u.test(ch)) {
      letters++;
      const cp = ch.codePointAt(0)!;
      if ((cp >= 0x0600 && cp <= 0x06ff) || (cp >= 0x0750 && cp <= 0x077f)) arabic++;
    }
  }
  return letters > 0 && arabic / letters >= 0.3;
}

export function jevFor(env: Env): Jev | null {
  if (!env.TYPESAFE_API_KEY) {
    if (!warned) { warned = true; console.log("jev: TYPESAFE_API_KEY not set — content check disabled"); }
    return null;
  }
  return new Jev(env.TYPESAFE_API_KEY);
}

const prefix = (p: string, qs: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(qs).map(([k, v]) => [`${p}.${k}`, v])) as Record<string, Question>;

const value = (a: Answer): number | string => (a.type === "noul" ? a.noul : a.type === "choice" ? a.choice : a.score);

/** The questions for one draft: the brand pack, plus the Arabic pack when the copy is Arabic. */
export function questionsFor(copy: string): Record<string, Question> {
  const qs = prefix("brand", brandPack.questions);
  return isArabic(copy) ? { ...qs, ...prefix("ar", arabicPack.questions) } : qs;
}

export function warningsFor(flags: ContentFlags, intendedPlatform?: string): string[] {
  const out: string[] = [];
  if (flags.on_brand < 0.5) out.push("off brand");
  if (flags.ai_sounding >= 0.5) out.push("sounds AI-written");
  if (flags.clarity < 2) out.push("unclear");
  if (flags.cta_present < 0.5) out.push("no call to action");
  if (intendedPlatform && flags.platform_fit !== "other" && flags.platform_fit !== intendedPlatform) out.push(`reads like ${flags.platform_fit}`);
  const ar = flags.arabic;
  if (ar) {
    if (ar.dialect_matches_market < 0.5) out.push("dialect does not match market");
    if (ar.sounds_translated >= 0.5) out.push("sounds translated");
    if (ar.sounds_ai_generated >= 0.5) out.push("Arabic sounds AI-written");
    if (ar.digit_convention === "mixed") out.push("mixed digit styles");
    if (ar.tone_matches_brief < 0.5) out.push("tone off brief");
  }
  return out;
}

/** Run the check. Returns null when Jev is not configured or the API fails (logged), never throws. */
export async function contentCheck(env: Env, input: ContentCheckInput): Promise<ContentCheck | null> {
  const jev = jevFor(env);
  if (!jev) return null;
  const copy = input.copy.trim().slice(0, MAX_COPY);
  if (!copy) return null;
  const arabic = isArabic(copy);
  const state: Record<string, string> = { copy, brand_brief: input.brand_brief.slice(0, MAX_BRIEF) };
  if (input.intended_platform) state.intended_platform = input.intended_platform;
  if (arabic) {
    state.target_market = input.target_market || "pan_arab";
    state.brief = (input.brief || input.brand_brief).slice(0, MAX_BRIEF);
    if (input.intended_platform) state.channel = input.intended_platform;
  }
  const t0 = Date.now();
  let r: Awaited<ReturnType<typeof jev.ask>>;
  try {
    r = await jev.ask(state, questionsFor(copy));
  } catch (e) {
    console.log(`jev content check failed: ${String(e).slice(0, 200)}`);
    return null;
  }
  const a = r.answers as Record<string, Answer>;
  const flags: ContentFlags = {
    on_brand: value(a["brand.on_brand"]) as number,
    ai_sounding: value(a["brand.ai_sounding"]) as number,
    clarity: value(a["brand.clarity"]) as number,
    cta_present: value(a["brand.cta_present"]) as number,
    platform_fit: value(a["brand.platform_fit"]) as string,
  };
  if (arabic) {
    flags.arabic = {
      dialect_matches_market: value(a["ar.dialect_matches_market"]) as number,
      register: value(a["ar.register"]) as string,
      sounds_translated: value(a["ar.sounds_translated"]) as number,
      sounds_ai_generated: value(a["ar.sounds_ai_generated"]) as number,
      digit_convention: value(a["ar.digit_convention"]) as string,
      tone_matches_brief: value(a["ar.tone_matches_brief"]) as number,
    };
  }
  return { arabic, flags, warnings: warningsFor(flags, input.intended_platform), answers: a, model: r.model, usage: r.usage, ms: Date.now() - t0 };
}
