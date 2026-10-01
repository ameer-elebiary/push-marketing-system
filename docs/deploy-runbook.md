# First deploy runbook

This is for the first deploy of this repo to the live Worker `push-marketing-system`
and the live D1 `pms-dev`. The live Worker runs an older bundle. The live D1 has
an unknown migration history.

Steps marked **[OWNER]** need Ameer: a Cloudflare login, a secret, or a go-ahead.
Do not skip a **STOP** line. Run everything from the repo root.

## What changes in the database

| Migration | What it does | Safe while the old code runs? |
| --- | --- | --- |
| 0001 | Baseline. Stands in for the 30 lost migrations. | Never run it on live. Mark it applied (step 7). |
| 0002 | `posts.image_alt` (nullable) | Yes, additive |
| 0003 | `settings.utm_enabled` (default 0), `settings.utm_medium` | Yes, additive |
| 0004 | `notify_prefs.weekly_digest` (default 1) | Yes, additive |
| 0005 | `settings.calendar_token` + unique index | Yes, additive (all rows start NULL) |
| 0006 | `posts.video_key` | Yes, additive |
| 0007 | `settings.link_tracking` + new table `tracked_links` | Yes, additive |
| 0008 | `brands.language` (default 'en') | Yes, additive |
| 0009 | `posts.external_id`, `posts.metrics_synced_at` + index | Yes, additive |
| 0010 | New `memberships`; renames `users.account_id`; drops `users.role` | **No.** Old code fails closed: logins 500, role checks 403. |
| 0011 | `accounts.is_sample` (default 0) | Yes for old code. New code needs it. |
| 0012 | `accounts.sample_user_id`, `accounts.sample_ready` + unique index | Yes for old code. New code needs it. |
| 0013 | `settings.sales_token_hash` + unique index (sales webhook) | Yes for old code. New code needs it. |
| 0014 | `settings.currency` (default USD) | Yes for old code. New code needs it. |
| 0015 | `settings.sales_signing_secret_enc` (encrypted store signing secret) | Yes for old code. New code needs it. |
| 0016 | `metrics.source_updated_at` (the store's version of a sale) | Yes for old code. New code needs it. |
| 0017 | `posts.handoff_notified_at` (hand-posted channel reminders) | Yes for old code. New code needs it. |
| 0018 | `posts.results_nudged_at` ("How did it do?" reminders) | Yes for old code. New code needs it. |
| 0019 | `notify_prefs.post_reminders` (post reminder emails, default on) | Yes for old code. New code needs it. |
| 0020 | Two partial indexes on `posts` for the reminder sweeps | Yes. Indexes only. |
| 0021 | `brands.bio_slug` + unique index (link-in-bio page) | Yes for old code. New code needs it. |
| 0022 | `brands.bio_on` (turning a bio page off keeps its address) | Yes for old code. New code needs it. |
| 0023 | `posts.assignee_id` (who posts a hand-posted post) | Yes for old code. New code needs it. |
| 0024 | `users.email_verified_at` (existing users set verified) + `email_verifications` table | Yes for old code. New code needs it. |
| 0025 | `client_review_links` + `client_feedback` tables, `post_comments.author_name` (client review link) | Yes for old code. New code needs it. |
| 0026 | Paddle ids + `billing_synced_at` on `accounts`, 2 indexes, `billing_events` + `billing_checkouts` tables. **Changes data:** every `plan = 'pro'` becomes `'agency'` | Mostly. Old code does not know `agency`, so old Pro accounts look wrong until the deploy lands. |
| 0027 | `notify_prefs.decision_emails` (approve/reject emails, on by default) | Yes, additive |
| 0028 | `settings.market` (NULL = follow the currency) | Yes, additive |

"Additive" assumes the old bundle never does `INSERT INTO t VALUES (...)`
without a column list. We cannot read the old bundle to prove that.

The new code reads the columns from 0002-0028. So all of them must be applied
before the new code goes live. **Never deploy first**: code that runs before its
migrations fails on every page that reads a missing column. Always migrations,
then deploy, and 0010 must go live together with the new code.
The plan: apply everything, then deploy in the same minute.

### Rehearsal, 2026-09-30 (wrangler 3.114.17, local only)

Scratch copies only (`--local --persist-to`, fake database id). Start state was
shaped like live: 0001 run as a plain file, 30 old names in `d1_migrations`,
3 accounts, 8 users in all five roles, posts in every status, metrics,
settings, notify_prefs, audit_log (with its triggers), cron heartbeats.

| Check | Result |
| --- | --- |
| Step 6 probe before | all 0 |
| Step 7 (mark 0001) then `migrations list` | 0002..0025 pending, nothing else (0026 came later, see below) |
| Each of 0002..0025 applied one at a time | all PASS |
| 0002..0025 in one `migrations apply` (the real command) | PASS, 6.6 s total locally |
| 0026 applied on top by `migrations apply` | PASS; second apply is a no-op |
| Second `migrations apply` | "No migrations to apply!" |
| Row counts of the 25 old tables | unchanged |
| `PRAGMA quick_check` / `foreign_key_check` | ok / no rows |
| `PRAGMA integrity_check` | blocked by local D1 too (SQLITE_AUTH); ok via sqlite3 on the file |
| Step 6 probe after | all 1 |
| 0010 | 8 seats for 8 users, same role, account and time; `users` has no `role`, has `default_account_id` |
| 0022 | `bio_on` = 0 for all (no slugs yet on live). With a slug set it gives 1 |
| 0024 | every user `email_verified_at = created_at` |
| 0026 | `pro` -> `agency`; `starter` and `free` untouched |
| Step 5 backup: `d1 export` then restore into a fresh local DB | identical dump: 58 schema objects, triggers, `sqlite_sequence` |
| 0010 with a bad role (`superadmin`) | fails with the CHECK error. 0002-0009 stay applied. 0010 left **nothing** behind (no `memberships`, `users` unchanged). Fix the row, run apply again: all PASS |
| 0010 with a user whose account is gone | same, with `FOREIGN KEY constraint failed` |
| Old orphan rows elsewhere (session of a deleted user, metric of a deleted post) | do not block any migration, but show up in `foreign_key_check` after. Hence the baseline in step 6 |
| Rollback B (`down-0010`) after 0002-0025 | runs clean; home roles back in `users.role`; a session in a second account is deleted; re-applying 0010 afterwards works |
| Size test: 300k posts, 1M metrics, 10k users (sqlite3, FKs on) | slowest files 0009 (0.9 s) and 0020 (0.7 s), both index builds; 0010 0.14 s; 0026 0.06 s; the rest under 0.1 s. D1 stops a query at 30 s |

Not proven, because it needs live D1: whether a failed file rolls back whole
on remote D1 too. Locally it did (wrangler runs a file as one batch). Remotely
wrangler sends the file as one `/query` call. Treat the step 9-10 advice as
the plan either way.

wrangler 3.114.17 warns that it is out of date. Deploy with the same version the
rehearsal used; do not upgrade wrangler on deploy day.

## 1. Go-ahead **[OWNER]**

Pick a quiet time. Logins break for the minute between step 9 and the end of
step 10. Say "go" before step 7. Steps 1-6 change nothing on live, except that
`migrations list` creates an empty `d1_migrations` table if none exists.

## 2. Pre-checks (local, no Cloudflare needed)

```sh
git status --short                        # must print nothing. STOP if it does.
git log -1 --oneline                      # write this down: it is what you deploy
npx vitest run --exclude '.claude/**'     # must pass. STOP on any failure.
npx tsc --noEmit                          # must print nothing. STOP on any error.
npx wrangler deploy --dry-run --outdir /tmp/pms-build   # proves it builds before you touch the DB
```

## 3. Log in **[OWNER]**

```sh
unset CLOUDFLARE_API_TOKEN     # the token in ~/.zshrc is dead
npx wrangler login
npx wrangler whoami            # must show the account that owns pushholding.com
```

## 4. Check config against live **[OWNER]**

1. Cron: the dashboard's Triggers tab for `push-marketing-system` must match
   `wrangler.jsonc` (`*/5 * * * *`, `0 8 * * 1`, `0 9 * * 0-5`). The 5-minute one
   is a guess. STOP and fix `wrangler.jsonc` if it differs.
2. Plain vars: `wrangler deploy` replaces dashboard vars with the ones in
   `wrangler.jsonc`. Note any plain var in the dashboard that is not in the file.
   Add it to the file first, or it is lost.
3. `SECURITY_CONTACT` is a plain var for the same reason. To publish
   `/.well-known/security.txt`, add it to `vars` in `wrangler.jsonc` before
   deploying. Unset, that route 404s. That is fine.
4. `EMAIL_FROM` is `onboarding@resend.dev`. Resend only delivers that sender to
   the Resend account owner. Real users get no email until it is a verified domain.

## 5. Back up the live D1 **[OWNER]**

Keep the backup out of git and out of OneDrive. It holds emails and password hashes.

```sh
mkdir -p ~/pms-backups && chmod 700 ~/pms-backups
npx wrangler d1 time-travel info pms-dev           # write down the bookmark it prints
npx wrangler d1 export pms-dev --remote --output ~/pms-backups/pre-deploy-$(date +%Y%m%d-%H%M).sql
chmod 600 ~/pms-backups/*.sql
```

The export blocks other queries while it runs. It is small, so a few seconds.

Prove the backup restores, into a throwaway local copy:

```sh
F=$(ls -t ~/pms-backups/pre-deploy-*.sql | head -1)
npx wrangler d1 execute pms-dev --local --persist-to /tmp/pms-restore-test --file "$F"
npx wrangler d1 execute pms-dev --local --persist-to /tmp/pms-restore-test \
  --command "SELECT (SELECT COUNT(*) FROM users) users, (SELECT COUNT(*) FROM accounts) accounts"
```

STOP if the restore fails or the counts are 0. Delete `/tmp/pms-restore-test` after.
The folder must not exist before the restore: a second restore into the same
folder fails with "table accounts already exists".
Rehearsed 2026-09-30: export, then restore into a fresh local DB, gave an
identical dump (schema, triggers, `d1_migrations`, `sqlite_sequence`).

## 6. Read the live migration history (read-only) **[OWNER]**

```sh
npx wrangler d1 migrations list pms-dev --remote
npx wrangler d1 execute pms-dev --remote --command "SELECT id, name, applied_at FROM d1_migrations ORDER BY id"
```

Then check which new columns already exist. This prints 0 or 1 per migration:

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT (SELECT instr(sql,'image_alt')>0 FROM sqlite_master WHERE name='posts') AS m0002, (SELECT instr(sql,'utm_enabled')>0 FROM sqlite_master WHERE name='settings') AS m0003, (SELECT instr(sql,'weekly_digest')>0 FROM sqlite_master WHERE name='notify_prefs') AS m0004, (SELECT instr(sql,'calendar_token')>0 FROM sqlite_master WHERE name='settings') AS m0005, (SELECT instr(sql,'video_key')>0 FROM sqlite_master WHERE name='posts') AS m0006, (SELECT COUNT(*) FROM sqlite_master WHERE name='tracked_links') AS m0007, (SELECT instr(sql,'language')>0 FROM sqlite_master WHERE name='brands') AS m0008, (SELECT instr(sql,'external_id')>0 FROM sqlite_master WHERE name='posts') AS m0009, (SELECT COUNT(*) FROM sqlite_master WHERE name='memberships') AS m0010, (SELECT instr(sql,'is_sample')>0 FROM sqlite_master WHERE name='accounts') AS m0011, (SELECT instr(sql,'sample_user_id')>0 FROM sqlite_master WHERE name='accounts') AS m0012, (SELECT instr(sql,'sales_token_hash')>0 FROM sqlite_master WHERE name='settings') AS m0013, (SELECT instr(sql,'currency')>0 FROM sqlite_master WHERE name='settings') AS m0014, (SELECT instr(sql,'sales_signing_secret_enc')>0 FROM sqlite_master WHERE name='settings') AS m0015, (SELECT instr(sql,'source_updated_at')>0 FROM sqlite_master WHERE name='metrics') AS m0016, (SELECT instr(sql,'handoff_notified_at')>0 FROM sqlite_master WHERE name='posts') AS m0017, (SELECT instr(sql,'results_nudged_at')>0 FROM sqlite_master WHERE name='posts') AS m0018, (SELECT instr(sql,'post_reminders')>0 FROM sqlite_master WHERE name='notify_prefs') AS m0019, (SELECT COUNT(*) FROM sqlite_master WHERE name='idx_posts_handoff_due') AS m0020, (SELECT instr(sql,'bio_slug')>0 FROM sqlite_master WHERE name='brands') AS m0021, (SELECT instr(sql,'bio_on')>0 FROM sqlite_master WHERE name='brands') AS m0022, (SELECT instr(sql,'assignee_id')>0 FROM sqlite_master WHERE name='posts') AS m0023, (SELECT COUNT(*) FROM sqlite_master WHERE name='email_verifications') AS m0024, (SELECT COUNT(*) FROM sqlite_master WHERE name='client_review_links') AS m0025, (SELECT COUNT(*) FROM sqlite_master WHERE name='billing_events') AS m0026, (SELECT instr(sql,'decision_emails')>0 FROM sqlite_master WHERE name='notify_prefs') AS m0027, (SELECT instr(sql,'market TEXT')>0 FROM sqlite_master WHERE name='settings') AS m0028"
```

Write down the orphan rows that exist **today**. Step 11 compares against this.
Old orphans do not block the migrations (rehearsed), except in `users` (0010 preflight):

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT \"table\", parent, COUNT(*) AS n FROM pragma_foreign_key_check GROUP BY 1, 2"
npx wrangler d1 execute pms-dev --remote --command "SELECT plan, COUNT(*) FROM accounts GROUP BY plan"   # 0026 turns every 'pro' into 'agency'
```

What you should see, and what to do:

| You see | Do |
| --- | --- |
| Old names in `d1_migrations`, none of ours. All probe values 0. | Expected. Go on. |
| `0001_init.sql` already in `d1_migrations`. All probe values 0. | Skip step 7. |
| Any probe value is 1 | **STOP.** Some migrations ran outside the tracker. Do not guess. |
| Any of `0002_*`..`0028_*` already in `d1_migrations` | **STOP.** Unknown history. |
| A plan other than `free`, `starter`, `pro` | **STOP.** 0026 only maps `pro`. Find out what the other value means first. |

If you skip step 7 when it is needed, the apply fails like this (rehearsed):
`Migration 0001_init.sql failed ... table accounts already exists at offset 13: SQLITE_ERROR`,
and 0002 onward never run.

## 6b. 0010 preflight and rehearsal **[OWNER]**

Do the README section "Migration 0010 (memberships) — before applying" now:
the copy-of-production rehearsal (`pms-rehearsal`) and the four read-only
preflight queries. STOP unless every answer is as the README says. The only
difference: in this deploy 0002-0028 are all pending, not only 0010.
The role and orphan-user queries matter most: the rehearsal shows each one
makes 0010 fail (see the table above).

## 7. Mark 0001 as applied **[OWNER go-ahead]**

This is the first write to live. It only adds one row to the tracker.

```sh
npx wrangler d1 execute pms-dev --remote --command "INSERT INTO d1_migrations (name) SELECT '0001_init.sql' WHERE NOT EXISTS (SELECT 1 FROM d1_migrations WHERE name = '0001_init.sql')"
```

Verify:

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT id, name, applied_at FROM d1_migrations WHERE name = '0001_init.sql'"
npx wrangler d1 migrations list pms-dev --remote   # must list exactly 0002..0028 (27 files)
```

STOP if the list shows 0001 or is not exactly those 27. The list is not
printed in number order (rehearsed). That is only display: `apply` sorts by
number.
Undo if needed: `DELETE FROM d1_migrations WHERE name = '0001_init.sql'`.

## 8. Secrets **[OWNER]**

See what is already set:

```sh
npx wrangler secret list
```

Add only the missing ones with `npx wrangler secret put NAME`. Each put makes a
new live version of the old code; it ignores names it does not know.
Do not change a secret that is already set unless you mean to.

| Name | Type | Needed? | If unset |
| --- | --- | --- | --- |
| `CREDENTIALS_KEY` | secret | **Required** | Channel credentials cannot be stored; digests go out with no unsubscribe link |
| `ANTHROPIC_API_KEY` | secret | **Required** for Claude text | Text falls back to Workers AI |
| `RESEND_API_KEY` | secret | **Required** for email | Email is skipped silently (resets, invites, digests) |
| `OPERATOR_KEY` | secret | **Required** for `/hq` | `/hq` and `/api/hq/*` answer 503 |
| `BILLING_PROVIDER` | secret (`stripe` or `paddle`) | **Required** for billing, new since 0026 | Billing is off even with Stripe keys set: "billing isn't turned on" |
| `STRIPE_SECRET_KEY` | secret | Required for Stripe billing | Billing is off |
| `STRIPE_PRICE_<PLAN>_<MONTHLY\|ANNUAL>` for `STARTER`, `PRO`, `AGENCY` (6 names) | secret | Required for each plan you sell | That plan cannot be bought |
| `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO` | secret | Keep if already set. Old price ids: old Starter -> starter, old $99 Pro -> agency | Old subscribers' webhooks no longer map to a plan |
| `STRIPE_WEBHOOK_SECRET` | secret | Required for Stripe billing | Webhook answers 503; plans never update |
| `STRIPE_AUTOMATIC_TAX` | secret (`1`) | Optional. Only after Stripe Tax is set up | No tax in checkout. Set without Stripe Tax: checkout fails |
| `PADDLE_API_KEY`, `PADDLE_CLIENT_TOKEN`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_ENV`, `PADDLE_PRICE_<PLAN>_<INTERVAL>` (6) | secret | Only with `BILLING_PROVIDER=paddle` | Paddle is off |
| `GEMINI_API_KEY` | secret | Optional | Images use Workers AI |
| `VIDEO_PROVIDER` (`veo`), `GEMINI_VIDEO_MODEL` | var | Optional. Either one turns on Google Veo video with `GEMINI_API_KEY`. **Paid**, no free tier: Fast is about $0.10 a second at 720p (a 6 s video is about $0.60). Default model `veo-3.1-fast-generate-preview`; `veo-3.1-lite-generate-preview` is half the price. Tried after `VIDEO_ENDPOINT` and Higgsfield | No Veo video. A Gemini key alone never starts video billing |
| `SEARCH_API_KEY` | secret | Optional (Tavily) | Research has no web search |
| `HF_API_KEY`, `HF_API_SECRET` | secret | Optional (both or neither) | No Higgsfield video |
| `SCROLL_ADMIN_KEY` | secret | Optional | Operator console shows no Scroll ROI |
| `ERROR_WEBHOOK_URL` | secret | Optional. Gets raw JSON (`source`, `message`, `stack`, `severity`...), no `text` field: a Slack or Discord webhook URL rejects it, and the failure is silent. Use a receiver that takes any JSON (ntfy topic, Zapier/Make/n8n catch hook) | Errors are only logged |
| `TYPESAFE_API_KEY` | secret | Optional | `/api/jev/content-check` answers 503 |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | secret | Optional (both or neither). A LinkedIn app with the "Sign In with LinkedIn using OpenID Connect" and "Share on LinkedIn" products; redirect URL `<APP_ORIGIN>/api/connections/linkedin/callback` | LinkedIn posts are posted by hand; Settings says sign-in is not set up |
| `META_APP_ID`, `META_APP_SECRET` | secret | Optional (both or neither). A Meta Business app that passed App Review for the permissions in `docs/meta-setup.md`; redirect URL `<APP_ORIGIN>/api/connections/meta/callback`. Needs `CREDENTIALS_KEY` | Facebook and Instagram are posted by hand; no Facebook card in Settings |
| `META_CONFIG_ID` | secret | Optional. A Facebook Login for Business configuration id | The login asks with the plain scope list |
| `SELF_HOSTED_TOKEN` | secret | Only with `IMAGE_ENDPOINT` / `VIDEO_ENDPOINT` | Self-hosted model calls are unauthenticated |
| `SECURITY_CONTACT` | var (in `wrangler.jsonc`) | Optional | `/.well-known/security.txt` 404s |
| `IMAGE_ENDPOINT`, `VIDEO_ENDPOINT` | var (commented out) | Optional | Hosted models are used |

Already in `wrangler.jsonc` `vars`: `APP_ORIGIN`, `ANTHROPIC_MODEL`,
`WORKERS_AI_MODEL`, `WORKERS_AI_IMAGE_MODEL`, `GEMINI_IMAGE_MODEL`, `EMAIL_FROM`.
Bindings (from `wrangler.jsonc`, no action): `DB`, `MEDIA`, `RL`, `AI`, `SCROLL`.

## 9-10. Apply migrations, then deploy at once **[OWNER go-ahead]**

Run as one line so the deploy follows the migrations with no gap.
`migrations apply` asks "Ok to proceed?" — answer yes.

```sh
npx wrangler d1 migrations apply pms-dev --remote && npx wrangler deploy
```

- If the apply fails: nothing is deployed. The old code still runs. Files before
  the failed one stay applied; the ones after it never run. If 0010 was
  not reached, the site is fine; read the error and STOP. If it failed inside
  0010, check whether `memberships` exists and `users.role` is gone:
  - Neither changed (what the local rehearsal showed): the site is fine on the
    old code. Fix the bad row the error names (a role outside the five, or a
    user whose account is gone), then run step 9-10 again.
  - Half changed: D1 has not been proven to apply a file atomically. Go to Rollback B.
- Do not re-run a migration file by hand with `d1 execute`. Only 0020 and 0021
  use `IF NOT EXISTS`. The others fail on the second run ("duplicate column").
- If the apply works and the deploy fails: logins are down now. Fix the deploy
  error and run `npx wrangler deploy` again, fast. If you cannot, Rollback B.

## 11. Check the database

```sh
npx wrangler d1 migrations list pms-dev --remote        # "No migrations to apply" / nothing pending
npx wrangler d1 execute pms-dev --remote --command "PRAGMA quick_check"          # ok
npx wrangler d1 execute pms-dev --remote --command "SELECT \"table\", parent, COUNT(*) AS n FROM pragma_foreign_key_check GROUP BY 1, 2"   # same as step 6, nothing new
npx wrangler d1 execute pms-dev --remote --command "SELECT (SELECT COUNT(*) FROM memberships) = (SELECT COUNT(*) FROM users) AS seats_match"   # 1
npx wrangler d1 execute pms-dev --remote --command "SELECT plan, COUNT(*) FROM accounts GROUP BY plan"   # step 6 numbers, with 'pro' now under 'agency'
npx wrangler d1 execute pms-dev --remote --command "SELECT COUNT(*) FROM users WHERE email_verified_at IS NULL"   # 0 right after the apply (new signups start NULL)
```

Re-run the probe from step 6. Every value must now be 1.

Close the 0026 gap. Between the migration and the deploy, old code could still
write `pro` for a legacy $99 payer, and `pro` now means the smaller new plan.
New code always sets `billing_synced_at`, so only rows the old code touched match:

```sh
npx wrangler d1 execute pms-dev --remote --command "UPDATE accounts SET plan = 'agency' WHERE plan = 'pro' AND billing_synced_at IS NULL"   # usually 0 rows
```

Take the second backup now, so there is a clean copy of the new schema:

```sh
npx wrangler d1 time-travel info pms-dev           # write down this bookmark too
npx wrangler d1 export pms-dev --remote --output ~/pms-backups/post-deploy-$(date +%Y%m%d-%H%M).sql
chmod 600 ~/pms-backups/*.sql
```
(`PRAGMA integrity_check` is blocked on D1 — SQLITE_AUTH. `quick_check` is the one to use.)

## 12. Smoke tests

```sh
B=https://mrkd.pushholding.com     # if the domain is not serving yet, use the workers.dev URL
for p in / /pricing /legal /terms /privacy /dpa /login /health /api/plans; do
  printf '%-10s %s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code}' "$B$p")"
done                                                   # all 200
curl -s "$B/api/plans"                                 # JSON with a "plans" list
curl -s -o /dev/null -w '%{http_code}\n' "$B/.well-known/security.txt"   # 404 unless SECURITY_CONTACT is set
```

Login with a wrong password. It must be **401, not 500**. A 500 means the code
and schema do not match:

```sh
curl -s -w ' %{http_code}\n' -X POST "$B/auth/login" -H 'content-type: application/json' \
  -d '{"email":"nobody@example.com","password":"wrong-password-123"}'
```

Real login **[OWNER]** (a real account; keep the password out of shell history):

```sh
read -s PW; curl -s -c /tmp/pms.jar -X POST "$B/auth/login" -H 'content-type: application/json' \
  -d "{\"email\":\"you@example.com\",\"password\":\"$PW\"}"; echo
curl -s -b /tmp/pms.jar "$B/api/me"; echo; rm -f /tmp/pms.jar; unset PW
```

Expect `{"ok":true}`, then your user and account with the right role.

Cron: you cannot trigger it by hand on live. Wait 5-10 minutes, then:

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT job, datetime(last_success_at/1000,'unixepoch') AS last_ok FROM cron_heartbeats ORDER BY last_success_at DESC"
```

`auto-publish`, `notification-prune` and `metrics-sync` must show a time after the
deploy. Or watch it live with `npx wrangler tail`. With `OPERATOR_KEY` set:
`curl -s -H "x-operator-key: $KEY" "$B/api/hq/health"`.

## Rollback

`npx wrangler rollback` alone is **not** a rollback here. The old code cannot run
on the post-0010 schema. Pick one:

**A. Fix forward (first choice).** The bug is in code, the data is fine.
Fix, test, `npx wrangler deploy`.

**B. Full rollback, keep new data.** Follow the README "Rolling 0010 back":

```sh
node tools/purge-invites.mjs                    # try with --local first
npx wrangler d1 execute pms-dev --remote --file=tools/down-0010_memberships.sql
npx wrangler d1 execute pms-dev --remote --command "DELETE FROM d1_migrations WHERE name = '0010_memberships.sql'"
npx wrangler deployments list                   # find the version before this deploy
npx wrangler rollback <that-version-id> --message "roll back first deploy"
```

Leave 0002-0009 and 0011-0028 in place. They only add columns and tables, and
the old code ignores them. Pending invites to new emails must be re-sent.
One exception: 0026 renamed the plan `pro` to `agency`, which the old code does
not know. Put it back before the old code runs:
`UPDATE accounts SET plan = 'pro' WHERE plan = 'agency'`. (Anyone who bought
the new Pro after the deploy then reads as the old Pro. Check
`SELECT plan, COUNT(*) FROM accounts GROUP BY plan` first.)
When 0010 is applied again later, it only rebuilds each person's home seat.
Extra seats wait in `memberships_0010_backup` and must be copied back by hand.
Rehearsed 2026-09-30 on the 0002-0025 schema: the down script runs clean.
(0026 touches no table the down script uses.)
Check the cron triggers in the dashboard afterwards; they may not roll back
with the code.

**C. Restore the database (last resort).** Loses every write since step 5:
signups, posts, billing changes.

```sh
npx wrangler d1 time-travel restore pms-dev --bookmark=<bookmark from step 5>
npx wrangler rollback <version-id from step B>
```

This also restores `d1_migrations`, so the tracker matches the schema again.
The `.sql` export from step 5 is the backup if time travel is not available.
