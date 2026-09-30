-- Per person: email "Your post was approved/rejected". On by default like the
-- other emails; its own unsubscribe link turns off only this. The in-app
-- notification still arrives. Additive.
ALTER TABLE notify_prefs ADD COLUMN decision_emails INTEGER NOT NULL DEFAULT 1;
