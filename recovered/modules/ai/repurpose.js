// src/ai/repurpose.ts
var SYSTEM2 = `You are an expert social copywriter. You are given a brand context and ONE source idea/post. Rewrite it as a single post tailored to the target platform's format, length, and norms (e.g. LinkedIn = professional + a hook + whitespace; TikTok/Instagram = punchy, casual, emoji-light; X = tight and witty). Keep it strictly on-brand and never break a DONT rule. Output ONLY a JSON array with exactly ONE string. No commentary.`;
async function repurpose(input2, claude) {
  const user = [
    input2.brandContext,
    "",
    `Target platform: ${input2.platform}`,
    `Source idea/post to adapt:`,
    input2.source,
    "",
    `Return ONLY a JSON array with ONE tailored post string for ${input2.platform}.`
  ].join("\n");
  const raw2 = await claude(SYSTEM2, user);
  const arr = extractPosts(raw2);
  if (!arr || arr.length === 0) throw new Error("Could not parse repurposed post");
  return arr[0];
}
__name(repurpose, "repurpose");
