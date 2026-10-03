// src/brand/kit.ts -- the brand kit's rules, kept pure so they are tested alone.

/** Headline faces. Arabic always draws in Alexandria (the only face here with Arabic). */
export var KIT_FONTS = ["onest", "alexandria", "serif"];
export var MAX_LOGO_BYTES = 2 * 1024 * 1024;
/** A branded image is a 1080-wide JPEG, well under this; Instagram's own cap is 8 MB. */
export var MAX_BRANDED_BYTES = 8 * 1024 * 1024;

export function isHexColour(v: unknown): v is string {
  return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
}

/**
 * A headline for an image: one line, no links or hashtags, at most 8 words and
 * 60 characters, cut at a word. Quotes a model wraps it in are dropped.
 */
export function clampHeadline(raw: unknown, maxWords = 8, maxChars = 60) {
  const line = String(raw ?? "").split("\n").map((s) => s.trim()).find(Boolean) ?? "";
  const words = line
    .replace(/https?:\/\/\S+|(^|\s)#\S+/g, " ")
    .replace(/^(headline|hook)\s*:\s*/i, "")
    .replace(/^["'“”«»]+|["'“”«»]+$/g, "")
    .split(/\s+/).filter(Boolean).slice(0, maxWords);
  while (words.length > 1 && words.join(" ").length > maxChars) words.pop();
  return words.join(" ").slice(0, maxChars).replace(/[\s,;:،–—-]+$/, "");
}

/** Without a model: the post's first sentence, clamped. */
export function headlineFromBody(body: unknown) {
  const first = String(body ?? "").replace(/https?:\/\/\S+/g, " ").split(/(?<=[.!?؟])\s+|\n+/).map((s) => s.replace(/(^|\s)#\S+/g, " ").trim()).find((s) => /[\p{L}\p{N}]/u.test(s));
  return clampHeadline(first ?? "");
}
