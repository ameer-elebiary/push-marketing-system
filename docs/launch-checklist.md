# Launch checklist — mrkd first production deploy

Do these in order. The full commands are in `docs/deploy-runbook.md`.

- **[OWNER]** only you can do it: a login, a secret, a legal choice, a go-ahead.
- **[OWNER + code]** you choose the value. Then it is a one-line change in the repo.
- **[DONE]** already done in the repo. Nothing to do.

Last checked: 2026-09-30.

## 1. Domain and DNS (Cloudflare)

1. **[DONE]** `wrangler.jsonc` routes the Worker to `mrkd.pushholding.com` as a custom domain.
   Cloudflare makes the DNS record and the certificate at deploy time.
2. **[OWNER]** Check that the `pushholding.com` zone is on the **same** Cloudflare account you log in with (`npx wrangler whoami`).
3. **[OWNER]** Check that no DNS record called `mrkd` exists yet. An old record blocks the custom domain.
4. **[OWNER + code]** After the domain serves (step 9), turn off the `workers.dev` address: add `"workers_dev": false` to `wrangler.jsonc` and deploy again.

## 2. Email sending domain (Resend)

Now `EMAIL_FROM` is `onboarding@resend.dev`. Resend only delivers that sender to you.
**Real users get no signup, verify, reset, or invite emails until this is done.**

1. **[OWNER]** In Resend, add a domain. Suggested: `mrkd.pushholding.com`.
2. **[OWNER]** Copy the records Resend shows into Cloudflare DNS. Set them as "DNS only" (grey cloud):
   - SPF: `TXT` on `send.mrkd` (`v=spf1 include:amazonses.com ~all`) and the `MX` on `send.mrkd`.
   - DKIM: `TXT` on `resend._domainkey.mrkd`.
   - DMARC: `TXT` on `_dmarc.pushholding.com`. Check first: if one exists, keep it; never add a second.
     If none exists, start with `v=DMARC1; p=none; rua=mailto:<your inbox>`. Move to `p=quarantine` after 2 clean weeks.
3. **[OWNER]** Wait until Resend says "Verified".
4. **[OWNER + code]** Set `EMAIL_FROM` in `wrangler.jsonc`, e.g. `mrkd <hello@mrkd.pushholding.com>`.

## 3. Secrets and vars

Set with `npx wrangler secret put NAME`. Run `npx wrangler secret list` first. **Never change `CREDENTIALS_KEY` if it is already set:** saved channel logins would stop decrypting.

