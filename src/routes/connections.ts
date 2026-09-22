import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { planLimits } from "../billing/enforce";
import { withinLimit } from "../billing/plans";
import { credentialsKeyProblem, encryptSecret } from "../crypto/secrets";
import { auditAsUser } from "../db/audit-actor";
import { deleteConnection, getConnection, listConnections, upsertConnection } from "../db/connections";
import { isDiscordWebhook, isSlackWebhook } from "../publish/channels/webhook";
import { isMastodonInstance } from "../publish/channels/mastodon";
import { resolveConnection } from "../publish/resolve";
import { VERIFIABLE, verifyConnection } from "../publish/verify";
import { rateLimit } from "../mw/ratelimit";

// src/routes/connections.ts
export var connectionRoutes = new Hono<AppEnv>();
connectionRoutes.use("*", requireAuth);
/**
 * Platforms a customer can connect today. Every one of these is free and needs
 * no app review -- a bot token, a webhook URL, or an app password from the
 * account's own settings. Instagram, TikTok, LinkedIn, X and Facebook are
 * absent because they need platform approval. A post to one of them is
 * refused at schedule time rather than published.
 */
var SUPPORTED = ["telegram", "discord", "slack", "bluesky", "mastodon", "scroll"];
function isHttpUrl(v) {
  if (typeof v !== "string") return false;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Reject a credential set before it is encrypted and stored. Catching a typo
 * here is the difference between "that webhook URL is not valid" and a post
 * that silently fails days later on a cron.
 */
function validateCreds(platform, creds) {
  if (platform === "telegram") {
    if (!creds?.botToken || !creds?.chatId) return "botToken and chatId required";
    return null;
  }
  if (platform === "discord") {
    if (!isDiscordWebhook(creds?.webhookUrl)) return "a discord.com webhook URL is required";
    return null;
  }
  if (platform === "slack") {
    if (!isSlackWebhook(creds?.webhookUrl)) return "a slack.com webhook URL is required";
    return null;
  }
  if (platform === "mastodon") {
    if (!isMastodonInstance(creds?.instanceUrl)) return "an https instance URL is required, e.g. https://mastodon.social";
    if (typeof creds?.accessToken !== "string" || !creds.accessToken) return "a Mastodon access token is required";
    return null;
  }
  if (platform === "bluesky") {
    if (typeof creds?.identifier !== "string" || !creds.identifier.trim()) return "your Bluesky handle is required";
    if (typeof creds?.appPassword !== "string" || !creds.appPassword) return "a Bluesky app password is required";
    return null;
  }
  return null;
}

connectionRoutes.get("/", requireRole("viewer"), async (c) => {
  const conns = await listConnections(c.env.DB, c.get("accountId"));
  return c.json({ connections: conns.map((x) => ({ platform: x.platform, created_at: x.created_at })), supported: SUPPORTED });
});
connectionRoutes.post("/:platform", requireRole("admin"), async (c) => {
  const platform = c.req.param("platform");
  if (!SUPPORTED.includes(platform)) return c.json({ error: "unsupported platform" }, 400);
  const creds = await c.req.json().catch(() => null);
  const invalid = validateCreds(platform, creds);
  if (invalid) return c.json({ error: invalid }, 400);
  if (platform === "scroll") {
    if (!isHttpUrl(creds?.ingestUrl)) return c.json({ error: "ingestUrl (http/https) and ingestKey required" }, 400);
    if (typeof creds?.ingestKey !== "string" || !creds.ingestKey) return c.json({ error: "ingestUrl (http/https) and ingestKey required" }, 400);
    if (creds?.productUrl != null && !isHttpUrl(creds.productUrl)) return c.json({ error: "productUrl must be http/https" }, 400);
  }
  const accountId = c.get("accountId");
  const existing = await listConnections(c.env.DB, accountId);
  const alreadyConnected = existing.some((x) => x.platform === platform);
  if (!alreadyConnected) {
    const { plan } = await planLimits(c.env, accountId);
    if (!withinLimit(existing.length, plan.limits.connections))
      return c.json({ error: "channel limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  }
  // Check before encrypting: a bad key raises inside WebCrypto, and that
  // surfaces as an opaque 500 that looks identical to any other bug.
  const keyProblem = credentialsKeyProblem(c.env.CREDENTIALS_KEY);
  if (keyProblem) return c.json({ error: keyProblem, configured: false }, 503);
  const enc = await encryptSecret(JSON.stringify(creds), c.env.CREDENTIALS_KEY);
  await upsertConnection(c.env.DB, accountId, platform, enc);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "connection.connected",
    entity_type: "connection",
    entity_id: platform,
    summary: `Connected ${platform}`,
    meta: { platform }
  });
  return c.json({ ok: true });
});
connectionRoutes.post("/:platform/verify", requireRole("admin"), rateLimit({
  limit: 20, windowSec: 900, keyFn: (c) => `connverify:${c.get("accountId")}`,
}), async (c) => {
  const platform = c.req.param("platform");
  if (!VERIFIABLE.includes(platform)) return c.json({ error: "no check available for this channel" }, 400);
  const accountId = c.get("accountId");

  let conn;
  try {
    conn = await resolveConnection(c.env, accountId, platform);
  } catch (e) {
    // A row that will not decrypt is exactly what this button exists to
    // surface, so report it rather than letting it 500.
    return c.json({ ok: false, error: e instanceof Error ? e.message : "credentials unreadable" }, 200);
  }
  if (!conn) return c.json({ error: "not connected" }, 404);

  const result = await verifyConnection(platform, conn.creds);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "connection.verified",
    entity_type: "connection",
    entity_id: platform,
    summary: result.ok ? `Checked ${platform} — working` : `Checked ${platform} — failed`,
    // result.error is already scrubbed in verify.ts; audit_log is append-only.
    meta: { platform, ok: result.ok, detail: result.detail ?? null, error: result.error ?? null },
  });
  return c.json(result);
});
connectionRoutes.delete("/:platform", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const platform = c.req.param("platform");
  const existing = await getConnection(c.env.DB, accountId, platform).catch(() => null);
  await deleteConnection(c.env.DB, accountId, platform);
  if (existing) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "connection.disconnected",
      entity_type: "connection",
      entity_id: platform,
      summary: `Disconnected ${platform}`,
      meta: { platform }
    });
  }
  return c.json({ ok: true });
});
