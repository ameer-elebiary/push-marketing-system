/**
 * Alt text for a generated image.
 *
 * Bluesky's lexicon requires it, and the connector was passing the post copy —
 * which describes the offer, not the picture. A screen-reader user got the
 * marketing line twice and no idea what the image showed.
 *
 * Derived from the prompt the image was generated FROM, which is the one
 * description of that image the system actually has. No extra model call: the
 * prompt is already in hand at generation time.
 */

/** Alt text longer than this is unhelpful to read aloud. */
export const ALT_MAX_CHARS = 280;

const PROMPT_PREAMBLE = /^social media (photo|image) for an? \w+ post\.\s*/i;
const STYLE_NOTES = /\b(on-brand|vibrant|no text overlay|high quality|photorealistic)\b[,.]?\s*/gi;

/**
 * Turn an image prompt into a description of the resulting image.
 *
 * Strips the instructions aimed at the generator — the platform preamble, the
 * style directives, and the post copy that was appended for context — leaving
 * the part that says what is actually depicted.
 */
export function altTextFromPrompt(prompt, fallback = "") {
  let text = String(prompt ?? "")
    .replace(PROMPT_PREAMBLE, "")
    .replace(/\bPost copy:.*$/is, "")
    .replace(STYLE_NOTES, "")
    .replace(/\s+/g, " ")
    .replace(/^[,.\s]+/, "")
    .trim();

  if (!text) text = String(fallback ?? "").replace(/\s+/g, " ").trim();
  if (!text) return null;

  text = text.charAt(0).toUpperCase() + text.slice(1);
  if (text.length > ALT_MAX_CHARS) {
    // Cut on a word boundary; a sentence that stops mid-word reads worse than
    // one that stops early.
    const cut = text.slice(0, ALT_MAX_CHARS);
    const lastSpace = cut.lastIndexOf(" ");
    text = (lastSpace > ALT_MAX_CHARS * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
  }
  return text.replace(/[,;]$/, "");
}
