-- The currency an account reports in. Every amount is stored in its minor unit
-- (cents, piastres, halalas, fils) and shown with this code. Changing it
-- relabels, it does not convert: the UI says so. Default USD keeps every
-- existing account exactly as it was. Additive: old code never reads it.
ALTER TABLE settings ADD COLUMN currency TEXT NOT NULL DEFAULT 'USD';
