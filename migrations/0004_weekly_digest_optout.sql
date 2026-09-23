-- Let an owner turn off the weekly digest.
--
-- The approval digest has had an opt-out since the start; the weekly one went
-- to every account owner unconditionally, with no way to stop it short of
-- deleting the account. A marketing email with no opt-out is a spam complaint
-- waiting to happen, and in most places a legal problem as well.
--
-- Default 1 keeps everyone who is receiving it today receiving it.

ALTER TABLE notify_prefs ADD COLUMN weekly_digest INTEGER NOT NULL DEFAULT 1;
