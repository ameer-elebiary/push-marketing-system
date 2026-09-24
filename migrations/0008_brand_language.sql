-- The language a brand's content is written in.
--
-- PUSH's customers are in Egypt and the Gulf. Arabic content is not English
-- translated: Egyptian colloquial, Saudi/Gulf and Modern Standard Arabic are
-- different registers, and a brand usually lives in one of them. Stored per
-- brand because an agency runs Egyptian and Saudi clients side by side.
--
-- Default 'en' keeps every existing brand generating exactly as it did.

ALTER TABLE brands ADD COLUMN language TEXT NOT NULL DEFAULT 'en';
