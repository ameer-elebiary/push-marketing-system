-- The market an account plans for (which holidays and occasions it sees):
-- eg, sa, ae, gulf or global. NULL means "read it off the reporting
-- currency", which is what every account did before. Additive.
ALTER TABLE settings ADD COLUMN market TEXT;
