import type { TelegramSendResult } from "../types";
import { blueskyPublish } from "./channels/bluesky";
import { mastodonPublish } from "./channels/mastodon";
import { discordPublish, slackPublish } from "./channels/webhook";
import { mediaFitsPlatform } from "./media";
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
      form.set("photo", new Blob([media.bytes], { type: media.contentType }), "image.jpg");
      res = await fetchImpl(`${base}/sendPhoto`, { method: "POST", body: form });
    } else {
      res = await fetchImpl(`${base}/sendMessage`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ chat_id: creds.chatId, text })
      });
    }
    const data = (await res.json()) as TelegramSendResult;
    if (!res.ok || !data.ok) return { ok: false, error: data.description ?? `telegram ${res.status}` };
    return { ok: true, externalId: `tg-${data.result?.message_id ?? "?"}` };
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
 * platforms that DO need review -- Instagram, TikTok, LinkedIn, X, Facebook --
 * are deliberately absent and still fall through to the stub below.
 */
const CONNECTORS = {
  telegram: (post, creds, fetchImpl, media) => telegramPublish(creds, post.body, fetchImpl, media),
  discord: (post, creds, fetchImpl, media) => discordPublish(creds, post.body, post.id, fetchImpl, media),
  // Slack takes no attachment: an incoming webhook cannot upload one.
  slack: (post, creds, fetchImpl) => slackPublish(creds, post.body, post.id, fetchImpl),
  bluesky: (post, creds, fetchImpl, media) => blueskyPublish(creds, post.body, post.id, fetchImpl, undefined, media),
  mastodon: (post, creds, fetchImpl, media) => mastodonPublish(creds, post.body, post.id, fetchImpl, media),
};

/** Platform names with a working connector. */
export const IMPLEMENTED_PLATFORMS = Object.keys(CONNECTORS);

export function hasConnector(platform) {
  return Object.prototype.hasOwnProperty.call(CONNECTORS, platform);
}

/**
 * Publish a post, or return a stub for a platform with no connector.
 *
 * The stub is the documented placeholder the settings page describes, and it
 * only applies when there is genuinely nothing connected. A connection that
 * exists but cannot be decrypted raises in resolveConnection instead, so a
 * rotated key can never be mistaken for "not connected" -- see
 * src/publish/resolve.ts.
 */
export async function publishToChannel(post, decryptedCreds, fetchImpl = fetch, media = null) {
  if (decryptedCreds && hasConnector(decryptedCreds.platform) && decryptedCreds.platform === post.platform) {
    return CONNECTORS[post.platform](post, decryptedCreds.creds, fetchImpl, media);
  }
  return { ok: true, externalId: `stub-${post.platform}-${post.id}` };
}
