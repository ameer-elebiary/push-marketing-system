-- Rollback for migrations/0010_memberships.sql. Human-run only, never by wrangler
-- (it lives outside migrations/ so `migrations apply` cannot pick it up).
--
-- Run it BEFORE rolling the Worker back: the old code on the new schema fails
-- closed (no role column, no account_id column), so code-only rollback is an
-- outage, not a rollback. test/memberships-migration.test.ts runs this file.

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

-- memberships stays (the old code ignores it). Before applying 0010 again,
-- DROP TABLE memberships and delete 0010's row from d1_migrations.
