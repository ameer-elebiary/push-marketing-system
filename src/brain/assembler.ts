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
    brief: "Write every post in Egyptian Arabic (عامية مصرية), the way Egyptians actually write on social media: natural colloquial, not Modern Standard, not translated from English. Use Egyptian grammar and words: ده/دي/دول، مش، عايز، هـ for the future and بـ for the present, أوي، كده، لحد. No MSA structures such as سوف، لن، إنّ. Western digits (65 جنيه). Arabic punctuation: ، ؟ ؛. English product words (latte, delivery) may stay in Latin script, as Egyptians write them. Emoji: 0 to 2. Hashtags in Arabic, words joined with _ (#قهوة_الصبح). Arabic script only, never Arabizi or Franco. Keep brand names, product names and hashtags exactly as the brand writes them.",
  },
  "ar-sa": {
    label: "Arabic — Saudi / Gulf",
    brief: "Write every post in white Saudi dialect (لهجة سعودية بيضاء), Najdi-leaning and clear across the Gulf: الحين، ترى، مره، زين، ودّك، أبغى، وش. Always colloquial, unless the brand is a bank or faces government, then light Modern Standard. Natural and respectful, and never Egyptian expressions: no ده، دي، مش، عايز، أوي، خالص، إزاي، كده، or هـ for the future. Prices in ريال with Western digits, and say شامل الضريبة when a price is stated. No unprovable superlatives (الأفضل في المملكة) and no comparisons that knock competitors. Arabic punctuation: ، ؟ ؛. Arabic script only, never Arabizi. Keep brand names, product names and hashtags exactly as the brand writes them.",
  },
  "ar-msa": {
    label: "Arabic — Modern Standard",
    brief: "Write every post in clear, modern Modern Standard Arabic (فصحى مبسطة) suited to a formal brand: correct and readable, never archaic or classical in tone. Avoid calques from English such as نحن متحمسون، المستوى التالي، لا تتردد في. Arabic punctuation: ، ؟ ؛, and Western digits. Arabic script only. Keep brand names, product names and hashtags exactly as the brand writes them.",
  },
  bilingual: {
    label: "Arabic + English",
    brief: "Write every post twice in one piece: the Arabic version first, then a line containing only —, then the English version. Unless a brand rule names a dialect, the Arabic half is light, Gulf-friendly Arabic, never Egyptian slang. Both halves carry the same offer, price, date and call to action, with identical numbers; each may reword naturally, not word for word, but adds nothing new. Hashtags once, at the very end. Together they must still fit the platform's length limit.",
  },
};

var ARABIC_CULTURE = "No Quran verses, du'a or religious phrases as hooks or wordplay. No alcohol, pork, gambling, dating or suggestive angles. In Ramadan: a warm, generous tone; for food and drink, promote iftar and suhoor hours, never daytime eating or drinking. Treat Saudi National Day and Founding Day with respect, never as a joke.";

// The Arabic-QA market each brand language is judged against (see src/jev).
export function marketForLanguage(language: string): string | undefined {
  return language === "ar-eg" ? "egypt" : language === "ar-sa" ? "saudi" : language === "ar-msa" ? "pan_arab" : undefined;
}

export function isContentLanguage(v: unknown): v is string {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(CONTENT_LANGUAGES, v);
}

export function assembleBrainContext(brandName, facts, language = "en") {
  const lines = [`Brand: ${brandName}`, ""];
  const brief = CONTENT_LANGUAGES[language]?.brief;
  if (brief) lines.push(`LANGUAGE: ${brief}`, "");
  // Every Arabic register: the lines a brand must never cross, whatever the dialect.
  if (language.startsWith("ar-") || language === "bilingual") lines.push(`CULTURE: ${ARABIC_CULTURE}`, "");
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
