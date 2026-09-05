// src/ai/generate.ts
var SYSTEM = `You are an expert social media copywriter. You write posts that strictly match the brand's voice, audience, and rules given to you. Never break a DONT rule. Output ONLY a JSON array of strings, one string per post. No commentary, no preamble, no text after the array.`;
async function generatePosts(input2, claude) {
  const user = [
    input2.brandContext,
    "",
    `Platform: ${input2.platform}`,
    `Goal of this batch: ${input2.goal}`,
    `Write ${input2.count} distinct posts. Return ONLY a JSON array of ${input2.count} strings.`
  ].join("\n");
  const raw2 = await claude(SYSTEM, user);
  const posts = extractPosts(raw2);
  if (!posts || posts.length === 0) throw new Error("Could not parse posts from model output");
  return posts;
}
__name(generatePosts, "generatePosts");
var VARIATION_SYSTEM = `You are an expert social media copywriter. You are given a brand context and ONE post that already works. Write NEW variations that keep what makes the original work (hook, angle, offer) but vary the wording, structure, or angle so they feel fresh \u2014 not copies. Strictly follow the brand's voice and DONT rules. Output ONLY a JSON array of strings, one per variation. No commentary.`;
async function generateVariations(input2, claude) {
  const user = [
    input2.brandContext,
    "",
    `Platform: ${input2.platform}`,
    `The post that works (write ${input2.count} fresh variations of it):`,
    input2.seedBody,
    "",
    `Return ONLY a JSON array of ${input2.count} strings.`
  ].join("\n");
  const raw2 = await claude(VARIATION_SYSTEM, user);
  const posts = extractPosts(raw2);
  if (!posts || posts.length === 0) throw new Error("Could not parse posts from model output");
  return posts;
}
__name(generateVariations, "generateVariations");
function extractPosts(text) {
  return firstBalancedJsonArray(text) ?? markeredListFallback(text);
}
__name(extractPosts, "extractPosts");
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
__name(markeredListFallback, "markeredListFallback");
function firstBalancedJsonArray(text) {
  const start = text.indexOf("[");
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        try {
          const a = JSON.parse(text.slice(start, i + 1));
          if (Array.isArray(a) && a.length > 0 && a.every((x) => typeof x === "string")) return a;
        } catch {
        }
        return null;
      }
    }
  }
  return null;
}
__name(firstBalancedJsonArray, "firstBalancedJsonArray");
