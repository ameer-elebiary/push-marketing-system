import type { Env } from "../types";
import { resolveConnection } from "../publish/resolve";
import { META_PLATFORMS, fetchFacebookStats, fetchInstagramStats, metaEnabled } from "../publish/channels/meta";
import { lapseMetaConnection } from "../notify/meta-expiry";

/**
 * Pull likes, replies and reposts from the platforms that give them away.
 *
 * ROI here was typed in by hand. Bluesky's public AppView and a Mastodon
 * instance's status endpoint both return engagement counts with no paid API
 * and no app review, so those two channels now fill themselves in.
 *
 * The platforms report running totals, so each post keeps ONE synced metrics
 * row ("sync:<post id>") that is replaced on every sync -- never a new row,
 * which the ROI fold would add up into a number that grows every hour.
 * Impressions are not offered by either API and stay 0.
 *
 * Facebook and Instagram posts that mrkd published itself (a Graph id in
 * external_id) are read the same way through the connected Page token, views
 * included (Meta's replacement for impressions). Hand-posted ones are not:
 * they have no id mrkd can read, so their results are still typed in.
 */

export const SYNC_PLATFORMS = ["bluesky", "mastodon"];
const HOUR = 3_600_000;
const WINDOW_MS = 30 * 24 * HOUR;
const BATCH = 25;
const BSKY_APPVIEW = "https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts";

export interface Engagement { likes: number; comments: number; shares: number; impressions?: number }

const n = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.trunc(Number(v)) : 0);

/** Counts for up to 25 Bluesky post URIs, keyed by URI. Missing or deleted posts are simply absent. */
export async function fetchBlueskyStats(uris: string[], fetchImpl: typeof fetch = fetch) {
  const out = new Map<string, Engagement>();
  if (uris.length === 0) return out;
  const q = uris.slice(0, BATCH).map((u) => `uris=${encodeURIComponent(u)}`).join("&");
  const res = await fetchImpl(`${BSKY_APPVIEW}?${q}`, { headers: { accept: "application/json" } });
  if (!res.ok) return out;
  const body = (await res.json().catch(() => null)) as any;
  for (const p of body?.posts ?? []) {
    if (typeof p?.uri !== "string") continue;
    out.set(p.uri, { likes: n(p.likeCount), comments: n(p.replyCount), shares: n(p.repostCount) + n(p.quoteCount) });
  }
  return out;
}

/** The status id from what the connector stored: a status URL, or the bare id. */
export function mastodonStatusId(externalId: string): string | null {
  const s = String(externalId ?? "").trim();
  if (/^\d+$/.test(s)) return s;
  try {
    const last = new URL(s).pathname.split("/").filter(Boolean).pop() ?? "";
    return /^\d+$/.test(last) ? last : null;
  } catch {
    return null;
  }
}

export async function fetchMastodonStats(instanceUrl: string, token: string, statusId: string, fetchImpl: typeof fetch = fetch): Promise<Engagement | null> {
  let origin: string;
  try { origin = new URL(instanceUrl).origin; } catch { return null; }
  const res = await fetchImpl(`${origin}/api/v1/statuses/${encodeURIComponent(statusId)}`, {
    headers: { authorization: `Bearer ${token}`, accept: "application/json" },
  });
  if (!res.ok) return null;
  const s = (await res.json().catch(() => null)) as any;
  if (!s) return null;
  return { likes: n(s.favourites_count), comments: n(s.replies_count), shares: n(s.reblogs_count) };
}

async function writeEngagement(db, accountId: string, postId: string, e: Engagement, now: number) {
  await db.prepare(
    `INSERT INTO metrics (id, account_id, post_id, impressions, clicks, spend_cents, revenue_cents, likes, comments, shares, recorded_at)
     VALUES (?, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET likes = excluded.likes, comments = excluded.comments, shares = excluded.shares, impressions = excluded.impressions, recorded_at = excluded.recorded_at`
  ).bind(`sync:${postId}`, accountId, postId, e.impressions ?? 0, e.likes, e.comments, e.shares, now).run();
}

