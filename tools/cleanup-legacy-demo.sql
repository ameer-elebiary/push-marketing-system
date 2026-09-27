-- Remove demo data loaded into REAL accounts before the sample workspace existed.
--
-- Before commit 744b33f, "Load demo data" wrote the Nimbus Coffee demo brand,
-- its posts and made-up results straight into the customer's own account. Those
-- numbers now sit next to real ones. This removes that brand and everything
-- hanging off it, in real accounts only (is_sample = 0). Sample workspaces are
-- left alone. The audit trail is append-only and keeps its "demo.seeded" row.
--
-- NOT RUN AUTOMATICALLY. To use on the live database (owner's go-ahead first):
--   1. Back up:  npx wrangler d1 export pms-dev --remote --output backup-before-demo-cleanup.sql
--   2. Preview:  npx wrangler d1 execute pms-dev --remote --command "SELECT a.name AS account, b.id AS brand, (SELECT COUNT(*) FROM posts p WHERE p.brand_id = b.id) AS posts FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0"
--   3. Run:      npx wrangler d1 execute pms-dev --remote --file tools/cleanup-legacy-demo.sql
-- A real brand that happens to share the exact demo name would also match: check step 2.
-- Needs migration 0011 (accounts.is_sample). test/legacy-demo-cleanup.test.ts runs it.

DELETE FROM metrics WHERE post_id IN (SELECT id FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0));
DELETE FROM tracked_links WHERE post_id IN (SELECT id FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0));
DELETE FROM post_comments WHERE post_id IN (SELECT id FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0));
DELETE FROM post_approvals WHERE post_id IN (SELECT id FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0));
DELETE FROM scroll_pushes WHERE post_id IN (SELECT id FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0));
DELETE FROM notifications WHERE entity_type = 'post' AND entity_id IN (SELECT id FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0));
DELETE FROM corrections WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
DELETE FROM posts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
DELETE FROM audience_stats WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
DELETE FROM research_reports WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
DELETE FROM recurring_jobs WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
DELETE FROM brand_facts WHERE brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
UPDATE settings SET active_brand_id = NULL WHERE active_brand_id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
DELETE FROM brands WHERE id IN (SELECT b.id FROM brands b JOIN accounts a ON a.id = b.account_id WHERE b.name = 'Demo — Nimbus Coffee' AND a.is_sample = 0);
