# PUSH Marketing System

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

**It is verified.** `tools/parity.py` rebuilds and compares against the live
bundle module by module: 90 of 98 normalise byte-identical, and the other 8
differ only in the checker's own `__name` unwrapping. Nothing is missing and
nothing was invented.

```bash
npm install
npm run build                                        # esbuild via wrangler, no deploy
python3 tools/parity.py recovered/worker-bundle.js dist/index.js
```

`recovered/` keeps the original bundle and the split chunks. Do not edit them —
they are the evidence that this tree matches production. Re-running
`tools/reconstruct.py` regenerates `src/` from them and will discard your work.

### What did not survive

- **Types.** The bundle is compiled JS, no `.map` was uploaded. Every
  annotation is gone, so `npm run typecheck` reports ~560 errors, nearly all
  `unknown` from `.json()` calls. It does not block the build (esbuild is the
  deploy path) and it is not evidence of breakage. Restoring types is real
  work, not a codemod.
- **JSX syntax.** The 8 `.tsx` files still call `jsxDEV(...)` directly, which
  is what the compiler emitted. That is a genuine `hono/jsx` export, so they
  build and deploy exactly as they do today — but they read badly. Converting
  them back to JSX is a separate pass.
- **Migration history.** 30 migrations had been applied. The files are gone, so
  `migrations/0001_init.sql` is the live schema squashed into one baseline,
  read out of `sqlite_master`. New changes go in `0002_*.sql` and up.

## Infrastructure

| | |
| --- | --- |
| Worker | `push-marketing-system` |
| D1 | `pms-dev` — 25 tables |
| R2 | `pms-media` — generated images, white-label logos |
| KV | `RL` — auth rate limits, invite tokens, digest cursor |
| Workers AI | `AI` — text and image models |
| Service | `SCROLL` → the `scroll-feed` worker |

Secrets are listed in `.dev.vars.example` and set with `wrangler secret put`.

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

**The gap is publishing.** `src/publish/connector.ts` only really posts to
Telegram. Instagram, TikTok, LinkedIn, X and Facebook all fall through to:

```js
return { ok: true, externalId: `stub-${post.platform}-${post.id}` };
```

Everything upstream of the actual post — strategy, generation, approval,
scheduling, retry and failure handling — is real. The last inch is not. The
settings UI says so out loud: *"Until something is connected, publishing writes
a placeholder instead of a post."*
