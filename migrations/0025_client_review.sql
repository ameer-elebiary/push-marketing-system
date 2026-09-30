-- Client review links. A client opens /c/<token>, reads the posts waiting for
-- sign-off and says "looks good" or asks for changes. Their answer only tells
-- the team: it never moves a post, never counts as an approval, never publishes.
-- Only the sha256 of the token is stored, so the URL is shown once. Additive.
CREATE TABLE client_review_links (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  -- NULL = every brand in the account.
  brand_id TEXT REFERENCES brands(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  created_by TEXT,
  created_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX idx_client_review_links_account ON client_review_links(account_id, created_at);

-- One row per answer; the latest one is what shows.
CREATE TABLE client_feedback (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  link_id TEXT NOT NULL REFERENCES client_review_links(id) ON DELETE CASCADE,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'changes')),
  note TEXT,
  name TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_client_feedback_post ON client_feedback(account_id, post_id, created_at);
CREATE INDEX idx_client_feedback_link ON client_feedback(link_id, post_id, created_at);

-- A comment from someone who is not a member (the client): shown by this name.
ALTER TABLE post_comments ADD COLUMN author_name TEXT;
