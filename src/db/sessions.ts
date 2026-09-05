// src/db/sessions.ts
var DEFAULT_TTL_MS = 1e3 * 60 * 60 * 24 * 30;
export async function createSession(db, userId, accountId, ttlMs = DEFAULT_TTL_MS) {
  const id = crypto.randomUUID();
  const expires = Date.now() + ttlMs;
  await db.prepare("INSERT INTO sessions (id,user_id,account_id,expires_at) VALUES (?,?,?,?)").bind(id, userId, accountId, expires).run();
  return id;
}
export async function getSession(db, id) {
  const s = await db.prepare("SELECT * FROM sessions WHERE id = ?").bind(id).first();
  if (!s) return null;
  if (s.expires_at < Date.now()) {
    await destroySession(db, id);
    return null;
  }
  return s;
}
export async function destroySession(db, id) {
  await db.prepare("DELETE FROM sessions WHERE id = ?").bind(id).run();
}
export function deleteUserSessionsStmt(db, userId) {
  return db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(userId);
}
