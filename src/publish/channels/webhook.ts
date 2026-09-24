import { redactKnown } from "../failure";
import { imageWarning, mediaFileName, mediaFitsPlatform } from "../media";
import { limitFor } from "../limits";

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

/** Both come from the shared table in ../limits so nothing drifts. */
export const DISCORD_MAX_CHARS = limitFor("discord");
export const SLACK_MAX_CHARS = limitFor("slack");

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


async function postMultipart(url, form, fetchImpl, label) {
  try {
    // No content-type header: it has to carry the generated multipart boundary,
    // so fetch must set it from the FormData body.
    const res = await fetchImpl(url, { method: "POST", body: form });
    if (!res.ok) {
      const raw = await res.text?.().catch(() => "") ?? "";
      return { ok: false, error: `${label} ${res.status}${raw ? `: ${redactKnown(raw, url).slice(0, 120)}` : ""}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : `${label} error` };
  }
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
      const detail = redactKnown(raw, url).slice(0, 120);
      return { ok: false, error: `${label} ${res.status}${detail ? `: ${detail}` : ""}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : `${label} error` };
  }
}

export async function discordPublish(creds, text, postId, fetchImpl = fetch, media = null) {
  if (!isDiscordWebhook(creds?.webhookUrl)) {
    return { ok: false, error: "discord webhook URL is not valid" };
  }
  if (text.length > DISCORD_MAX_CHARS) {
    // Truncating marketing copy silently is worse than refusing it: the
    // operator gets a notification and can shorten the post themselves.
    return { ok: false, error: `post is ${text.length} characters; Discord allows ${DISCORD_MAX_CHARS}` };
  }

  if (mediaFitsPlatform(media, "discord")) {
    // Discord takes an attachment as multipart: the JSON body moves into a
    // payload_json part alongside the file.
    const form = new FormData();
    form.set("payload_json", JSON.stringify({ content: text }));
    form.set("files[0]", new Blob([media.bytes], { type: media.contentType }), mediaFileName(media));
    const res = await postMultipart(creds.webhookUrl, form, fetchImpl, "discord");
    if (res.ok) {
      return { ok: true, externalId: `discord-${postId}`, ...(media.fallbackNote ? { mediaNote: media.fallbackNote } : {}) };
    }
    // Too large for this server: a boost raises the cap, and it is not
    // knowable in advance. The file failed, not the post, so send the text
    // and say so rather than failing five times and never posting at all.
    if (!/^discord 413\b/.test(String(res.error))) return res;
    const textOnly = await postWebhook(creds.webhookUrl, { content: text }, fetchImpl, "discord");
    if (!textOnly.ok) return textOnly;
    return { ok: true, externalId: `discord-${postId}`, mediaNote: `this Discord server refused the ${media.kind === "video" ? "video" : "image"} as too large \u2014 sent as text only` };
  }

  const res = await postWebhook(creds.webhookUrl, { content: text }, fetchImpl, "discord");
  if (!res.ok) return res;
  const mediaNote = imageWarning(media, "discord");
  return { ok: true, externalId: `discord-${postId}`, ...(mediaNote ? { mediaNote } : {}) };
}

/**
 * Slack, text only.
 *
 * An incoming webhook cannot upload a file — Slack's blocks reference an image
 * by public URL, and this system's media sits behind an authenticated route on
 * purpose. Publishing a post with an image sends the copy and drops the image
 * rather than making that asset public.
 */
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
