# Egypt tax for mrkd (UAE company, no Egyptian entity)

Researched 2026-09-28. Business guidance, not legal or tax advice.
Rules in Egypt change often. Confirm with a licensed Egyptian tax adviser before you file or sign anything.

"Unverified" = I could not confirm it from an official source (ETA, MoF, CBE). It comes from firm guides or my own reading.

## Short answer

- **VAT (B2C):** Yes. A foreign seller of online services to Egyptian consumers must register under the ETA "simplified registration regime". Registration is online. You do not need an Egyptian company or a tax representative. Rate is 14%. The threshold is EGP 500,000 of sales in any 12 months.
- **VAT (B2B):** The VAT-registered Egyptian customer self-accounts for VAT (reverse charge). You do not charge VAT, but you must get and keep their tax registration number.
- **Withholding tax:** Egyptian business customers may withhold 20% from what they pay you. The UAE–Egypt treaty should cut this to 0% (if it counts as a service) or 10% (if it counts as a royalty). In practice, expect 20% withheld first and a refund claim later.
- **Getting paid in EGP:** A UAE company cannot receive InstaPay. InstaPay only moves EGP between Egyptian bank accounts and wallets. Do not collect through a friend's or a founder's personal Egyptian account.
- **E-invoice / e-receipt:** Not confirmed for non-residents. Most likely it does not apply to simplified-regime registrants. Unverified.

## 1. VAT for non-resident e-service sellers (B2C)

**Legal basis**
- VAT Law 67/2016, as amended by Law 3/2022. The Executive Regulations were amended on 11 Jan 2023. (Your brief says "Law 3/2023". EY cites Law 3 of 2022. Check the exact number with your adviser.)
- Ministerial Decree 160/2023 issued the ETA "VAT Guidelines for digital services and other remote services provided by non-residents". Effective 22 June 2023.
- Law 157/2025 (in force 18 July 2025) raised some rates, for example advertising services to 14%. SaaS stays at 14%. (Source: PwC, reviewed 17 Aug 2026.)

**Does mrkd fall in scope?** Yes. The ETA lists "applications, software, website design, publishing" as remote services. A web SaaS used by a customer in Egypt fits this list.

**Threshold**
- EGP 500,000 of sales in any 12-month period. This is stated on the ETA's own page (published March 2023).
- There is no threshold (you register from the first sale) for professional and consultancy services, which are taxed at 10%. If you sell done-for-you setup or consulting, that part may fall in this group. Keep it priced separately from the software.
- Conflict: Avalara says non-residents have no threshold. The ETA page says EGP 500,000. Follow the ETA, but confirm.
- Unverified: whether B2B sales count toward the EGP 500,000. My reading is that only B2C supplies count, because B2B falls under reverse charge.

**What the threshold means for mrkd (B2C customers only)**

| Plan | EGP / year | Customers needed to reach EGP 500k |
|---|---|---|
| 899 / mo | 10,788 | about 47 |
| 2,499 / mo | 29,988 | about 17 |
| 5,499 / mo | 65,988 | about 8 |

A mix of about 20–30 paying non-registered customers will cross the threshold. Plan to register early, not late.

**Rate:** 14% standard. 10% for professional or consultancy services. (ETA page, Mar 2023; PwC, Aug 2026.)

**How to register**
- Online on the ETA portal: https://workspace.eta.gov.eg/ (linked from eta.gov.eg/en/digital-services).
- Only basic business details are needed. You need no physical presence and no local tax representative. (Official ETA page: "without having to establish a physical presence in Egypt".)
- Support email: ecommerce_support@mof.gov.eg (ETA page).
- ETA published a user guide for getting a Unique Identification Number (UIN) for registration (Sep 2024): https://eta.gov.eg/sites/default/files/2024-09/user_guide_on_how_to_get_the_unique_identification_number.pdf

**Filing and payment**
- Returns are **monthly**, due by the end of the following month. Unverified: this comes from Grant Thornton and other firm guides. I could not open the ETA guideline PDF (it is too large to fetch).
- Currency: at launch in 2023 the ETA accepted EGP and USD, with more currencies planned "from end of December 2023" (EY alert, 9 May 2023). Some guides now say EGP, USD or EUR. Unverified which currencies apply today.
- No input VAT deduction. You can ask for a refund of Egyptian VAT you paid for this business. (EY, May 2023.)

