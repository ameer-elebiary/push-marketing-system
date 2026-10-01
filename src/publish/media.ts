import type { Env } from "../types";
import { signedMediaUrl } from "../mw/media-link";

/**
 * Loading a post's generated image for publishing.
 *
 * The studio has always written images to R2 and shown them in the composer,
 * but publishing only ever sent post.body — so every image the system
 * generated was dropped on the way out. This is what closes that.
 */

/** Per-platform upload ceilings, in bytes. Bluesky's is by far the tightest. */
export const MEDIA_LIMITS = {
  telegram: 10 * 1024 * 1024,
  discord: 8 * 1024 * 1024,
  bluesky: 976 * 1024,
  mastodon: 8 * 1024 * 1024,
  // Conservative: LinkedIn's own ceiling is by pixels (36M), not bytes.
  linkedin: 8 * 1024 * 1024,
  // Page /photos: 10 MB. Instagram: 8 MB, JPEG only (checked in channels/meta.ts).
  facebook: 10 * 1024 * 1024,
  instagram: 8 * 1024 * 1024,
};

/**
 * Video upload ceilings, in bytes, for the platforms that take a clip.
 *
 * Bluesky and Slack are absent on purpose: Bluesky video goes through a
 * separate processing service, and an incoming Slack webhook cannot upload
 * anything. A post with both a clip and an image sends the image there.
 */
export const VIDEO_LIMITS = {
  telegram: 50 * 1024 * 1024,
  // Discord's default upload cap for a non-boosted server has been 10 MiB
  // since 2024; above it the webhook answers 413.
  discord: 10 * 1024 * 1024,
  mastodon: 40 * 1024 * 1024,
};

/**
 * The largest clip mrkd will store. Below every platform's cap that matters,
 * and small enough that a publish holding the bytes plus a Blob copy stays
 * well inside a Worker's 128 MB.
 */
export const MAX_VIDEO_BYTES = 40 * 1024 * 1024;

export interface PostMedia {
  /** "image" unless stated; video is chosen per platform by loadPostMedia. */
  kind?: "image" | "video";
  bytes: Uint8Array;
  contentType: string;
  /** Set when a clip was passed over for the image -- said to the author. */
  fallbackNote?: string | null;
  /** Description of the image itself; null for posts whose image predates it. */
  alt: string | null;
  /** Instagram only: a one-hour signed public link to this file (it fetches the image itself). */
  url?: string;
}

/**
 * The post's image, or null when it has none.
 *
 * Returns null rather than raising if the object has gone missing: a post
 * whose image was swept or deleted should still publish its text, not fail.
 */
/** What would be sent, without reading it: key, kind, size and type from R2 metadata. */
export async function describePostMedia(env: Env, post, platform?: string) {
  let fallbackNote: string | null = null;
  // The clip where this platform takes one and it fits; otherwise the image.
  // Sized with head(), so a check never pulls 40 MB into memory to measure it.
  if (post?.video_key && platform && VIDEO_LIMITS[platform]) {
    const h = await env.MEDIA.head(post.video_key).catch(() => null);
    if (h && h.size > 0) {
      const limit = VIDEO_LIMITS[platform];
      if (h.size <= limit) {
        return { key: post.video_key, kind: "video" as const, size: h.size, contentType: h.httpMetadata?.contentType ?? "video/mp4", fallbackNote };
      }
      fallbackNote = `video is ${sizeLabel(h.size, limit)}; ${platform} allows ${sizeLabel(limit, h.size)} — sent the image instead`;
    }
  }
  if (!post?.image_key) return null;
  const h = await env.MEDIA.head(post.image_key).catch(() => null);
  if (!h || !h.size) return null;
  return { key: post.image_key, kind: "image" as const, size: h.size, contentType: h.httpMetadata?.contentType ?? "image/jpeg", fallbackNote };
}

