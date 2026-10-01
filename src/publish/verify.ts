import { isDiscordWebhook, isSlackWebhook } from "./channels/webhook";
import { isMastodonInstance } from "./channels/mastodon";
import { scrubSecrets } from "./failure";
import { verifyMeta } from "./channels/meta";

/**
 * Checking that a stored credential still works, without publishing anything.
 *
 * Until now the only way to find out a token was wrong was to schedule a post
 * and read the failure days later on a cron. Every check here is read-only:
 * nothing is posted, so a customer can press the button on a live channel.
 *
 * Slack is the exception and says so — an incoming webhook has no read
 * endpoint, so the only way to exercise one is to post to it.
 */

export interface VerifyResult {
  ok: boolean;
  /** Human-readable confirmation when the check passed. */
  detail?: string;
  /** Scrubbed reason when it did not. */
  error?: string;
  /** True when the credential looks right but could not actually be exercised. */
  unverified?: boolean;
}

function ok(detail): VerifyResult {
  return { ok: true, detail };
}

function fail(error): VerifyResult {
  return { ok: false, error: scrubSecrets(String(error)).slice(0, 160) };
}

async function verifyTelegram(creds, fetchImpl) {
  // getMe proves the bot token; getChat proves the bot can see the channel,
  // which is the half people actually get wrong.
  const base = `https://api.telegram.org/bot${creds?.botToken}`;
  const me = await fetchImpl(`${base}/getMe`);
  const meBody = (await me.json().catch(() => null)) as any;
  if (!me.ok || !meBody?.ok) return fail(meBody?.description ?? `bot token rejected (${me.status})`);

  const chat = await fetchImpl(`${base}/getChat?chat_id=${encodeURIComponent(String(creds?.chatId ?? ""))}`);
  const chatBody = (await chat.json().catch(() => null)) as any;
  if (!chat.ok || !chatBody?.ok) {
    return fail(chatBody?.description ?? `bot cannot reach that chat (${chat.status})`);
  }
  const name = chatBody.result?.title ?? chatBody.result?.username ?? creds?.chatId;
  return ok(`bot @${meBody.result?.username ?? "?"} can post to ${name}`);
}

async function verifyDiscord(creds, fetchImpl) {
  if (!isDiscordWebhook(creds?.webhookUrl)) return fail("webhook URL is not a discord.com URL");
  // GET on a webhook URL returns its metadata and posts nothing.
  const res = await fetchImpl(creds.webhookUrl);
  if (!res.ok) return fail(`webhook rejected (${res.status})`);
  const body = (await res.json().catch(() => null)) as any;
  return ok(body?.name ? `webhook "${body.name}" is live` : "webhook is live");
}

async function verifyBluesky(creds, fetchImpl) {
  const identifier = typeof creds?.identifier === "string" ? creds.identifier.trim() : "";
  if (!identifier || !creds?.appPassword) return fail("handle and app password required");
  const res = await fetchImpl("https://bsky.social/xrpc/com.atproto.server.createSession", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ identifier, password: creds.appPassword }),
  });
  if (!res.ok) return fail(`sign-in rejected (${res.status})`);
  const body = (await res.json().catch(() => null)) as any;
  if (!body?.accessJwt) return fail("sign-in returned no token");
  return ok(`signed in as ${body.handle ?? identifier}`);
}

async function verifyMastodon(creds, fetchImpl) {
  if (!isMastodonInstance(creds?.instanceUrl)) return fail("instance URL must be an https origin");
  if (!creds?.accessToken) return fail("access token required");
  const origin = new URL(creds.instanceUrl.trim()).origin;
  const res = await fetchImpl(`${origin}/api/v1/accounts/verify_credentials`, {
    headers: { authorization: `Bearer ${creds.accessToken}` },
  });
  if (!res.ok) return fail(`token rejected (${res.status})`);
  const body = (await res.json().catch(() => null)) as any;
  if (!body?.username) return fail("instance returned no account");
  return ok(`signed in as @${body.username}@${new URL(origin).hostname}`);
}

