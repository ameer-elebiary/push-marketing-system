# mrkd investor video: 9 renders

Owner ask (2026-10-01): show mrkd to an investor. Give the product the credit it deserves:
content generation (posts, reels, images, videos), workflows, measurement. One render per
video skill, each at its best setting, rendered on the Linux worker box. Pick the best after.

## Rules for every render

- **Full credit, zero invention.** Every capability on screen is in `claims.md` with status
  `live`, `live with key`, or `built, waiting on platform review`. Say "built" proudly; never say
  a waiting feature is live. No invented customers, users, revenue, growth or market numbers.
- **Demo data is labelled.** Numbers come from the Nimbus Coffee sample workspace and carry a
  "Demo data" label.
- **Channels:** auto-publishes to Telegram, Discord, Slack, Bluesky, Mastodon and LinkedIn
  profiles. Facebook and Instagram connector built, waiting on Meta app review. Everything else is
  scheduled with a reminder and the post ready to paste. Never show Instagram/TikTok/X/WhatsApp
  as auto-posting today.
- **Brand:** lowercase mrkd, cobalt #0071E3, Onest, the three-stroke m (middle stroke is the
  design language). Close on "A PUSH Holding product". Professional voice, no generic SaaS lines.
- **Format:** English, 16:9 1920x1080, about 60 s (each skill may justify ±15 s).
- **Audio:** soft UI sound effects only, no music (owner default). OpenMontage may add its free
  local voice (Piper) because narration is its strength.
- **Shared source:** all renders use the same `claims.md`, `script.md` and `assets/` (real
  screenshots), so differences come from the skill, not the facts.

## Story spine (each skill may restructure, not drop)

1. Problem: marketing is judged on reach; owners ask what it earned.
2. Brand Brain: reads the brand's website, learns voice, audience, offer and the rules it never breaks.
3. Content engine: on-brand posts for every channel in English and Arabic (Egyptian, Saudi, MSA);
   one idea repurposed to every channel; AI images; reels/short videos; recurring posts; occasion
   campaigns (Ramadan, Eid, White Friday) a month early.
4. Workflow: roles, approval rules, client review link over WhatsApp, comments, audit trail,
   calendar, publish checks before anything is queued.
5. Publishing: auto where it can, reminders with the post ready where it can't.
6. Money: tracked links, store sales matched to posts, ROI per post, platform and campaign,
   losses called out, AI reads insight screenshots, public dashboard and white-label reports.
7. Built for MENA first: Arabic native, local occasions and currencies; built to go global.
8. Close: Revenue, not reach. Let's talk. A PUSH Holding product.

## Phases

| Phase | What | Where | Done when |
|---|---|---|---|
| 0 | `claims.md` (every feature checked in code with its status), `script.md` (shared narrative + on-screen lines), `assets/` (real screenshots of every key screen from the sample workspace and a fresh account) | Mac (needs the local app) | Claims verified with file refs; 15+ screens captured at 2x |
| 1 | Renders 1-6: brag, brag-v2, product-launch-video, product-launch-video-v2, hyperframes, hyperframes-v2 | Build on Mac, render on Linux via `~/bin/remote-render` | Each mp4 rendered remotely (not the local fallback), frames checked |
| 2 | Set up tools on Linux for renders 7-9: OpenMontage (venv, Remotion, Piper), Remotion, Playwright + the app running for the walkthrough | Linux | Each tool renders a 5 s test |
| 3 | Renders 7-9: openmontage, remotion-video-creation, ui-demo | Linux | Each mp4 rendered and frames checked |
| 4 | QC all 9 (contact sheet, claims check, timing), one comparison page, owner picks | Mac | Owner has all 9 and a short note per video |

Phase 1 builds run in parallel (3 at a time); Linux renders run one at a time (the laptop hits
93 °C under load).

## Blockers

- Tailscale SSH "check" mode asks for a browser sign-in every 12 h. Until it is accepted,
  `remote-render` falls back to the Mac, which the owner does not want. Renders wait for Linux.

## Output

`brag-output-*` style folders are git-ignored. All 9 finals collect in
`investor-videos/<NN>-<skill>/final.mp4` (git-ignored) with `notes.md` each.

## Progress

- [x] Phase 0 (claims.md, script.md, 39 screenshots in assets/)
- [x] Phase 0b: real AI output captured on Linux (Workers AI, Llama 3.3); two product bugs found and fixed (retired model, multi-line JSON)
- [x] Phase 1 (6/6): brag, brag-v2, product-launch-video, product-launch-video-v2, hyperframes, hyperframes-v2
- [x] Phase 2: OpenMontage, Remotion and Playwright set up on Linux
- [x] Phase 3 (3/3): openmontage, remotion, ui-demo
- [x] Phase 4: all 9 checked frame by frame and sent; see COMPARISON.md
