import { extractPosts, guardScript } from "./generate";
import { limitGuidance } from "../publish/limits";
import { platformCraft } from "./craft";

// src/ai/repurpose.ts
var SYSTEM2 = `You are an expert social copywriter. You are given a brand context and ONE source idea/post. Rewrite it as a single post tailored to the target platform's format, length, and norms (e.g. LinkedIn = professional + a hook + whitespace; TikTok/Instagram = punchy, casual, emoji-light; X = tight and witty). Keep it strictly on-brand and never break a DONT rule. If the source is in another language or dialect, rewrite from the idea in the LANGUAGE rule's dialect; never translate it sentence by sentence. Output ONLY a JSON array with exactly ONE string. No commentary.`;
export async function repurpose(input, claude) {
  const user = [
    input.brandContext,
    "",
    `Target platform: ${input.platform}`,
    // Without the limit, a Bluesky rewrite came back too long to publish.
    limitGuidance(input.platform) ?? "",
    platformCraft(input.platform) ?? "",
    `Source idea/post to adapt:`,
    input.source,
    "",
    `Return ONLY a JSON array with ONE tailored post string for ${input.platform}.`
  ].filter((l, i) => l !== "" || i === 1).join("\n");
  const raw2 = await claude(SYSTEM2, user);
  const arr = extractPosts(raw2);
  if (!arr || arr.length === 0) throw new Error("Could not parse repurposed post");
  return (await guardScript([arr[0]], claude))[0];
}
