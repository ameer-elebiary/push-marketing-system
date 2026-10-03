// src/ai/script-guard.ts
// Scripts that never belong in an Arabic post. Plain Latin (brand names, short English
// terms) is fine; Vietnamese letters (ạ ả ầ ế ờ ữ ơ ư đ) are not.
var FOREIGN = "\\p{Script=Cyrillic}\\p{Script=Han}\\p{Script=Hangul}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}\\p{Script=Hebrew}\\p{Script=Devanagari}\\p{Script=Greek}\\u1EA0-\\u1EF9\\u01A0\\u01A1\\u01AF\\u01B0\\u0110\\u0111";
// A "word" is a run of Latin or foreign letters, so Arabic next to it is never eaten.
var WORD = new RegExp(`[\\p{Script=Latin}${FOREIGN}]+`, "gu");
var BAD = new RegExp(`[${FOREIGN}]`, "u");

export function foreignWords(text: string): string[] {
  return (text.normalize("NFC").match(WORD) ?? []).filter((w) => BAD.test(w));
}

export function stripForeign(text: string): string {
  return text.normalize("NFC")
    .replace(WORD, (w) => (BAD.test(w) ? "" : w))
    .replace(/[^\S\n]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();
}
