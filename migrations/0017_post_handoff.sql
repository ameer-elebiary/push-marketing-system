-- Posts on channels mrkd cannot publish to (Instagram, TikTok, LinkedIn,
-- Facebook, X, Threads) are posted by a person. When one falls due, mrkd
-- reminds the team once and stamps this, so the scheduler does not pick it up
-- again. Rescheduling clears it. NULL for every other post. Additive.
ALTER TABLE posts ADD COLUMN handoff_notified_at INTEGER;
