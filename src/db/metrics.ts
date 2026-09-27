// src/db/metrics.ts
export async function recordMetric(db, accountId, postId, m) {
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
    Date.now()
  ).run();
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
