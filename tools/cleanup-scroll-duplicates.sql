-- Remove Scroll result rows that were double counted before commit 13a4ef9.
--
-- Before that commit, every "Sync from Scroll" added a new row holding Scroll's
-- running total, so a post synced three times counted its revenue three times.
-- Syncs now keep one row per post (id "sc:<post>"). This removes the old rows,
-- but only on posts that have synced at least once since the fix, so the sc:
-- row already holds the current total and nothing is lost.
--
-- An old Scroll row looks exactly like a result someone typed in by hand (both
-- have random ids and no likes, comments or shares). A hand-entered row on a
-- post that was also sent to Scroll would match too: check step 2 first.
--
-- NOT RUN AUTOMATICALLY. On the live database (owner's go-ahead first):
--   0. Ask owners to press "Sync from Scroll" once on each Scroll post (creates the sc: row).
--   1. Back up:  npx wrangler d1 export pms-dev --remote --output backup-before-scroll-cleanup.sql
--   2. Preview:  npx wrangler d1 execute pms-dev --remote --command "SELECT m.account_id, m.post_id, COUNT(*) AS old_rows, SUM(m.revenue_cents) AS old_revenue_cents FROM metrics m WHERE m.post_id IN (SELECT post_id FROM scroll_pushes) AND m.id NOT LIKE 'sc:%' AND m.id NOT LIKE 'so:%' AND m.id NOT LIKE 'lt:%' AND m.likes = 0 AND m.comments = 0 AND m.shares = 0 AND EXISTS (SELECT 1 FROM metrics s WHERE s.id = 'sc:' || m.post_id) GROUP BY m.account_id, m.post_id"
--   3. Run:      npx wrangler d1 execute pms-dev --remote --file tools/cleanup-scroll-duplicates.sql
-- test/scroll-cleanup.test.ts runs it.

DELETE FROM metrics
WHERE post_id IN (SELECT post_id FROM scroll_pushes)
  AND id NOT LIKE 'sc:%' AND id NOT LIKE 'so:%' AND id NOT LIKE 'lt:%'
  AND likes = 0 AND comments = 0 AND shares = 0
  AND EXISTS (SELECT 1 FROM metrics s WHERE s.id = 'sc:' || metrics.post_id);
