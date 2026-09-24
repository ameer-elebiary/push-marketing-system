-- One person, many accounts.
--
-- A users row did three jobs: identity (email + password), tenancy
-- (account_id) and authority (role). One email in two companies cannot hold
-- two roles in one column, so the seat and the role move to their own table
-- and users keeps only the identity. Email stays globally unique: one person,
-- one password, one reset.
--
-- No table rebuild. users.account_id becomes default_account_id (where login
-- lands) and users.role is dropped. Both are deliberate: a leftover read of
-- users.account_id or users.role now fails loudly ("no such column") instead
-- of quietly handing out tenancy or a role from another account. Every user
-- id stays the same, so nothing that stores one -- the append-only audit log
-- included -- has to change.
--
-- The CHECK on role makes an unknown role abort the whole migration rather
-- than copy it into the new table. ON DELETE CASCADE is on user_id only:
-- deleting a person takes their seats with them, but deleting an account must
-- still name memberships explicitly in the cascade (test/account-delete).

CREATE TABLE memberships (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  role       TEXT NOT NULL CHECK (role IN ('viewer','editor','approver','admin','owner')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, account_id)
);
CREATE INDEX idx_memberships_account ON memberships (account_id, role);

INSERT INTO memberships (user_id, account_id, role, created_at)
  SELECT id, account_id, role, created_at FROM users;

ALTER TABLE users RENAME COLUMN account_id TO default_account_id;
ALTER TABLE users DROP COLUMN role;
