# mrkd: what the product does (claims for the investor video)

Checked against the code on 2026-10-01 (master @ 7fa6259). Every row has `path:line` proof. Rule for every render: only use rows below, say the status as written, never invent customer, user, revenue or market numbers.
**Count: 113 features: 93 `live` (a few with a note in brackets, e.g. email needs `RESEND_API_KEY`), 15 `live with key`, 5 `built, waiting on platform review` (Meta).**

Status key: **live** = works with the standard deployment (D1, R2, KV, Workers AI binding `AI`, `CREDENTIALS_KEY` for stored channel secrets). **live with key** = the code is there and turns on when that env var or binding is set. **built, waiting on platform review** = Meta only.

Things deliberately left out, because they are not built: free/local slideshow or reel maker, captions burned into video, Reels/carousels to Instagram, TikTok/X/Threads/WhatsApp auto-posting, LinkedIn company-page auto-posting, EGP price list, extra-brand add-on.

---

## Key answers (the precise ones you asked for)

**Text generation model.** `makeModelFn` (src/ai/model.ts:6-11): if `ANTHROPIC_API_KEY` is set, it calls Claude (`ANTHROPIC_MODEL`, set to `claude-sonnet-4-5` in wrangler.jsonc vars); otherwise `callWorkersAI(env.AI, env.WORKERS_AI_MODEL, ...)` (src/ai/workersai.ts:2), with `WORKERS_AI_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast"` (wrangler.jsonc vars; the old Llama 3.1 8B default was retired by Cloudflare on 2026-05-30 and is fixed as of 2026-10-01). So generation is **live with no paid key** (Workers AI). Claude is an optional upgrade. Exception: reading results from a screenshot needs Claude: it returns 503 without `ANTHROPIC_API_KEY` (src/routes/metrics.ts:139).

**Image generation.** `makeImageFn` (src/ai/image.ts:26-52):
- Default: Workers AI, `WORKERS_AI_IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell"` (wrangler.jsonc). Comment: "On Cloudflare's free daily allocation, so this is the default" (src/ai/image.ts:7). **live**.
- `GEMINI_API_KEY` set: Gemini instead (`GEMINI_IMAGE_MODEL`, default `gemini-3.1-flash-image`) (src/ai/image.ts:28-34; src/ai/image-gemini.ts:18). The file says the wire format "has NOT been exercised against the live API from here" (src/ai/image-gemini.ts:7-8). **live with key** (untested against live API).
- `IMAGE_ENDPOINT` set (+ optional `SELF_HOSTED_TOKEN`): your own model (Qwen-Image, Flux, SDXL) wins; if it fails, falls back to Gemini/Workers AI (src/ai/image.ts:42-50; src/ai/selfhosted.ts:38). Requests 1024x1024 (src/ai/selfhosted.ts:50). **live with key**.
- Alt text: **automatic** on every generated image, derived from the image prompt, no extra model call, max 280 chars (src/ai/alt-text.ts:14,26; saved in src/routes/studio.ts:1158-1159).

**Video / reels.** There is **no free or local slideshow/reel path**. One path only: animate the post's existing image into an MP4 (image-to-video).
- `makeVideoFn` (src/ai/video.ts:77-91): `VIDEO_ENDPOINT` (your own model, e.g. Wan, LTX-Video; + optional `SELF_HOSTED_TOKEN`) first; on failure, Higgsfield if `HF_API_KEY` **and** `HF_API_SECRET` are set; else `null`. Code comment: "Unlike images there is no free hosted fallback: Workers AI has no video model" (src/ai/video.ts:9-11).
- Higgsfield call: model `dop-turbo`, `/v1/image2video/dop` (src/publish/videogen.ts:50-58).
- Prompt is fixed: "Subtle cinematic product motion, gentle zoom and light sweep, social media promo, no text." (src/ai/video.ts:25-26; src/publish/videogen.ts:6). So: **no captions/text in the video**.
- What the user gets: an MP4 (checked by `isMp4`, src/ai/video.ts:29) stored with the post at `<account>/<post>.mp4` (src/routes/studio.ts:1206-1208), playable in Studio and downloadable in the hand-post window. Max 40 MB (`MAX_VIDEO_BYTES`, src/publish/media.ts:45). **Length and aspect ratio are not set by mrkd**; they come from the model and the source image.
- Routes: `POST /api/studio/posts/:id/video` (src/routes/studio.ts:1198), editor role, 20/day per account. Without a generator: 503 "video generation is not set up" (src/routes/studio.ts:1172). Needs an image first (src/routes/studio.ts:1173). The other route, `POST /posts/:id/to-scroll` (src/routes/studio.ts:1061), reuses the stored video or renders one, then sends it to a connected Scroll feed. Same 20/day budget.
- Auto-sent as video on Telegram (sendVideo), Discord and Mastodon (`VIDEO_LIMITS`, src/publish/media.ts:32-38; src/publish/connector.ts:28-30). Other channels get the image.
- Status: **live with key** (`VIDEO_ENDPOINT`, or `HF_API_KEY` + `HF_API_SECRET`).

