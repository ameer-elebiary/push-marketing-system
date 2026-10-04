import type { TelegramSendResult } from "../types";
import { blueskyPublish } from "./channels/bluesky";
import { mastodonPublish } from "./channels/mastodon";
import { linkedinPublish } from "./channels/linkedin";
import { facebookPublish, instagramPublish, metaPostNeedsHand } from "./channels/meta";
import { discordPublish, slackPublish } from "./channels/webhook";
import { VIDEO_LIMITS, imageWarning, mediaFileName, mediaFitsPlatform } from "./media";
import { limitFor } from "./limits";

// src/publish/connector.ts

/** Telegram allows 4096 characters in a message but only 1024 in a caption. */
export const TELEGRAM_CAPTION_MAX = limitFor("telegram", true);

async function telegramPublish(creds, text, fetchImpl = fetch, media = null) {
  const base = `https://api.telegram.org/bot${creds.botToken}`;
  try {
    let res;
    // sendPhoto carries the copy as a caption, which is capped far lower than a
    // message. Longer copy goes as text so the words survive intact -- the image
    // is the part that can be dropped without changing what was written.
    if (mediaFitsPlatform(media, "telegram") && text.length <= TELEGRAM_CAPTION_MAX) {
      const form = new FormData();
      form.set("chat_id", String(creds.chatId));
      form.set("caption", text);
      // sendVideo and sendPhoto share the caption cap; only the field and
      // method differ.
      const isVideo = media.kind === "video";
      form.set(isVideo ? "video" : "photo", new Blob([media.bytes], { type: media.contentType }), mediaFileName(media));
      res = await fetchImpl(`${base}/${isVideo ? "sendVideo" : "sendPhoto"}`, { method: "POST", body: form });
    } else {
      res = await fetchImpl(`${base}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: creds.chatId, text })
      });
    }
    const data = (await res.json()) as TelegramSendResult;
    if (!res.ok || !data.ok) return { ok: false, error: data.description ?? `telegram ${res.status}` };
    const mediaNote = imageWarning(media, "telegram", { textLength: text.length, captionMax: TELEGRAM_CAPTION_MAX });
    return { ok: true, externalId: `tg-${data.result?.message_id ?? "?"}`, ...(mediaNote ? { mediaNote } : {}) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "telegram error" };
  }
}

/**
 * Platforms that actually publish, by name.
 *
 * Everything here is free to connect and needs no app review: a Telegram bot
 * token, a Discord or Slack incoming webhook URL, a Bluesky app password, a
 * Mastodon access token from the customer's own instance. The
 * platforms that DO need review -- TikTok, X, Threads, LinkedIn Pages -- are
 * deliberately absent, and a post to one of them is refused. Facebook and
 * Instagram are here but stay hand-posted unless the operator has a reviewed
 * Meta app (META_APP_ID/SECRET) and the account connected a Page: without that
 * resolveConnection answers null and needsHand stays true.
 */
const CONNECTORS = {
  telegram: (post, creds, fetchImpl, media) => telegramPublish(creds, post.body, fetchImpl, media),
  discord: (post, creds, fetchImpl, media) => discordPublish(creds, post.body, post.id, fetchImpl, media),
  // Slack takes no attachment: an incoming webhook cannot upload one. The
  // text still goes, and the result says the image did not.
  slack: async (post, creds, fetchImpl, media) => {
    const res = await slackPublish(creds, post.body, post.id, fetchImpl);
    const mediaNote = res.ok ? imageWarning(media, "slack") : null;
    return mediaNote ? { ...res, mediaNote } : res;
  },
  bluesky: (post, creds, fetchImpl, media) => blueskyPublish(creds, post.body, post.id, fetchImpl, undefined, media),
  mastodon: (post, creds, fetchImpl, media) => mastodonPublish(creds, post.body, post.id, fetchImpl, media),
  // A member's own profile, over OAuth ("Share on LinkedIn" needs no review).
  // Company Pages do; until then a Page post is posted by hand.
  linkedin: (post, creds, fetchImpl, media) => linkedinPublish(creds, post.body, fetchImpl, media),
  // A Facebook Page and its linked Instagram account (src/publish/channels/meta.ts).
  facebook: (post, creds, fetchImpl, media) => facebookPublish(creds, post, fetchImpl, media),
  instagram: (post, creds, fetchImpl, media, ctx) => instagramPublish(creds, post, fetchImpl, media, { store: ctx?.store }),
};

/** Platform names with a working connector. */
export const IMPLEMENTED_PLATFORMS = Object.keys(CONNECTORS);

export function hasConnector(platform) {
  return Object.prototype.hasOwnProperty.call(CONNECTORS, platform);
}

/**
 * Channels a person can post by hand: the ones that need the platform's app
 * review. mrkd schedules them, reminds the team when one is due, and hands
 * over the final text (tracked links included) and media. LinkedIn is here
 * too: an account that has not connected a profile (or posts as a Page)
 * still posts it by hand.
 */
export const HANDOFF_PLATFORMS = ["instagram", "linkedin", "tiktok", "facebook", "x", "threads", "whatsapp"];

export function isHandoff(platform) {
  return HANDOFF_PLATFORMS.includes(platform);
}

/**
 * A due post goes to a person when mrkd cannot post it: no connector, none
 * connected, or a sign-in that has expired (LinkedIn's lasts about 60 days; a
 * Meta connection gets expiresAt set the moment Meta refuses it). Given the
 * post, a Facebook/Instagram post mrkd cannot carry (video, no JPEG) goes to a
 * person too, so every caller agrees on who posts it.
 * A reminder beats a post that fails and is abandoned.
 */
export function needsHand(platform, conn, now = Date.now(), post = null) {
  // A connector that cannot send video would post the image or text alone, dropping the approved reel.
  if (post?.video_key && hasConnector(platform) && !VIDEO_LIMITS[platform]) return true;
  if (!isHandoff(platform)) return false;
  if (!hasConnector(platform) || !conn) return true;
  if (metaPostNeedsHand(platform, post)) return true;
  // No connector sends a carousel yet: posting the one image instead would not be what was approved.
  if (post?.carousel) return true;
  const exp = Number(conn.creds?.expiresAt);
  return Number.isFinite(exp) && exp > 0 && exp <= now;
}

/**
 * Where to post it. X, Threads and LinkedIn take the text prefilled; the rest
 * open the site, and the copy button carries the words.
 */
export function handoffOpenUrl(platform, text) {
  const t = encodeURIComponent(String(text ?? ""));
  switch (platform) {
    case "x": return `https://x.com/intent/post?text=${t}`;
    case "threads": return `https://www.threads.net/intent/post?text=${t}`;
    // No number: WhatsApp asks who to send it to (a broadcast list, a group, a status).
    case "whatsapp": return `https://wa.me/?text=${t}`;
    case "linkedin": return `https://www.linkedin.com/feed/?shareActive=true&text=${t}`;
    case "tiktok": return "https://www.tiktok.com/upload";
    case "instagram": return "https://www.instagram.com/";
    case "facebook": return "https://www.facebook.com/";
    default: return null;
  }
}

/**
 * Why this post cannot be published, or null if it can.
 *
 * Separated out because "nothing was sent" has three causes and they need
 * different words in front of a customer: the platform has no connector yet,
 * the account never connected one, or the stored connection is for a different
 * platform than the post.
 */
export function publishBlocker(post, decryptedCreds) {
  if (!hasConnector(post.platform)) {
    return `${post.platform} publishing is not available yet`;
  }
  if (!decryptedCreds) {
    return `no ${post.platform} connection \u2014 connect one in Settings`;
  }
  if (decryptedCreds.platform !== post.platform) {
    return `the stored connection is for ${decryptedCreds.platform}, not ${post.platform}`;
  }
  return null;
}

/**
 * Publish a post, or say why it could not be.
 *
 * This used to answer an unpublishable post with `{ ok: true }` and a fake
 * `stub-` id. The caller then marked the post published and wrote "Published
 * to instagram" into the append-only audit log. Nothing had been sent. A
 * customer scheduling a month of Instagram saw a queue of green ticks and an
 * empty feed, and the same held for any platform they had simply not connected
 * yet -- including the ones that do work.
 *
 * A blocked publish is `permanent`: retrying cannot fix a missing connector or
 * a missing connection, so the scheduler abandons it on the first attempt
 * instead of failing five times over two days.
 */
export async function publishToChannel(post, decryptedCreds, fetchImpl = fetch, media = null, ctx: { store?: any } = {}) {
  const blocked = publishBlocker(post, decryptedCreds);
  if (blocked) return { ok: false, error: blocked, permanent: true };
  return CONNECTORS[post.platform](post, decryptedCreds.creds, fetchImpl, media, ctx);
}