| Name | Needed? | Where it comes from |
| --- | --- | --- |
| `CREDENTIALS_KEY` | **Yes** | Make it yourself: `openssl rand -base64 32` |
| `OPERATOR_KEY` | **Yes** (for `/hq`) | Make it yourself: `openssl rand -hex 32`. Keep it in your password manager |
| `ANTHROPIC_API_KEY` | **Yes** | console.anthropic.com, API keys |
| `RESEND_API_KEY` | **Yes** | resend.com, API keys (sending access, this domain only) |
| `BILLING_PROVIDER` | **Yes** to sell | `stripe` or `paddle`. Unset means billing is off |
| `STRIPE_SECRET_KEY` | With Stripe | Stripe, Developers, API keys (`sk_live_...`) |
| `STRIPE_PRICE_STARTER_MONTHLY`, `_ANNUAL`, and the same for `PRO` and `AGENCY` (6) | With Stripe | Stripe, Product catalog, each price (`price_...`) |
| `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO` | Keep if set | Old price ids. They keep old subscribers on their plan |
| `STRIPE_WEBHOOK_SECRET` | With Stripe | Stripe, Webhooks, endpoint `https://mrkd.pushholding.com/api/billing/webhook` (`whsec_...`) |
| `STRIPE_AUTOMATIC_TAX` | Later | `1`, only after Stripe Tax is set up (see `docs/tax-uae-ksa.md`) |
| `PADDLE_API_KEY`, `PADDLE_CLIENT_TOKEN`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_ENV`, 6 × `PADDLE_PRICE_...` | Only with Paddle | Paddle, Developer tools. Webhook URL `https://mrkd.pushholding.com/api/billing/paddle/webhook` |
| `ERROR_WEBHOOK_URL` | Strongly advised | An ntfy topic or a Zapier/Make/n8n catch hook. **Not** a Slack or Discord URL (they reject the JSON, silently) |
| `GEMINI_API_KEY` | Optional | aistudio.google.com. Unset: images use Workers AI |
| `VIDEO_PROVIDER=veo` or `GEMINI_VIDEO_MODEL` | Optional, paid | Turns on Google Veo video on the Gemini key. Needs billing on the key (no free tier). About $0.60 per 6 s video on the default Fast model |
| `SEARCH_API_KEY` | Optional | tavily.com. Unset: research has no web search |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | Optional | linkedin.com/developers app. Redirect `https://mrkd.pushholding.com/api/connections/linkedin/callback` |
| `META_APP_ID`, `META_APP_SECRET` | Optional, after Meta App Review | developers.facebook.com app (see `docs/meta-setup.md`). Redirect `https://mrkd.pushholding.com/api/connections/meta/callback`. Unset: Facebook and Instagram stay hand-posted |
| `META_CONFIG_ID` | Optional | Facebook Login for Business, Configurations |
| `HF_API_KEY`, `HF_API_SECRET` | Optional | Higgsfield dashboard (both or neither) |
| `SCROLL_ADMIN_KEY` | Optional | The admin key of your `scroll-feed` Worker |
| `TYPESAFE_API_KEY` | Optional | Your TypeSafe AI (Jev) key |
| `SELF_HOSTED_TOKEN` | Only with `IMAGE_ENDPOINT` / `VIDEO_ENDPOINT` | Your own model server |

Plain vars live in `wrangler.jsonc`. A deploy **replaces** dashboard vars, so a var set only in the dashboard is lost.

- **[DONE]** `APP_ORIGIN`, `ANTHROPIC_MODEL`, `WORKERS_AI_MODEL`, `WORKERS_AI_IMAGE_MODEL`, `GEMINI_IMAGE_MODEL`.
- **[OWNER + code]** `SECURITY_CONTACT`: the address for security reports, e.g. `security@pushholding.com`. Add it to `vars`. Then `/.well-known/security.txt` goes live. Someone must read that inbox.
- **[OWNER]** Dashboard, `push-marketing-system`, Settings: write down any plain var that is not in `wrangler.jsonc`.

## 4. Legal text and footer

**[OWNER + code]** In `src/brand/identity.ts`, fill `CONTACT_EMAIL`, `REGISTERED_ADDRESS`, `JURISDICTION`
(and check `LEGAL_NAME`, now "PUSH Holding"). These fill `[CONTACT EMAIL]`, `[REGISTERED ADDRESS]`,
`[JURISDICTION]` in the footer, Terms, Privacy and DPA. Until they are filled, the footer hides those rows (so visitors see no brackets); the legal pages still show them.

**[OWNER + code]** These are written straight into `src/ui/legal.tsx` and do not fill from `identity.ts`:
`[EFFECTIVE DATE]`, `[LIABILITY CAP PERIOD]`, `[AI PROVIDER]` (Anthropic; add Google and Cloudflare if you use their models), `[DPO CONTACT]` (3 places).

**[OWNER]** Have a lawyer read `/terms`, `/privacy`, `/dpa`. The yellow "DRAFT — template only" box shows on every legal page
until someone removes it from the code. Remove it only after the lawyer says yes.

## 5. Before the deploy

1. **[DONE]** The pending migrations 0002 to 0026 were rehearsed on local copies: all pass, data correct, and running them a second time changes nothing. See the runbook table. 0027 and 0028 (one added column each) came later; all 28 files apply cleanly on a fresh database (2026-10-01). 27 files are pending in total.
2. **[OWNER]** Check the cron schedule in the dashboard matches `wrangler.jsonc` (`*/5 * * * *`, `0 8 * * 1`, `0 9 * * 0-5`, all UTC). The 5-minute one is a guess.
3. **[OWNER]** Pick a quiet hour. Logins are down for about a minute.
4. **[OWNER]** Backup: runbook step 5. Write down the time-travel bookmark. Export to `~/pms-backups` (not git, not OneDrive). Restore it into a local test copy. **Stop** if the restore fails.
5. **[OWNER]** Runbook steps 6, 6b and 7: read the live history, run the 0010 checks, mark 0001 applied.

