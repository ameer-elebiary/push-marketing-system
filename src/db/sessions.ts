// src/db/sessions.ts
var DEFAULT_TTL_MS = 1e3 * 60 * 60 * 24 * 30;
export async function createSession(db, userId, accountId, ttlMs = DEFAULT_TTL_MS) {
  const id = crypto.randomUUID();
  const expires = Date.now() + ttlMs;
  await db.prepare("INSERT INTO sessions (id,user_id,account_id,expires_at) VALUES (?,?,?,?)").bind(id, userId, accountId, expires).run();
  return id;
}
/**
 * The session AND the caller's role in the account it points at, in one read.
 * The membership is re-proved on every request: a session whose seat is gone
 * (removed from the team, account deleted) is destroyed and treated as no
 * session, so access ends on the very next request, not when the cookie does.
 */
export async function getSession(db, id) {
  const s = await db.prepare(
    "SELECT s.id AS id, s.user_id AS user_id, s.account_id AS account_id, s.expires_at AS expires_at, m.role AS role FROM sessions s LEFT JOIN memberships m ON m.user_id = s.user_id AND m.account_id = s.account_id WHERE s.id = ?"
  ).bind(id).first();
  if (!s) return null;
  if (s.expires_at < Date.now() || !s.role) {
    await destroySession(db, id);
    return null;
  }
  return s;
}
/**
 * Point a live session at another account the same person belongs to. The
 * membership check and the write are ONE statement, so there is no gap between
 * "is a member" and "switched" for a removal to slip into. False means no
 * such session, expired, or not a member there -- deliberately indistinguishable.
 * Login then lands in the account used last.
 */
// remember=false moves only this session: the sample workspace must never become
// where the next login lands.
var MOVE_SESSION = "UPDATE sessions SET account_id = ?2 WHERE id = ?1 AND expires_at > ?3 AND EXISTS (SELECT 1 FROM memberships WHERE user_id = sessions.user_id AND account_id = ?2)";
export async function switchSessionAccount(db, sid, accountId, now = Date.now(), remember = true) {
  if (!remember) {
    const moved = await db.prepare(MOVE_SESSION).bind(sid, accountId, now).run();
    return (moved.meta?.changes ?? 0) === 1;
  }
  const [moved] = await db.batch([
    db.prepare(
      "UPDATE sessions SET account_id = ?2 WHERE id = ?1 AND expires_at > ?3 AND EXISTS (SELECT 1 FROM memberships WHERE user_id = sessions.user_id AND account_id = ?2)"
    ).bind(sid, accountId, now),
    db.prepare(
      "UPDATE users SET default_account_id = ?2 WHERE id = (SELECT user_id FROM sessions WHERE id = ?1 AND account_id = ?2) AND EXISTS (SELECT 1 FROM memberships WHERE user_id = users.id AND account_id = ?2)"
    ).bind(sid, accountId)
  ]);
  return (moved.meta?.changes ?? 0) === 1;
}
export async function destroySession(db, id) {
  await db.prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
}
export function deleteUserSessionsStmt(db, userId) {
  return db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId);
}
