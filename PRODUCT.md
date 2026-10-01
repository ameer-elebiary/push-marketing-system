# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Four groups use mrkd day to day, all doing the same core job: turn a brief into on-brand posts, get them approved, publish them, and prove what they earned.

- In-house marketers running one brand (a café, a clinic, a shop).
- Agency teams running many client brands from one login.
- Owners with no marketer, who want the posts written and measured for them.
- PUSH Holding's own team, running its clients' marketing.

Wave 1 is Egypt, Saudi Arabia and the Gulf; the product is built to go global after that. Public copy speaks to any market and treats Arabic as a strength, not the whole pitch.

## Product Purpose

mrkd learns a brand, writes on-brand posts, routes them through review, publishes them to the brand's channels, and reports what they earned. Success is a user who can say how much revenue their posts produced this month, not only how many people saw them.

## Positioning

Revenue, not reach. Every post is tied to money: tracked short links, clicks, spend, revenue and ROI per post, per platform and per campaign. The landing page promise is "Marketing you can measure. From brief to revenue."

## Operating Context

- Studio: write a brief, generate posts, edit, duplicate.
- Review queue with roles (viewer, editor, approver) and client approval links.
- Client review link (/c/<token>): a client reads the posts awaiting sign-off and says "Looks good" or asks for changes; the answer only notifies the team and never approves, changes or publishes a post.
- Calendar and scheduling, with publish checks that refuse a post before it is queued if the channel cannot take it.
- Performance: revenue, ROI, clicks, CTR, best times to post, reports and public dashboards.
- Brand brain: facts about each brand that shape generation.
- Multi-account: one person can belong to several accounts and switch between them.

## Capabilities and Constraints

- Cloudflare Workers, Hono server-rendered JSX, D1, R2, KV. Plain CSS in `src/ui/design.tsx`. No React, no client framework. Page behaviour is inline script inside TSX template literals.
- Publishing connectors: Bluesky, Mastodon, Telegram, Discord, Slack, and a member's own LinkedIn profile (OAuth, "Share on LinkedIn", no review). Instagram, TikTok, Facebook, X, Threads, WhatsApp and LinkedIn company pages need platform review (or, for WhatsApp, the paid Business API) and must never be shown as posting automatically. The one exception: a Facebook Page and its linked Instagram account post automatically once the operator has a reviewed Meta app (META_APP_ID/SECRET, docs/meta-setup.md) and an admin of that workspace has connected the Page; until both are true they are hand-posted.
- Those are posted by hand: they schedule like any post, mrkd reminds the team when one is due (bell + email) and hands over the final text, tracked links and media; "I posted it" records it. Results for any channel are typed in as totals and replace, never add.
- Link-in-bio page per brand (/b/<slug>) so Instagram and TikTok visits and sales can be counted through tracked links.
- Occasions per market (Settings > Market: Egypt, Saudi Arabia, UAE, Qatar, Kuwait/Bahrain/Oman, Global; until set, read off the currency, which new signups get from their country): Ramadan, the Eids and Islamic New Year from the Umm al-Qura calendar (always labelled expected), Sham el-Nessim in Egypt, White/Black Friday, national days. On the calendar, in Studio when within 30 days (one click drafts a campaign of three posts), and in the weekly digest.
- Click tracking and metrics sync are real features. Paid plans get tracked links.
- Budget: free tools and services only.
- Deploys only when the owner asks.

## Brand Commitments

- Name: mrkd, always lowercase. Domain: mrkd.pushholding.com. A PUSH Holding product.
- Logo: a lowercase m made of three slanted strokes, plus a heavy lowercase wordmark. Masters in `brand/`; the Photoshop original is `brand/mrkd-lockup.psd`. Cobalt #0071E3.
- The middle stroke of the m is the product's design language (owner's decision, 2026-09-25).
- Interface language is English. Generated content can be English, Egyptian Arabic, Saudi Arabic, Modern Standard Arabic, or bilingual, set per brand.
- Voice is professional. Never "fire your agency" style copy.
- Footer credit: "Designed, built & marketed by [PUSH Holding logo] · Design · Digital · Marketing".

## Evidence on Hand

No real customers, testimonials, logos or case-study numbers yet. Mockups use invented sample brands (e.g. Nimbus Coffee) and must never be presented as real results.

## Product Principles

1. Money first. Show revenue and ROI before reach and likes.
2. Never pretend. A post that was not sent is never shown as published; a missing connector says so.
3. The brand's voice, in the brand's language. Arabic output is a first-class feature, not a translation.
4. One place from brief to revenue. Fewer tools, fewer handoffs.
5. Built for teams. Roles, approvals and an audit trail are part of the product, not add-ons.
