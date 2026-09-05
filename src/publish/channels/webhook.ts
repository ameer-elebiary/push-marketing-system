import { scrubSecrets } from "../failure";

/**
 * Discord and Slack incoming webhooks.
 *
 * Both are a single POST to a URL the customer pastes in: no OAuth, no app
 * review, no cost. That is the whole reason they are the first real connectors
 * after Telegram — a company can be publishing today rather than after a
 * platform approval queue.
 *
 * The webhook URL IS the credential. It is stored encrypted like any other and
 * never returned by the connections API.
 */

/** Discord rejects a message body over this. */
export const DISCORD_MAX_CHARS = 2000;
/** Slack's practical limit for a webhook `text` payload. */
export const SLACK_MAX_CHARS = 40000;

function isHttpsUrl(v, host = null) {
  if (typeof v !== "string" || !v) return false;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:") return false;
    return host ? u.hostname === host || u.hostname.endsWith("." + host) : true;
  } catch {
    return false;
  }
}

export function isDiscordWebhook(v) {
  return isHttpsUrl(v, "discord.com") || isHttpsUrl(v, "discordapp.com");
}

export function isSlackWebhook(v) {
  return isHttpsUrl(v, "slack.com");
}

async function postWebhook(url, body, fetchImpl, label) {
  try {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      // The webhook URL IS the credential, and a provider's error body will
      // happily quote the URL it just rejected. Scrub before surfacing: the
      // same scrubber the publish-failure path uses, which keeps the host and
      // drops the path where the token lives.
      const raw = await res.text?.().catch(() => "") ?? "";
      const detail = scrubSecrets(raw).slice(0, 120);
      return { ok: false, error: `${label} ${res.status}${detail ? `: ${detail}` : ""}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : `${label} error` };
  }
}

export async function discordPublish(creds, text, postId, fetchImpl = fetch) {
  if (!isDiscordWebhook(creds?.webhookUrl)) {
    return { ok: false, error: "discord webhook URL is not valid" };
  }
  if (text.length > DISCORD_MAX_CHARS) {
    // Truncating marketing copy silently is worse than refusing it: the
    // operator gets a notification and can shorten the post themselves.
    return { ok: false, error: `post is ${text.length} characters; Discord allows ${DISCORD_MAX_CHARS}` };
  }
  const res = await postWebhook(creds.webhookUrl, { content: text }, fetchImpl, "discord");
  return res.ok ? { ok: true, externalId: `discord-${postId}` } : res;
}

export async function slackPublish(creds, text, postId, fetchImpl = fetch) {
  if (!isSlackWebhook(creds?.webhookUrl)) {
    return { ok: false, error: "slack webhook URL is not valid" };
  }
  if (text.length > SLACK_MAX_CHARS) {
    return { ok: false, error: `post is ${text.length} characters; Slack allows ${SLACK_MAX_CHARS}` };
  }
  const res = await postWebhook(creds.webhookUrl, { text }, fetchImpl, "slack");
  return res.ok ? { ok: true, externalId: `slack-${postId}` } : res;
}
