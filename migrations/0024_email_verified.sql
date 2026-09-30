-- Email ownership. NULL = not yet proved. People who signed up before this
-- count as verified (their address has been in use). Additive.
ALTER TABLE users ADD COLUMN email_verified_at INTEGER;
UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL;

-- Outstanding confirm-your-email links. Same shape as password_resets: the id is
-- the token's selector, only the sha256 of the token is stored. Rows go with
-- the user (ON DELETE CASCADE), so no delete path has to know about them.
CREATE TABLE email_verifications (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_email_verifications_user ON email_verifications(user_id);
