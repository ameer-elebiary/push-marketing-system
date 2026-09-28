# mrkd tax notes: UAE company selling SaaS to UAE, KSA, GCC and Egypt

Researched 2026-09-28. Business guidance, not legal or tax advice.
Confirm with a UAE-licensed tax agent before registering or filing.

Labels used below:
- **Verified** = read on an official source (FTA, MoF, ZATCA, Stripe docs) on 2026-09-28.
- **Secondary** = from big-firm or tax-vendor write-ups, not the official text.
- **Unverified** = my understanding; could not confirm from an official source.

---

## Short answer

1. **UAE VAT:** No VAT registration at launch. Must register once taxable sales pass
   AED 375,000 in 12 months. After that, charge 5% to UAE customers. Sales to customers
   outside the UAE can usually be 0% (zero-rated), but they still count toward the threshold.
2. **KSA VAT:** This is the real early risk. A UAE seller of SaaS to Saudi *consumers or
   non-VAT-registered small businesses* must register in KSA from the **first sale**.
   No threshold. 15%. Needs a Saudi tax representative. Sales to VAT-registered Saudi
   businesses: no Saudi registration; the buyer self-accounts (reverse charge).
3. **Oman and Bahrain:** same pattern as KSA (B2C from first sale). Qatar, Kuwait: no VAT.
4. **Egypt:** B2C registration only above EGP 500,000 in 12 months (secondary source).
5. **UAE Corporate Tax:** register the company within 3 months of setup. Small Business
   Relief makes tax zero while revenue stays at or under AED 3m. Now available to 2029.
6. **Free zone vs mainland:** does not change VAT for a SaaS. A Qualifying Free Zone Person
   0% rate does not fit SaaS sold to the public. Pick the zone for cost and licensing, not tax.
7. **Stripe Tax:** can calculate UAE, KSA, Oman, Bahrain and Egypt VAT on digital products.
   It only charges tax where you add a registration. It does not file or register for you.

---

## 1. UAE

### 1.1 VAT registration thresholds (Verified, FTA page updated 2026-04-06)

| Rule | Amount |
|---|---|
| Mandatory registration | Taxable supplies + imports over **AED 375,000** in last 12 months, or expected to pass it in the next 30 days |
| Voluntary registration | Taxable supplies, imports **or taxable expenses** over **AED 187,500** |

- AED 375,000 is about USD 102,000. AED 187,500 is about USD 51,000.
- At launch mrkd is below both. It cannot register voluntarily until it passes AED 187,500
  in sales or expenses.
- Zero-rated export sales count as taxable supplies, so they count toward the threshold.
  (Unverified from the FTA page itself; standard reading of the VAT law.)
- Once over the threshold, apply within 30 days. (Unverified: exact day count.)

### 1.2 Is 5% charged to UAE customers?

- **Before registration:** no. An unregistered business cannot charge VAT.
- **After registration:** yes, 5% on every UAE customer, business or consumer.
  A UAE business customer then reclaims it. There is no reverse charge on domestic sales.

### 1.3 Sales to customers outside the UAE (export of services)

- Services to a customer outside the UAE can be **zero-rated (0%)** under Article 31 of the
  VAT Executive Regulation. (Secondary: FTA clarifications summarised by advisers;
  the FTA text itself was not re-read today.)
- Main conditions (Secondary):
  - The customer has no place of residence in the UAE, and
  - is outside the UAE when the service is performed, and
  - the service is not tied to UAE real estate or goods in the UAE.
- 2025 change (Cabinet Decision 100/2024, FTA clarification VATP040): a foreign customer
  whose director spends more than 30 days in the UAE in the 12 months before the supply
  may count as "in the UAE". Rare for mrkd, but keep it in mind for agencies with UAE staff.
- Other GCC states: the UAE currently treats them like any foreign country for VAT, so
  a KSA customer is an export customer. (Unverified: based on FTA GCC guidance, not re-read.)
- Keep proof: billing country, card/bank country, IP address, and tax number if given.
- 0% in the UAE does **not** mean no tax. The customer's country may tax the same sale (see KSA).

### 1.4 Free zone vs mainland for VAT (Verified: FTA Designated Zones guide VATGDZ1)

- "Designated Zones" are outside the UAE **only for goods**. For services they are inside the UAE.
- So a free zone SaaS company charges VAT exactly like a mainland one. No VAT gain.
- Confirmed: designated zone status does not help a services business.

### 1.5 UAE e-invoicing (Verified: MoF Ministerial Decision 244/2025)

