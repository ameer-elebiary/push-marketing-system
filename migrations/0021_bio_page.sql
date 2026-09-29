-- A brand's link-in-bio page at /b/<slug>: its recent posts' tracked links,
-- for Instagram and TikTok, where links in captions do not click. NULL = off.
-- Unique across all accounts: the slug is the public address. Additive.
ALTER TABLE brands ADD COLUMN bio_slug TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_brands_bio_slug ON brands (bio_slug) WHERE bio_slug IS NOT NULL;
