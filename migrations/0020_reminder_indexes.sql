-- The five-minute sweeps now also look for hand-posted posts to remind about
-- and published posts missing results. Partial indexes keep both scans to the
-- rows still waiting.
CREATE INDEX IF NOT EXISTS idx_posts_handoff_due ON posts (status, scheduled_at) WHERE handoff_notified_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_posts_results_due ON posts (status, published_at) WHERE results_nudged_at IS NULL;
