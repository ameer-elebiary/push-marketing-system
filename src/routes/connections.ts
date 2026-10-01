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
import { META_PLATFORMS, metaAuthUrl, metaConnect, metaCreds, metaEnabled, type MetaPage } from "../publish/channels/meta";
import { decryptSecret } from "../crypto/secrets";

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

/** The account's connections, without Facebook/Instagram rows while the Meta app is off: hidden, and not counted against the plan. */
export async function liveConnections(env, accountId) {
  const on = metaEnabled(env);
  return (await listConnections(env.DB, accountId)).filter((x) => on || !META_PLATFORMS.includes(x.platform));
}
connectionRoutes.get("/", requireRole("viewer"), async (c) => {
  const meta = metaEnabled(c.env);
  // With the Meta app switched off, a Facebook/Instagram row is not a connection.
  const conns = await liveConnections(c.env, c.get("accountId"));
  // LinkedIn sign-ins expire (about 60 days) and a Meta one can be refused;
  // say whose profile or Page, and until when.
  const named = new Map<string, any>();
  for (const x of conns) {
    if (x.platform === "linkedin" || META_PLATFORMS.includes(x.platform)) named.set(x.platform, await resolveConnection(c.env, c.get("accountId"), x.platform).catch(() => null));
  }
  const label = (p: string, creds) => p === "linkedin" ? creds.name ?? null : p === "facebook" ? creds.pageName ?? null : creds.igUsername ? `@${creds.igUsername}` : null;
  return c.json({
    connections: conns.map((x) => {
      const n = named.get(x.platform);
      return { platform: x.platform, created_at: x.created_at, ...(n ? { name: label(x.platform, n.creds), expires_at: Number(n.creds.expiresAt) || null } : {}) };
    }),
    supported: SUPPORTED,
    linkedin_ready: !!(c.env.LINKEDIN_CLIENT_ID && c.env.LINKEDIN_CLIENT_SECRET && c.env.APP_ORIGIN),
    meta_ready: !!(meta && c.env.APP_ORIGIN),
  });
});

// LinkedIn sign-in. The state carries who started it and when, signed with a
// key derived from CREDENTIALS_KEY, so the callback cannot be replayed into
// another account or accepted an hour later.
const STATE_TTL_MS = 10 * 60 * 1000;
// One key per provider, so a LinkedIn state cannot be replayed into the Meta callback.
async function stateKey(secret: string, provider: string) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(`mrkd-${provider}-state:` + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
const b64u = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function signState(provider: string, secret: string, accountId: string, userId: string, now: number) {
  const payload = `${accountId}.${userId}.${now}`;
  const sig = await crypto.subtle.sign("HMAC", await stateKey(secret, provider), new TextEncoder().encode(payload));
  return `${payload}.${b64u(sig)}`;
}
async function readState(provider: string, secret: string, state: string, now: number) {
  const parts = String(state ?? "").split(".");
  if (parts.length !== 4) return null;
  const [accountId, userId, at, sig] = parts;
  const expected = (await signState(provider, secret, accountId, userId, Number(at))).split(".")[3];
  let diff = expected.length ^ sig.length;
  for (let i = 0; i < Math.min(expected.length, sig.length); i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  if (diff !== 0) return null;
  if (!(now - Number(at) >= 0 && now - Number(at) <= STATE_TTL_MS)) return null;
  return { accountId, userId };
}
export const signLinkedinState = (secret: string, accountId: string, userId: string, now = Date.now()) => signState("linkedin", secret, accountId, userId, now);
export const readLinkedinState = (secret: string, state: string, now = Date.now()) => readState("linkedin", secret, state, now);
export const signMetaState = (secret: string, accountId: string, userId: string, now = Date.now()) => signState("meta", secret, accountId, userId, now);
export const readMetaState = (secret: string, state: string, now = Date.now()) => readState("meta", secret, state, now);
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
  const existing = await liveConnections(c.env, accountId);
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
// Facebook & Instagram: Facebook Login (for Business) -> pick a Page -> two
// rows, "facebook" and "instagram" (when the Page has a linked Instagram
// professional account), sharing one Page token. Off unless metaEnabled().
const metaRedirect = (origin: string) => `${origin.replace(/\/$/, "")}/api/connections/meta/callback`;
const metaPickKey = (accountId: string, userId: string) => `meta-pick:${accountId}:${userId}`;
const META_PICK_TTL_SEC = 15 * 60;

/** Store the chosen Page as the account's Facebook (and Instagram) connection. */
async function saveMetaPage(c, page: MetaPage): Promise<"connected" | "limit"> {
  const accountId = c.get("accountId");
  const existing = await liveConnections(c.env, accountId);
  const wanted = page.igUserId ? META_PLATFORMS : ["facebook"];
  const added = wanted.filter((p) => !existing.some((x) => x.platform === p)).length;
  if (added) {
    const { plan } = await planLimits(c.env, accountId);
    if (!withinLimit(existing.length + added - 1, plan.limits.connections)) return "limit";
  }
  const enc = await encryptSecret(JSON.stringify(metaCreds(page)), c.env.CREDENTIALS_KEY);
  for (const p of wanted) await upsertConnection(c.env.DB, accountId, p, enc);
  // A Page without Instagram must not leave the last Page's Instagram row behind.
  if (!page.igUserId) await deleteConnection(c.env.DB, accountId, "instagram");
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "connection.connected",
    entity_type: "connection",
    entity_id: "facebook",
    summary: `Connected the Facebook Page ${page.name}${page.igUsername ? ` and Instagram @${page.igUsername}` : ""}`,
    meta: { platform: "facebook", page_id: page.id, instagram: page.igUsername ?? null },
  });
  return "connected";
}

