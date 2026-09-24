import type { Env } from "../types";
import { countForPlatform, limitFor } from "./limits";
import { preparePost } from "./prepare";
import { TELEGRAM_CAPTION_MAX, publishBlocker } from "./connector";
import { resolveConnection } from "./resolve";
import { imageWarning, loadPostMedia } from "./media";
import { findLinks } from "./utm";
import { checkLinks } from "./links";

/**
 * Would this post survive being published, as written?
 *
 * The composer's counter measures the body a writer typed. What actually goes
 * out is the body after campaign tagging, which is longer -- so a Bluesky post
 * sitting at 290 characters can pass the counter and still be refused at
 * publish, five retries and an abandon notification later.
 *
 * Checked here at schedule and approve time, using the real prepare step rather
 * than a client-side estimate of it, so there is one implementation of what
 * "too long" means.
 */
export interface PublishCheck {
  ok: boolean;
  /** Why not, in words a customer can act on. */
  error?: string;
  limit?: number;
  length?: number;
  added?: number;
  /** True when the channel cannot publish at all, as opposed to the post not fitting. */
  blocked?: boolean;
  /** Things that will happen anyway and the author should know now, not after. */
  warnings?: string[];
}

export async function checkPublishable(env: Env, post): Promise<PublishCheck> {
  // Placeholder links: the real short link's length, without allocating one.
  const ready = await preparePost(env, post, { links: "placeholder" });
  const limit = limitFor(post.platform, !!post.image_key);
  if (!limit) return { ok: true };

  const length = countForPlatform(ready.body, post.platform);
  if (length <= limit) return { ok: true };

  const added = countForPlatform(ready.body, post.platform) - countForPlatform(post.body, post.platform);
  const because = added > 0
    ? ` — campaign tags add ${added}, so it is ${length} once published`
    : "";
  return {
    ok: false,
    error: `too long for ${post.platform}: ${limit} allowed${because}`,
    limit,
    length,
    added,
  };
}

/**
 * Everything that must hold before a post may be queued: it can go out at all,
 * and it fits.
 *
 * Kept separate from checkPublishable because the two answer different
 * questions and only this one touches the network. Scheduling to a channel
 * with no connector or no connection used to be accepted, then refused by the
 * cron days later -- so the "gave up publishing" mail landed long after the
 * decision that caused it.
 *
 * An unreadable connection raises out of resolveConnection rather than
 * answering here, deliberately: a rotated CREDENTIALS_KEY must never read as
 * "not connected".
 */
export async function checkSchedulable(env: Env, post, fetchImpl: typeof fetch = fetch): Promise<PublishCheck> {
  const blocked = publishBlocker(post, await resolveConnection(env, post.account_id, post.platform));
  if (blocked) return { ok: false, error: blocked, blocked: true };
  const check = await checkPublishable(env, post);
  if (!check.ok) return check;

  // Warnings, not refusals: each of these still lets the post go out, but the
  // author decides that now, not by discovering it in their feed later.
  const warnings: string[] = [];
  const ready = await preparePost(env, post, { links: "placeholder" });
  if (post.image_key || post.video_key) {
    const media = await loadPostMedia(env, post, post.platform);
    const warn = imageWarning(media, post.platform, {
      textLength: ready.body.length,
      captionMax: post.platform === "telegram" ? TELEGRAM_CAPTION_MAX : undefined,
    });
    if (warn) warnings.push(warn);
  }
  // Checked on the tagged body, before tracking: the destination is what has
  // to exist, not mrkd's own redirect.
  const destinations = await preparePost(env, post, { links: "none" });
  warnings.push(...await checkLinks(findLinks(destinations.body), fetchImpl));
  return warnings.length ? { ...check, warnings } : check;
}
