-- Billing through Stripe or Paddle (BILLING_PROVIDER), four plans.
--
-- Paddle ids sit beside the Stripe ones: an account is billed by one provider
-- at a time, but a switch must not strand the other provider's subscribers.
ALTER TABLE accounts ADD COLUMN paddle_customer_id TEXT;
ALTER TABLE accounts ADD COLUMN paddle_subscription_id TEXT;
-- Time (ms) of the newest provider event applied to this account's plan. An
-- older event arriving late is ignored, so a replayed "active" cannot undo a
-- later "canceled".
ALTER TABLE accounts ADD COLUMN billing_synced_at INTEGER;
CREATE INDEX idx_accounts_stripe_customer ON accounts(stripe_customer_id);
CREATE INDEX idx_accounts_paddle_subscription ON accounts(paddle_subscription_id);

-- Every webhook event handled once: providers deliver at least once.
CREATE TABLE billing_events (
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  received_at INTEGER NOT NULL,
  PRIMARY KEY (provider, event_id)
);

-- Checkouts this server started. A webhook may bind a subscription to an
-- account only through one of these, so an account id typed into a payment
-- link elsewhere cannot attach someone else's subscription to it.
CREATE TABLE billing_checkouts (
  provider TEXT NOT NULL,
  ref TEXT NOT NULL,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  plan TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (provider, ref)
);
CREATE INDEX idx_billing_checkouts_account ON billing_checkouts(account_id);

-- Old plan keys onto the new tiers (src/billing/plans.ts LEGACY_PRICES). The
-- old $99 Pro had unlimited brands and 2,000 drafts; Agency is the only new
-- tier that takes nothing from it. Old Starter stays Starter.
UPDATE accounts SET plan = 'agency' WHERE plan = 'pro';
