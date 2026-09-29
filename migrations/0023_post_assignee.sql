-- Who posts a hand-posted post. When set, only that person is reminded when
-- it falls due, and they may post it even as an editor. NULL = anyone who can
-- approve. Additive.
ALTER TABLE posts ADD COLUMN assignee_id TEXT;