- Pilot and voluntary use from 1 July 2026.
- Revenue under AED 50m: appoint an Accredited Service Provider by 31 March 2027,
  go live by 1 July 2027.
- **B2C transactions are out of scope** until a new decision. A business that only does B2C
  is not in scope.
- mrkd has B2B customers, so plan for this in 2027 if registered. Ask the accountant
  whether it applies before VAT registration. (Unverified.)
- Note: the 2025 decision set the AED 50m+ ASP deadline at 31 July 2026. Some sources
  say it moved to 30 October 2026. Not relevant to mrkd's size.

### 1.6 UAE VAT law changes from 1 January 2026 (Verified: MoF news release)

- Federal Decree-Law 16/2025. No more self-invoices for reverse charge; keep supplier invoices.
- Five-year limit to claim VAT refunds. Nothing here changes the plan for mrkd.

### 1.7 UAE Corporate Tax (CT)

| Item | Rule | Status |
|---|---|---|
| Rate | 0% on taxable income up to AED 375,000; 9% above | Secondary (widely published, standard law) |
| Registration | Every UAE company, free zone or mainland, must register. New companies: within 3 months of incorporation. Late fine AED 10,000 | Secondary |
| Return | File and pay within 9 months after the financial year end | Secondary |
| Small Business Relief (SBR) | Revenue at or under **AED 3m** in the period and all earlier periods → treated as no taxable income. Must still register and file | Verified (DLA Piper, Aug 2026) |
| SBR end date | **Extended to periods ending on or before 31 December 2029** (MoF announcement, 31 Aug 2026; Ministerial Decision 131 of 2026 per some sources) | Secondary (not read on mof.gov.ae) |
| SBR exclusions | Not for Qualifying Free Zone Persons; not for big MNE groups | Secondary |

AED 3m is about USD 817,000. mrkd will stay well under this for a long time.

### 1.8 Qualifying Free Zone Person (QFZP) and SaaS (Verified: MoF Ministerial Decision 229/2025)

- QFZP gets 0% only on "qualifying income".
- The Qualifying Activities list is: manufacturing, processing, commodity trading, holding
  shares, ships, reinsurance, fund and wealth management, HQ and treasury services to related
  parties, aircraft leasing, distribution from a Designated Zone, logistics. **SaaS is not on it.**
- "Any transactions with natural persons" is an **Excluded Activity**.
- Result for mrkd: income from mainland UAE, foreign customers and individuals is
  non-qualifying. The de minimis limit (non-qualifying revenue max 5% of total or AED 5m,
  whichever is lower; Secondary) would be broken fast. Breaking it removes QFZP status
  for 5 years.
- A QFZP also cannot use Small Business Relief.
- **Practical answer:** do not plan on the free zone 0%. Use SBR instead.
- Open point: income from "qualifying IP" (copyrighted software) can be qualifying under a
  separate rule. Whether SaaS subscription income fits is a question for the accountant. (Unverified.)

---

## 2. KSA (Saudi Arabia)

### 2.1 Does a UAE seller need Saudi VAT?

| Customer type | What happens | Source |
|---|---|---|
| Consumer or small business **without** a Saudi VAT number (B2C) | mrkd must register for Saudi VAT from the **first sale**. No threshold. Charge 15% | Verified: Stripe docs (KSA page); ZATCA tax-representative page confirms non-residents register |
| Business **with** a Saudi VAT number (B2B) | No Saudi registration needed. Customer pays VAT via reverse charge. Invoice without Saudi VAT | Verified: Stripe docs; ZATCA reverse charge rules (circular link on zatca.gov.sa is currently 404) |

- The Saudi resident threshold (SAR 375,000) does **not** protect a non-resident. (Secondary.)
- Many Saudi small shops earn under SAR 375,000 and are not VAT-registered. For tax they are B2C.
  So one small Saudi customer can trigger Saudi registration.
- A UAE supplier counts as non-resident in KSA, like any foreign seller.
  (Unverified: based on the GCC transitional rules in the KSA VAT regulations.)

### 2.2 Rate

- 15% standard rate. (Established fact; confirmed by ZATCA-linked sources.)
- On Starter at USD 29 that is USD 4.35. Decide now if KSA prices include VAT or add it on top.

### 2.3 How non-resident registration works (Verified: ZATCA page, updated 2026-08-30)

- "All Non-Resident taxable persons must have one Tax Representative."
- The representative can be a SOCPA member (Saudi accountant) or an established law firm.
  Others must be KSA residents in business for at least 5 years with a contract.
- The representative is **jointly liable** for your unpaid VAT until ZATCA confirms they stopped.
  Expect them to charge a fee, and maybe ask for a deposit. (Fee level unverified.)
