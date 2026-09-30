# Turning on billing

mrkd can take payments through **Stripe** or through **Paddle**. The code for both is built. Billing stays off until you pick one and add its keys.

- **Stripe**: you are the seller. You handle VAT yourself (see `docs/tax-uae-ksa.md` and `docs/tax-egypt.md`). Lower fees.
- **Paddle**: Paddle is the seller (the "merchant of record"). Paddle charges and pays VAT/GST in Saudi Arabia, Oman, Bahrain, Egypt and the rest. Higher fees, far less tax work.

Pick one. Then follow only that section. It takes about 20 minutes, most of it in the dashboard.

Plans and prices live in one file: `src/billing/plans.ts`, block "OWNER DECISIONS". The dashboard prices must match it.

| Plan | Monthly | Yearly (charged once a year) |
|---|---|---|
| Starter | $29 | $288 ($24 a month) |
| Pro | $79 | $792 ($66 a month) |
| Agency | $179 | $1,788 ($149 a month) |

Free has no price. Prices exclude VAT.

---

## Before either route

1. Apply the database change, then deploy, in the same minute:

   ```sh
   npm run migrate:remote
   npx wrangler deploy
   ```

   The migration adds the billing tables. It also moves accounts on the old `pro` plan to `agency` (the old $99 Pro had unlimited brands, and Agency is the only new plan that takes nothing from them).

2. All settings below are set with `npx wrangler secret put NAME`. It asks for the value. Paste it and press Enter.

---

## Route A: Stripe (UAE account)

### A1. Products and prices

Stripe dashboard → **Product catalogue** → **Add product**. Make three products:

- `mrkd Starter`, `mrkd Pro`, `mrkd Agency`.
- Each one gets **two recurring prices** in USD: one monthly, one yearly (amounts in the table above).
- Tax behaviour: **exclusive**. Tax code: "Software as a service (SaaS) - business use".

Copy each price id (starts `price_`).

### A2. Webhook

Stripe dashboard → **Developers** → **Webhooks** → **Add endpoint**.

- URL: `https://mrkd.pushholding.com/api/billing/webhook`
- Events:
  - `checkout.session.completed`
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`

Copy the **signing secret** (starts `whsec_`).

### A3. Customer portal

Stripe dashboard → **Settings** → **Billing** → **Customer portal**. Turn on: cancel subscription, update payment method, see invoices. Plan switching is done inside mrkd, so it can stay off here.

### A4. Secrets

```sh
npx wrangler secret put BILLING_PROVIDER              # stripe
npx wrangler secret put STRIPE_SECRET_KEY             # sk_live_...
npx wrangler secret put STRIPE_WEBHOOK_SECRET         # whsec_...
npx wrangler secret put STRIPE_PRICE_STARTER_MONTHLY
npx wrangler secret put STRIPE_PRICE_STARTER_ANNUAL
npx wrangler secret put STRIPE_PRICE_PRO_MONTHLY
npx wrangler secret put STRIPE_PRICE_PRO_ANNUAL
npx wrangler secret put STRIPE_PRICE_AGENCY_MONTHLY
npx wrangler secret put STRIPE_PRICE_AGENCY_ANNUAL
```

A price you leave out simply does not show a button.

Optional: once **Stripe Tax** is set up (Settings → Tax, add your registrations), set `STRIPE_AUTOMATIC_TAX` to `1`. Do not set it before, or checkout fails. Checkout always collects the billing address and the buyer's VAT number, with or without it.

### A5. Test

Use test mode keys first (`sk_test_...` and the test-mode webhook secret). In Settings → Plan & billing, click Upgrade and pay with:

- `4242 4242 4242 4242`: works.
- `4000 0025 0000 3155`: asks for 3D Secure.
- `4000 0000 0000 0341`: card is saved, then the payment fails.

Check that the plan changes in Settings within a few seconds. Then swap in the live keys.

---

## Route B: Paddle (merchant of record)

### B1. Account and domain

1. Sign up at paddle.com as the UAE company. Paddle checks the business and the website before live payments work.
2. Paddle → **Checkout** → **Website approval**: add `mrkd.pushholding.com`. Wait for approval.
3. Paddle → **Checkout** → **Checkout settings** → **Default payment link**: `https://mrkd.pushholding.com/billing/pay`.

### B2. Products and prices

Paddle → **Catalog** → **Products** → **New product**. Make three: `mrkd Starter`, `mrkd Pro`, `mrkd Agency`.

- Tax category: **Standard digital goods** (SaaS).
- Each product gets two prices in USD: monthly (billing cycle 1 month) and yearly (1 year).
- Optional: add **country price overrides** for Egypt here (EGP prices from the pricing memo).

Copy each price id (starts `pri_`).

### B3. Keys

Paddle → **Developer tools** → **Authentication**:

