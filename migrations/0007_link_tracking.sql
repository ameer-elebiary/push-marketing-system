-- First-party click tracking.
--
-- ROI here was only as good as whoever typed the numbers in. With tracking
-- on, each link in a published post goes out as a short mrkd link; a click
-- redirects to the original and counts against the post, so clicks arrive
-- in the ROI views without a platform API.
--
-- Off by default, like campaign tagging: it changes the links a customer's
-- audience sees, which is their call.

ALTER TABLE settings ADD COLUMN link_tracking INTEGER NOT NULL DEFAULT 0;

CREATE TABLE tracked_links (
  code TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  post_id TEXT NOT NULL,
  url TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
-- One code per link per post, so a publish retry reuses it instead of
-- splitting the count across two.
CREATE UNIQUE INDEX idx_tracked_links_post_url ON tracked_links (post_id, url);
CREATE INDEX idx_tracked_links_account ON tracked_links (account_id);
