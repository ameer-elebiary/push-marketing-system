# mrkd

**mrkd** — your marketing department, as software.
Built by PUSH Digital + PUSH Design, part of [PUSH Holding](https://pushholding.com).

Multi-tenant AI marketing platform on Cloudflare Workers. Brands, campaigns,
AI post generation, approvals, scheduling, research, ROI reporting, Stripe
billing. Hono + D1 + R2 + Workers AI, server-rendered.

Live: https://push-marketing-system.primeunityholding.workers.dev

## This repo was recovered, not found

The original source was lost — nothing on any machine, nothing on GitHub. On
2026-09-05 the deployed Worker was pulled from Cloudflare and reconstructed
back into this tree by `tools/reconstruct.py`.

The deployed artifact is an esbuild bundle: one flat file, all 98 modules in
one scope, `node_modules` inlined. The reconstruction undoes that — module
boundaries back into real ESM imports/exports, esbuild's `__name` helpers
removed, its collision renames (`title2`, `form2`) undone.

**It is verified against the deployed artifact snapshot.** `tools/parity.py`
rebuilds this tree and compares it module by module against the bundle that was
pulled from Cloudflare on 2026-09-05 (`recovered/worker-bundle.js`): **61 of
98 normalise byte-identical**, and the other **37 differ** — a mix of the
rebuilt tree being newer than the deployed snapshot (e.g. `brand/assets.ts` now
carries logo data the deployed bundle did not have, `ui/pages.tsx` has more
`${PRODUCT_NAME}` references), esbuild naming/normalisation artifacts the
checker cannot fully undo, and a handful of genuine content additions. The
tree is self-consistent — `npm run check` (typecheck + 333 tests + dry-run
build) passes — but the deployed bundle predates part of what is in `src/`
now. The right fix is to re-deploy from this tree and re-run parity, at which
point the number should move back toward the high end.

```bash
npm install
npm run build                                        # esbuild via wrangler, no deploy
python3 tools/parity.py recovered/worker-bundle.js dist/index.js
```

`recovered/` keeps the original bundle and the split chunks. Do not edit them —
they are the evidence that this tree matches *a* production artifact. Re-running
`tools/reconstruct.py` regenerates `src/` from them and will discard your work.

### What did not survive, and what has been rebuilt

- **Types** were erased by the compiler. `src/types.ts` restores `Env`, the row
  shapes and the external wire formats, threaded through the Hono generic on
  every router. `npm run typecheck` went from 565 errors to zero, so it is a
  real gate again. `strict` stays off: turning it on across a codebase whose
  annotations were only just recovered would bury the signal.
- **JSX syntax** is back. All 1,662 `jsxDEV(...)` calls were converted to JSX by
  `tools/dejsx.py` and verified by `tools/render-check.sh`.
Generated images carry alt text derived from the prompt they were made from —
required by Bluesky's lexicon, and used for the `<img>` in the studio too.

- **Migration history** is gone for good. 30 migrations had been applied, so
  `migrations/0001_init.sql` is the live schema squashed into one baseline, read
  out of `sqlite_master`. New changes go in `0002_*.sql` and up.

### Generating a logo

`tools/logo.mjs` calls the same Gemini image API the app uses for post images,
so one free key from [AI Studio](https://aistudio.google.com/apikey) does both
jobs — and setting `GEMINI_API_KEY` in `.dev.vars` also switches the app's
post-image generation over to Gemini.

```bash
node tools/logo.mjs --n 4 --ref tools/ref-palette.png      # exact colour
node tools/logo.mjs --n 4 --ref tools/ref-palette.png --ref tools/ref-push-holding.png
```

`tools/ref-palette.png` is generated from the tokens in `src/ui/design.tsx`, so
the colour reference cannot drift from the app. The mark is the product's blue,
not PUSH Holding's maroon — the group colour stays on the endorsement mark in
the footer, and putting it on both would collapse two brands into one.

The brief lives in `tools/logo-brief.txt` so it can be edited without touching
the script. Reference images do more than a longer brief: these models take an
image as input and hold on to its style, so passing the PUSH Holding mark asks
for a sibling to it, which no amount of describing gets you.

### Design language

The palette is Apple's: system blue (`#0071E3` light, `#0A84FF` dark), neutral
greys rather than a navy tint, true black under elevated surfaces in dark mode.
The amber accent it replaced is the house colour of every AI product shipped in
the last two years, and the radial mesh gradient behind the page was the other
tell — both are gone.

Type follows the WWDC rules rather than one fixed value: tracking is
size-specific (negative on display text, near zero on body) and leading moves
the opposite way. Buttons acknowledge on **press**, not release, because
waiting for the click is what makes an interface feel remote. Sizes come from
`src/ui/design.tsx`; there are no per-page overrides.

`prefers-reduced-motion`, `prefers-reduced-transparency` and `prefers-contrast`
are all honoured. Reduced motion keeps the press acknowledgement and drops the
movement — it means gentler feedback, not none.

### Naming

`src/brand/identity.ts` is the only place the product is named. It used to be
called "PUSH Marketing System", which collided with PUSH Marketing — an actual
division of the group — so in writing the tool and the consultancy were hard to
tell apart. Renaming again is a one-line change there.

The footer credits PUSH Digital + PUSH Design — this is a software product, not a marketing engagement — and and carries the PUSH Holding
mark, served from `/brand/push-holding.png` in both polarities: the marketing
pages are light and the app is dark, and a single-colour logo needs the
opposite of whatever it sits on.

### Tests

```bash
npm test        # 327 tests, ~1s, no infrastructure
npm run check   # typecheck, tests, then a dry-run build
```

They cover the logic that is pure and highest-stakes: credential redaction
(whose output lands in an append-only audit log), the approval and budget
rules, the ROI arithmetic, the media sweep's safety rails, the digest cycle's
coverage invariant, the rate limiter's window, the account export's secret
allowlist, the model-output JSON parsers, and password, reset-token and
AES-GCM handling. Everything runs in plain Node -- anything needing D1 or R2 is faked at
the call boundary, which is why the suite finishes in about a second.

Two of them are written to fail one day, on purpose. The connector test pins
the exact set of platforms that publish, so a new connector cannot land
silently. The ROI tests pin that a rate with a zero denominator is `null`
rather than `0` -- reporting 0% ROI on a post with no spend would claim a
measurement nobody made.

### Verifying a UI change

`tools/parity.py` only works while the emitted bundle still matches production;
it cannot vet a change to the UI. `tools/render-check.sh` does, by diffing the
rendered HTML of all 25 server-rendered routes:

```bash
npx wrangler d1 migrations apply pms-dev --local
npx wrangler dev --port 8787 --local          # in another shell
curl -s -c /tmp/pms.jar -X POST localhost:8787/auth/signup \
  -H 'content-type: application/json' \
  -d '{"email":"render-check@local.test","password":"localdev123","accountName":"Render Check"}'

tools/render-check.sh before
# ...make the change...
tools/render-check.sh after && diff -ru .render/before .render/after
```

It earns its keep: converting the JSX broke an em-dash into a literal
`\u2014`, silently ate the space in `"New here? "` before an adjacent link, and
500'd eight authed pages. All three showed up as HTML diffs, not as build
errors.

## Infrastructure

| | |
| --- | --- |
| Worker | `push-marketing-system` |
| D1 | `pms-dev` — 25 tables |
| R2 | `pms-media` — generated images, white-label logos |
| KV | `RL` — auth rate limits, invite tokens, digest cursor |
| Workers AI | `AI` — text, and images unless a Gemini key is set |
| Service | `SCROLL` → the `scroll-feed` worker |

Secrets are listed in `.dev.vars.example` and set with `wrangler secret put`.

`SECURITY_CONTACT` is a plain var, not a secret. Set it to the address
vulnerability reports should reach and `/.well-known/security.txt` starts
serving; leave it unset and that route 404s, which is the honest answer.

### Content QA with Jev (TypeSafe AI)

`POST /api/jev/content-check` (`src/routes/jev.ts`, logic in `src/jev/content-check.ts`) runs TypeSafe
AI's **Jev** model over a draft: the `content-brand-check` pack (on brand, AI-sounding, clarity 0–4, call
to action, platform fit) and, when the copy is Arabic (30 % or more of its letters in the Arabic block),
the `arabic-content-qa` pack too (dialect vs market, register, translated feel, digit convention, tone).
Body: `{ post_id }` or `{ copy, platform }`, optional `brand_brief` (defaults to the account's brand brain),
`target_market` (`egypt | saudi | gulf | uae | pan_arab`) and `brief`. It answers typed flags plus a
`warnings` list and never changes a post. The studio's **QA check** button on each draft renders the
flags as pills under the editor. Packs are copies of `push-jev/packs/*.json`; the client is
`push-jev/js/jev.ts`. About a second and well under a cent per call.

It needs the `TYPESAFE_API_KEY` secret. Without it the route answers 503 and nothing else changes:

```
unset CLOUDFLARE_API_TOKEN            # the token in ~/.zshrc is dead; wrangler must use its own login
npx wrangler secret put TYPESAFE_API_KEY
```

`test/jev.test.ts` stubs `fetch`; its last block calls the real API when `TYPESAFE_API_KEY` is in the
environment (`source ~/.zshrc`) and is skipped otherwise.

### Migrations — check history before applying

`0001_init.sql` is a squashed baseline standing in for migrations lost with the
original repo. If the live D1's `d1_migrations` table does not list it,
`wrangler d1 migrations apply --remote` will try to recreate existing tables,
abort, and 0002 onward never apply — after which the new code's reads of
`weekly_digest`, `video_key`, `link_tracking` and `calendar_token` fail.
So, before any deploy:

```
npx wrangler d1 migrations list pms-dev --remote
```

If 0001 shows as unapplied on a database that already has tables, mark it
applied by hand rather than running it. Apply migrations first, then deploy
the code.

### Migration 0010 (memberships) — before applying

0010 renames `users.account_id`, drops `users.role` and creates `memberships`.
The migration and the code that reads it must ship together: the old code on
the new schema fails closed (logins 500, role checks 403) until the deploy
lands. `test/memberships-migration.test.ts` proves the SQL on stock SQLite
inside `BEGIN … COMMIT`, but D1 does not accept `BEGIN`, and whether D1 applies
a migration file atomically has **not** been proven. So none of this is optional:

1. **Rehearse on a D1 copy of production**, never on production first:
   ```
   npx wrangler d1 export pms-dev --remote --output=pre-0010.sql   # holds hashes + emails: keep out of git and OneDrive
   npx wrangler d1 create pms-rehearsal
   npx wrangler d1 execute pms-rehearsal --remote --file=pre-0010.sql
   npx wrangler d1 execute pms-rehearsal --remote --file=migrations/0010_memberships.sql
   npx wrangler d1 execute pms-rehearsal --remote --file=tools/down-0010_memberships.sql   # the rollback must run clean too
   npx wrangler d1 delete pms-rehearsal
   ```
   Also note a time-travel bookmark: `npx wrangler d1 time-travel info pms-dev`.
2. **Preflight on production** (read-only, `npx wrangler d1 execute pms-dev --remote --command "…"`).
   Stop unless every answer is as stated:

   | Query | Must be |
   | --- | --- |
   | `SELECT role, COUNT(*) FROM users GROUP BY role` | only `viewer`, `editor`, `approver`, `admin`, `owner` (anything else fails 0010's CHECK) |
   | `SELECT COUNT(*) FROM users u LEFT JOIN accounts a ON a.id = u.account_id WHERE a.id IS NULL` | `0` (a user whose account is gone fails the new foreign key) |
   | `SELECT sql FROM sqlite_master WHERE tbl_name = 'users'` | the 0001 shape: an `account_id … REFERENCES accounts(id)` column, a `role` column, `email … UNIQUE`, and no index or trigger on `users` besides the automatic ones (an index or trigger naming `role` blocks the `DROP COLUMN`) |
   | `npx wrangler d1 migrations list pms-dev --remote` | only 0010 pending (see above) |
3. Apply, deploy straight after, then check
   `SELECT (SELECT COUNT(*) FROM memberships) = (SELECT COUNT(*) FROM users)` is `1`.

Known and accepted: invite links for new emails sent **before** 0010 carry no
pinned placeholder hash, so for the rest of their 7 days the inviting admin's
copy can still set that person's password — as it always could — but only
while that person belongs to no other account.

**Rolling 0010 back**, in this order (the header of the down script says why):

1. `node tools/purge-invites.mjs` — deletes every pending invite from KV. The
   pre-0010 code would treat an invite to an existing login as a link that
   sets that person's password. Try it first with `--local`. Pending invites
   to new emails must be re-sent afterwards.
2. `npx wrangler d1 execute pms-dev --remote --file=tools/down-0010_memberships.sql`
3. `npx wrangler rollback`

### Cron triggers — verify before deploying

`wrangler.jsonc` declares three schedules. The two named ones are read straight
out of `jobsForCron()` in `src/index.tsx`. The 5-minute default is **inferred**:
digest drain ticks land at :00, :05 and :10 in `audit_log`. Check it against the
dashboard before the first deploy from this repo — deploying a wrong schedule
changes live behaviour.

## Where the product actually stands

Built and working: auth, teams and roles, multi-tenant white-label, the brand
"brain" with a URL importer, AI generation (Claude + Workers AI, text and
image), campaigns, calendar, queue, recurring jobs, approval policy with budget
gates, comments, notifications, Resend email with weekly and approval digests,
the research suite, ROI and audience measurement, Stripe checkout/portal/webhook
with three enforced plans, public share links for reports and dashboards, an
append-only audit log, error capture, the `/hq` operator console, account export
and delete, and media retention sweeps.

### Swapping the AI providers

Both are routed, and both fall back to something free:

| | configured | fallback |
| --- | --- | --- |
| Text | `ANTHROPIC_API_KEY` → Claude | Workers AI |
| Images | `GEMINI_API_KEY` → Gemini "nano banana" | Workers AI |

Keep `GEMINI_IMAGE_MODEL` on a Flash model — those have a free daily tier.
`gemini-3-pro-image` (Nano Banana Pro) does not.

**Your own model.** Open weights (Qwen-Image, Flux, SDXL) cost nothing to
license but need a GPU, and a Worker has none. Set `IMAGE_ENDPOINT` to any
server that speaks this, and it wins over both providers above:

```
POST {IMAGE_ENDPOINT}
Authorization: Bearer {SELF_HOSTED_TOKEN}
{ "prompt": "...", "width": 1024, "height": 1024 }

-> image bytes (Content-Type: image/*)   or   { "image": "<base64>" }
```

A Mac mini running ComfyUI or an MLX script behind a free Cloudflare Tunnel
is enough. If the server is down or answers with anything that is not an
image, generation falls back to Gemini or Workers AI, so a sleeping machine
costs a slower image, not a failed one. `SELF_HOSTED_TOKEN` is a secret —
`wrangler secret put SELF_HOSTED_TOKEN`.

**Video.** Every post with an image gets a *Make video* button that animates
it into a short clip, stored with the post and playable in the queue. Set
`VIDEO_ENDPOINT` to your own model (Wan, LTX-Video) speaking the same shape —
`{ "prompt", "image": "<base64 start frame>" }` in, MP4 bytes or
`{ "video": "<base64>" }` out; contract in `src/ai/video.ts`. Higgsfield is
the paid fallback when its keys are set. Unlike images there is no free
hosted video model, so with neither configured the button says so plainly.
A post with a clip publishes it where the channel takes video — Telegram
(`sendVideo`), Discord and Mastodon — and sends the still image to Bluesky and
Slack, which do not. If the clip is missing or too big, the image goes instead
and the result says so.

The Gemini wire format in `src/ai/image-gemini.ts` was taken from the published
docs and covered with tests, but has never been run against the live API from
here — that needs a key. The response parser searches for the image shape
rather than following one path, because that payload has moved between API
versions, so the first real call is the thing to watch.

**Publishing is real on the channels that let you in for free.**
`src/publish/connector.ts` holds a registry; four platforms publish today, and
every one of them costs nothing and needs no app review:

| Platform | What the customer pastes in |
| --- | --- |
| Telegram | a bot token from @BotFather plus a chat id |
| Discord | an incoming webhook URL |
| Slack | an incoming webhook URL |
| Bluesky | a handle and an app password |
| Mastodon | an instance URL and an access token |

A post's generated image goes out with it: as a Telegram photo with the copy as
caption, a Discord multipart attachment, or a Bluesky blob embed. Slack is text
only — an incoming webhook cannot upload, and the alternative is making the
asset public. When an image will not fit a platform's ceiling, or its upload
fails, the copy still goes out without it.

`src/publish/limits.ts` is the one place a platform's post length lives. The
connector that refuses an over-length post, the generator that writes it, and
the composer's live counter all read the same number — the composer counts
graphemes where the platform does, so an emoji-heavy Bluesky post is not
wrongly flagged.

**Link attribution.** With campaign tagging on, links in a published post get
`utm_source` (the channel), `utm_medium` and `utm_campaign` (the campaign,
slugified) — so the ROI numbers can be traced back to the post that earned
them. Applied at publish, never on save, so the stored draft stays exactly what
the writer typed. A tag the author set by hand is never overwritten, and
trailing sentence punctuation is not swallowed into the link. Off by default.

**Click tracking.** With it on, each link in a published post goes out as a
short link — `{APP_ORIGIN}/l/{code}` — that redirects to the tagged URL and
counts the click against the post. Clicks land in `metrics` as one row per
post per day, so ROI, trends and digests pick them up with no other change,
and without a platform API. Link-preview bots, HEAD requests and non-GET
methods are redirected but not counted. The length and dead-link checks run
in modes that never allocate a code. Off by default: it changes the link the
audience sees, and it shows the mrkd domain until custom domains exist.

Each connected channel has a **Check** button. Every check is read-only —
Telegram's `getMe` plus `getChat`, a GET on the Discord webhook, a Bluesky
sign-in — so it can be pressed on a live channel without anything appearing in
it. Slack is the exception: an incoming webhook has no read endpoint, so it is
reported as unverified rather than shown a tick it did not earn.

Instagram, TikTok, LinkedIn, X and Facebook have no connector — they need each
platform's API approval, which is the remaining gap. They now **refuse** rather
than pretend:

```js
{ ok: false, error: "instagram publishing is not available yet", permanent: true }
```

**Engagement syncs itself on Bluesky and Mastodon.** The platform's id for
each published post is stored, and the five-minute cron asks Bluesky's public
AppView and the Mastodon instance for likes, replies and reposts on posts
from the last 30 days, each at most once an hour. Totals replace one row per
post rather than adding up. Impressions are not offered by either API.

They used to return `{ ok: true }` and a fake `stub-` id. The caller marked the
post published and wrote "Published to instagram" into the append-only audit
log with nothing sent — and the same held for any platform the account had
simply not connected, including the ones that work. A `permanent` failure
abandons on the first attempt instead of retrying five times over two days,
since no amount of retrying creates a connector.

Everything upstream — strategy, generation, approval, scheduling, retry and
failure handling — has always been real.
