-- Alt text for a post's generated image.
--
-- Bluesky's lexicon requires alt text on an embedded image, and until now the
-- connector passed the post copy truncated to 300 characters. That is not a
-- description of the picture -- it is the marketing line next to it -- so it
-- satisfied the schema while telling a screen-reader user nothing.
--
-- Nullable: posts created before this, and posts whose image predates it, have
-- no alt text and fall back to the old behaviour rather than blocking a publish.

ALTER TABLE posts ADD COLUMN image_alt TEXT;
