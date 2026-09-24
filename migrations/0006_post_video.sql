-- A post can carry a generated video, next to its image.
--
-- Stored in R2 under the account's prefix like the image, so the same
-- /media route serves it and the same retention sweep can find it.

ALTER TABLE posts ADD COLUMN video_key TEXT;
