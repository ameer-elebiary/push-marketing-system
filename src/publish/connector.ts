import type { TelegramSendResult } from "../types";
import { blueskyPublish } from "./channels/bluesky";
import { discordPublish, slackPublish } from "./channels/webhook";

// src/publish/connector.ts

async function telegramPublish(creds, text, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(`https://api.telegram.org/bot${creds.botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: creds.chatId, text })
    });
    const data = await res.json<TelegramSendResult>();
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
 * token, a Discord or Slack incoming webhook URL, a Bluesky app password. The
 * platforms that DO need review -- Instagram, TikTok, LinkedIn, X, Facebook --
 * are deliberately absent and still fall through to the stub below.
 */
const CONNECTORS = {
  telegram: (post, creds, fetchImpl) => telegramPublish(creds, post.body, fetchImpl),
  discord: (post, creds, fetchImpl) => discordPublish(creds, post.body, post.id, fetchImpl),
  slack: (post, creds, fetchImpl) => slackPublish(creds, post.body, post.id, fetchImpl),
  bluesky: (post, creds, fetchImpl) => blueskyPublish(creds, post.body, post.id, fetchImpl),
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
export async function publishToChannel(post, decryptedCreds, fetchImpl = fetch) {
  if (decryptedCreds && hasConnector(decryptedCreds.platform) && decryptedCreds.platform === post.platform) {
    return CONNECTORS[post.platform](post, decryptedCreds.creds, fetchImpl);
  }
  return { ok: true, externalId: `stub-${post.platform}-${post.id}` };
}
