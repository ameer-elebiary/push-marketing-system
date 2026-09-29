-- Turning a link-in-bio page off keeps its address with the brand, so no other
-- account can claim it while the old address still sits in an Instagram bio.
-- The page shows only while bio_on = 1. Additive.
ALTER TABLE brands ADD COLUMN bio_on INTEGER NOT NULL DEFAULT 0;
UPDATE brands SET bio_on = 1 WHERE bio_slug IS NOT NULL;
