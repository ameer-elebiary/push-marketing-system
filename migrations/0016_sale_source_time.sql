-- A store sale is dated by when mrkd first saw it (metrics.recorded_at) and
-- ordered by the store's own last-change time (this column): a refund edited
-- next week updates the amount without moving the sale to next week. NULL for
-- every other kind of row. Additive.
ALTER TABLE metrics ADD COLUMN source_updated_at INTEGER;
