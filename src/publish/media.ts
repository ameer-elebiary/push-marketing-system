import type { Env } from "../types";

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
  discord: 25 * 1024 * 1024,
  mastodon: 40 * 1024 * 1024,
};

export interface PostMedia {
  /** "image" unless stated; video is chosen per platform by loadPostMedia. */
  kind?: "image" | "video";
  bytes: Uint8Array;
  contentType: string;
  /** Description of the image itself; null for posts whose image predates it. */
  alt: string | null;
}

/**
 * The post's image, or null when it has none.
 *
 * Returns null rather than raising if the object has gone missing: a post
 * whose image was swept or deleted should still publish its text, not fail.
 */
export async function loadPostMedia(env: Env, post, platform?: string): Promise<PostMedia | null> {
  // The clip when this platform takes one, the still image otherwise -- and
  // the image too if the clip has gone missing, so a swept video costs the
  // motion, not the picture.
  if (post?.video_key && platform && VIDEO_LIMITS[platform]) {
    try {
      const obj = await env.MEDIA.get(post.video_key);
      const buf = obj ? await obj.arrayBuffer() : null;
      if (buf && buf.byteLength > 0) {
        return { kind: "video", bytes: new Uint8Array(buf), contentType: obj!.httpMetadata?.contentType ?? "video/mp4", alt: post.image_alt ?? null };
      }
    } catch {
      // fall through to the image
    }
  }
  if (!post?.image_key) return null;
  try {
    const obj = await env.MEDIA.get(post.image_key);
    if (!obj) return null;
    const buf = await obj.arrayBuffer();
    if (!buf || buf.byteLength === 0) return null;
    return {
      bytes: new Uint8Array(buf),
      contentType: obj.httpMetadata?.contentType ?? "image/jpeg",
      alt: post.image_alt ?? null,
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
  if (media.kind === "video") return "video.mp4";
  const t = String(media.contentType);
  return t.includes("png") ? "image.png" : t.includes("webp") ? "image.webp" : "image.jpg";
}

export function mediaFitsPlatform(media: PostMedia | null, platform: string): boolean {
  if (!media) return false;
  const limit = limitsFor(media)[platform];
  if (!limit) return false;
  return media.bytes.byteLength <= limit;
}

function kb(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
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
  media: PostMedia | null, platform: string, opts: { textLength?: number; captionMax?: number } = {},
): string | null {
  if (!media) return null;
  const what = media.kind === "video" ? "video" : "image";
  const limit = limitsFor(media)[platform];
  if (!limit) return `${platform} cannot carry an ${what} here \u2014 sent as text only`;
  if (media.bytes.byteLength > limit) {
    return `${what} is ${kb(media.bytes.byteLength)}; ${platform} allows ${kb(limit)} \u2014 sent as text only`;
  }
  if (opts.captionMax != null && opts.textLength != null && opts.textLength > opts.captionMax) {
    return `copy is ${opts.textLength} characters; a ${platform} photo caption allows ${opts.captionMax} \u2014 sent as text only`;
  }
  return null;
}