**Research tools.** Five, all on /research, all saved as reports and shareable by link:
1. Competitor (src/research/competitor.ts:5; route src/routes/research.ts:36): from a competitor URL → name, positioning, offerings, strengths, weaknesses, opportunities for us. Told not to invent traffic/revenue numbers.
2. Market report (src/research/market.ts:13,28; route research.ts:56): topic + pasted source URLs → overview, size & growth, trends, segments, opportunities, **citations per claim**. "NEVER invent market sizes". With `search:true` it runs a web search via Tavily: needs `SEARCH_API_KEY` (src/research/search.ts:6-11), else 503.
3. Personas (src/research/personas.ts:4; route research.ts:93): 2-4 buyer personas from the Brand Brain: snapshot, goals, pains, channels, hooks.
4. Benchmark (src/research/benchmark.ts:5; route research.ts:115): your own followers/ROI/ROAS/CTR vs industry sources; a "typical" figure is marked grounded only with a source URL, else "estimate, no source".
5. Content strategy (src/strategy/plan.ts:4; route research.ts:149): positioning summary, content pillars, cadence per platform, angles per persona, and a week-by-week starter calendar whose ideas become one-click drafts in Studio (src/ui/pages.tsx:2346).

**Jev Arabic QA.** `POST /api/jev/content-check` (src/routes/jev.ts:19), needs `TYPESAFE_API_KEY` (503 without: src/routes/jev.ts:20; src/jev/content-check.ts:64-70). Off in the sample workspace. Shown as "QA check" under More on a post.
- Every post (English or Arabic): on-brand, sounds AI-written, clarity (0-4), call to action present, which platform it reads like (src/jev-packs/content-brand-check.json).
- Arabic copy (≥30% Arabic letters, src/jev/content-check.ts:52-62) also gets: dialect matches market, register (formal MSA / neutral MSA / Egyptian / Gulf / mixed), sounds translated, sounds AI-generated, digit style (western/eastern/mixed), tone vs brief (src/jev-packs/arabic-content-qa.json). Market defaults to the brand's own dialect (src/routes/jev.ts:48-50).
- Returns plain-language warnings, e.g. "dialect does not match market", "sounds translated" (src/jev/content-check.ts:83-99). Read-only; never changes a post.

**Campaigns and budgets.** Create/list/edit/delete campaigns with a budget, posts assigned to them (src/routes/campaigns.ts:43-158, 310-333). Admin sets a budget threshold in Settings (src/routes/settings.ts:38-41, 89). Raising a budget above it parks it for approval (`evaluateBudgetChange`, src/approval/budget.ts:14-22); approvers decide at `POST /:id/budget-review` (src/routes/campaigns.ts:284) with the same 1-or-2-signature policy and self-approval rule as posts (src/approval/policy.ts:2,35). Lowering a budget never needs approval. Every request/approval/rejection is in the audit trail with from/to amounts, and notifies people (src/notify/budget.ts:16,35,57). ROI per campaign: src/routes/metrics.ts:158.

**Arabic.** Per brand, 5 content-language choices (src/brain/assembler.ts:19-37): English; Arabic Egyptian (`ar-eg`); Arabic Saudi/Gulf (`ar-sa`); Arabic Modern Standard (`ar-msa`); bilingual Arabic + English (`bilingual`). So **3 Arabic varieties + English + bilingual**. Every Arabic choice also adds cultural rules (no Quran/religious hooks, no alcohol/pork/gambling/dating, Ramadan tone, respect for Saudi National/Founding Day) (src/brain/assembler.ts:39,55). App UI stays English. Public marketing site in 3 versions: English `/`, Arabic (MSA, Gulf/pan-Arab) `/ar`, Egyptian Arabic `/ar/eg`, plus pricing for each, rendered `dir="rtl"` (src/index.tsx:224-231; src/ui/landing-copy.tsx:1-19; src/ui/layout.tsx:35). Arabic posts show right-to-left in the editor (`dir="auto"`, src/ui/pages.tsx:1708).

---

## Product numbers (code facts only; never customers or market)

