import type { Env } from "../types";
import { countForPlatform, limitFor } from "./limits";
import { preparePost } from "./prepare";
import { TELEGRAM_CAPTION_MAX, needsHand, publishBlocker } from "./connector";
import { resolveConnection } from "./resolve";
import { describePostMedia, imageWarning } from "./media";
import { findLinks } from "./utm";
import { checkLinks } from "./links";
import { META_PLATFORMS, metaMediaBlocker } from "./channels/meta";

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
export const INSTAGRAM_MAX_HASHTAGS = 30;

export async function checkSchedulable(
  env: Env, post, fetchImpl: typeof fetch = fetch, opts: { linkBudget?: { left: number } } = {},
): Promise<PublishCheck> {
  // A hand-posted channel needs no connection: a person posts it when it is due.
  const conn = await resolveConnection(env, post.account_id, post.platform);
  // With the post, as the Studio and the calendar judge it: a Meta post mrkd cannot
  // carry (a video or reel, no JPEG) goes to a person rather than being refused.
  const byHand = needsHand(post.platform, conn, Date.now(), post);
  const blocked = byHand ? null : publishBlocker(post, conn);
  if (blocked) return { ok: false, error: blocked, blocked: true };
  // mrkd posts it to Facebook/Instagram itself: say now what it cannot carry
  // (video, Reels, a non-JPEG for Instagram), not when the cron gives up.
  if (conn && META_PLATFORMS.includes(post.platform) && !byHand) {
    const info = post.image_key ? await describePostMedia(env, { image_key: post.image_key }, post.platform) : null;
    const why = metaMediaBlocker(post.platform, post, info);
    if (why) return { ok: false, error: why };
  }
  const check = await checkPublishable(env, post);
  if (!check.ok) return check;

  // Warnings, not refusals: each of these still lets the post go out, but the
  // author decides that now, not by discovering it in their feed later.
  const warnings: string[] = [];
  const ready = await preparePost(env, post, { links: "placeholder" });
  // A person posts a hand-off post with all its media, so no "this channel drops the image" warning.
  if (!byHand && (post.image_key || post.video_key)) {
    // Metadata only: a check has no business pulling a 40 MB clip into memory.
    const media = await describePostMedia(env, post, post.platform);
    const warn = imageWarning(media, post.platform, {
      textLength: ready.body.length,
      captionMax: post.platform === "telegram" ? TELEGRAM_CAPTION_MAX : undefined,
    });
    if (warn) warnings.push(warn);
  }
  // Instagram refuses a caption with more than 30 hashtags outright.
  const tags = (ready.body.match(/(^|\s)#[\p{L}\p{N}_]+/gu) ?? []).length;
  if (post.platform === "instagram" && tags > INSTAGRAM_MAX_HASHTAGS && conn && !byHand) {
    // mrkd posts it: Instagram would refuse it at publish time, so refuse it now.
    return { ok: false, error: `Instagram allows ${INSTAGRAM_MAX_HASHTAGS} hashtags and this has ${tags} — remove some to schedule it` };
  }
  if (post.platform === "instagram" && tags > INSTAGRAM_MAX_HASHTAGS) {
    warnings.push(`Instagram allows ${INSTAGRAM_MAX_HASHTAGS} hashtags and this has ${tags}; Instagram will not post it until some go`);
  }
  // Checked on the tagged body, before tracking: the destination is what has
  // to exist, not mrkd's own redirect.
  const destinations = await preparePost(env, post, { links: "none" });
  // A batch shares one budget, so scheduling fifty posts cannot become five
  // hundred outbound requests at whatever the bodies link to.
  let urls = findLinks(destinations.body);
  if (opts.linkBudget) {
    urls = urls.slice(0, Math.max(0, opts.linkBudget.left));
    opts.linkBudget.left -= urls.length;
  }
  warnings.push(...await checkLinks(urls, fetchImpl));
  return warnings.length ? { ...check, warnings } : check;
}
