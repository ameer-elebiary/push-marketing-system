// src/db/metrics.ts
async function recordMetric(db, accountId, postId, m) {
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
__name(recordMetric, "recordMetric");
async function listMetrics(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM metrics WHERE account_id = ? ORDER BY recorded_at DESC").bind(accountId).all();
  return results;
}
__name(listMetrics, "listMetrics");
