# mrkd pricing: decision memo

Date: 27 Sept 2026. Author: pricing review for PUSH Holding.
Scope: launch pricing for wave 1 (Egypt, Saudi Arabia, UAE and Gulf). The public price page still has to read as global.

---

## 1. The decision in one page

**Charge on brands. Cap AI drafts to protect margin. Keep seats cheap. Do not charge on attributed revenue yet.**

| Plan | USD / month | Annual (per month) | Brands | AI drafts / month | Members | Channels |
|---|---|---|---|---|---|---|
| Free | $0 | – | 1 | 30 | 1 | 2 |
| Starter | $29 | $24 | 2 | 300 | 3 | All |
| Pro | $79 | $66 | 5 | 1,200 (pooled) | 10 | All |
| Agency | $179 | $149 | 15, then $10 per extra brand | 150 per brand (pooled) | Unlimited | All |

Other decisions:

- **Gulf and global pay USD.** Show SAR and AED next to the price. Both are pegged to the dollar, so the numbers stay stable.
- **Egypt gets regional prices in EGP, about 40% lower.** Paid quarterly or yearly up front. **Update 2026-09-28:** the company is UAE-based, so InstaPay is out (it only moves EGP between Egyptian accounts, see docs/tax-egypt.md). Egypt pays by card or USD transfer. Details in section 3.
- **Prices exclude VAT.** Collect the buyer's tax number at checkout. Details in section 3.
- **Founding offer:** the first 50 paying accounts get 40% off for as long as they stay subscribed. The offer ends 31 Dec 2026.
- **Change from today's plans:** today's Pro ($99, unlimited brands, 2,000 drafts) is too cheap for agencies and too thin on margin. At full use it keeps about 43% gross margin, and about 12% if AI costs rise. An agency with 40 clients would pay $99. Split it into Pro and Agency.
- **Honest limit:** mrkd does not publish to Instagram, TikTok, LinkedIn or Facebook yet. In MENA those are the channels that matter. Until they ship, buyers will compare mrkd to AI writers (Predis, Ocoya, Jasper), not to Buffer or Metricool. The prices above fit that comparison. Plan a list-price rise (Pro to $99) when Meta publishing ships. Founding customers keep their price.

---

## 2. Competitor price anchors

Prices are the published list prices seen in Sept 2026. "Annual" means billed yearly.

| Tool | Entry price | Team / agency price | What you pay per | AI writing | Approvals | Arabic dialects | Revenue per post |
|---|---|---|---|---|---|---|---|
| Buffer | $5/channel (annual), $6 monthly, 1 user only | $10/channel (annual), $12 monthly. Unlimited users. | Channel (gets cheaper after 10) | Generic helper | Team plan only | No | No |
| Hootsuite | $99/user (Standard, annual) | $249/user annual, $399 monthly (Advanced) | Seat | Generic helper | Advanced | No | No |
| Sprout Social | $199/user (Standard) | $299/user (Professional) | Seat | Generic helper | Yes | No | No |
| Later | $18.75 (annual): 1 social set, 1 user | $37.50 Growth, $82.50 Scale (annual). About 25% off vs monthly. | Social set + user | AI credits, sold as add-on | Higher tiers | No | No |
| Metricool | about $20 annual / $25 monthly, up to 10 brands, no team seats | $53 annual / $67 monthly, 15 brands, approvals, unlimited seats. X accounts +$10 each. | Brand | Basic | Advanced | No (UI has no Arabic) | No |
| Ocoya | $15–19: 1 workspace, 1 user, 5 profiles, 100 credits | $39–49 (5 workspaces), $79–99 (20 workspaces), $159 | Workspace + credits | Yes | Yes | Not a focus | No |
| Predis.ai | $19 annual / $32 monthly: 1 brand, 1,300 credits | $40 / $79 (4 brands). $212 / $249 unlimited brands. No free plan. | Brand + credits | Yes, the core product | Limited | Not a focus | No |
| Jasper | $59 annual / $69 monthly per seat | Business: custom quote | Seat | Yes, the core product | Yes | No dialect control | No |
| Araby.ai (regional) | from $2.99 | Yearly plan 37% off | Usage | Arabic-first generator | No | Arabic | No |

