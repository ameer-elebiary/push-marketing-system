// src/db/metrics.ts
export async function recordMetric(db, accountId, postId, m, at = Date.now()) {
  await db.prepare(
    "INSERT INTO metrics (id,account_id,post_id,impressions,clicks,spend_cents,revenue_cents,likes,comments,shares,recorded_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
  ).bind(
    crypto.randomUUID(),
    accountId,
    postId,
    Math.max(0, Math.trunc(m.impressions ?? 0)),
    Math.max(0, Math.trunc(m.clicks ?? 0)),
    Math.max(0, Math.trunc(m.spend_cents ?? 0)),
    Math.max(0, Math.trunc(m.revenue_cents ?? 0)),
    Math.max(0, Math.trunc(m.likes ?? 0)),
    Math.max(0, Math.trunc(m.comments ?? 0)),
    Math.max(0, Math.trunc(m.shares ?? 0)),
    at
  ).run();
}
/**
 * Rows a person typed in, as opposed to ones that arrive on their own: link
 * clicks (lt:), store sales (so:), Scroll totals (sc:), Bluesky/Mastodon
 * engagement (sync:). Old entries have random ids; new ones are "en:<post>".
 */
const AUTO_ROW = /^(lt|so|sc|sync):/;
export const isEnteredRow = (id) => !AUTO_ROW.test(String(id ?? ""));
/** SQL for "this metrics row was typed in", optionally on an aliased table. */
export const enteredRowSql = (alias = "") => ["lt", "so", "sc", "sync"].map((p) => `${alias}id NOT LIKE '${p}:%'`).join(" AND ");
const NOT_AUTO_SQL = enteredRowSql();
export const RESULT_FIELDS = ["impressions", "clicks", "spend_cents", "revenue_cents", "likes", "comments", "shares"] as const;

/** What arrived on its own per post (link clicks, store and Scroll sales, synced engagement). */
export async function autoTotals(db, accountId) {
  const { results } = await db.prepare(
    `SELECT post_id, SUM(clicks) AS clicks, SUM(revenue_cents) AS revenue_cents, SUM(likes) AS likes, SUM(comments) AS comments, SUM(shares) AS shares
     FROM metrics WHERE account_id = ? AND NOT (${NOT_AUTO_SQL}) GROUP BY post_id`
  ).bind(accountId).all();
  const out: Record<string, Record<string, number>> = {};
  for (const r of results || []) out[r.post_id] = { clicks: Number(r.clicks) || 0, revenue_cents: Number(r.revenue_cents) || 0, likes: Number(r.likes) || 0, comments: Number(r.comments) || 0, shares: Number(r.shares) || 0 };
  return out;
}
/** Each post's entered results, summed, keyed by post id. */
export async function enteredTotals(db, accountId) {
  const { results } = await db.prepare(
    `SELECT post_id, SUM(impressions) AS impressions, SUM(clicks) AS clicks, SUM(spend_cents) AS spend_cents,
       SUM(revenue_cents) AS revenue_cents, SUM(likes) AS likes, SUM(comments) AS comments, SUM(shares) AS shares
     FROM metrics WHERE account_id = ? AND ${NOT_AUTO_SQL} GROUP BY post_id`
  ).bind(accountId).all();
  const out: Record<string, Record<string, number>> = {};
  for (const r of results || []) {
    out[r.post_id] = Object.fromEntries(RESULT_FIELDS.map((f) => [f, Number(r[f]) || 0]));
  }
  return out;
}

/**
 * A post's results as the team now reads them: totals so far, not another
 * batch to add. Replaces whatever was typed before (including rows from the
 * old add-a-row form) with one "en:<post>" row, in one batch, so saving the
 * same totals twice never counts them twice. The row keeps the day it was
 * first entered, so the trend does not jump to today on every correction.
 */
export async function setEnteredResults(db, accountId, postId, m, now = Date.now()) {
  const n = (v) => Math.min(1e12, Math.max(0, Math.trunc(Number(v) || 0)));
  const id = `en:${postId}`;
  const first = await db.prepare(
    `SELECT MIN(recorded_at) AS at, SUM(impressions) AS impressions, SUM(clicks) AS clicks, SUM(spend_cents) AS spend_cents,
       SUM(revenue_cents) AS revenue_cents, SUM(likes) AS likes, SUM(comments) AS comments, SUM(shares) AS shares
     FROM metrics WHERE account_id = ? AND post_id = ? AND ${NOT_AUTO_SQL}`
  ).bind(accountId, postId).first();
  const at = Number(first?.at) || now;
  // A field not sent keeps what was entered before: a partial save never zeroes the rest.
  m = Object.fromEntries(RESULT_FIELDS.map((f) => [f, m[f] == null ? Number(first?.[f]) || 0 : m[f]]));
  await db.batch([
    db.prepare(`DELETE FROM metrics WHERE account_id = ? AND post_id = ? AND ${NOT_AUTO_SQL} AND id <> ?`).bind(accountId, postId, id),
    db.prepare(
      `INSERT INTO metrics (id,account_id,post_id,impressions,clicks,spend_cents,revenue_cents,likes,comments,shares,recorded_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET impressions=excluded.impressions, clicks=excluded.clicks, spend_cents=excluded.spend_cents,
         revenue_cents=excluded.revenue_cents, likes=excluded.likes, comments=excluded.comments, shares=excluded.shares`
    ).bind(id, accountId, postId, ...RESULT_FIELDS.map((f) => n(m[f])), at),
  ]);
}
export async function listMetrics(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM metrics WHERE account_id = ? ORDER BY recorded_at DESC").bind(accountId).all();
  return results;
}

/**
 * Scroll reports running totals for a post, not new sales. Each sync therefore
 * REPLACES one row per post ("sc:<post>") instead of adding another, which
 * counted the same sales again on every sync.
 */
export async function upsertScrollMetric(db, accountId, postId, m, now = Date.now()) {
  const n = (v) => Math.max(0, Math.trunc(Number(v) || 0));
  await db.prepare(
    `INSERT INTO metrics (id,account_id,post_id,impressions,clicks,spend_cents,revenue_cents,likes,comments,shares,recorded_at)
     VALUES (?,?,?,?,?,?,?,0,0,0,?)
     ON CONFLICT(id) DO UPDATE SET impressions=excluded.impressions, clicks=excluded.clicks,
       spend_cents=excluded.spend_cents, revenue_cents=excluded.revenue_cents, recorded_at=excluded.recorded_at`
  ).bind(`sc:${postId}`, accountId, postId, n(m.impressions), n(m.clicks), n(m.spend_cents), n(m.revenue_cents), now).run();
}
