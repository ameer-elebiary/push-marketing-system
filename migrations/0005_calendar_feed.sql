-- A subscribable calendar of the account's posts.
--
-- Calendar apps cannot log in, so the feed lives behind a per-account token,
-- the same way the client dashboard does. Stored rather than signed so it can
-- be revoked: a leaked calendar URL exposes every post body, and rotating a
-- signing key to close one leak would break every other account's link.

ALTER TABLE settings ADD COLUMN calendar_token TEXT;
CREATE UNIQUE INDEX idx_settings_calendar_token ON settings (calendar_token);