**Where is the customer?**
- The guideline asks for at least two pieces of evidence that do not conflict, such as billing address, payment (card BIN or bank country), or IP or access location. (Global VAT Compliance summary of the ETA guideline, Apr 2023.)
- Keep records and invoices for 5 years. Unverified (firm guides quoting Law 206/2020 Art. 38).

**Penalties if you do not comply** (EY, May 2023): the ETA can register you itself, assess tax plus penalties, pursue the debt in your home country, and ban you from selling services into Egypt.

## 2. B2B: reverse charge

- Official ETA wording (guideline, 2023): for B2B, "the resident taxpayer is required to account for and remit VAT using the reverse charge scheme, with no obligation for the non-resident to charge or remit VAT."
- The ETA guideline also says the registered customer "is obligated to provide his tax registration number to the non-resident vendor". (Quoted by LookupTax. Unverified from the PDF itself.)
- If you cannot confirm a valid TRN, treat the sale as B2C and charge 14%. Fonoa (updated May 2025) says the ETA offers a way to check the TRN and the UIN.
- PwC (Aug 2026): a non-resident may register voluntarily. It then charges VAT on B2B sales too, and the customer does not self-account.

**What to show on a B2B invoice** (best practice. Unverified: I found no official required format.)
- Your legal name, UAE address and UAE TRN.
- Customer's legal name, address and **Egyptian tax registration number**.
- Invoice number, date, service period, and a description ("software subscription – mrkd").
- Amount with **no Egyptian VAT**, plus the line: "Reverse charge – VAT to be accounted for by the recipient under Egyptian VAT Law 67/2016."
- Currency. If you invoice in USD, some customers will also want the EGP amount.

**Product rule:** in checkout and billing, collect "Egyptian tax registration number (optional)". If there is a valid TRN, apply reverse charge. If there is none, it is B2C and you charge 14% once you are registered.

## 3. Withholding tax (income tax) on business customers

**Egyptian rule**
- Payments from Egyptian residents to non-residents for royalties and for services are subject to **20% WHT**. The payer withholds it and pays it to the ETA. (PwC Egypt WHT page, reviewed 17 Aug 2026.)
- Law 30/2023 (15 June 2023) amended Income Tax Law 91/2005. Firm guides (Andersen, Nov 2025) read it as making services used in Egypt Egyptian-source income, even if there is no PE. They name SaaS as an example.
- Individuals and non-registered micro businesses rarely withhold in practice. This mainly affects your company and agency customers.

**UAE–Egypt treaty**
- A new treaty was signed in 2019 and has applied since January 2022. It replaced the 1994 treaty. (PwC; Deloitte, Mar 2022.)
- Royalties are capped at **10%** (PwC treaty table).
- Services with no Egyptian PE fall under business profits. They should be taxable only in the UAE, so **0% WHT**. (PwC: service payments "may be exempt ... if performed abroad and not through a PE".)
- The key question is whether SaaS counts as a "service" (0%) or a "royalty" (10%). The ETA has often treated software payments as royalties. Unverified. I found no ETA ruling on SaaS.
- The treaty has a principal purpose test and new service-PE rules. Do not send staff to Egypt for more than 90 days in any 12 months (service PE, Law 30/2023 per Andersen).

**How it works in practice**
- Ministerial Decree 771/2009: the payer must withhold the full 20% on royalties and interest and not apply the treaty rate itself. You then claim a refund of the difference from an ETA unit. (PwC.)
- Unverified: whether payers also apply this rule to service fees. Many do so "to be safe".
- To claim treaty relief you need a **UAE Tax Residency Certificate** from the UAE FTA and proof of beneficial ownership.

**Commercial fix**
- Price B2B plans net of WHT, or add a gross-up clause. At minimum, get the customer's WHT certificate every time. You need it for your refund claim and for any UAE tax credit.

## 4. Getting paid in EGP (CBE rules)

