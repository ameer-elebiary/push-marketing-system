-- The store's webhook signing secret (Shopify shows one per store; WooCommerce
-- lets you set one), encrypted with CREDENTIALS_KEY like channel credentials.
-- It cannot be hashed: verifying an HMAC needs the secret itself. Once set,
-- every sale must be signed. Additive.
ALTER TABLE settings ADD COLUMN sales_signing_secret_enc TEXT;
