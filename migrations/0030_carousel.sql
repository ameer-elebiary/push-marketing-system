-- A carousel made in the browser (src/ui/carousel.ts) from the post's words:
-- JSON {"style":"cobalt","slides":[{"title","body","key"}],"at":ms}, each key a
-- JPEG under the account's media prefix. NULL when the post has none. Additive.
ALTER TABLE posts ADD COLUMN carousel TEXT;
