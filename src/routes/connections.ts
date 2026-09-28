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
import { linkedinAuthUrl, linkedinConnect } from "../publish/channels/linkedin";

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
var SUPPORTED = ["telegram", "discord", "slack", "bluesky", "mastodon", "scroll", "linkedin"];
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
  // A LinkedIn token only ever comes from LinkedIn's own sign-in, never pasted.
  if (platform === "linkedin") return "connect LinkedIn with the Connect LinkedIn button";
  if (platform === "bluesky") {
    if (typeof creds?.identifier !== "string" || !creds.identifier.trim()) return "your Bluesky handle is required";
    if (typeof creds?.appPassword !== "string" || !creds.appPassword) return "a Bluesky app password is required";
    return null;
  }
  return null;
}

connectionRoutes.get("/", requireRole("viewer"), async (c) => {
  const conns = await listConnections(c.env.DB, c.get("accountId"));
  // LinkedIn sign-ins expire (about 60 days); say whose profile and until when.
  const li = conns.some((x) => x.platform === "linkedin") ? await resolveConnection(c.env, c.get("accountId"), "linkedin").catch(() => null) : null;
  return c.json({
    connections: conns.map((x) => ({
      platform: x.platform, created_at: x.created_at,
      ...(x.platform === "linkedin" && li ? { name: li.creds.name ?? null, expires_at: Number(li.creds.expiresAt) || null } : {}),
    })),
    supported: SUPPORTED,
    linkedin_ready: !!(c.env.LINKEDIN_CLIENT_ID && c.env.LINKEDIN_CLIENT_SECRET && c.env.APP_ORIGIN),
  });
});

// LinkedIn sign-in. The state carries who started it and when, signed with a
// key derived from CREDENTIALS_KEY, so the callback cannot be replayed into
// another account or accepted an hour later.
const STATE_TTL_MS = 10 * 60 * 1000;
async function stateKey(secret: string) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode("mrkd-linkedin-state:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
const b64u = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export async function signLinkedinState(secret: string, accountId: string, userId: string, now = Date.now()) {
  const payload = `${accountId}.${userId}.${now}`;
  const sig = await crypto.subtle.sign("HMAC", await stateKey(secret), new TextEncoder().encode(payload));
  return `${payload}.${b64u(sig)}`;
}
export async function readLinkedinState(secret: string, state: string, now = Date.now()) {
  const parts = String(state ?? "").split(".");
  if (parts.length !== 4) return null;
  const [accountId, userId, at, sig] = parts;
  const expected = (await signLinkedinState(secret, accountId, userId, Number(at))).split(".")[3];
  let diff = expected.length ^ sig.length;
  for (let i = 0; i < Math.min(expected.length, sig.length); i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  if (diff !== 0) return null;
  if (!(now - Number(at) >= 0 && now - Number(at) <= STATE_TTL_MS)) return null;
  return { accountId, userId };
}
const liRedirect = (origin: string) => `${origin.replace(/\/$/, "")}/api/connections/linkedin/callback`;

connectionRoutes.get("/linkedin/start", requireRole("admin"), async (c) => {
  const { LINKEDIN_CLIENT_ID: id, LINKEDIN_CLIENT_SECRET: secret, APP_ORIGIN: origin, CREDENTIALS_KEY: key } = c.env;
  if (!id || !secret || !origin || !key) return c.redirect("/settings?linkedin=unavailable#s-channels");
  const state = await signLinkedinState(key, c.get("accountId"), c.get("userId"));
  return c.redirect(linkedinAuthUrl(id, liRedirect(origin), state));
});
connectionRoutes.get("/linkedin/callback", requireRole("admin"), async (c) => {
  const back = (outcome: string) => c.redirect(`/settings?linkedin=${outcome}#s-channels`);
  const { LINKEDIN_CLIENT_ID: id, LINKEDIN_CLIENT_SECRET: secret, APP_ORIGIN: origin, CREDENTIALS_KEY: key } = c.env;
  if (!id || !secret || !origin || !key) return back("unavailable");
  // The member said no on LinkedIn's screen.
  if (c.req.query("error")) return back("cancelled");
  const who = await readLinkedinState(key, c.req.query("state") ?? "");
  const accountId = c.get("accountId");
  if (!who || who.accountId !== accountId || who.userId !== c.get("userId")) return back("expired");
  const existing = await listConnections(c.env.DB, accountId);
  if (!existing.some((x) => x.platform === "linkedin")) {
    const { plan } = await planLimits(c.env, accountId);
    if (!withinLimit(existing.length, plan.limits.connections)) return back("limit");
  }
  const got = await linkedinConnect({ clientId: id, clientSecret: secret, redirectUri: liRedirect(origin), code: c.req.query("code") ?? "" });
  if (!got.ok) return back("failed");
  await upsertConnection(c.env.DB, accountId, "linkedin", await encryptSecret(JSON.stringify(got.creds), key));
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "connection.connected",
    entity_type: "connection",
    entity_id: "linkedin",
    summary: `Connected LinkedIn${got.creds.name ? ` (${got.creds.name})` : ""}`,
    meta: { platform: "linkedin", expires_at: got.creds.expiresAt }
  });
  return back("connected");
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
