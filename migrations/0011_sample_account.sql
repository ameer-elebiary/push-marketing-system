-- A sample workspace is an ordinary account flagged as sample. Each person gets
-- their own, read-only (viewer seat), filled with demo data, so sample numbers
-- never land in a real account and never look like real results.
ALTER TABLE accounts ADD COLUMN is_sample INTEGER NOT NULL DEFAULT 0;