What this tells us:

1. **There are three price bands.** Scheduling only costs $5–25. AI content tools cost $19–79. Seat-based suites cost $99–299 per user.
2. **Brands are the normal unit for agencies.** Metricool, Predis and Ocoya all charge per brand or workspace. Agencies in MENA already think this way.
3. **Per-seat pricing is the hated option.** Sprout and Hootsuite price per seat. mrkd's approval flow needs several people, so cheap seats are a selling point. Clients who only approve should be free.
4. **No tool we found does all three:** Arabic dialect writing, team approval, and store revenue tied to each post. That combination is the premium. The channel gap is the discount.
5. **Arabic AI alone is cheap.** Araby.ai starts at $2.99. Do not sell "Arabic posts" as the value. Sell "posts that sell, in the right dialect, with proof."

---

## 3. Purchasing power, currency, payments, VAT

### Purchasing power

| | Egypt | Saudi Arabia | UAE |
|---|---|---|---|
| GDP per person, 2026 (IMF, nominal) | $3,904 | $37,811 | $54,214 |
| Social media specialist pay | about EGP 8,500/month (about $165) | about SAR 36,000/year (PayScale average) | n/a |
| $29 as a share of that monthly pay | about 18% | about 4% | lower still |
| Currency | Floating. About 51.9 EGP per USD in late Sept 2026 | Pegged, 3.75 SAR per USD | Pegged, 3.6725 AED per USD |

The gap is 10 to 14 times. The same USD price cannot work in both places. But a deep Egypt discount has a hard floor: **the AI cost is paid in dollars**. Each draft costs the same whether the buyer is in Cairo or Riyadh. So the Egypt discount stays near 40%, not 80%.

### Recommendation on currency

- **USD list price for Gulf and global.** Show SAR and AED equivalents: $29 is about SAR 109 or AED 107.
- **EGP regional price for Egypt,** about 40% below USD:

| Plan | EGP / month (billed quarterly or yearly) | About in USD |
|---|---|---|
| Starter | EGP 899 | $17 |
| Pro | EGP 2,499 | $48 |
| Agency | EGP 5,499 | $106 |

- **Qualify for the Egypt price by paying in EGP through a local method.** That proves location better than an IP check.
- **Review the EGP prices every 6 months.** The pound fell from about 31 to about 50 per dollar in 2024. Write "prices reviewed every 6 months" into the terms.
- **Keep the public price page global.** Show the local currency by location. Do not label a plan "Egypt plan".

### Payment rails

| | Egypt | Saudi Arabia | UAE |
|---|---|---|---|
| Can you open a Stripe account here? | No | No | Yes |
| Stripe local-currency display (Adaptive Pricing) | EGP not listed | SAR listed | AED listed |
| Common ways to pay | Debit cards, Meeza, mobile wallets, InstaPay, Fawry | mada, Apple Pay, STC Pay, Visa/Mastercard | Visa/Mastercard, Apple Pay |
| Known problem | Many banks still block international payments on normal debit cards. Banks add a 3% FX markup. | mada-only cards probably will not go through Stripe (check). Co-badged Visa/mada cards should work. | None major |
| Local gateway if needed later | Paymob (cards, wallets, Fawry/kiosk, InstaPay coming) | Paymob, others (mada, Apple Pay, STC Pay) | Paymob, Stripe |

Notes:

- **Stripe account: UAE (confirmed 2026-09-28).** The company operates from the UAE, so the fee math below holds.
- **Stripe UAE fees:** 2.9% + AED 1 per card charge, +1% for international cards, +1% if currency is converted. Stripe Billing adds 0.7% on pay-as-you-go. For a Saudi card paying USD, plan on about **4.6% + $0.27** per charge.
- **Adaptive Pricing:** for cross-border subscriptions, Stripe only supports cards, Link, Apple Pay and Google Pay. The customer pays the 2–4% FX fee, not you.
- **Egypt, zero-cost path (superseded 2026-09-28):** a UAE company cannot take InstaPay; use card or a USD bank transfer instead. The original idea was: for the first 20–30 Egyptian customers, send an invoice and take InstaPay or bank transfer for a quarter or a year up front. It is manual but free. Move to Paymob when Egypt reaches about 30 paying accounts, or when the manual work takes more than 2 hours a week.

