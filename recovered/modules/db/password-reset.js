// src/db/password-reset.ts
var RESET_TTL_MS = 60 * 60 * 1e3;
var RESET_TTL_MINUTES = RESET_TTL_MS / 6e4;
async function createResetForEmail(db, opts) {
  const ttl = opts.ttlMs ?? RESET_TTL_MS;
  const [, inserted] = await db.batch([
    db.prepare("DELETE FROM password_resets WHERE user_id IN (SELECT id FROM users WHERE email = ?)").bind(opts.email),
    db.prepare(
      "INSERT INTO password_resets (id, token_hash, user_id, account_id, created_at, expires_at, used_at) SELECT ?, ?, id, account_id, ?, ?, NULL FROM users WHERE email = ? LIMIT 1"
    ).bind(opts.selector, opts.tokenHash, opts.now, opts.now + ttl, opts.email)
  ]);
  return (inserted.meta?.changes ?? 0) === 1;
}
__name(createResetForEmail, "createResetForEmail");
async function getReset(db, selector) {
  return await db.prepare("SELECT * FROM password_resets WHERE id = ?").bind(selector).first();
}
__name(getReset, "getReset");
async function consumeReset(db, selector, now) {
  const res = await db.prepare(
    "UPDATE password_resets SET used_at = ? WHERE id = ? AND used_at IS NULL AND expires_at > ?"
  ).bind(now, selector, now).run();
  return (res.meta?.changes ?? 0) === 1;
}
__name(consumeReset, "consumeReset");
function deleteUserResetsStmt(db, userId) {
  return db.prepare("DELETE FROM password_resets WHERE user_id = ?").bind(userId);
}
__name(deleteUserResetsStmt, "deleteUserResetsStmt");