- Registration is online through the ZATCA portal.
- Return frequency for non-residents (monthly or quarterly): Unverified. Ask the representative.
- There is no simple "non-resident digital services" portal like the EU OSS. (Unverified.)

### 2.4 FATOORA e-invoicing (Verified: ZATCA Detailed E-Invoicing Guidelines v2, May 2023, section 1.5)

- Scope is a "taxable person that is a **resident** in KSA" (and anyone invoicing for them).
- A non-resident registered for Saudi VAT is **not** in FATOORA scope. mrkd does not need
  ZATCA integration or QR-coded invoices.
- mrkd still needs normal VAT invoices with the right details. (Content rules: ask the representative.)
- This changes if mrkd ever sets up a Saudi entity or branch.

---

## 3. Other GCC and Egypt (one line each)

- **Oman:** 5%. B2C digital services: register from the first sale; B2B = no registration.
  (Verified: Stripe Oman page.) Needs an Oman responsible person or representative. (Secondary.)
- **Bahrain:** 10%. B2C digital services: register from the first sale; B2B = no registration.
  (Verified: Stripe Bahrain page. NBR text not read.)
- **Qatar:** no VAT. **Kuwait:** no VAT. (Established fact; Stripe Tax lists neither.)
- **Egypt:** 14%. B2C non-resident digital services register via the Simplified Vendor
  Registration System once B2C sales pass **EGP 500,000 in 12 months**. B2B = reverse charge.
  No local representative needed. (Secondary: EY/Deloitte on the ETA guidelines, June 2023.)

---

## 4. What mrkd must collect at checkout

| Field | Why | Required? |
|---|---|---|
| Billing country | Decides which country's VAT applies | Always |
| Full billing address (at least city + postal code where used) | Stripe Tax needs it; evidence of location | Always |
| "Buying as a business?" yes/no | B2B vs B2C decides reverse charge vs charging VAT | Always |
| Business legal name | Goes on invoice | If business |
| Tax number (UAE TRN, Saudi VAT, Omani VAT, Bahraini VAT, Egyptian TIN) | Proves B2B so no local VAT is charged | If business says yes |
| IP country (logged, not asked) | Second piece of location evidence | Always, in background |

Rules to build in:
- A business **without** a valid VAT number is treated as B2C. Charge local VAT if registered there.
- Keep all evidence per invoice for at least 5 years. (UAE keeps 5 years; KSA may need 6. Unverified.)
- Egypt customers pay in EGP at the lower price. Tax applies to the EGP amount.

### Can Stripe Tax do this? (Verified: Stripe docs, 2026-09-28)

- **UAE-based seller:** supported. Stripe calculates 5% on UAE sales once you add the UAE registration.
- **Customer countries:** Saudi Arabia (since 2023-08-17), Oman, Bahrain, Egypt (since 2024-04-25)
  are supported for **digital products** only. Use a digital SaaS tax code on every product.
- **Tax IDs:** Stripe stores `ae_trn`, `sa_vat`, `om_vat`, `bh_vat`, `eg_tin`. All five are marked
  as affecting tax calculation. With a valid-format ID, Stripe applies reverse charge / no tax.
- **Validation:** Stripe checks only the **format** for GCC numbers. It checks live registries
  only for EU, UK and Australia. You are responsible for bad numbers. Consider checking Saudi
  VAT numbers on the ZATCA lookup for large accounts. (ZATCA lookup tool: Unverified.)
- **Checkout:** Stripe Checkout can collect the address and tax ID (tax ID collection setting).
  Stripe Tax needs `automatic_tax` on and the right tax behaviour (inclusive or exclusive).
- **Monitoring:** Stripe alerts you when you may need to register abroad. It only watches
  sales **outside** your home country. It does not track the UAE AED 375,000 threshold for you.
- **Limits:** Stripe does not register you or file returns. It only charges tax in places
  where you add a registration. Filing partners exist (Taxually, Marosa, HOST).

---

## 5. Action list

### Do now (before first paid customer)

1. Pick the UAE entity type. Choose free zone or mainland on cost, bank access and licence
   scope. Tax is not the deciding factor.
2. Register the company for UAE Corporate Tax within 3 months of incorporation. Plan to
   elect Small Business Relief each year.
3. Turn on Stripe Tax. Put a digital SaaS tax code on every product and price.
4. Build checkout to collect: country, address, "business?" flag, business name, tax ID.
   Log IP country.
