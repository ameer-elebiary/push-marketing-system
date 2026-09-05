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

export interface PostMedia {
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
export async function loadPostMedia(env: Env, post): Promise<PostMedia | null> {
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
export function mediaFitsPlatform(media: PostMedia | null, platform: string): boolean {
  if (!media) return false;
  const limit = MEDIA_LIMITS[platform];
  if (!limit) return false;
  return media.bytes.byteLength <= limit;
}
