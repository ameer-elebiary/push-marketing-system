-- Automatic engagement numbers for the channels that expose them for free.
--
-- external_id is the platform's id for the published post (a Bluesky at://
-- URI, a Mastodon status URL). It used to exist only in the audit log, which
-- left nothing to go back and ask for likes and replies later.
-- metrics_synced_at spaces the syncs out: an hour apart per post.

ALTER TABLE posts ADD COLUMN external_id TEXT;
ALTER TABLE posts ADD COLUMN metrics_synced_at INTEGER;
CREATE INDEX idx_posts_metrics_sync ON posts (status, platform, metrics_synced_at);
