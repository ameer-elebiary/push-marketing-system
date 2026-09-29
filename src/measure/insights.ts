import { callClaude } from "../ai/claude";
import { extractJsonObject } from "../ai/json";

/**
 * Read a post's numbers off a screenshot of the platform's own insights
 * (Instagram, TikTok, Facebook, LinkedIn...). Most channels give mrkd no API
 * to read, and typing seven numbers per post is where results go missing.
 *
 * The model only READS: what it returns fills the form for a person to check
 * and save. Nothing is stored from here. A number the image does not show is
 * null, never guessed.
 */

export const INSIGHT_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const INSIGHT_MAX_BYTES = 5 * 1024 * 1024;

const SYSTEM = `You read social media post insight screenshots (Instagram, TikTok, Facebook, LinkedIn, X, Threads, YouTube).
Reply with ONE JSON object and nothing else:
{"impressions": n|null, "clicks": n|null, "likes": n|null, "comments": n|null, "shares": n|null}
Rules:
- impressions: the post's impressions, or if absent its reach, or if absent its views/plays.
- clicks: link clicks, profile visits from the post, or website taps. null if not shown.
- likes: likes/reactions/hearts. comments: comments/replies. shares: shares/reposts/sends (not saves).
- Expand abbreviations: 1.2K = 1200, 3,4K = 3400, 2M = 2000000. Arabic-Indic digits are digits.
- If a number is not clearly visible in the image, use null. Never estimate.
- If the image is not a post's insights, reply {"impressions":null,"clicks":null,"likes":null,"comments":null,"shares":null}.`;

export const INSIGHT_FIELDS = ["impressions", "clicks", "likes", "comments", "shares"] as const;
export type Insights = Record<(typeof INSIGHT_FIELDS)[number], number | null>;

export function parseInsights(text: string): Insights {
  const raw = extractJsonObject(text) ?? {};
  const out = {} as Insights;
  for (const f of INSIGHT_FIELDS) {
    const v = raw[f];
    const n = typeof v === "number" ? v : typeof v === "string" && /^\d[\d,]*$/.test(v.trim()) ? Number(v.replace(/,/g, "")) : NaN;
    out[f] = Number.isFinite(n) && n >= 0 && n <= 1e12 ? Math.round(n) : null;
  }
  return out;
}

function base64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export async function readInsights(opts: { apiKey: string; model?: string; bytes: Uint8Array; mediaType: string }, call = callClaude): Promise<Insights> {
  const text = await call({
    apiKey: opts.apiKey,
    model: opts.model,
    system: SYSTEM,
    maxTokens: 200,
    user: [
      { type: "image", source: { type: "base64", media_type: opts.mediaType, data: base64(opts.bytes) } },
      { type: "text", text: "Read this post's numbers." },
    ],
  });
  return parseInsights(text);
}