### VAT

| | Egypt 14% | Saudi Arabia 15% | UAE 5% |
|---|---|---|---|
| B2B, buyer is VAT-registered | Buyer self-charges (reverse charge). You collect nothing. | Reverse charge | Reverse charge |
| B2C, or buyer not registered | You must register after EGP 500,000 in sales over 12 months | You must register from the first sale. No threshold. | You must register from the first sale. No threshold. |
| Stripe Tax can calculate it | Yes (customer location) | Yes | Yes |

What to do:

1. Show prices **excluding VAT**.
2. Ask for the buyer's tax number at checkout (Stripe supports tax ID collection).
3. **Answered in docs/tax-uae-ksa.md:** a UAE seller must register for Saudi VAT from the first sale to a buyer with no Saudi VAT number (tax representative required). Original note: many small Saudi and UAE owners are not VAT-registered. In law, a sale to them may count as B2C. That means you register from the first sale. Get a check from `saudi-compliance-expert` before the first self-serve sale to an unregistered Gulf buyer. Until then, sell to registered businesses, or take the risk knowingly.

---

## 4. Value metric

| Option | Good | Bad | Verdict |
|---|---|---|---|
| **Brands** | Matches how agencies earn (per client). Easy to understand. Competitors already use it. | An owner has only one brand, so it does not grow with them | **Main metric** |
| AI drafts (posts) | Tracks our real cost | Makes users count every draft. Discourages the aha moment. | **Guardrail only.** Generous caps, pooled across brands |
| Seats | Easy to meter | Hurts the approval flow. Sprout and Hootsuite are hated for it. | Cheap or free. Client approvers always free |
| Attributed revenue | Fits "revenue, not reach" perfectly | Only Shopify, WooCommerce and clicks today. Invites disputes. Users may disconnect the store to save fees. Users with no store get nothing. | **Not now.** Revisit after 6 months of real attribution data, as an optional add-on for stores |

Use attributed revenue as **proof in the product**, not as the bill. Put "mrkd posts drove EGP X this month" on the dashboard and in the renewal email. That number is what makes people pay the subscription.

---

## 5. Unit economics

### AI cost per drafted post

Model: Claude Sonnet 5 at $2 per million input tokens, $10 per million output, and $0.20 per million for cached input. Batch jobs get 50% off.

Assumptions (not measured, so check against real logs):

| Part | Tokens | Rate | Cost |
|---|---|---|---|
| Brand profile + writing rules (cached read) | 5,000 | $0.20/M | $0.0010 |
| Fresh prompt: brief, recent posts, dialect | 1,500 | $2/M | $0.0030 |
| Output: post + variant or bilingual pair, short reasoning | 1,500 | $10/M | $0.0150 |
| Cache writes, spread over drafts | – | – | about $0.001 |
| **Per draft** | | | **about $0.02** |

- **Planning number: $0.025 per draft**, which adds room for retries.
- **Stress number: $0.04 per draft.** That covers no caching, longer outputs, or Sonnet 4.6 prices ($3/$15).
- Arabic uses more tokens than English for the same text. Newer Claude models also use about 30% more tokens for the same text. The 1,500 output tokens already allow for this.
- **Learning a brand from its website** is a one-off: about 30k input + 3k output, about $0.09 per brand.
- **Cheap wins:** cache the brand profile. Send "plan my month" jobs through the Batch API (50% off). Never cap quality by moving Arabic dialect writing to a smaller model. Quality is the product.

### Margin by tier

Assumptions: Stripe about 4.6% + $0.27 per charge. Hosting and other running costs about $1 (Starter), $2 (Pro), $3 (Agency) per account per month. "Typical use" means 40% of the draft cap is used.

