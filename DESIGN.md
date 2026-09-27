---
name: mrkd
description: Marketing you can measure. A light, cobalt instrument whose one accent shape is the middle stroke of the logo's m.
colors:
  cobalt: "#0071E3"
  cobalt-hover: "#0062C4"
  cobalt-ink: "#0057B8"
  cobalt-wash: "#EEF5FE"
  cobalt-soft: "#D6E7FB"
  step-done: "#7FB0EE"
  step-todo: "#AEB6C3"
  ink: "#0B0D12"
  ink-2: "#394050"
  ink-3: "#636B7A"
  ground: "#F4F5F7"
  surface: "#FFFFFF"
  hairline: "#E3E6EB"
  hairline-strong: "#CDD2DA"
  hairline-soft: "#EDEFF2"
  navy: "#081226"
  navy-2: "#12203D"
  navy-line: "#1B2741"
  navy-hover: "#1A2C52"
  shard-on-navy: "#4C9BFF"
  on-navy-2: "#9DA9C4"
  on-navy-3: "#C9D1E4"
  cobalt-edge: "#CFE0F6"
  ink-quiet: "#767E8C"
  ok: "#0A7C4A"
  warn: "#B45F06"
  bad: "#C8102E"
typography:
  display:
    fontFamily: "Onest, Alexandria, system-ui, sans-serif"
    fontSize: "clamp(30px, 4.2vw, 44px)"
    fontWeight: 900
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  heading:
    fontFamily: "Onest, Alexandria, system-ui, sans-serif"
    fontSize: "clamp(17px, 1.8vw, 20px)"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Onest, Alexandria, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.53
  label:
    fontFamily: "Onest, Alexandria, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 600
    lineHeight: 1.3
  arabic:
    fontFamily: "Alexandria, Onest, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: "8px"
  control: "10px"
  inner: "10px"
  panel: "14px"
  chip: "980px"
spacing:
  gutter-phone: "16px"
  gutter: "32px"
  rail: "232px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "8px 15px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
  button:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 15px"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
  rail:
    backgroundColor: "{colors.surface}"
    width: "{spacing.rail}"
  brain-block:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.surface}"
    rounded: "{rounded.panel}"
---

# mrkd design system

## Overview

mrkd is a daily tool for marketers, agencies and owners, starting in Egypt, Saudi Arabia and the Gulf and built to go global. Its promise is revenue, not reach, so every screen leads with the job that needs doing and the money the posts made.

The look is a light instrument: white panels on a cool grey ground, graphite text, and one colour, cobalt, taken from the logo. The logo is a lowercase m made of three strokes. The **middle stroke, called the shard,** is the only accent shape anywhere in the product. It is cut from the mark's own path (`SHARD_D` in `src/brand/assets.ts`, rendered once per page as the `#pm-sh` sprite), so it can never drift from the logo.

The approved reference screen is `.impeccable/review/desktop.png`. Product facts live in `PRODUCT.md`.

## Colors

- **Cobalt `#0071E3`** is the only accent. It marks actions, the current place, and the one figure a screen is about. Use `cobalt-ink #0057B8` for cobalt text on white.
- **Amber `#B45F06`** has exactly one meaning: a post is waiting on a person.
- **Green `#0A7C4A`** marks money earned and good results. **Red `#C8102E`** marks failures only.
- **Navy `#081226`** is reserved for a single block per screen where the AI speaks (Brand brain), with one large cobalt shard behind it.
- Text is graphite (`ink`, `ink-2`, `ink-3`), never tinted grey on colour. Secondary text on navy uses `#9DA9C4`.

## Typography

- **Onest** is the one face of the interface. It is the closest free match to the wordmark's letters (0.75 overlap, the best of 33 fonts tested).
- **Alexandria**, by Mohamed Gaber, is used for Arabic through `:lang(ar)`.
- Both are self-hosted at `/fonts/*.woff2`, because the CSP allows fonts from 'self' only.
- Headlines use weight 900 at -0.04em. A headline states the situation in words, for example "4 posts need you." followed by "Posts earned $2,480 in the last 30 days." in the quiet line.
- Labels are sentence case at 12.5–13.5px and weight 600. No uppercase tracking, and no monospace as a label style. Monospace is for code only.
- Tabular figures only in columns (`.tnum`, table cells). Onest's tabular 1 is wide, so running text uses its normal figures.

## Layout

- On a real screen, the app has a 232px left rail: Create (Studio, Review, Calendar, Research), Measure (ROI, Campaigns), Account (Team, Audit trail, Settings).
- At 900px and below, the rail becomes a sticky top bar with scrolling tabs.
- Content sits in `.pm-wrap`, 1120px maximum, with a 16–32px gutter.
- No eyebrow labels above headings; the rail already names the page.

## Elevation & Depth

- Panels are white on the grey ground, with a 1px hairline and a close, soft shadow: `0 1px 2px rgba(11,13,18,.05), 0 2px 6px -2px rgba(11,13,18,.06)`.
- Raised feature surfaces add `0 12px 32px -22px rgba(11,13,18,.28)`.
- Shadows are neutral and always offset. Never use coloured glows.

## Shapes

- **The shard.** It has vertical sides, a pointed roof at 41°, and a bottom edge rising at 37.8°. Draw it only from `#pm-sh`: never as skewed bars, slashes or chevrons.
- **The angle.** Cuts and wipes use the m's rising edge, `--rise: .776` (tan 37.8°). A cut of height h runs h / 0.776 horizontally.
- Corners are 10px on controls, 14px on panels, and pills for chips.

## Components

- **Rail tab.** The current page is marked by a cobalt shard at the rail's edge. Counts show as small cobalt badges.
- **Post steps** (`pmSteps(status)` in `UI_JS`). Four shards stand for Draft, In review, Scheduled and Live, always shown together with a plain-word label.
  - Steps still to come are outlines, and finished steps are pale cobalt.
  - The current step is ink for a draft, amber for review, cobalt for scheduled/approved/ready, and black for published.
  - Failed and rejected posts keep a pill.
- **Buttons.** The primary button is solid cobalt, and secondary buttons are white with a hairline. The press state scales to 0.97.
- **Pills.** They have a small dot and a wash of their colour. No unicode glyph icons.

## Do's and Don'ts

- Do lead each screen with what needs the reader and what the work earned.
- Do show only channels that really publish: Telegram, Bluesky, Mastodon, Discord.
- Do label estimates as estimates. Never present a modelled number as a result.
- Don't add a second accent colour, gradient text, glass, or coloured glows.
- Don't use the shard as decoration. Every use must mark state, place, or data.
- Don't set labels in monospace or uppercase with letter-spacing.
- Don't add eyebrow labels above headings.
