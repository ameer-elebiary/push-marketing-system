-- Campaign tagging for links inside published posts.
--
-- The system measured ROI but had no way to attribute a visit back to the post
-- that caused it. Tagging is applied at publish time, so nothing here changes a
-- stored post body.
--
-- Off by default: turning it on rewrites the links a customer's audience
-- clicks, and that is their decision to make, not a default to inherit.

ALTER TABLE settings ADD COLUMN utm_enabled INTEGER NOT NULL DEFAULT 0;

-- utm_medium. "social" suits every channel here today; a customer sending to a
-- Slack workspace may prefer "internal".
ALTER TABLE settings ADD COLUMN utm_medium TEXT;