/** One tick: the posts most overdue for a sync, oldest first. */
export async function runMetricsSync(env: Env, now = Date.now(), fetchImpl: typeof fetch = fetch) {
  // Facebook and Instagram only while the Meta app is on.
  const platforms = metaEnabled(env) ? ["bluesky", "mastodon", ...META_PLATFORMS] : ["bluesky", "mastodon"];
  const { results } = await env.DB.prepare(
    `SELECT id, account_id, platform, external_id FROM posts
     WHERE status = 'published' AND platform IN (${platforms.map(() => "?").join(",")}) AND external_id IS NOT NULL
       AND published_at > ? AND (metrics_synced_at IS NULL OR metrics_synced_at < ?)
     ORDER BY metrics_synced_at IS NOT NULL, metrics_synced_at LIMIT ?`
  ).bind(...platforms, now - WINDOW_MS, now - HOUR, BATCH).all();
  const due = results as any[];
  let synced = 0;

  const bsky = due.filter((p) => p.platform === "bluesky");
  if (bsky.length) {
    const stats = await fetchBlueskyStats(bsky.map((p) => p.external_id), fetchImpl).catch(() => new Map());
    for (const p of bsky) {
      const e = stats.get(p.external_id);
      if (e) { await writeEngagement(env.DB, p.account_id, p.id, e, now); synced++; }
    }
  }

  // One connection lookup per account, not per post.
  const conns = new Map<string, any>();
  for (const p of due.filter((x) => x.platform === "mastodon")) {
    const sid = mastodonStatusId(p.external_id);
    if (!sid) continue;
    if (!conns.has(p.account_id)) conns.set(p.account_id, await resolveConnection(env, p.account_id, "mastodon").catch(() => null));
    const conn = conns.get(p.account_id);
    if (!conn?.creds?.instanceUrl || !conn?.creds?.accessToken) continue;
    const e = await fetchMastodonStats(conn.creds.instanceUrl, conn.creds.accessToken, sid, fetchImpl).catch(() => null);
    if (e) { await writeEngagement(env.DB, p.account_id, p.id, e, now); synced++; }
  }

  // Facebook "<page>_<post>" ids and Instagram numeric media ids: only what mrkd
  // published (a pasted link from a hand-posted one is skipped).
  const metaConns = new Map<string, any>();
  for (const p of due.filter((x) => (x.platform === "facebook" && /^\d+_\d+$/.test(x.external_id)) || (x.platform === "instagram" && /^\d+$/.test(x.external_id)))) {
    const k = `${p.account_id}:${p.platform}`;
    if (!metaConns.has(k)) metaConns.set(k, await resolveConnection(env, p.account_id, p.platform).catch(() => null));
    const conn = metaConns.get(k);
    const exp = Number(conn?.creds?.expiresAt);
    if (!conn?.creds?.pageToken || (exp > 0 && exp <= now)) continue;
    const got = await (p.platform === "facebook" ? fetchFacebookStats : fetchInstagramStats)(conn.creds.pageToken, p.external_id, fetchImpl).catch(() => null);
    if (got && "reconnect" in got) {
      await lapseMetaConnection(env, p.account_id, now).catch(() => false);
      metaConns.set(`${p.account_id}:facebook`, null);
      metaConns.set(`${p.account_id}:instagram`, null);
      continue;
    }
    if (got) { await writeEngagement(env.DB, p.account_id, p.id, got, now); synced++; }
  }

  // Stamped whether or not the platform answered, so a deleted post or a
  // revoked token is retried in an hour rather than on every tick.
  if (due.length) {
    await env.DB.prepare(`UPDATE posts SET metrics_synced_at = ? WHERE id IN (${due.map(() => "?").join(",")})`)
      .bind(now, ...due.map((p) => p.id)).run();
  }
  return { due: due.length, synced };
}