// Our sign-in asks for openid + profile, so userinfo is a read-only call the
// stored token is allowed to make: it proves the token without posting.
async function verifyLinkedin(creds, fetchImpl, now = Date.now()) {
  if (!creds?.accessToken) return fail("not signed in to LinkedIn");
  const until = Number(creds.expiresAt) || 0;
  if (until && until <= now) return fail("LinkedIn sign-in has expired. Sign in again");
  const res = await fetchImpl("https://api.linkedin.com/v2/userinfo", { headers: { authorization: `Bearer ${creds.accessToken}` } });
  if (res.status === 401) return fail("LinkedIn no longer accepts this sign-in. Sign in again");
  if (!res.ok) return fail(`LinkedIn did not answer the check (${res.status})`);
  const body = (await res.json().catch(() => null)) as any;
  if (!body?.sub) return fail("LinkedIn did not say whose account this is");
  if (creds.personUrn && creds.personUrn !== `urn:li:person:${body.sub}`) return fail("this sign-in belongs to a different LinkedIn member. Sign in again");
  const who = body.name ? `signed in as ${body.name}` : "signed in";
  return ok(until ? `${who}, until ${new Date(until).toISOString().slice(0, 10)}` : who);
}

function verifySlack(creds): VerifyResult {
  if (!isSlackWebhook(creds?.webhookUrl)) return fail("webhook URL is not a slack.com URL");
  // Deliberately not exercised: the only way to test an incoming webhook is to
  // post to it, and a surprise message in someone's channel is not a check.
  return {
    ok: true,
    detail: "URL looks right — Slack webhooks cannot be tested without posting",
    unverified: true,
  };
}

/** Platforms with a check (Telegram, Discord, Slack, Bluesky, Mastodon,
 * LinkedIn, Facebook, Instagram and Scroll). Scroll is verified by reading its ingest root, not by
 * posting anything. */
export const VERIFIABLE = ["telegram", "discord", "slack", "bluesky", "mastodon", "linkedin", "scroll", "facebook", "instagram"];

export async function verifyConnection(platform, creds, fetchImpl = fetch): Promise<VerifyResult> {
  try {
    if (platform === "telegram") return await verifyTelegram(creds, fetchImpl);
    if (platform === "discord") return await verifyDiscord(creds, fetchImpl);
    if (platform === "bluesky") return await verifyBluesky(creds, fetchImpl);
    if (platform === "mastodon") return await verifyMastodon(creds, fetchImpl);
    if (platform === "slack") return verifySlack(creds);
    if (platform === "linkedin") return await verifyLinkedin(creds, fetchImpl);
    if (platform === "scroll") return await verifyScroll(creds, fetchImpl);
    if (platform === "facebook" || platform === "instagram") {
      const r = await verifyMeta(platform, creds, fetchImpl);
      return r.ok ? ok(r.detail) : fail(r.error);
    }
    return { ok: false, error: `no check available for ${platform}` };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "check failed");
  }
}

async function verifyScroll(creds, fetchImpl) {
  const url = typeof creds?.ingestUrl === "string" ? creds.ingestUrl.trim() : "";
  if (!url) return fail("ingest URL is required to check Scroll");
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return fail("ingest URL must be http or https");
  } catch {
    return fail("ingest URL is not a valid URL");
  }
  if (!creds?.ingestKey) return fail("ingest key is required to check Scroll");
  const res = await fetchImpl(url, { method: "GET", headers: { "user-agent": "PUSH-Marketing-System-Verify/1.0" } });
  if (!res.ok) return fail(`scroll ingest returned ${res.status}`);
  let data: any = null;
  try { data = await res.json(); } catch { data = null; }
  if (!data || typeof data !== "object") return ok("scroll ingest is reachable");
  if (data.paused === true) return { ok: false, error: "scroll ingest reports it is paused" };
  if (data.ok === false && typeof data.error === "string") return fail(data.error.slice(0, 200));
  return ok("scroll ingest is reachable");
}
