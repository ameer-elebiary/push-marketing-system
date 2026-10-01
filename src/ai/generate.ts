import { limitGuidance } from "../publish/limits";
import { platformCraft } from "./craft";
import { firstBalancedJsonArray } from "./json";

// src/ai/generate.ts
var SYSTEM = `You are an expert social media copywriter. You write posts that strictly match the brand's voice, audience, and rules given to you. Never break a DONT rule. The LANGUAGE rule overrides the language or dialect of any sample, approved or top-performing post you are shown: borrow their angle, never their dialect. Output ONLY a JSON array of strings, one string per post. No commentary, no preamble, no text after the array.`;
export async function generatePosts(input, claude) {
  const user = [
    input.brandContext,
    "",
    `Platform: ${input.platform}`,
    // Without this the model writes an 800-character Bluesky post that can
    // never publish, then burns five retries and an abandon notification.
    limitGuidance(input.platform) ?? "",
    platformCraft(input.platform) ?? "",
    `Goal of this batch: ${input.goal}`,
    `Write ${input.count} distinct posts. Return ONLY a JSON array of ${input.count} strings.`
  ].filter(Boolean).join("\n");
  const raw2 = await claude(SYSTEM, user);
  const posts = extractPosts(raw2);
  if (!posts || posts.length === 0) throw new Error("Could not parse posts from model output");
  // Some models write more than asked; a batch of 3 must not land 6 drafts (and 6 against the quota).
  return posts.slice(0, input.count);
}
var VARIATION_SYSTEM = `You are an expert social media copywriter. You are given a brand context and ONE post that already works. Write NEW variations that keep what makes the original work (hook, angle, offer) but vary the wording, structure, or angle so they feel fresh \u2014 not copies. Strictly follow the brand's voice and DONT rules. The LANGUAGE rule overrides the language or dialect of the original post: keep its angle, write it in the LANGUAGE rule's dialect. Output ONLY a JSON array of strings, one per variation. No commentary.`;
export async function generateVariations(input, claude) {
  const user = [
    input.brandContext,
    "",
    `Platform: ${input.platform}`,
    limitGuidance(input.platform) ?? "",
    platformCraft(input.platform) ?? "",
    `The post that works (write ${input.count} fresh variations of it):`,
    input.seedBody,
    "",
    `Return ONLY a JSON array of ${input.count} strings.`
  ].filter(Boolean).join("\n");
  const raw2 = await claude(VARIATION_SYSTEM, user);
  const posts = extractPosts(raw2);
  if (!posts || posts.length === 0) throw new Error("Could not parse posts from model output");
  return posts;
}
export function extractPosts(text) {
  return firstBalancedJsonArray(text) ?? markeredListFallback(text);
}
function markeredListFallback(text) {
  const posts = [];
  for (const line of text.split("\n")) {
    const m = line.trim().match(/^(?:\d+[.)]|[-*•])\s+(.+)$/);
    if (!m) continue;
    const s = m[1].trim().replace(/^["'`]+/, "").replace(/["'`,]+$/, "").trim();
    if (s.length >= 8) posts.push(s);
  }
  return posts.length > 0 ? posts : null;
}