connectionRoutes.get("/meta/start", requireRole("admin"), async (c) => {
  const { META_APP_ID: id, APP_ORIGIN: origin, CREDENTIALS_KEY: key } = c.env;
  if (!metaEnabled(c.env) || !origin || !key) return c.redirect("/settings?meta=unavailable#s-channels");
  const state = await signMetaState(key, c.get("accountId"), c.get("userId"));
  return c.redirect(metaAuthUrl(id!, metaRedirect(origin), state, c.env.META_CONFIG_ID || undefined));
});
connectionRoutes.get("/meta/callback", requireRole("admin"), async (c) => {
  const back = (outcome: string) => c.redirect(`/settings?meta=${outcome}#s-channels`);
  const { META_APP_ID: id, META_APP_SECRET: secret, APP_ORIGIN: origin, CREDENTIALS_KEY: key } = c.env;
  if (!metaEnabled(c.env) || !origin || !key) return back("unavailable");
  if (c.req.query("error")) return back("cancelled");
  const who = await readMetaState(key, c.req.query("state") ?? "");
  const accountId = c.get("accountId"), userId = c.get("userId");
  if (!who || who.accountId !== accountId || who.userId !== userId) return back("expired");
  const got = await metaConnect({ appId: id!, appSecret: secret!, redirectUri: metaRedirect(origin), code: c.req.query("code") ?? "" });
  if (!got.ok) return back("failed");
  if (!got.pages.length) return back("nopages");
  if (got.pages.length === 1) return back(await saveMetaPage(c, got.pages[0]));
  // Several Pages: keep them (tokens encrypted) for 15 minutes while the admin picks one.
  await c.env.RL.put(metaPickKey(accountId, userId), await encryptSecret(JSON.stringify(got.pages), key), { expirationTtl: META_PICK_TTL_SEC });
  return back("pick");
});
async function pendingPages(c): Promise<MetaPage[] | null> {
  const raw = await c.env.RL.get(metaPickKey(c.get("accountId"), c.get("userId")));
  if (!raw || !c.env.CREDENTIALS_KEY) return null;
  try { return JSON.parse(await decryptSecret(raw, c.env.CREDENTIALS_KEY)); } catch { return null; }
}
connectionRoutes.get("/meta/pages", requireRole("admin"), async (c) => {
  const pages = metaEnabled(c.env) ? await pendingPages(c) : null;
  if (!pages) return c.json({ error: "that Facebook sign-in has expired — connect again" }, 404);
  return c.json({ pages: pages.map((p) => ({ id: p.id, name: p.name, instagram: p.igUsername ?? null })) });
});
connectionRoutes.post("/meta/pages", requireRole("admin"), async (c) => {
  const pages = metaEnabled(c.env) ? await pendingPages(c) : null;
  if (!pages) return c.json({ error: "that Facebook sign-in has expired — connect again" }, 404);
  const body = (await c.req.json().catch(() => null)) as any;
  const page = pages.find((p) => p.id === String(body?.pageId ?? ""));
  if (!page) return c.json({ error: "pick one of the Pages listed" }, 400);
  if ((await saveMetaPage(c, page)) === "limit") return c.json({ error: "channel limit reached — upgrade your plan", upgrade: true }, 402);
  await c.env.RL.delete(metaPickKey(c.get("accountId"), c.get("userId")));
  return c.json({ ok: true, page: page.name, instagram: page.igUsername ?? null });
});
connectionRoutes.delete("/meta", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const had = (await listConnections(c.env.DB, accountId)).some((x) => META_PLATFORMS.includes(x.platform));
  for (const p of META_PLATFORMS) await deleteConnection(c.env.DB, accountId, p);
  if (had) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "connection.disconnected", entity_type: "connection", entity_id: "facebook",
      summary: "Disconnected Facebook & Instagram", meta: { platforms: META_PLATFORMS },
    });
  }
  return c.json({ ok: true });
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
  const existing = await liveConnections(c.env, accountId);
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