| Plan | Price | Draft cap | AI cost at full use | Margin at full use | Margin at typical use | Margin at full use, stress case |
|---|---|---|---|---|---|---|
| Free | $0 | 30 | $0.75 | cost about $1.05 per active user | – | cost about $1.50 |
| Starter | $29 | 300 | $7.50 | 65% | 81% | 50% |
| Pro | $79 | 1,200 | $30.00 | 55% | 77% | 32% |
| Agency | $179 | 2,250 (15 × 150) | $56.25 | 62% | 81% | 43% |
| *Today's Pro* | *$99* | *2,000* | *$50.00* | *43%* | *about 70%* | *12%* |
| Egypt Pro | about $48 | 1,200 | $30.00 | about 31% | about 68% | negative |

Read-outs:

- Global tiers keep **75%+ at typical use** and **55%+ at full use**. That is a healthy target for AI SaaS.
- **Egypt Pro and Agency are thin at full use.** This is why Egypt is prepaid, and why the price is reviewed at 90 days with real usage. If Egyptian accounts often hit the cap, cut the Egypt caps by a third. Do not raise the price.
- **Free users cost real money,** about $1 a month each when active. 1,000 active free users is about $1,000 a month. With no budget, add a **hard monthly AI spend cap** with an alert. Also stop drafting for free accounts that have been idle for 30 days.

### Sensitivity, ±20% on price

Contribution per account = price − AI at typical use − Stripe fees − hosting. The base is 100 accounts at the recommended price. We have no sales data, so two demand cases are shown. **Elasticity** means how much sales drop when price goes up. At −1.0, a 10% price rise loses about 10% of buyers. At −1.5, it loses about 15%. Owners are probably near −1.5. Agencies are probably near −1.0 or lower.

**Pro (recommended $79)**

| Price | Accounts if elasticity −1.0 | Monthly contribution | Accounts if elasticity −1.5 | Revenue | Monthly contribution | Gross margin |
|---|---|---|---|---|---|---|
| $63 (−20%) | 125 | $5,371 | 141 | $8,852 | $6,018 | 68% |
| $71 (−10%) | 111 | $5,616 | 117 | $8,328 | $5,919 | 71% |
| **$79** | **100** | **$5,810** | **100** | **$7,900** | **$5,810** | **74%** |
| $87 (+10%) | 91 | $5,968 | 87 | $7,534 | $5,692 | 76% |
| $95 (+20%) | 83 | $6,104 | 76 | $7,201 | $5,561 | 77% |

**Starter (recommended $29)**

| Price | Monthly contribution, elasticity −1.0 | Monthly contribution, elasticity −1.5 | Gross margin |
|---|---|---|---|
| $23 (−20%) | $2,228 | $2,502 | 77% |
| $26 (−10%) | $2,289 | $2,418 | 79% |
| **$29** | **$2,340** | **$2,340** | **81%** |
| $32 (+10%) | $2,379 | $2,266 | 82% |
| $35 (+20%) | $2,414 | $2,196 | 83% |

What the tables say: across ±20%, profit moves by less than 8%. The best price depends on how sensitive buyers are, and we do not know that yet. The recommended prices are the **safe middle**: within 5–8% of the best result in both cases. Two things break the tie:

- **Fewer, higher-paying accounts means less support work** for a solo founder. Lean up for Agency.
- **Owners are more price sensitive.** Keep Starter at $29 and let the annual price ($24) do the discounting.

Agency buyers are likely the least sensitive (the tool is a small cost next to a client retainer). If the first 10 agencies accept $179 without pushback, test $199.

---

## 6. What each plan unlocks

| Feature | Free | Starter | Pro | Agency |
|---|---|---|---|---|
| Brand learning from website | Yes | Yes | Yes | Yes |
| English, Egyptian, Saudi, MSA, bilingual | Yes | Yes | Yes | Yes |
| Click tracking | Yes | Yes | Yes | Yes |
| Store revenue attribution (Shopify/Woo) | 1 store, last 30 days | Full history | Full history | Full history |
| Team approval | No (1 member) | Yes | Yes + multi-step | Yes + multi-step |
| Free client approver logins | – | 1 | 5 | Unlimited |
| Revenue report export (PDF/CSV) | No | No | Yes | Yes, with agency logo |
| Priority support (WhatsApp) | No | No | No | Yes |

