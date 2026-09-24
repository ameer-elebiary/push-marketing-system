// src/brain/assembler.ts
var LABELS = {
  voice: "VOICE",
  audience: "AUDIENCE",
  offer: "OFFERS",
  do: "DO",
  dont: "DONT",
  sample: "SAMPLE POSTS"
};
var ORDER = ["voice", "audience", "offer", "do", "dont", "sample"];
/**
 * How each content language is said to the model.
 *
 * Written as a copywriter would brief another, because the failure modes are
 * specific: Arabic generated "in Arabic" drifts into stiff Modern Standard
 * for an Egyptian café, mixes Egyptian slang into a Saudi bank's post, or
 * comes back in Latin-script Arabizi. Each instruction closes one of those.
 */
export const CONTENT_LANGUAGES: Record<string, { label: string; brief: string | null }> = {
  en: { label: "English", brief: null },
  "ar-eg": {
    label: "Arabic — Egyptian",
    brief: "Write every post in Egyptian Arabic (عامية مصرية), the way Egyptians actually write on social media: natural colloquial, not Modern Standard, not translated from English. Arabic script only, never Arabizi or Franco. Keep brand names, product names and hashtags exactly as the brand writes them.",
  },
  "ar-sa": {
    label: "Arabic — Saudi / Gulf",
    brief: "Write every post in Saudi / Gulf Arabic (لهجة سعودية خليجية): natural and respectful, colloquial where the brand's voice allows, and never Egyptian expressions. Arabic script only, never Arabizi. Keep brand names, product names and hashtags exactly as the brand writes them.",
  },
  "ar-msa": {
    label: "Arabic — Modern Standard",
    brief: "Write every post in clear, modern Modern Standard Arabic (فصحى مبسطة) suited to a formal brand: correct and readable, never archaic or classical in tone. Arabic script only. Keep brand names, product names and hashtags exactly as the brand writes them.",
  },
  bilingual: {
    label: "Arabic + English",
    brief: "Write every post twice in one piece: the Arabic version first, then a blank line, then the English version. The two say the same thing naturally in each language, not word for word. Together they must still fit the platform's length limit.",
  },
};

export function isContentLanguage(v: unknown): v is string {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(CONTENT_LANGUAGES, v);
}

export function assembleBrainContext(brandName, facts, language = "en") {
  const lines = [`Brand: ${brandName}`, ""];
  const brief = CONTENT_LANGUAGES[language]?.brief;
  if (brief) lines.push(`LANGUAGE: ${brief}`, "");
  for (const kind of ORDER) {
    const items = facts.filter((f) => f.kind === kind);
    if (items.length === 0) continue;
    lines.push(`${LABELS[kind]}:`);
    for (const it of items) lines.push(`- ${it.content}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
export function assembleLearnings(corrections, approvedBodies, performers = []) {
  const lines = [];
  const recentCorrections = corrections.slice(-5);
  if (recentCorrections.length > 0) {
    lines.push("STYLE CORRECTIONS (the human rewrote the first into the second \u2014 prefer the second style, avoid the first):");
    for (const c of recentCorrections) {
      lines.push(`- BEFORE: ${truncate(c.before)}`);
      lines.push(`  AFTER: ${truncate(c.after)}`);
    }
    lines.push("");
  }
  const top = performers.slice(0, 5);
  if (top.length > 0) {
    lines.push("PROVEN PERFORMERS (these posts made real money \u2014 study what works and make more like them):");
    for (const p of top) {
      const roi = p.roi_pct == null ? "n/a" : `${Math.round(p.roi_pct)}%`;
      lines.push(`- ($${(p.revenue_cents / 100).toFixed(0)} revenue, ${roi} ROI) ${truncate(p.body)}`);
    }
    lines.push("");
  }
  const winners = approvedBodies.slice(0, 5);
  if (winners.length > 0) {
    lines.push("APPROVED WINNERS (the human approved these \u2014 make new posts in this spirit):");
    for (const w of winners) lines.push(`- ${truncate(w)}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
function truncate(s, n = 240) {
  return s.length > n ? s.slice(0, n) + "\u2026" : s;
}
