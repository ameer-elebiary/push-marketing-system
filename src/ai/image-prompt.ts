/**
 * The prompt a post's image is generated from.
 *
 * It used to be the post copy pasted after "on-brand, vibrant". Image models
 * read English, so Arabic copy came back as a desert lake with no coffee, and
 * English words in the copy came back as garbled lettering. Now the picture is
 * described as a concrete photo of the thing being sold, and the model is told
 * plainly to draw no text -- AI lettering is what makes an image look fake.
 */

const STYLE = "Realistic photograph, natural light, shallow depth of field, clean composition, true-to-life colours.";
const NO_TEXT = "No text, letters, words, numbers, logos, signs, labels or watermarks anywhere in the image.";

/** Mostly Latin letters: the only script every image model reads. */
export function readsAsEnglish(s: string) {
  const letters = String(s ?? "").match(/\p{L}/gu) ?? [];
  const latin = String(s ?? "").match(/[A-Za-z]/g) ?? [];
  return letters.length > 0 && latin.length / letters.length > 0.7;
}

/** Copy without the parts that end up drawn as lettering: links, tags, emoji. */
function plain(s: string, max: number) {
  return String(s ?? "")
    .replace(/https?:\/\/\S+|[#@][\p{L}\p{N}_]+/gu, "")
    .replace(/[^\p{L}\p{N}\s.,'&%-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

type Post = { goal: string; body: string };
type Model = (system: string, user: string) => Promise<string>;

/**
 * Returns the prompt and the scene. The scene is the part that says what the
 * picture shows, so it doubles as the image's alt text.
 *
 * The scene comes from the text model, as one English sentence. Arabic copy
 * cannot go to the image model at all, and English copy sent as-is came back
 * busy -- a crowded cafe, the brand name lettered on the bags. Without a model
 * (or when it fails) the brief and copy are used directly if they are English.
 * The brand name is never in the prompt: it is the first thing a model letters.
 */
export async function imagePrompt(post: Post, facts: { kind: string; content: string }[], model?: Model) {
  const offers = facts.filter((f) => f.kind === "offer").map((f) => f.content).slice(0, 2).join("; ");
  let scene = "";
  if (model) {
    try {
      const out = await model(
        "You write one-sentence photo briefs for an image generator. Reply with the sentence only, in English, under 35 words.",
        `The business sells: ${offers || "(not stated)"}\nPost brief: ${post.goal}\nPost:\n${post.body.slice(0, 800)}\n\n` +
          "Describe one realistic photo for this post: the exact product or scene, the setting and the light. Prefer the product itself; no faces, no text."
      );
      scene = plain(out.split("\n").find((l) => l.trim()) ?? "", 300);
    } catch {
      // ponytail: falls through to the copy; a plainer picture beats an error.
    }
  }
  if (!readsAsEnglish(scene)) {
    scene = [post.goal, post.body].filter(readsAsEnglish).map((s) => plain(s, 300)).join(". ")
      || `The product of a business that sells ${offers.split(";").filter(readsAsEnglish).join(";") || "everyday goods"}`;
  }
  return { prompt: `Social media photo. ${scene.replace(/[.\s]+$/, "")}. ${STYLE} ${NO_TEXT}`, scene };
}