Why attribution sits in Free: "revenue, not reach" is the hook. People must see one sale tied to one post before they pay. Gate on **history, brands and teamwork**, not on the proof.

### Alternative: pure per-brand pricing

If three tiers feel heavy, sell one plan, priced per brand:

| Brands | USD per brand / month | EGP per brand / month |
|---|---|---|
| 1–5 | $19 | EGP 499 |
| 6–20 | $14 | EGP 399 |
| 21+ | $10 | EGP 299 |

Each brand includes 200 drafts, all channels, unlimited members and full attribution. Free stays as it is.

- Good: dead simple. Grows exactly with agency value. Easy to compare with Buffer's per-channel model.
- Bad: less money from owners with one brand ($19 vs $29). No natural reason to move up a tier. AI caps are harder to explain.
- Choose this if agencies make up most of the early sign-ups.

---

## 7. Launch tactics that cost nothing

| Tactic | Terms | Why | Ends |
|---|---|---|---|
| Founding customers | 40% off for as long as the subscription stays active. First 50 paying accounts only. In return: a 20-minute call each month, a testimonial, and one revenue case study. | Buys proof and feedback at no cash cost. Locks in early fans before the Instagram-era price rise. | 31 Dec 2026, or 50 accounts, whichever comes first |
| Annual prepay | 2 months free (about 17% off). Egypt: quarterly or yearly only. | Cash up front. Less churn. Less FX risk in Egypt. | Always on |
| Agency partners | (a) The agency's own brand is free on any paid plan. (b) 20% of revenue for 12 months on each client the agency refers to its own account. (c) Or 25% off if the agency bills the client itself. (d) Listing in a public partner directory. | Agencies bring many brands. The cost is paid from revenue, not from cash. | Review after 6 months |
| Free client approvers | Clients approve without a paid seat | Every approval shows mrkd to a brand owner, who is a future buyer | Always on |
| Referrals | Give one month, get one month | Low cost: AI spend for a month is about $3–12 | Always on |
| "First sale" trial | 30-day Starter trial. It ends early and asks to convert when the first store sale is tied to a post. | The hook fires at the moment of proof | Test with 20 users, keep if it converts better |

Discount rules (the founder approves all of them):

- No discount over 20% without annual prepay, except the founding offer.
- Every Stripe coupon has an end date or a set length. Only the founding coupon runs "forever".
- Never cut list price for one deal. Offer extra brands, onboarding help or a free month instead.

---

## 8. Review plan

At 30, 60 and 90 days, check:

| Metric | Target |
|---|---|
| Free to paid conversion | 3–5% |
| Drafts used per plan (median and top 10%) | Median under 50% of the cap |
| AI cost per paid account | Under 20% of revenue |
| Share of Pro accounts hitting the cap | Under 15%. If higher, push them to Agency |
| Egypt vs Gulf share of revenue | Watch only. Reprice EGP if Egypt margin falls under 60% at typical use |
| Monthly churn | Under 5% |

Revisit list prices when Instagram or LinkedIn publishing ships.

---

## Sources

