-- Three days after a post goes out, if nobody has entered how it did and mrkd
-- cannot read the numbers itself, the team is asked once. This stamps that
-- ask so it is never repeated. NULL until then. Additive.
ALTER TABLE posts ADD COLUMN results_nudged_at INTEGER;
