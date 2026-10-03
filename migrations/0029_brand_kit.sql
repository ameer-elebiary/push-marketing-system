-- A brand kit per brand: logo (an R2 key under the account's prefix), two
-- colours as #RRGGBB and a headline font from a fixed list. NULL means "not
-- set", and the house look is used. Additive.
ALTER TABLE brands ADD COLUMN kit_logo_key TEXT;
ALTER TABLE brands ADD COLUMN kit_primary TEXT;
ALTER TABLE brands ADD COLUMN kit_accent TEXT;
ALTER TABLE brands ADD COLUMN kit_font TEXT;
-- A branded image replaces posts.image_key; the plain AI image it was made
-- from is kept here so the author can go back to it. NULL when the image on
-- the post is the plain one.
ALTER TABLE posts ADD COLUMN image_plain_key TEXT;
