-- The sales webhook: a store (Shopify, WooCommerce, or anything that can POST)
-- reports orders, and mrkd records the revenue on the post whose link brought
-- the buyer. Only a SHA-256 hash of the webhook token is stored; the URL is
-- shown once, when it is made. Additive: old code never reads this column.
ALTER TABLE settings ADD COLUMN sales_token_hash TEXT;
CREATE UNIQUE INDEX ux_settings_sales_token ON settings (sales_token_hash);