Competitors
- [Buffer pricing and features (Buffer Help Center)](https://support.buffer.com/article/595-features-available-on-each-buffer-plan)
- [Buffer pricing 2026, volume tiers (Blotato)](https://www.blotato.com/blog/buffer-pricing)
- [Buffer pricing 2026 (Maeve Social)](https://maevesocial.com/buffer-pricing)
- [Hootsuite plans](https://www.hootsuite.com/plans)
- [Hootsuite pricing 2026 (SocialPilot)](https://www.socialpilot.co/insights/hootsuite-pricing)
- [Hootsuite pricing, Aug 2026 (NapoleonCat)](https://napoleoncat.com/blog/hootsuite-pricing/)
- [Sprout Social pricing](https://sproutsocial.com/pricing/)
- [Sprout Social pricing 2026 (eesel AI)](https://www.eesel.ai/blog/sprout-social-pricing)
- [Later pricing](https://later.com/pricing/)
- [Later pricing 2026 (socialk.it)](https://socialk.it/en/pricing/later)
- [Metricool pricing](https://metricool.com/pricing/)
- [Metricool pricing 2026 (SocialPilot)](https://www.socialpilot.co/insights/metricool-pricing)
- [Metricool pricing 2026 (poster.ly)](https://www.poster.ly/vs/metricool)
- [Metricool vs other tools, languages (Metricool Help Center)](https://help.metricool.com/en/article/get-to-know-metricool-qtnxvc/)
- [Ocoya pricing](https://www.ocoya.com/pricing)
- [Ocoya pricing 2026 (Social Champ)](https://www.socialchamp.com/blog/ocoya-pricing/)
- [Predis.ai pricing plans (Predis Helpdesk)](https://help.predis.ai/en/article/predisai-pricing-plans-1e9qpuq/)
- [Predis.ai pricing 2026 (aiproductivity.ai)](https://aiproductivity.ai/pricing/predis/)
- [Jasper AI pricing 2026 (eesel AI)](https://www.eesel.ai/blog/jasper-ai-pricing)
- [Araby.ai pricing](https://www.araby.ai/en/pricing)
- [Araby.ai reviews and pricing (SoftwareWorld)](https://www.softwareworld.co/software/arabyai-reviews/)

Purchasing power and currency
- [GDP per capita 2026, IMF (Worldometer)](https://www.worldometers.info/gdp/gdp-per-capita/)
- [World Bank GDP per capita PPP, Egypt](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD?locations=EG)
- [Social media specialist salary, Egypt (Glassdoor)](https://www.glassdoor.com/Salaries/egypt-social-media-specialist-salary-SRCH_IL.0,5_IN69_KO6,29.htm)
- [Social media specialist salary, Saudi Arabia (PayScale)](https://www.payscale.com/research/SA/Job=Social_Media_Specialist/Salary)
- [USD/EGP history (Investing.com)](https://www.investing.com/currencies/usd-egp-historical-data)
- [Egyptian banks ease FX and card limits (Ahram Online)](https://english.ahram.org.eg/News/551158.aspx)
- [Egypt restricts FX card payments (Central Banking)](https://www.centralbanking.com/central-banks/payments/7960010/egypt-restricts-foreign-currency-credit-card-payments)

Payments
- [Stripe global availability](https://stripe.com/global)
- [Stripe UAE pricing](https://stripe.com/ae/pricing)
- [Stripe Adaptive Pricing](https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing)
- [Stripe Tax supported countries](https://docs.stripe.com/tax/supported-countries)
- [Paymob subscriptions](https://paymob.com/en/subscriptions)
- [Paymob documentation](https://developers.paymob.com/paymob-docs/getting-started/overview)

VAT
- [Egypt VAT on digital services (Anrok)](https://www.anrok.com/vat-software-digital-services/egypt)
- [Egypt VAT guidelines for non-residents (EY)](https://www.ey.com/en_gl/technical/tax-alerts/egypt-introduces-vat-guidelines-for-nonresident-providers-of-rem)
- [Egyptian Tax Authority digital services VAT guidance](https://eta.gov.eg/en/content/egyptian-tax-authority-eta-has-recently-published-value-added-tax-vat-guidelines-digital)
- [Saudi Arabia VAT on digital services (Avalara)](https://www.avalara.com/us/en/vatlive/country-guides/africa-and-middle-east/saudi-arabia/saudi-arabia-vat-on-digital-and-e-services.html)
- [UAE VAT on digital services (Avalara)](https://www.avalara.com/us/en/vatlive/country-guides/africa-and-middle-east/united-arab-emirates/uae-vat-on-digital-and-electronic-services.html)
- [VAT on SaaS sold to GCC customers (Tally)](https://tallysolutions.com/mena/uae-vat/vat-saas-digital-services-gcc-guide/)

AI cost
- [Anthropic Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing)
