// src/db/email-verify.ts
// Confirm-your-email links. Same pattern as password_resets: the row id is the
// token's selector and only the sha256 of the whole token is stored.
export var VERIFY_TTL_MS = 24 * 60 * 60 * 1e3;
export var VERIFY_TTL_HOURS = VERIFY_TTL_MS / 36e5;
/** One live link per person: a new one replaces any older ones. */
export async function createVerification(db, opts: { selector: string; tokenHash: string; userId: string; now: number; ttlMs?: number }) {
  await db.batch([
    deleteUserVerificationsStmt(db, opts.userId),
    db.prepare("INSERT INTO email_verifications (id, token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)")
      .bind(opts.selector, opts.tokenHash, opts.userId, opts.now, opts.now + (opts.ttlMs ?? VERIFY_TTL_MS))
  ]);
}
export async function getVerification(db, selector) {
  return await db.prepare("SELECT * FROM email_verifications WHERE id = ?").bind(selector).first();
}
/**
 * Marks the address proved and burns every link this person has, in one
 * transaction. The UPDATE only lands while THIS link is still live, so two
 * clicks racing each other cannot both succeed. False = spent or expired.
 */
export async function consumeVerification(db, row, now) {
  const [upd] = await db.batch([
    db.prepare(
      "UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?1) WHERE id = ?2 AND EXISTS (SELECT 1 FROM email_verifications WHERE id = ?3 AND user_id = ?2 AND expires_at > ?1)"
    ).bind(now, row.user_id, row.id),
    deleteUserVerificationsStmt(db, row.user_id)
  ]);
  return (upd.meta?.changes ?? 0) === 1;
}
/** Another proof of ownership (a reset link, an emailed invite) counts too. */
export function markVerifiedStmt(db, userId, now) {
  return db.prepare("UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?").bind(now, userId);
}
export function deleteUserVerificationsStmt(db, userId) {
  return db.prepare("DELETE FROM email_verifications WHERE user_id = ?").bind(userId);
}