**What is clear**
- InstaPay runs on Egypt's Instant Payment Network. It only moves **EGP** between Egyptian bank accounts, wallets and cards. A UAE company with no Egyptian account cannot receive it. (Lightspark IPN guide, 2026. The CBE runs the network.)
- Only CBE-licensed banks and PSPs may deal in foreign currency and run payment services in Egypt (Central Bank Law 194/2020). The legal cite is unverified.
- Paymob's standard onboarding asks for an **Egyptian commercial register, tax card, and Egyptian bank account**. A UAE company with no Egyptian entity will most likely not qualify for an Egypt merchant account. Unverified: ask Paymob and Fawry directly.
- CBE circular of 7 Aug 2024: banks must open non-resident accounts for foreign clients. It is **not clear** whether this covers foreign companies. (Baker McKenzie / Global Compliance News, 2 Sep 2024.)

**Options, best first**

| Option | Allowed? | Notes |
|---|---|---|
| Card payment via UAE Stripe (charge in USD or EGP) | Yes | Card limits eased in 2025. The CBE dropped the travel-proof rule, and banks cut FX markups to about 3% (Ahram, 2025). Some cards may still fail. Stripe EGP pricing is unverified. |
| Business pays by international bank transfer in USD to the UAE account | Yes | Normal for B2B. The Egyptian bank will ask for the invoice and contract. WHT applies (section 3). Best for annual or quarterly up-front plans. |
| Merchant of Record (Paddle, Dodo, etc.) | Yes, if they cover Egypt | The MoR becomes the seller. It handles VAT and card routing. Fees are higher. Check that the MoR really supports Egyptian buyers and payouts. |
| Egyptian reseller/distributor buys from you and resells | Yes | The reseller collects EGP (InstaPay, Fawry, cards), charges 14% VAT, issues ETA e-invoices, and pays you USD with WHT. Risk: a dependent agent can create a PE. Use a buy-sell contract, not an agency. |
| Non-resident EGP account at an Egyptian bank | Maybe | Depends on the Aug 2024 circular covering companies. Converting to USD and sending it out goes through the bank. Ask a bank (CIB, NBE, HSBC Egypt). |
| Customers InstaPay a founder's or friend's personal account | **No, do not do this** | It is income of that person. There are AML and banking-law risks, and it acts as an unlicensed collection agent for a foreign company. Taking that money out of Egypt needs FX, and there is no legal paper trail for it. |
| Egyptian subsidiary (LLC via GAFI) | Yes, later | Gives full local collection. Then you must do ETA e-invoicing and e-receipts, corporate tax at 22.5%, and pay transfer-pricing charges to the UAE. Worth it once Egypt revenue justifies it. |

## 5. E-invoice and e-receipt

- The ETA e-invoice (B2B, since 2020) and e-receipt (B2C) systems are built for taxpayers registered in Egypt. They need an Egyptian TRN, a signing token (HSM/USB) and ETA-coded items. (Background from PwC: "all taxpayers in Egypt are required to implement e-invoicing".)
- Simplified-regime non-residents file a **simplified return**. I found no official ETA text that makes them issue ETA e-invoices or e-receipts. One guide (LookupTax) says they must. I think this is wrong, but it is **unverified**. Ask the ETA (ecommerce_support@mof.gov.eg) in writing.
- Side effect for B2B: Egyptian companies may deduct local costs only with ETA e-invoices. Imported services follow different rules (the reverse charge and the WHT form are their evidence). Some finance teams may still ask for an e-invoice you cannot issue. Unverified how the ETA treats this. Be ready to explain it.
- If you use an Egyptian reseller or open a subsidiary, **they** must do e-invoice and e-receipt.

## 6. Action list

**Do now**
- Add to billing: customer country, Egyptian TRN (optional, validated), and two location proofs (billing address plus card or bank country or IP). Store them for 5 years.
- Keep software and consulting/setup as separate invoice lines (14% vs 10%, and the 10% part has no threshold).
- Get a UAE Tax Residency Certificate from the UAE FTA for the operating company.
- Write a standard B2B invoice with the reverse-charge line and the customer TRN.
- Add a WHT clause to B2B terms: gross-up, or price net of WHT, and the customer must send the WHT certificate.
- Email ecommerce_support@mof.gov.eg with three questions: returns frequency, payment currencies, and e-invoice duty for non-residents. Save the reply.

