// src/db/notifications.ts
var DEFAULT_LIMIT2 = 50;
var MAX_LIMIT2 = 200;
async function notify(db, entry) {
  try {
    await db.prepare(
      "INSERT INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at) VALUES (?,?,?,?,?,?,?,?,NULL,?)"
    ).bind(
      crypto.randomUUID(),
      entry.account_id,
      entry.user_id,
      entry.kind,
      entry.entity_type,
      entry.entity_id ?? null,
      entry.title,
      entry.body ?? null,
      Date.now()
    ).run();
  } catch {
  }
}
__name(notify, "notify");
function clampLimit(raw2) {
  const requested = Math.trunc(Number(raw2));
  return Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_LIMIT2) : DEFAULT_LIMIT2;
}
__name(clampLimit, "clampLimit");
async function listNotifications(db, accountId, userId, opts = {}) {
  const where = ["account_id = ?", "user_id = ?"];
  if (opts.unreadOnly) where.push("read_at IS NULL");
  const { results } = await db.prepare(
    `SELECT * FROM notifications WHERE ${where.join(" AND ")} ORDER BY created_at DESC, rowid DESC LIMIT ?`
  ).bind(accountId, userId, clampLimit(opts.limit)).all();
  return results;
}
__name(listNotifications, "listNotifications");
async function markRead(db, accountId, userId, ids) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  const capped = ids.slice(0, MAX_LIMIT2).map(String);
  const placeholders = capped.map(() => "?").join(",");
  await db.prepare(
    `UPDATE notifications SET read_at = ? WHERE account_id = ? AND user_id = ? AND read_at IS NULL AND id IN (${placeholders})`
  ).bind(Date.now(), accountId, userId, ...capped).run();
}
__name(markRead, "markRead");
async function markAllRead(db, accountId, userId) {
  await db.prepare(
    "UPDATE notifications SET read_at = ? WHERE account_id = ? AND user_id = ? AND read_at IS NULL"
  ).bind(Date.now(), accountId, userId).run();
}
__name(markAllRead, "markAllRead");
var DAY_MS = 864e5;
var READ_RETENTION_MS = 30 * DAY_MS;
var UNREAD_RETENTION_MS = 90 * DAY_MS;
var PRUNE_MAX_PER_RUN = 500;
async function pruneNotifications(db, nowMs2, maxRows = PRUNE_MAX_PER_RUN) {
  const res = await db.prepare(
    `DELETE FROM notifications WHERE id IN (
       SELECT id FROM notifications
        WHERE (read_at IS NOT NULL AND created_at < ?)
           OR (read_at IS NULL AND created_at < ?)
        ORDER BY created_at
        LIMIT ?
     )`
  ).bind(nowMs2 - READ_RETENTION_MS, nowMs2 - UNREAD_RETENTION_MS, maxRows).run();
  return res.meta.changes ?? 0;
}
__name(pruneNotifications, "pruneNotifications");
var DEFAULT_NOTIFY_PREFS = { approval_digest: true };
async function getNotifyPrefs(db, accountId, userId) {
  const row = await db.prepare(
    "SELECT approval_digest FROM notify_prefs WHERE account_id = ? AND user_id = ?"
  ).bind(accountId, userId).first();
  return row ? { approval_digest: row.approval_digest === 1 } : { ...DEFAULT_NOTIFY_PREFS };
}
__name(getNotifyPrefs, "getNotifyPrefs");
async function setApprovalDigestPref(db, accountId, userId, enabled) {
  await db.prepare(
    `INSERT INTO notify_prefs (account_id, user_id, approval_digest, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(account_id, user_id) DO UPDATE SET approval_digest = excluded.approval_digest, updated_at = excluded.updated_at`
  ).bind(accountId, userId, enabled ? 1 : 0, Date.now()).run();
}
__name(setApprovalDigestPref, "setApprovalDigestPref");
async function listApprovalDigestOptOuts(db, accountId) {
  const { results } = await db.prepare(
    "SELECT user_id FROM notify_prefs WHERE account_id = ? AND approval_digest = 0"
  ).bind(accountId).all();
  return new Set(results.map((r) => r.user_id));
}
__name(listApprovalDigestOptOuts, "listApprovalDigestOptOuts");
async function unreadCount(db, accountId, userId) {
  const row = await db.prepare(
    "SELECT COUNT(*) AS n FROM notifications WHERE account_id = ? AND user_id = ? AND read_at IS NULL"
  ).bind(accountId, userId).first();
  return row?.n ?? 0;
}
__name(unreadCount, "unreadCount");