/**
 * The post's media for this platform, or null when it has none.
 *
 * Returns null rather than raising if the object has gone missing: a post
 * whose image was swept or deleted should still publish its text, not fail.
 */
export async function loadPostMedia(env: Env, post, platform?: string): Promise<PostMedia | null> {
  const info = await describePostMedia(env, post, platform);
  if (!info) return null;
  try {
    const obj = await env.MEDIA.get(info.key);
    if (!obj) return null;
    const buf = await obj.arrayBuffer();
    if (!buf || buf.byteLength === 0) return null;
    return {
      kind: info.kind,
      bytes: new Uint8Array(buf),
      contentType: info.contentType,
      alt: post.image_alt ?? null,
      fallbackNote: info.fallbackNote,
      ...(platform === "instagram" && env.CREDENTIALS_KEY && env.APP_ORIGIN ? { url: await signedMediaUrl(env.CREDENTIALS_KEY, env.APP_ORIGIN, info.key) } : {}),
    };
  } catch {
    return null;
  }
}

/**
 * Whether this image can go to this platform.
 *
 * Over the limit the post still goes out, just as text — dropping the image is
 * a smaller loss than failing the post outright, and the alternative
 * (re-encoding) is not something to do silently to someone's brand asset.
 */
function limitsFor(media: PostMedia) {
  return media.kind === "video" ? VIDEO_LIMITS : MEDIA_LIMITS;
}

/** The upload filename a platform sees, matching what the bytes actually are. */
export function mediaFileName(media: PostMedia) {
  if (media.kind === "video") return String(media.contentType).includes("webm") ? "video.webm" : "video.mp4";
  const t = String(media.contentType);
  return t.includes("png") ? "image.png" : t.includes("webp") ? "image.webp" : "image.jpg";
}

export function mediaFitsPlatform(media: PostMedia | null, platform: string): boolean {
  if (!media) return false;
  const limit = limitsFor(media)[platform];
  if (!limit) return false;
  return media.bytes.byteLength <= limit;
}

function kb(bytes: number, digits = 1) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(digits)} MB` : `${Math.round(bytes / 1024)} KB`;
}

/** A size, with enough precision that it never reads the same as the limit it broke. */
function sizeLabel(bytes: number, other: number) {
  return kb(bytes) === kb(other) ? kb(bytes, 2) : kb(bytes);
}

/**
 * Why this post's image will go out without the post, said for a person.
 *
 * Null when the image rides along, or when there is no image. Every connector
 * that drops an image did so silently: the post published, the queue showed a
 * tick, and nobody was told the picture stayed behind. Bluesky's 976 KB cap is
 * under what the image generators produce, so this was firing routinely.
 *
 * `captionMax` is for platforms that carry the copy as a photo caption with a
 * lower ceiling than a plain message (Telegram), where long copy wins and the
 * image is the part that can be left out.
 */
export function imageWarning(
  media: { kind?: "image" | "video"; bytes?: Uint8Array; size?: number; fallbackNote?: string | null } | null,
  platform: string, opts: { textLength?: number; captionMax?: number } = {},
): string | null {
  if (!media) return null;
  const what = media.kind === "video" ? "video" : "image";
  const size = media.size ?? media.bytes?.byteLength ?? 0;
  const limit = limitsFor(media as PostMedia)[platform];
  if (!limit) return `${platform} cannot carry an ${what} here \u2014 sent as text only`;
  if (size > limit) {
    return `${what} is ${sizeLabel(size, limit)}; ${platform} allows ${sizeLabel(limit, size)} \u2014 sent as text only`;
  }
  if (opts.captionMax != null && opts.textLength != null && opts.textLength > opts.captionMax) {
    return `copy is ${opts.textLength} characters; a ${platform} photo caption allows ${opts.captionMax} \u2014 sent as text only`;
  }
  // Nothing wrong with what goes out, but a clip was passed over to get here.
  return media.fallbackNote ?? null;
}
