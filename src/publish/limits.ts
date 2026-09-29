/**
 * How long a post may be, per platform.
 *
 * One source of truth, because three separate things need the same number and
 * they were drifting apart: the connector that refuses an over-length post, the
 * generator that writes it, and the composer where someone types it. The
 * generator not knowing Bluesky's limit is the expensive one — it produced
 * posts that could never publish, then burned five retries and an abandon
 * notification discovering that.
 */

export interface PlatformLimit {
  /** Maximum post length. */
  max: number;
  /** Bluesky counts graphemes; everything else counts UTF-16 code units. */
  unit: "graphemes" | "characters";
  /** Shorter cap that applies when an image rides along, if the platform has one. */
  withImage?: number;
  /** Said to the model, in words it can act on. */
  guidance: string;
}

export const PLATFORM_LIMITS: Record<string, PlatformLimit> = {
  bluesky: {
    max: 300,
    unit: "graphemes",
    guidance: "Bluesky is a hard 300 characters. Write tight — this is the shortest limit here.",
  },
  telegram: {
    max: 4096,
    unit: "characters",
    // sendPhoto carries the copy as a caption, which Telegram caps far lower.
    withImage: 1024,
    guidance: "Telegram allows 4096 characters, but only 1024 when an image is attached.",
  },
  discord: {
    max: 2000,
    unit: "characters",
    guidance: "Discord is a hard 2000 characters.",
  },
  slack: {
    max: 40000,
    unit: "characters",
    guidance: "Slack is generous, but keep it scannable — a few short paragraphs at most.",
  },
  mastodon: {
    max: 500,
    unit: "characters",
    guidance: "Mastodon is 500 characters on most instances.",
  },
  x: {
    max: 280,
    unit: "characters",
    guidance: "X is 280 characters. Write tight.",
  },
  threads: { max: 500, unit: "characters", guidance: "Threads is 500 characters." },
  instagram: { max: 2200, unit: "characters", guidance: "Instagram captions cap at 2200 characters." },
  facebook: { max: 63206, unit: "characters", guidance: "Facebook is generous; keep it scannable." },
  linkedin: { max: 3000, unit: "characters", guidance: "LinkedIn posts cap at 3000 characters." },
  tiktok: { max: 2200, unit: "characters", guidance: "TikTok captions cap at 2200 characters." },
  whatsapp: { max: 4096, unit: "characters", guidance: "WhatsApp allows long messages, but a broadcast or status people read is short: keep it under 500 characters." },
};

/**
 * Count a post the way its platform counts it.
 *
 * Bluesky counts graphemes, so a flag emoji is one character to them and two to
 * `String.length`. Counting the wrong way rejects valid posts.
 */
export function countForPlatform(text: string, platform: string): number {
  const limit = PLATFORM_LIMITS[platform];
  const value = String(text ?? "");
  if (limit?.unit !== "graphemes") return value.length;
  try {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    let n = 0;
    for (const _ of seg.segment(value)) n++;
    return n;
  } catch {
    // Over-counts rather than under-counts, which fails safe.
    return [...value].length;
  }
}

/** The effective cap, which tightens on some platforms once an image is attached. */
export function limitFor(platform: string, hasImage = false): number | null {
  const limit = PLATFORM_LIMITS[platform];
  if (!limit) return null;
  return hasImage && limit.withImage ? limit.withImage : limit.max;
}

/** A sentence for the generation prompt, or null for an unknown platform. */
export function limitGuidance(platform: string): string | null {
  return PLATFORM_LIMITS[platform]?.guidance ?? null;
}

/**
 * Every platform the product can write for.
 *
 * Generation used to carry its own hand-typed list, twice, and that list had
 * drifted to the exact inverse of reality: it allowed the five platforms with
 * no connector and rejected four of the five that publish. Someone who
 * connected Bluesky could not generate a Bluesky post. Keyed off the limits
 * table so a platform cannot be writable without a known length.
 */
export const GENERATABLE_PLATFORMS = Object.keys(PLATFORM_LIMITS);

/** What the composer needs to render a live counter. */
export function limitsForClient() {
  const out: Record<string, { max: number; withImage: number | null; unit: string }> = {};
  for (const [platform, limit] of Object.entries(PLATFORM_LIMITS)) {
    out[platform] = { max: limit.max, withImage: limit.withImage ?? null, unit: limit.unit };
  }
  return out;
}