## 6. Migrate, then deploy (one line)

**[OWNER]** Never deploy first.

```sh
npx wrangler d1 migrations apply pms-dev --remote && npx wrangler deploy
```

Then runbook step 11: the database checks and the **second backup**.

## 7. Smoke tests (right after)

`B=https://mrkd.pushholding.com`

1. These answer 200: `/`, `/pricing`, `/legal`, `/terms`, `/privacy`, `/dpa`, `/login`, `/health` (`{"ok":true}`), `/api/plans`.
2. A wrong password on `POST /auth/login` gives **401, not 500**. A 500 means the code and database do not match.
3. **[OWNER]** Log in as yourself. `/api/me` shows your account and the right role.
4. **[OWNER]** Sign up with a new email you own. The verify email arrives from your domain (not spam). The link works.
5. **[OWNER]** "Forgot password" email arrives. The reset works.
6. **[OWNER]** Invite a teammate. The invite email arrives. They can join.
7. **[OWNER]** Make a brand, write a post, schedule it 10 minutes ahead on Bluesky or Mastodon. It goes out.
8. **[OWNER]** Make a client review link. Open `/c/<token>` in a private window. Say "looks good". The team sees it.
9. **[OWNER]** Turn on a link-in-bio page. `/b/<slug>` opens.
10. **[OWNER]** Billing: buy the cheapest plan with a real card, then refund it. The plan changes in the app. In Stripe, the webhook delivery shows 200.
11. `/.well-known/security.txt` answers 200 if `SECURITY_CONTACT` is set, 404 if not.
12. **[OWNER]** Open `/hq` and enter `OPERATOR_KEY`. The page loads.

## 8. Rollback

- **First choice: fix forward.** Fix the code, test, `npx wrangler deploy`.
- **Never** run `npx wrangler rollback` alone. The old code cannot run on the new database.
- Full rollback: runbook "Rollback B". It puts 0010 back, turns `agency` plans back into `pro`, then rolls the code back. Rehearsed locally.
- Last resort: runbook "Rollback C". Restore from the step 5 bookmark. You lose every write since the backup.

## 9. First 48 hours

- **`/hq`** (with `OPERATOR_KEY`), at +1 h, +6 h, then morning and evening:
  - Errors list: nothing new that repeats.
  - Cron heartbeats: `auto-publish`, `recurring-generations`, `metrics-sync`, `notification-prune`, `results-nudge`,
    and both digest drains show a time within the last 20 minutes.
    `approval-digest` shows after the next weekday 09:00 UTC. `weekly-digest` and `media-sweep` show after Monday 08:00 UTC.
- **Error webhook**: send one test on day 1 so you know alerts reach you.
  Without it, errors only land in `/hq` and `npx wrangler tail`.
- **Resend**: bounces and spam complaints near 0. Emails are not landing in spam.
- **Stripe or Paddle**: every webhook delivery is 200. Plans in the app match what people paid.
- **Cloudflare dashboard**: Worker errors and CPU time; D1 read/write counts.
- **End of day 2** **[OWNER]**: take one more export backup. Then turn off `workers.dev` (section 1, item 4).

## 10. Keeping things in step (after launch)

- After editing any file in `docs/help`, run `node tools/gen-help.mjs` and commit `src/help/content.ts` with it. The tests fail until you do.
- Arabic marketing copy lives in `src/ui/landing-copy.tsx` (source text in `docs/landing-ar.md`). Plan prices and limits are never typed into it: they come from `src/billing/plans.ts`.
- The local dev database has a few throwaway test accounts (`@example.test`). They never reach live.
