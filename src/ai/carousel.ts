import { extractJsonArray, extractJsonObject } from "./json";

/**
 * A post split into carousel slides: a cover hook, the points, a call to action.
 * The model writes the words; the browser draws the slides (src/ui/carousel.ts).
 */
export const CAROUSEL_MIN = 3;
export const CAROUSEL_MAX = 8;
export const SLIDE_TITLE_MAX = 90;
export const SLIDE_BODY_MAX = 240;

const SYSTEM = `You turn one social media post into a carousel: slides people swipe through. Strictly follow the brand's voice and DONT rules. Write in the language and dialect of the LANGUAGE rule (the post's own language if there is none); never translate sentence by sentence. Output ONLY JSON in this shape: {"slides":[{"title":"...","body":"..."}]}. No commentary.`;

/** Collapsed whitespace, cut to `max` characters (code points: Arabic and emoji count once). */
function cut(v: unknown, max: number) {
  if (typeof v !== "string") return "";
  const t = v.replace(/\s+/g, " ").trim();
  const pts = [...t];
  return pts.length > max ? pts.slice(0, max - 1).join("").trimEnd() + "…" : t;
}

/** One slide's words, clamped. A slide with only a body gets it as its title. */
export function cleanSlide(x: any): { title: string; body: string } {
  if (typeof x === "string") return { title: cut(x, SLIDE_TITLE_MAX), body: "" };
  const title = cut(x?.title ?? x?.heading, SLIDE_TITLE_MAX), body = cut(x?.body ?? x?.text, SLIDE_BODY_MAX);
  return title ? { title, body } : { title: cut(body, SLIDE_TITLE_MAX), body: "" };
}

/**
 * Whatever the model sent, as 3 to 8 clean slides, or null. Too many keeps the
 * cover and the points that fit, and always the last one: the call to action.
 */
export function clampSlides(raw: unknown): { title: string; body: string }[] | null {
  if (!Array.isArray(raw)) return null;
  const slides = raw.map(cleanSlide).filter((s) => s.title);
  if (slides.length < CAROUSEL_MIN) return null;
  return slides.length > CAROUSEL_MAX ? [...slides.slice(0, CAROUSEL_MAX - 1), slides[slides.length - 1]] : slides;
}

/** `{"slides":[...]}` or a bare `[...]`, from a reply that may wrap it in prose or a fence. */
export function parseSlides(text: string) {
  const s = String(text ?? "");
  const obj = s.indexOf("{"), arr = s.indexOf("[");
  const raw = obj !== -1 && (arr === -1 || obj < arr) ? extractJsonObject(s)?.slides : extractJsonArray(s);
  return clampSlides(raw);
}

export async function planCarousel(input: { brandContext: string; platform: string; body: string }, model: (system: string, user: string) => Promise<string>) {
  const user = [
    input.brandContext,
    "",
    `Platform: ${input.platform}`,
    "The post to turn into a carousel:",
    input.body,
    "",
    "Write 5 to 8 slides:",
    "1. A cover: a hook title of at most 8 words that makes people swipe; body empty or one short line.",
    "2. Then 3 to 6 slides, one point each: a title of at most 8 words and a body of at most 30 words.",
    "3. Last: a call to action slide that says what to do next.",
    "No hashtags, no links, no emoji, no slide numbers.",
    `Return ONLY {"slides":[{"title":"...","body":"..."}]}.`
  ].join("\n");
  const slides = parseSlides(await model(SYSTEM, user));
  if (!slides) throw new Error("Could not parse carousel slides");
  return slides;
}