**Do at launch in Egypt**
- Track B2C sales in EGP on a rolling 12 months. Register on workspace.eta.gov.eg **before** you reach EGP 500,000. Registering at launch is simpler if you expect 20 or more non-registered customers.
- Show prices "+14% VAT" (or VAT-inclusive for B2C), and state that B2B customers with a TRN are reverse-charged.
- Default payment: card via Stripe, and USD bank transfer for annual or quarterly B2B. Do not accept InstaPay into personal accounts.
- Set up a monthly VAT return routine: collect B2C VAT, convert at the right rate, file, and pay by the end of the next month.
- Test whether an MoR or an Egyptian reseller gives better conversion than direct Stripe.

**Ask an Egyptian accountant or lawyer**
- Do B2B sales count toward the EGP 500,000 threshold? Can we register voluntarily now?
- Current return frequency, payment currency, and the FX rate to use for EGP conversion.
- Is SaaS a "service" (0% under the treaty) or a "royalty" (10%)? Do payers apply Decree 771 to services? What are the refund steps and timing?
- Do simplified-regime non-residents have any ETA e-invoice or e-receipt duty?
- Can a UAE company open a non-resident EGP account under the Aug 2024 CBE circular? Which banks will do it?
- Reseller contract: how to avoid a dependent-agent PE.
- Does anything in our Egypt sales activity (local staff, events, agents) create a PE or service PE?

## Sources (accessed 2026-09-28)

- ETA – VAT guidelines for digital/remote services (page, Mar 2023): https://eta.gov.eg/en/content/egyptian-tax-authority-eta-has-recently-published-value-added-tax-vat-guidelines-digital
- ETA – Simplified compliance for non-resident vendors and EDPs: https://eta.gov.eg/en/content/digital-service-gd
- ETA – Digital services hub (portal link): https://www.eta.gov.eg/en/digital-services
- ETA – Guideline PDF (could not be fetched, too large): https://www.eta.gov.eg/sites/default/files/2023-03/digital-service-guide-english.pdf
- ETA – UIN user guide (Sep 2024): https://eta.gov.eg/sites/default/files/2024-09/user_guide_on_how_to_get_the_unique_identification_number.pdf
- EY tax alert, 9 May 2023: https://www.ey.com/en_gl/technical/tax-alerts/egypt-introduces-vat-guidelines-for-nonresident-providers-of-rem
- PwC Egypt – Other taxes (reviewed 17 Aug 2026): https://taxsummaries.pwc.com/egypt/corporate/other-taxes
- PwC Egypt – Withholding taxes (reviewed 17 Aug 2026): https://taxsummaries.pwc.com/egypt/corporate/withholding-taxes
- Deloitte – UAE–Egypt treaty update (Mar 2022): https://www.deloitte.com/middle-east/en/services/tax/perspectives/update-on-the-new-uae-and-egypt-tax-treaty.html
- Andersen Egypt – Tax rules for digital services (Nov 2025): https://eg.andersen.com/tax-digital-services-in-egypt/
- Fonoa – Egypt digital services (updated May 2025): https://www.fonoa.com/resources/blog/navigating-new-tax-regulations-for-digital-services-in-egypt
- Global VAT Compliance – Egypt guidance (Apr 2023): https://www.globalvatcompliance.com/globalvatnews/egypt-vat-digital-services/
- LookupTax – Egypt VAT guidelines: https://lookuptax.com/docs/country/egypt-vat-guidelines-indirect-tax
- Global Compliance News – CBE non-resident accounts circular (2 Sep 2024): https://www.globalcompliancenews.com/2024/09/02/egypt-the-central-bank-of-egypt-permits-the-opening-of-non-resident-bank-accounts-to-foreigners/
- Ahram Online – banks ease FX/card limits: https://english.ahram.org.eg/News/551158.aspx
- Lightspark – Egypt instant payments (IPN/InstaPay): https://www.lightspark.com/knowledge/egypt-instant-payments
- Paymob Odoo docs / merchant requirements: https://www.odoo.com/documentation/19.0/applications/finance/payment_providers/paymob.html
