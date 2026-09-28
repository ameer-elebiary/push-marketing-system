-- Per person: email "Time to post on Instagram" when a hand-posted post falls
-- due. On by default like the other emails; its own unsubscribe link turns off
-- only this. Additive.
ALTER TABLE notify_prefs ADD COLUMN post_reminders INTEGER NOT NULL DEFAULT 1;
