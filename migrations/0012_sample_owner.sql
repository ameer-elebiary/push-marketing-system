-- Tie each sample workspace to the one person it belongs to (0011 flagged it,
-- this names its owner). The UNIQUE index makes "one sample per person" a
-- database fact, so two parallel requests cannot build two. sample_ready is set
-- last, after the demo data is in, so a half-built sample is never handed out.
ALTER TABLE accounts ADD COLUMN sample_user_id TEXT;
ALTER TABLE accounts ADD COLUMN sample_ready INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX ux_accounts_sample_user ON accounts (sample_user_id);