- **API key**. Give it write access to transactions and subscriptions, read access to customers, and write access to customer portal sessions.
- **Client-side token** (starts `live_`, or `test_` in sandbox).

### B4. Webhook

Paddle → **Developer tools** → **Notifications** → **New destination**.

- URL: `https://mrkd.pushholding.com/api/billing/paddle/webhook`
- Events:
  - `subscription.created`
  - `subscription.updated`
  - `subscription.canceled`
  - `subscription.past_due`
  - `subscription.activated`
  - `subscription.paused`
  - `subscription.resumed`
  - `subscription.trialing`

Copy the destination's **secret key**.

### B5. Secrets

```sh
npx wrangler secret put BILLING_PROVIDER              # paddle
npx wrangler secret put PADDLE_API_KEY
npx wrangler secret put PADDLE_CLIENT_TOKEN
npx wrangler secret put PADDLE_WEBHOOK_SECRET
npx wrangler secret put PADDLE_PRICE_STARTER_MONTHLY
npx wrangler secret put PADDLE_PRICE_STARTER_ANNUAL
npx wrangler secret put PADDLE_PRICE_PRO_MONTHLY
npx wrangler secret put PADDLE_PRICE_PRO_ANNUAL
npx wrangler secret put PADDLE_PRICE_AGENCY_MONTHLY
npx wrangler secret put PADDLE_PRICE_AGENCY_ANNUAL
```

### B6. Test in the sandbox first

Make the same setup at **sandbox-vendors.paddle.com** (it is a separate account with its own keys). Also set:

```sh
npx wrangler secret put PADDLE_ENV                    # sandbox
```

Pay with `4242 4242 4242 4242`, any future date, any CVC. Check the plan changes in Settings. If the checkout does not open on `/billing/pay`, open the browser console: a blocked Paddle address means the page's security policy needs it added (`PADDLE_PAY_CSP` in `src/billing/paddle.ts`).

When it works, delete `PADDLE_ENV` (`npx wrangler secret delete PADDLE_ENV`) and put in the live keys, prices and webhook secret.

---

## How it behaves

- **Billing off**: `BILLING_PROVIDER` unset, or its keys missing. Settings says "Billing isn't enabled on this workspace yet." The pricing page says paid plans are not on sale yet. Nothing calls Stripe or Paddle.
- **The plan changes only when the provider's webhook says so.** Coming back from checkout changes nothing by itself.
- **Each webhook event is handled once**, even if it arrives twice. An older event arriving late is ignored.
- **A subscription is tied to an account only through a checkout mrkd started.** An account id typed into some other payment link does nothing.
- **An account that already pays cannot start a second checkout.** It switches plan instead, and the difference is charged at once.
- **An account with a live subscription cannot be deleted** until the subscription is cancelled, so no one is charged for a deleted account.
- Webhooks keep working for a provider as long as its webhook secret is set, even after you switch `BILLING_PROVIDER`. People who subscribed through the old provider keep their plan until they cancel. They cannot buy a second plan through the new provider, and Manage subscription opens the old provider's portal.
- **Never remove or rename a price variable while anyone pays on that price.** A renewal on a price mrkd does not know makes the webhook fail on purpose (the provider shows failed deliveries and retries for days). Put the variable back and the retries go through. Nobody is dropped to Free by mistake.
- **A plan change with a card that declines is refused.** The customer stays on the old plan.

## Monthly check

Once a month, compare the paid accounts in mrkd with the active subscriptions in the provider's dashboard. They must match one to one.

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT id, name, plan, plan_status, stripe_subscription_id, paddle_subscription_id FROM accounts WHERE plan <> 'free' ORDER BY plan"
```

And look for double subscriptions (someone paid twice in two tabs). Each needs a refund of the old one in the dashboard:

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT account_id, summary, created_at FROM audit_log WHERE action = 'billing.duplicate_subscription' ORDER BY created_at DESC"
```

## Open decisions

1. **Stripe or Paddle.** Paddle removes the Saudi/Oman/Bahrain registration problem in `docs/tax-uae-ksa.md` section 5. Stripe is cheaper once the volume is there.
2. **Agency extra brands** ($10 each after 15, per the memo). Not sold yet; Agency stops at 15 brands. Needs a quantity add-on price.
3. **Egypt EGP prices.** Not wired. On Paddle: country price overrides, no code needed. On Stripe: separate EGP prices and a rule for who may buy them.
4. **Founding offer** (40% off, first 50, ends 31 Dec 2026). Stripe: a coupon with a promotion code (checkout accepts codes). Paddle: a discount code (checkout accepts codes).
5. **Old plans.** Accounts stored as `pro` became `agency` (nobody loses a brand). Old Starter stays Starter, now 2 brands instead of 3: an account that already has 3 keeps them but cannot add one. Change the last line of `migrations/0026_billing_providers.sql` before deploying if you want something else.
6. **Free now allows 2 channels** (was 1), as the memo says.
