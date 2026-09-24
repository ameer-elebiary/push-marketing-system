-- Rollback for migrations/0010_memberships.sql. Human-run only, never by wrangler
-- (it lives outside migrations/ so `migrations apply` cannot pick it up).
--
-- REQUIRED FIRST, in this order:
--   1. Purge pending invites:  node tools/purge-invites.mjs
--      The pre-0010 accept-invite knows nothing of "join" invites (invites to
--      someone who already has a login) and would treat one as a link that
--      sets that person's password. Every such token must be gone before the
--      old code runs.
--   2. Run this file against the database.
--   3. Roll the Worker back.
-- The old code on the new schema fails closed (no role column, no account_id
-- column), so rolling back only the code is an outage, not a rollback.
-- test/memberships-migration.test.ts runs this file.

ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'viewer';
UPDATE users SET role = COALESCE(
  (SELECT m.role FROM memberships m WHERE m.user_id = users.id AND m.account_id = users.default_account_id),
  'viewer');
ALTER TABLE users RENAME COLUMN default_account_id TO account_id;

-- The old code trusts sessions.account_id plus users.role. A session in any
-- other account would inherit the home-account role there, so a person who
-- is a viewer in B and owner in A would become owner of B. Kill those
-- sessions: this is the line that stops a rollback being a privilege escalation.
DELETE FROM sessions WHERE account_id <> (SELECT u.account_id FROM users u WHERE u.id = sessions.user_id);

-- memberships cannot stay: its foreign key to accounts would make the old
-- account delete (which knows nothing of it) abort for any account that has a
-- member whose home is elsewhere. Keep a copy without constraints, in case the
-- extra seats are wanted when 0010 is applied again, and drop the table.
-- Before applying 0010 again, delete 0010's row from d1_migrations (and drop
-- memberships_0010_backup once it is no longer wanted).
CREATE TABLE memberships_0010_backup AS SELECT * FROM memberships;
DROP TABLE memberships;
