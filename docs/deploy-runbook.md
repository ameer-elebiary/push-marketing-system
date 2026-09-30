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

"Additive" assumes the old bundle never does `INSERT INTO t VALUES (...)`
without a column list. We cannot read the old bundle to prove that.

The new code reads the columns from 0002-0025. So all of them must be applied
before the new code goes live. **Never deploy first**: code that runs before its
migrations fails on every page that reads a missing column. Always migrations,
then deploy, and 0010 must go live together with the new code.
The plan: apply everything, then deploy in the same minute.

All of this was rehearsed on throwaway local databases (wrangler 3.114.17):
0001-0012 apply clean, `quick_check` ok, `foreign_key_check` empty, a second
apply says "No migrations to apply!", and 0010 copies every user's role into
`memberships` correctly.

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
   `wrangler.jsonc` (`*/5 * * * *`, `0 8 * * 1`, `0 9 * * 1-5`). The 5-minute one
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

## 6. Read the live migration history (read-only) **[OWNER]**

```sh
npx wrangler d1 migrations list pms-dev --remote
npx wrangler d1 execute pms-dev --remote --command "SELECT id, name, applied_at FROM d1_migrations ORDER BY id"
```

Then check which new columns already exist. This prints 0 or 1 per migration:

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT (SELECT instr(sql,'image_alt')>0 FROM sqlite_master WHERE name='posts') AS m0002, (SELECT instr(sql,'utm_enabled')>0 FROM sqlite_master WHERE name='settings') AS m0003, (SELECT instr(sql,'weekly_digest')>0 FROM sqlite_master WHERE name='notify_prefs') AS m0004, (SELECT instr(sql,'calendar_token')>0 FROM sqlite_master WHERE name='settings') AS m0005, (SELECT instr(sql,'video_key')>0 FROM sqlite_master WHERE name='posts') AS m0006, (SELECT COUNT(*) FROM sqlite_master WHERE name='tracked_links') AS m0007, (SELECT instr(sql,'language')>0 FROM sqlite_master WHERE name='brands') AS m0008, (SELECT instr(sql,'external_id')>0 FROM sqlite_master WHERE name='posts') AS m0009, (SELECT COUNT(*) FROM sqlite_master WHERE name='memberships') AS m0010, (SELECT instr(sql,'is_sample')>0 FROM sqlite_master WHERE name='accounts') AS m0011, (SELECT instr(sql,'sample_user_id')>0 FROM sqlite_master WHERE name='accounts') AS m0012, (SELECT instr(sql,'sales_token_hash')>0 FROM sqlite_master WHERE name='settings') AS m0013, (SELECT instr(sql,'currency')>0 FROM sqlite_master WHERE name='settings') AS m0014, (SELECT instr(sql,'sales_signing_secret_enc')>0 FROM sqlite_master WHERE name='settings') AS m0015, (SELECT instr(sql,'source_updated_at')>0 FROM sqlite_master WHERE name='metrics') AS m0016, (SELECT instr(sql,'handoff_notified_at')>0 FROM sqlite_master WHERE name='posts') AS m0017, (SELECT instr(sql,'results_nudged_at')>0 FROM sqlite_master WHERE name='posts') AS m0018, (SELECT instr(sql,'post_reminders')>0 FROM sqlite_master WHERE name='notify_prefs') AS m0019, (SELECT COUNT(*) FROM sqlite_master WHERE name='idx_posts_handoff_due') AS m0020, (SELECT instr(sql,'bio_slug')>0 FROM sqlite_master WHERE name='brands') AS m0021, (SELECT instr(sql,'bio_on')>0 FROM sqlite_master WHERE name='brands') AS m0022, (SELECT instr(sql,'assignee_id')>0 FROM sqlite_master WHERE name='posts') AS m0023, (SELECT COUNT(*) FROM sqlite_master WHERE name='email_verifications') AS m0024, (SELECT COUNT(*) FROM sqlite_master WHERE name='client_review_links') AS m0025"
```

What you should see, and what to do:

| You see | Do |
| --- | --- |
| Old names in `d1_migrations`, none of ours. All probe values 0. | Expected. Go on. |
| `0001_init.sql` already in `d1_migrations`. All probe values 0. | Skip step 7. |
| Any probe value is 1 | **STOP.** Some migrations ran outside the tracker. Do not guess. |
| Any of `0002_*`..`0025_*` already in `d1_migrations` | **STOP.** Unknown history. |

If you skip step 7 when it is needed, the apply fails like this (rehearsed):
`Migration 0001_init.sql failed ... table accounts already exists at offset 13: SQLITE_ERROR`,
and 0002 onward never run.

## 6b. 0010 preflight and rehearsal **[OWNER]**

Do the README section "Migration 0010 (memberships) — before applying" now:
the copy-of-production rehearsal (`pms-rehearsal`) and the four read-only
preflight queries. STOP unless every answer is as the README says. The only
difference: in this deploy 0002-0025 are all pending, not only 0010.

## 7. Mark 0001 as applied **[OWNER go-ahead]**

This is the first write to live. It only adds one row to the tracker.

```sh
npx wrangler d1 execute pms-dev --remote --command "INSERT INTO d1_migrations (name) SELECT '0001_init.sql' WHERE NOT EXISTS (SELECT 1 FROM d1_migrations WHERE name = '0001_init.sql')"
```

Verify:

```sh
npx wrangler d1 execute pms-dev --remote --command "SELECT id, name, applied_at FROM d1_migrations WHERE name = '0001_init.sql'"
npx wrangler d1 migrations list pms-dev --remote   # must list exactly 0002..0025 (24 files)
```

STOP if the list shows 0001 or is not exactly those 11.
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
| `STRIPE_SECRET_KEY` | secret | Required for billing | Checkout answers 503 "billing not configured yet" |
| `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO` | secret | Required for billing | Checkout answers 503 |
| `STRIPE_WEBHOOK_SECRET` | secret | Required for billing | Webhook answers 503; plans never update |
| `GEMINI_API_KEY` | secret | Optional | Images use Workers AI |
| `SEARCH_API_KEY` | secret | Optional (Tavily) | Research has no web search |
| `HF_API_KEY`, `HF_API_SECRET` | secret | Optional (both or neither) | No Higgsfield video |
| `SCROLL_ADMIN_KEY` | secret | Optional | Operator console shows no Scroll ROI |
| `ERROR_WEBHOOK_URL` | secret | Optional | Errors are only logged |
| `TYPESAFE_API_KEY` | secret | Optional | `/api/jev/content-check` answers 503 |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | secret | Optional (both or neither). A LinkedIn app with the "Sign In with LinkedIn using OpenID Connect" and "Share on LinkedIn" products; redirect URL `<APP_ORIGIN>/api/connections/linkedin/callback` | LinkedIn posts are posted by hand; Settings says sign-in is not set up |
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

- If the apply fails: nothing is deployed. The old code still runs. If 0010 was
  not reached, the site is fine; read the error and STOP. If it failed inside
  0010, check whether `memberships` exists and `users.role` is gone. D1 has not
  been proven to apply a file atomically. Go to Rollback B.
- If the apply works and the deploy fails: logins are down now. Fix the deploy
  error and run `npx wrangler deploy` again, fast. If you cannot, Rollback B.

## 11. Check the database

```sh
npx wrangler d1 migrations list pms-dev --remote        # "No migrations to apply" / nothing pending
npx wrangler d1 execute pms-dev --remote --command "PRAGMA quick_check"          # ok
npx wrangler d1 execute pms-dev --remote --command "PRAGMA foreign_key_check"    # no rows
npx wrangler d1 execute pms-dev --remote --command "SELECT (SELECT COUNT(*) FROM memberships) = (SELECT COUNT(*) FROM users) AS seats_match"   # 1
```

Re-run the probe from step 6. Every value must now be 1.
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

Leave 0002-0009 and 0011-0025 in place. They only add columns and tables, and
the old code ignores them. Pending invites to new emails must be re-sent.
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