| Number | Fact | Proof |
|---|---|---|
| 12 | Channels mrkd writes for (bluesky, telegram, discord, slack, mastodon, x, threads, instagram, facebook, linkedin, tiktok, whatsapp), each with its length limit and writing norms | src/publish/limits.ts:23-62,106; src/ai/craft.ts:6-19 |
| 6 | Channels mrkd auto-publishes to without any platform review: Telegram, Discord, Slack, Bluesky, Mastodon, LinkedIn personal profile | src/publish/connector.ts:59-73; docs/help/channels.md |
| 8 | Total working publish connectors (the 6 + Facebook Page + Instagram) | src/publish/connector.ts:59-77 |
| 7 | Hand-post channels with reminder + handoff (Instagram, LinkedIn, TikTok, Facebook, X, Threads, WhatsApp) | src/publish/connector.ts:93 |
| 1 | Extra video channel: Scroll (PUSH shopping feed) | src/routes/studio.ts:1061; src/routes/connections.ts:29 |
| 3 + 1 + 1 | Arabic varieties (Egyptian, Saudi/Gulf, MSA) + English + bilingual | src/brain/assembler.ts:19-37 |
| 3 | Marketing site languages (English, Arabic, Egyptian Arabic) | src/ui/landing-copy.tsx:9-17 |
| 5 | Roles: viewer, editor, approver, admin, owner | src/auth/roles.ts:2 |
| 1 or 2 | Approvals required per post/budget (configurable), plus "no self-approval" switch | src/approval/policy.ts:2-11 |
| 6 | Markets: Egypt, Saudi Arabia, UAE, Qatar, Kuwait/Bahrain/Oman, Global | src/brain/occasions.ts:16 |
| 11 / 10 / 10 / 10 / 9 / 5 | Distinct occasions per year: Egypt / Saudi / UAE / Qatar / Kuwait-Bahrain-Oman / Global (counted from the tables) | src/brain/occasions.ts:51-70,90-97,133-135 |
| 4 | Islamic occasions from the Umm al-Qura calendar (Ramadan, Eid al-Fitr, Eid al-Adha, Islamic New Year), all MENA markets | src/brain/occasions.ts:51-56 |
| 7 | Reporting currencies: USD, EUR, GBP, EGP, SAR, AED, QAR | src/measure/currency.ts:4 |
| 4 | Plans: Free, Starter, Pro, Agency | src/billing/plans.ts:19-29 |
| 5 | Research tools: competitor, market, personas, benchmark, strategy | src/routes/research.ts:36-149 |
| 12 (+1 index) | Help-centre articles (13 Markdown files in docs/help, 12 article slugs) | docs/help/*.md; src/help/content.ts:5-89; src/ui/help.tsx:14-15 |
| 28 | Database migrations (0001_init … 0028_market) | migrations/ |
| 3 | Store formats read by the sales webhook: Shopify, WooCommerce, generic JSON | src/measure/sales.ts:11-15 |
| 4 | Email digests/reminders a person can switch off: review summary, weekly digest, hand-post reminders, approve/reject emails | src/index.tsx:270-276 |
| 5 | Auto-retries before a failed publish is abandoned | src/publish/failure.ts:2 |
| 3 | Cron schedules: every 5 min, Monday 08:00 UTC, 09:00 UTC Sun-Fri | wrangler.jsonc triggers |
| 13 | Destinations in total: the 12 channels mrkd writes for + Scroll (video shopping feed) | src/publish/limits.ts:106; src/routes/studio.ts:1061 |
| 1,370 | Automated tests passing (2 skipped) across 134 test files, `npx vitest run` on 2026-10-01 | test/ |
| 9 | Post actions under "More": 3 variations, regenerate, QA check, repurpose, make image, make video, send to Scroll, sync Scroll sales, duplicate | src/ui/pages.tsx:1757-1767 |

Occasion count detail (src/brain/occasions.ts): Egypt = 4 Islamic + New Year, Coptic Christmas, Valentine's, Mother's Day, New Year's Eve, White Friday, Sham el-Nessim. Saudi = 4 Islamic + New Year, Valentine's, Founding Day, Saudi National Day, NYE, White Friday. UAE = 4 + New Year, Valentine's, Mother's Day, UAE National Day, NYE, White Friday. Qatar = same with Qatar National Day. Kuwait/Bahrain/Oman = 4 + New Year, Valentine's, Mother's Day, NYE, White Friday. Global = New Year, Valentine's, Christmas, NYE, Black Friday.

Plan limits (src/billing/plans.ts:20-28; -1 = unlimited):

| Plan | Price /mo (annual /mo) | Brands | AI generations /mo | Members | Connections |
|---|---|---|---|---|---|
| Free | $0 | 1 | 30 | 1 | 2 |
| Starter | $29 ($24) | 2 | 300 | 3 | unlimited |
| Pro | $79 ($66) | 5 | 1,200 | 10 | unlimited |
| Agency | $179 ($149) | 15 | 2,250 | unlimited | unlimited |

Prices also shown in SAR/AED via dollar peg (src/billing/plans.ts:31,48-50). Click tracking is paid plans only (src/routes/settings.ts:94-97).

---

## Screens and URLs (for screenshots)

Logged-in app (src/index.tsx:245-254; nav labels src/ui/design.tsx:1256-1267):

| Path | Nav label | Shows |
|---|---|---|
| /app | Studio | Brief, generate, edit, images/video, Brand Brain, occasions, Today/"Needs you" strip |
| /queue | Review | Posts waiting for approval, budget requests, bulk approve |
| /calendar | Calendar | Scheduled/live posts, occasions, hand-post markers, ICS feed |
| /research | Research | The 5 research tools and saved reports |
| /dashboard | ROI | Revenue, ROI, per post/platform/campaign, trend, entered results, CSV |
| /campaigns | Campaigns | Campaigns, budgets, ROI per campaign |
| /team | Team | Invite, roles |
| /audit | Audit trail | Admin-only log (hidden from lower roles) |
| /settings | Settings | Channels, approvals, budget threshold, link attribution, sales webhook, link-in-bio, white-label, currency, market, notifications, plan & billing, calendar feed, dashboard share |
| /notifications | (bell) | In-app notifications |

Public pages (no login): `/`, `/ar`, `/ar/eg`, `/pricing`, `/ar/pricing`, `/ar/eg/pricing` (src/index.tsx:224-231); `/help`, `/help/:slug` (src/index.tsx:237-238); `/legal`, `/terms`, `/privacy`, `/dpa` (src/index.tsx:232-235); `/login`, `/forgot`, `/reset`, `/join`, `/verify`, `/unsubscribe/:token`; `/c/:token` client review (src/index.tsx:136); `/b/:slug` link-in-bio (src/index.tsx:332); `/d/:token` shared client dashboard (src/index.tsx:394); `/r/:token` shared research report (src/index.tsx:302); `/l/:code` tracked short link redirect (src/index.tsx:350); `/cal/:token.ics` calendar feed (src/index.tsx:378); `/hooks/sales/:token` store webhook (src/index.tsx:137); `/billing/pay` Paddle checkout page (src/index.tsx:161); `/hq` operator console, gated by `OPERATOR_KEY` (src/index.tsx:400-411).

---

## Brand Brain / onboarding
Screen: /app (Studio, "Brand and automation").

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Brand Brain facts | Stores voice, audience, offers, do, don't and sample posts per brand; every generation is briefed with them | live | src/routes/onboarding.ts:31-48,146-167; src/brain/assembler.ts:2-10,50-64 |
| Import brand from website | Reads a site URL and proposes name, voice, audience, offers and don'ts | live | src/routes/onboarding.ts:21; src/brain/importer.ts:4-20 |
| Learns from edits | When a person rewrites a draft, the before/after is saved and the last 5 are fed back as style corrections | live | src/routes/studio.ts:661; src/brain/assembler.ts:65-75 |
| Learns from winners | Approved posts and top money-making posts are fed into new generations | live | src/brain/assembler.ts:76-90; src/measure/performers.ts:5 |
| Multi-brand per account | Several brands, switch the active one, each with its own language (limit by plan) | live | src/routes/onboarding.ts:93-125; src/billing/plans.ts:20-28 |
| Getting-started checklist | 5 steps: brand, voice, generate, publish, results | live | src/routes/studio.ts:419-438 |
| Sign-up defaults by country | New account gets EGP/SAR/AED/QAR currency or Gulf market from the visitor's country | live | src/routes/auth.ts:27-32,44 |
| Sample workspace | One-click read-only demo brand (Nimbus Coffee) with posts, results and strategy | live | src/routes/auth.ts:380; src/demo/sample.ts:5,19 |

## Content generation
Screen: /app.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Generate posts | 1-10 on-brand drafts per brief for any of 12 channels | live (Workers AI); Claude with `ANTHROPIC_API_KEY` | src/routes/studio.ts:237; src/ai/generate.ts:7; src/ai/model.ts:6-11 |
| Platform-aware writing | Each prompt carries the channel's hard length limit and its norms (hooks, hashtags, "link in bio") | live | src/publish/limits.ts:23-62; src/ai/craft.ts:6-19 |
| Variations | 1-10 fresh variations of a post that works | live | src/routes/studio.ts:278; src/ai/generate.ts:25 |
| Live length counter | Composer counts the way each platform counts (graphemes on Bluesky) | live | src/index.tsx:164; src/publish/limits.ts:70-83 |
| Duplicate, edit, delete | Copy a post as a new draft; edit; delete | live | src/routes/studio.ts:627,707,1184 |
| CSV import / export | Import up to 500 drafts from CSV; export approved posts | live | src/routes/studio.ts:1249,1295 |

## Arabic
Screen: /app (language list next to the brand); /help/arabic-content; /ar, /ar/eg.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Egyptian Arabic | Colloquial Egyptian, not MSA, Arabic script only | live | src/brain/assembler.ts:21-24 |
| Saudi / Gulf Arabic | White Saudi dialect, never Egyptian words; light MSA for banks/government; prices "شامل الضريبة" | live | src/brain/assembler.ts:25-28 |
| Modern Standard Arabic | Clear modern MSA, no English calques | live | src/brain/assembler.ts:29-32 |
| Bilingual Arabic + English | Each post in both, same offer/numbers, one length limit | live | src/brain/assembler.ts:33-36 |
| Cultural guardrails | No religious hooks, no alcohol/pork/gambling/dating, Ramadan rules, national days with respect | live | src/brain/assembler.ts:39,55 |
| Arabic QA check (Jev) | Dialect vs market, register, translated feel, AI feel, digits, tone | live with key `TYPESAFE_API_KEY` | src/routes/jev.ts:19-20; src/jev-packs/arabic-content-qa.json |
| Arabic marketing site | MSA and Egyptian landing and pricing pages, right-to-left | live | src/index.tsx:227-231; src/ui/layout.tsx:35 |
| Arabic screenshot digits | Results reader understands Arabic-Indic digits | live with key `ANTHROPIC_API_KEY` | src/measure/insights.ts:22 |

## Images
Screen: /app (post card).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| AI image per post | Generates an on-brand image, no text overlay, from the post copy | live (Workers AI Flux, free tier) | src/routes/studio.ts:1137; src/ai/image.ts:8,26 |
| Gemini images | Uses Gemini "nano banana" instead | live with key `GEMINI_API_KEY` (not yet tested on the live API) | src/ai/image.ts:28-34; src/ai/image-gemini.ts:7-8 |
| Own image model | Self-hosted GPU model first, auto-fallback | live with key `IMAGE_ENDPOINT` (+`SELF_HOSTED_TOKEN`) | src/ai/image.ts:42-50; src/ai/selfhosted.ts:38 |
| Automatic alt text | Every generated image gets a description, no extra AI call | live | src/ai/alt-text.ts:26; src/routes/studio.ts:1158-1159 |
| File-type safety | Stores the real type (PNG/JPEG/WebP) sniffed from bytes | live | src/routes/studio.ts:1152; src/ai/selfhosted.ts:24 |

## Video/reels
Screen: /app ("Make video" on a post with an image, src/ui/pages.tsx:1764).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Image-to-video clip | Animates the post's image into an MP4 (gentle zoom/light sweep, no text), saved with the post, ≤40 MB | live with key `VIDEO_ENDPOINT` or `HF_API_KEY`+`HF_API_SECRET` | src/routes/studio.ts:1198; src/ai/video.ts:25,77-91; src/publish/videogen.ts:28,50-58 |
| Video auto-posting | Clip goes out as video on Telegram, Discord, Mastodon | live with the same keys | src/publish/media.ts:32-38; src/publish/connector.ts:28-30 |
| Video in hand-post | "Download video" in the hand-post window | live with the same keys | src/ui/pages.tsx:2023 |
| Send to Scroll | Sends the clip to a connected Scroll shopping feed; syncs Scroll sales back into ROI | live with the same keys + a Scroll connection | src/routes/studio.ts:1061,1103 |

## Repurposing
Screen: /app.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Repurpose to many channels | One idea or post rewritten natively for each chosen channel (not translated line by line) | live | src/routes/studio.ts:321; src/ai/repurpose.ts:6-24 |

## Recurring
Screen: /app ("Brand and automation").

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Recurring generation | Daily or weekly, 1-10 drafts on a goal, made automatically (into review if approval is on), counted against the plan | live | src/routes/recurring.ts:12-35; src/recurring/run.ts:18-70; src/db/recurring.ts:2 |

## Occasions/campaigns
Screens: /calendar, /app, /campaigns.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Occasion calendar per market | Religious (Umm al-Qura, labelled "expected"), national and retail dates a year ahead | live | src/brain/occasions.ts:114-138; src/routes/studio.ts:1212 |
| Market setting | Pick market in Settings, or it follows the currency | live | src/brain/occasions.ts:42-45; src/routes/settings.ts:58-79 |
| One-click occasion plan | Creates a campaign and 3 drafts (a week before, the day, 2 days after) with suggested dates | live | src/routes/studio.ts:248-277 |
| Campaigns | Campaigns with goal, dates, budget; assign posts | live | src/routes/campaigns.ts:43-158,310-333 |
| Budget approval | Budget above the admin's threshold waits for 1-2 approvers; all logged | live | src/approval/budget.ts:14-22; src/routes/campaigns.ts:178,284 |
| Campaign UTM tags | utm_source/medium/campaign added at publish time, author's own tags never overwritten | live | src/publish/utm.ts:15,102 |

## Research
Screen: /research; shared report at /r/:token.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Competitor analysis | From a URL: positioning, offerings, strengths, weaknesses, gaps to exploit | live | src/research/competitor.ts:5-11; src/routes/research.ts:36 |
| Market report from sources | Overview, size/growth, trends, segments, opportunities, with a citation per claim | live | src/research/market.ts:13-28; src/routes/research.ts:56 |
| Market report from web search | Same, sources found by web search | live with key `SEARCH_API_KEY` (Tavily) | src/research/search.ts:5-11; src/routes/research.ts:70-72 |
| Personas | 2-4 buyer personas with goals, pains, channels, hooks | live | src/research/personas.ts:4-5; src/routes/research.ts:93 |
| Benchmark | Your real numbers vs industry; unsourced figures labelled as estimates | live | src/research/benchmark.ts:5-8; src/routes/research.ts:115 |
| Content strategy | Pillars, cadence, angles per persona, week-by-week starter calendar → drafts | live | src/strategy/plan.ts:4-14; src/routes/research.ts:149 |
| Share a report | Public link, white-labelled, revocable | live | src/routes/research.ts:198,216; src/index.tsx:302 |

## Workflow & approvals
Screens: /queue (Review), /app, /settings.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Submit → review → approve/reject | Post status flow with notes | live | src/routes/studio.ts:439,459 |
| Approval policy | 1 or 2 approvers per post; optional ban on self-approval | live | src/approval/policy.ts:2-64; src/routes/settings.ts:33-37,86-87 |
| Require approval toggle | Social posts (incl. recurring) must be approved | live | src/routes/settings.ts:83-85; src/recurring/run.ts:51-52 |
| Bulk actions | Approve, reject or delete up to 200 posts at once | live | src/routes/studio.ts:724-733 |
| Comments | Thread per post; decisions are logged in it | live | src/routes/studio.ts:484,512,527 |
| Who posts it | Approver assigns a hand-posted post to a person | live | src/routes/studio.ts:955 |
| Today / Needs you | What is waiting on you: hand posts, failures, reviews, results | live | src/routes/studio.ts:383-398 |

## Client review
Screen: /c/:token (public).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Client review link | Approver makes a link; client sees up to 50 posts awaiting sign-off and says "Looks good" or asks for changes | live | src/routes/client-review.ts:25-28,59,129,169 |
| Safe by design | Client answer only notifies the team; never approves or publishes | live | src/routes/client-review.ts:17-20 |
| Revoke / list links | Token stored only as a hash | live | src/routes/client-review.ts:23,87,96 |
| White-labelled | Shows the agency's brand, not mrkd | live | src/ui/client-review.tsx:60-115 |

## Team/roles/multi-account/agency/white-label
Screens: /team, /settings, account switcher in top nav.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| 5 roles | viewer, editor, approver, admin, owner | live | src/auth/roles.ts:2 |
| Team invites | Email invite with role, can't grant above own role, plan member limit | live (email needs `RESEND_API_KEY`; link can be copied) | src/routes/team.ts:25-60 |
| Multi-account | One login in several accounts, switch between them | live | src/routes/auth.ts:352-375; src/ui/design.tsx:1269-1271 |
| Agency scale | Up to 15 brands and unlimited members on Agency | live | src/billing/plans.ts:27-28 |
| White-label | Brand name, accent colour, logo on shared dashboards, reports and client review links | live | src/routes/account.ts:228-311; src/index.tsx:310,397 |

## Calendar, scheduling & publish checks
Screens: /calendar, /app.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Schedule / publish now | Schedule a post or send it at once | live | src/routes/studio.ts:819,887 |
| Auto-publish every 5 min | Cron sends due posts, one sender per post | live | wrangler.jsonc crons; src/index.tsx:412-470 |
| Retries | Up to 5 tries, then "gave up" alert; manual retry | live | src/publish/failure.ts:2; src/routes/studio.ts:1032 |
| Pre-schedule checks | Refuses a post that cannot go out or is too long after tagging; Meta media rules; >30 Instagram hashtags | live | src/publish/publishable.ts:36-55,74-105 |
| Broken-link check | Probes up to 5 links per post at schedule time, warns on dead ones | live | src/publish/links.ts:1-15,67 |
| Best times to post | Ranks weekday×hour slots from your own results; defaults under 5 posts, labelled | live | src/measure/timing.ts:1-17,40; src/routes/studio.ts:830 |
| Batch scheduling | Spreads up to 50 posts over best slots in a window | live | src/routes/studio.ts:845-846; src/measure/timing.ts:95 |
| Calendar view | Posts by date, failing and hand-post markers | live | src/routes/studio.ts:1217 |
| Calendar feed (ICS) | Subscribe in Google/Apple/Outlook calendar | live | src/routes/account.ts:94-113; src/index.tsx:378; src/calendar/ics.ts:77 |

## Publishing channels + hand-post handoff
Screen: /settings (Channels), /app.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Telegram, Discord, Slack, Bluesky, Mastodon | Auto-publish with images (and video on Telegram/Discord/Mastodon) | live | src/publish/connector.ts:59-70; src/routes/connections.ts:29 |
| LinkedIn personal profile | OAuth sign-in, auto-publish; 7-day expiry warning | live with key `LINKEDIN_CLIENT_ID` + `LINKEDIN_CLIENT_SECRET` | src/publish/connector.ts:73; src/routes/connections.ts:95,131-137; src/notify/linkedin-expiry.ts:11-13 |
| Connection test | Verifies stored credentials on demand | live | src/routes/connections.ts:282 |
| Hand-post handoff | For 7 channels: reminder in-app + email when due, final text with tracked links, media download, "Open X/Threads/LinkedIn" with text prefilled, "I posted it" | live (email needs `RESEND_API_KEY`) | src/publish/connector.ts:93-132; src/index.tsx:421-430; src/routes/studio.ts:988,1012 |
| Never fakes a publish | Missing connector/connection is refused, not shown as sent | live | src/publish/connector.ts:142-173 |

## Meta connector
Screen: /settings ("Connect Facebook & Instagram" card, only when enabled).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Facebook Page posting | Text with link preview, or image with caption | built, waiting on platform review (`META_APP_ID` + `META_APP_SECRET`) | src/publish/channels/meta.ts:5-8,45,143 |
| Instagram posting | One JPEG ≤8 MB + caption, never posts twice | built, waiting on platform review | src/publish/channels/meta.ts:48,199-213 |
| Page picker | Admin picks which Page; Instagram account linked automatically | built, waiting on platform review | src/routes/connections.ts:194-236 |
| FB/IG stats sync | Views, likes, comments, shares read hourly for 30 days | built, waiting on platform review | src/measure/sync.ts:84,124 |
| Lapse handling | If Meta refuses the token, admins are told and posts go back to hand-posting | built, waiting on platform review | src/notify/meta-expiry.ts:13; src/index.tsx:448-453 |

## Measurement
Screens: /dashboard (ROI), /campaigns, /d/:token, /settings (Link attribution).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Tracked short links | Links in posts become mrkd short links at publish (paid plans) | live | src/publish/tracking.ts:21-71; src/routes/settings.ts:90-99 |
| Click counting | Counts real people, not link-preview bots; 1 click per visitor per link per 10 min | live | src/index.tsx:350-376; src/publish/tracking.ts:43-47,92 |
| Store sales webhook | Shopify, WooCommerce or any JSON; each paid order lands on the post whose link brought the buyer; refunds/cancels reduce it; optional HMAC signature; sale notification | live | src/routes/sales-hook.ts:22-83; src/measure/sales.ts:58-129,148; src/routes/account.ts:129-169 |
| Auto-synced engagement | Bluesky and Mastodon likes/replies/reposts pulled hourly | live | src/measure/sync.ts:24,82 |
| Entered results | Type impressions, clicks, likes, comments, shares, spend, revenue per post (totals replace, never add) | live | src/routes/metrics.ts:111-127 |
| AI screenshot reading | Upload a platform-insights screenshot; numbers fill the form for a person to check; never guesses | live with key `ANTHROPIC_API_KEY` | src/routes/metrics.ts:137-156; src/measure/insights.ts:17-58 |
| ROI per post / platform / campaign | Revenue, spend, ROI, ROAS, CTR, engagement | live | src/routes/metrics.ts:22,26,70,158; src/measure/roi.ts:2-70 |
| Trend | Daily series up to 90 days | live | src/routes/metrics.ts:78; src/measure/roi.ts:35-43 |
| Followers | Followers per platform | live | src/routes/metrics.ts:91-109 |
| Budget approval | See Occasions/campaigns | live | src/routes/campaigns.ts:284 |
| Public client dashboard | Revocable link, white-labelled, cached | live | src/routes/account.ts:75,177; src/index.tsx:315,394; src/dashboard/public.ts:13 |
| CSV of results | Every live post with metrics, money in account currency, formula-safe | live | src/routes/metrics.ts:41-69 |
| Results nudge | "How did it do?" 3 days after a post goes out with no numbers | live | src/index.tsx:523-532 |
| Weekly digest | Monday email: revenue, ROI, top post, store revenue, what's waiting, next occasion | live with key `RESEND_API_KEY` | src/digest/weekly.ts:19-77; src/index.tsx:503-507 |
| Review summary | Working-day email to approvers when posts wait (market workweek) | live with key `RESEND_API_KEY` | src/digest/approvals.ts:46,123; src/brain/occasions.ts:26-28 |

## Link-in-bio
Screen: /settings (Link attribution); public /b/:slug.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Link-in-bio page per brand | Lists up to 12 tracked links from Instagram/TikTok posts of the last 60 days; taps count on each post | live (needs click tracking = paid plan) | src/index.tsx:332-349; src/db/bio.ts:72; src/routes/onboarding.ts:58-92 |

## Notifications/emails
Screen: /notifications; /settings (Notifications).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| In-app notifications | Sales, hand-post due, assigned, review needed, decisions, comments, client answers, failures, results due, LinkedIn expiry | live | src/routes/notifications.ts:18-47; src/db/notifications.ts:9-84 |
| Emails | Invite, welcome, confirm email, password reset, approve/reject, hand-post due, digests | live with key `RESEND_API_KEY` | src/email/templates.ts:4-106; src/email/send.ts:11,31 |
| One-click unsubscribe | Signed link, RFC 8058 one-click, per email type | live | src/index.tsx:265-277; src/notify/unsubscribe.ts:39-68 |

## Help centre
Screen: /help, /help/:slug.

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Public help centre | 12 plain-English guides (getting started, channels, LinkedIn, link-in-bio, results, sales tracking, approvals & team, client review, occasions, Arabic, notifications, sample workspace) | live | src/index.tsx:237-238; src/help/content.ts:5-89; docs/help/*.md |

## Security/audit trail
Screen: /audit (admins).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| Append-only audit trail | Every decision, budget, publish, setting change; DB triggers block edit/delete | live | migrations/0001_init.sql:281-292; src/routes/audit.ts:18 |
| Encrypted channel secrets | AES-GCM at rest | live (`CREDENTIALS_KEY`) | src/crypto/secrets.ts:36-41 |
| Password hashing | PBKDF2-SHA256 | live | src/auth/password.ts:12-13 |
| Security headers | CSP, HSTS, X-Frame-Options DENY | live | src/mw/security.ts:11-25 |
| Rate limits | Per-account and per-IP limits on login, AI, images, video, research, webhooks | live | src/mw/ratelimit.ts; e.g. src/routes/studio.ts:237,1137,1198 |
| Email verification | Must confirm email before inviting | live | src/routes/team.ts:29-31 |
| Data export / delete | Owner exports all account data as JSON or deletes the account | live | src/routes/account.ts:31,191 |
| SSRF guards | Blocks private/localhost URLs in imports and link checks | live | src/brain/importer.ts:21-35; src/publish/links.ts:16-20 |

## Billing plans
Screens: /pricing (public), /settings (Plan & billing).

| Feature | What it does | Status | Proof |
|---|---|---|---|
| 4 plans with limits | Free, Starter, Pro, Agency; limits enforced on brands, generations, members, connections | live | src/billing/plans.ts:19-29; src/routes/studio.ts:215 |
| AI quota on all AI calls | Research, import and screenshot reading count too | live | src/billing/quota.ts:12-22 |
| Checkout, plan change, portal | Stripe or Paddle, monthly or annual | live with key `BILLING_PROVIDER` + `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET`/`STRIPE_PRICE_*` or `PADDLE_API_KEY`/`PADDLE_CLIENT_TOKEN`/`PADDLE_WEBHOOK_SECRET`/`PADDLE_PRICE_*` | src/routes/billing.ts:97,133,153,201,261; src/types.ts:54-84 |
| Local price hints | SAR and AED shown beside USD | live | src/billing/plans.ts:31,48-50 |

---

Notes for the script:
- Do not say "AI video for free" or "reels": video needs a configured generator, and it is a short animated clip of the post image, no captions.
- Do not say mrkd auto-posts to Instagram/Facebook today: built, waiting on Meta review. TikTok, X, Threads, WhatsApp are hand-posted with reminders.
- Gemini image path is coded but the file says it was not run against the live API.
- Screenshot reading and Claude-quality text need `ANTHROPIC_API_KEY`; default text model is Workers AI Llama 3.1 8B.