5. **Decide the KSA policy before selling there.** Pick one:
   - (a) Sell in KSA only to VAT-registered businesses at launch (require a valid `sa_vat`), or
   - (b) Register in KSA with a tax representative before the first Saudi B2C sale.
   Same choice for Oman and Bahrain. Do not sell B2C there unregistered.
6. Decide tax-inclusive or tax-exclusive prices per market. Show it on the pricing page.
7. Keep books from day one. Monthly revenue by customer country and B2B/B2C.

### Do at threshold

| Trigger | Action |
|---|---|
| Total taxable sales (incl. exports) near **AED 187,500** in 12 months | Option to register for UAE VAT voluntarily (can recover input VAT) |
| Total taxable sales pass or will pass **AED 375,000** in 12 months | Register for UAE VAT; start charging 5% to UAE customers; add UAE registration in Stripe |
| First Saudi B2C sale (if option 5b) | Saudi VAT registration + tax representative **before** that sale |
| First Oman / Bahrain B2C sale | Register there first, or block B2C there |
| Egypt B2C sales near **EGP 500,000** in 12 months | Register on Egypt's simplified system; add in Stripe |
| Revenue near **AED 3m** | Plan for 9% UAE CT; SBR stops |
| UAE VAT-registered and B2B sales | Plan UAE e-invoicing (ASP by 31 Mar 2027, live 1 Jul 2027) |

### Ask an accountant (UAE tax agent) to confirm

1. Do zero-rated export sales count toward the UAE AED 375,000 threshold? (I think yes.)
2. Exact evidence mrkd needs to zero-rate exports to KSA, Egypt and others.
3. Is registering early for UAE VAT worth it for input VAT on software costs?
4. Could any SaaS income be qualifying IP income for a free zone company? (I think not worth it.)
5. KSA: representative cost, deposit or guarantee, return frequency, invoice content rules.
6. Is option 5a (KSA B2B-only) safe if a customer gives a wrong VAT number?
7. Does UAE e-invoicing apply to a small B2B SaaS company not yet VAT-registered?
8. Egypt: confirm the EGP 500,000 threshold and current process on eta.gov.eg.

---

## Sources (all accessed 2026-09-28)

- FTA, Registration for VAT (page updated 2026-04-06):
  https://tax.gov.ae/en/taxes/Vat/vat.topics/registration.for.vat.aspx
- FTA, VAT Guide Designated Zones VATGDZ1:
  https://www.tax.gov.ae/en/vat/vat-topics/vat-designated-zone-vatgdz1
- MoF, VAT law amendments from January 2026:
  https://mof.gov.ae/en/news/ministry-of-finance-to-implement-vat-law-amendments-starting-january-2026/
- MoF, Ministerial Decision 244 of 2025 (e-invoicing timeline, B2C exclusion):
  https://mof.gov.ae/wp-content/uploads/2025/09/Ministerial-Decision-No.-244-of-2025-on-the-Implementation-of-the-Electronic-Invoicing-System.pdf
- MoF, Ministerial Decision 229 of 2025 (Qualifying / Excluded Activities):
  https://mof.gov.ae/wp-content/uploads/2025/09/EN-Ministerial-Decision-No.-229-of-2025-Regarding-Qualifying-Activities-and-Excluded-Activities.pdf
- DLA Piper, SBR extended to 2029 (Aug 2026):
  https://www.dlapiper.com/en/insights/publications/gulf-tax-insights/2026/gulf-tax-insights-august-2026/uae-extends-corporate-tax-relief-for-small-businesses
- Baker McKenzie, VATP040 summary:
  https://insightplus.bakermckenzie.com/bm/tax/united-arab-emirates-fta-has-released-public-clarification-vatp040-on-amendments-to-vat-executive-regulation-effective-15-november-2025
- ZATCA, Tax agents/representatives (updated 2026-08-30):
  https://zatca.gov.sa/en/RulesRegulations/VAT/Pages/tax-agentsrepresentatives.aspx
- ZATCA, Detailed Guidelines for E-Invoicing v2 (May 2023):
  https://zatca.gov.sa/en/E-Invoicing/Introduction/Guidelines/Documents/E-Invoicing_Detailed__Guideline.pdf
- Stripe, Tax supported countries: https://docs.stripe.com/tax/supported-countries
- Stripe, Saudi Arabia / UAE / Oman / Bahrain pages:
  https://docs.stripe.com/tax/supported-countries/asia-pacific/collect-tax (select country)
- Stripe, Customer tax IDs: https://docs.stripe.com/billing/customer/tax-ids
- EY, Egypt VAT for non-resident digital services:
  https://www.ey.com/en_gl/technical/tax-alerts/egypt-introduces-vat-guidelines-for-nonresident-providers-of-rem
