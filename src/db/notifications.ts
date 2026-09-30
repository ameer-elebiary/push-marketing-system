// src/db/notifications.ts
var DEFAULT_LIMIT2 = 50;
var MAX_LIMIT2 = 200;
// Written only for a current member of that account. Every caller names its
// recipient from history (who submitted the post, who commented), and since
// 0010 a person removed from the team can still exist through another
// account; a rejection note about their old work must not keep landing on
// them. One guard here covers every caller.
export async function notify(db, entry) {
  try {
    await db.prepare(
      "INSERT INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,NULL,?9 WHERE EXISTS (SELECT 1 FROM memberships WHERE user_id = ?3 AND account_id = ?2)"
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
/**
 * One sale notification per person, per post, per day, updated as sales add up:
 * a busy store must not bury the bell under one line per order. Owners and
 * admins only; re-marked unread whenever the total grows.
 */
export async function notifySales(db, accountId: string, postId: string, title: string, body: string | null, now = Date.now()) {
  const day = new Date(now).toISOString().slice(0, 10);
  const { results } = await db.prepare(
    "SELECT user_id FROM memberships WHERE account_id = ? AND role IN ('owner','admin')"
  ).bind(accountId).all();
  for (const r of results || []) {
    try {
      await db.prepare(
        `INSERT INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at)
         VALUES (?,?,?,'sale.recorded','post',?,?,?,NULL,?)
         ON CONFLICT(id) DO UPDATE SET title = excluded.title, body = excluded.body, read_at = NULL, created_at = excluded.created_at`
      ).bind(`sale:${r.user_id}:${postId}:${day}`, accountId, r.user_id, postId, title, body, now).run();
    } catch {
    }
  }
}
/**
 * One line per person per post for the given roles; asking again re-marks it
 * unread instead of adding a second line.
 */
async function notifyPostTeam(db, post, kind: string, roles: string[], title: string, body: string | null, now: number, onlyUser?: string | null) {
  const { results } = onlyUser
    ? await db.prepare("SELECT user_id FROM memberships WHERE account_id = ? AND user_id = ?").bind(post.account_id, onlyUser).all()
    : await db.prepare(
      `SELECT user_id FROM memberships WHERE account_id = ? AND role IN (${roles.map(() => "?").join(",")})`
    ).bind(post.account_id, ...roles).all();
  for (const r of results || []) {
    try {
      await db.prepare(
        `INSERT INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at)
         VALUES (?,?,?,?,'post',?,?,?,NULL,?)
         ON CONFLICT(id) DO UPDATE SET title = excluded.title, body = excluded.body, read_at = NULL, created_at = excluded.created_at`
      ).bind(`${kind}:${r.user_id}:${post.id}`, post.account_id, r.user_id, kind, post.id, title, body, now).run();
    } catch {
    }
  }
}
/**
 * A hand-posted post is due: tell the person it is assigned to, or, when it
 * is nobody's (or they have left), everyone who can post it.
 */
export async function notifyHandoffDue(db, post, title: string, body: string | null, now = Date.now()) {
  const assignee = post.assignee_id
    ? (await db.prepare("SELECT user_id FROM memberships WHERE account_id = ? AND user_id = ? AND role IN ('editor','approver','admin','owner')").bind(post.account_id, post.assignee_id).first())?.user_id
    : null;
  await notifyPostTeam(db, post, "post.handoff_due", ["owner", "admin", "approver"], title, body, now, assignee ?? null);
}
/** A client answered on their review link. Tells the people who approve; changes nothing. */
export async function notifyClientFeedback(db, post, title: string, body: string | null, now = Date.now()) {
  await notifyPostTeam(db, post, "post.client_feedback", ["owner", "admin", "approver"], title, body, now);
}
/** A post has been out three days with no numbers: ask the people who can enter them. */
export async function notifyResultsDue(db, post, title: string, body: string | null, now = Date.now()) {
  await notifyPostTeam(db, post, "post.results_due", ["owner", "admin", "approver", "editor"], title, body, now);
}
function clampLimit(raw2) {
  const requested = Math.trunc(Number(raw2));
  return Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_LIMIT2) : DEFAULT_LIMIT2;
}
export async function listNotifications(db, accountId, userId, opts: Record<string, any> = {}) {
  const where = ["account_id = ?", "user_id = ?"];
  if (opts.unreadOnly) where.push("read_at IS NULL");
  const { results } = await db.prepare(
    `SELECT * FROM notifications WHERE ${where.join(" AND ")} ORDER BY created_at DESC, rowid DESC LIMIT ?`
  ).bind(accountId, userId, clampLimit(opts.limit)).all();
  return results;
}
export async function markRead(db, accountId, userId, ids) {
  if (!Array.isArray(ids) || ids.length === 0) return;
  const capped = ids.slice(0, MAX_LIMIT2).map(String);
  const placeholders = capped.map(() => "?").join(",");
  await db.prepare(
    `UPDATE notifications SET read_at = ? WHERE account_id = ? AND user_id = ? AND read_at IS NULL AND id IN (${placeholders})`
  ).bind(Date.now(), accountId, userId, ...capped).run();
}
export async function markAllRead(db, accountId, userId) {
  await db.prepare(
    "UPDATE notifications SET read_at = ? WHERE account_id = ? AND user_id = ? AND read_at IS NULL"
  ).bind(Date.now(), accountId, userId).run();
}
var DAY_MS = 864e5;
var READ_RETENTION_MS = 30 * DAY_MS;
var UNREAD_RETENTION_MS = 90 * DAY_MS;
var PRUNE_MAX_PER_RUN = 500;
export async function pruneNotifications(db, nowMs2, maxRows = PRUNE_MAX_PER_RUN) {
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
// Absent row means opted IN to both, matching the column defaults.
var DEFAULT_NOTIFY_PREFS = { approval_digest: true, weekly_digest: true, post_reminders: true, decision_emails: true };
export async function getNotifyPrefs(db, accountId, userId) {
  const row = await db.prepare(
    "SELECT approval_digest, weekly_digest, post_reminders, decision_emails FROM notify_prefs WHERE account_id = ? AND user_id = ?"
  ).bind(accountId, userId).first();
  return row
    ? { approval_digest: row.approval_digest === 1, weekly_digest: row.weekly_digest === 1, post_reminders: row.post_reminders !== 0, decision_emails: row.decision_emails !== 0 }
    : { ...DEFAULT_NOTIFY_PREFS };
}
/**
 * Set one or both digest preferences. A key left out of `patch` is not
 * touched, which is what lets an unsubscribe link for one digest leave the
 * other alone.
 */
export async function setNotifyPrefs(db, accountId, userId, patch: { approval_digest?: boolean; weekly_digest?: boolean; post_reminders?: boolean; decision_emails?: boolean }) {
  // Only the columns in the patch are written, in one statement. A read then
  // a write of both let two concurrent changes -- an unsubscribe link and a
  // Settings toggle -- race, and the later one quietly undid the opt-out the
  // earlier one had just recorded.
  const bit = (v?: boolean) => (v === undefined ? null : v ? 1 : 0);
  const a = bit(patch.approval_digest);
  const w = bit(patch.weekly_digest);
  const pr = bit(patch.post_reminders);
  const de = bit(patch.decision_emails);
  await db.prepare(
    `INSERT INTO notify_prefs (account_id, user_id, approval_digest, weekly_digest, post_reminders, decision_emails, updated_at)
     VALUES (?, ?, COALESCE(?, 1), COALESCE(?, 1), COALESCE(?, 1), COALESCE(?, 1), ?)
     ON CONFLICT(account_id, user_id) DO UPDATE SET
       approval_digest = COALESCE(?, approval_digest),
       weekly_digest = COALESCE(?, weekly_digest),
       post_reminders = COALESCE(?, post_reminders),
       decision_emails = COALESCE(?, decision_emails),
       updated_at = excluded.updated_at`
  ).bind(accountId, userId, a, w, pr, de, Date.now(), a, w, pr, de).run();
  return await getNotifyPrefs(db, accountId, userId);
}
/** Kept for callers that only ever touched the approval digest. */
export async function setApprovalDigestPref(db, accountId, userId, enabled) {
  await setNotifyPrefs(db, accountId, userId, { approval_digest: !!enabled });
}
export async function listApprovalDigestOptOuts(db, accountId) {
  const { results } = await db.prepare(
    "SELECT user_id FROM notify_prefs WHERE account_id = ? AND approval_digest = 0"
  ).bind(accountId).all();
  return new Set(results.map((r) => r.user_id));
}
export async function unreadCount(db, accountId, userId) {
  const row = await db.prepare(
    "SELECT COUNT(*) AS n FROM notifications WHERE account_id = ? AND user_id = ? AND read_at IS NULL"
  ).bind(accountId, userId).first();
  return row?.n ?? 0;
}
