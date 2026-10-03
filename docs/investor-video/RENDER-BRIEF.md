# Render brief (shared by all 9 renders, v2)

Read first, in this order: `PLAN.md` (rules, story spine), `claims.md` (what is true, with status; checked against
master @ d878eaa on 2026-10-03), `script.md` (shared narrative and on-screen lines), `assets/INDEX.md` (real screens).
v2 assets are in `assets/v2/` (see the "v2 assets" section of `assets/INDEX.md`). They supersede the v1 caveat that no
AI image or video could be shown.

## What changed since v1 (must be on screen)

The content engine is now real end to end, and every v2 render must show it:
- **AI photo per post** (Workers AI FLUX.2 klein 9B, alt text built in): `v2/v2-*-25-ai-photo-plain.*`.
- **Brand kit + branded image** (logo, colours, headline font; 3 layouts): `v2/v2-*-20-brand-kit*`, `v2/v2-*-31-branded-*`,
  `v2/v2-*-22/23-post-with-branded-image*`.
- **Reels made in the browser** (9:16 MP4, captions, 3 styles, brand colours, English voice-over): the reel files
  `v2/v2-en-44-reel-voiceover-aac.mp4` (with sound) and `v2/v2-ar-44-reel.mp4`, and the screen recording
  `v2/v2-*-43-reel-preview-playing-1920x1080.mp4`.
- **Carousels + LinkedIn PDF**: `v2/v2-*-51-slide-*.jpg`, `v2/v2-*-53-carousel-linkedin.pdf`, dialog shots `v2/v2-*-50/52-*`,
  and the hand-post window with the reel and slides `v2/v2-*-60/61/62-*`.
- **Ask mrkd** (answers from the account's own data; English and Arabic; drafts in one click):
  `v2/v2-sample-1*-ask*` (Demo data), `v2/v2-en-70/71/72-ask-*`.
- **Fresh generated posts** in English (LinkedIn) and Egyptian Arabic (Instagram): `v2/v2-*-11/12-fresh-*`.

## Your job
Make ONE investor video for mrkd with your assigned skill, using that skill's best option, following its workflow and
gates exactly. Do not use a different skill's workflow.

## Non-negotiables
- Give mrkd full credit, in this order: the content engine (posts for every channel in English + Egyptian, Saudi and
  MSA Arabic, AI photos, branded images with the brand kit, reels with voice-over, carousels + LinkedIn PDF, repurpose,
  recurring, occasion campaigns), then the workflow (Brand Brain, roles, approvals, client review link on WhatsApp,
  comments, audit trail, calendar, publish checks), publishing, Ask mrkd, and money per post (tracked links, store sales,
  ROI per post/platform/campaign, losses called out, public dashboard, white-label).
- Every claim on screen must be in `claims.md`. Status wording: `live` = say it plainly; `live with key` = fine to show as
  a feature (it is built); `built, waiting on platform review` = "built, launching after Meta review", never "live".
  Reels = "made in the browser from the post's photo and captions"; image-to-video by a model (Veo, Higgsfield, own
  model) is live with key and is not shown. No invented customers, users, revenue, growth or market numbers.
- Demo numbers (Nimbus Coffee sample, incl. the Ask mrkd sample answers) carry a visible "Demo data" label. Real app
  output from `assets/ai/` and `assets/v2/` may be labelled "Real output". Never retouch real output.
- Never show Instagram/TikTok/X/Threads/WhatsApp as auto-posting today. Reels and carousels are posted by a person from
  the hand-post window.
- Brand: lowercase mrkd, cobalt #0071E3, Onest (font files and tokens in `src/ui/design.tsx`; logo masters in `brand/`),
  the three-stroke m; middle stroke = design language. Close: "Revenue, not reach." / "Let's talk." / "A PUSH Holding
  product". Professional, no generic SaaS phrasing.
- English, 16:9 1920x1080, about 60 s (±15 s), 30 fps. 1080x1920 shots in `assets/v2/` (`*-p*-1080x1920.png`, the reels)
  may be shown inside a phone frame.
- Audio: soft UI sound effects only, no music. Exceptions: OpenMontage may use its free local Piper voice-over; any render
  may play a few seconds of the real reel voice-over from `v2-en-44-reel-voiceover-aac.mp4` (it is product output). No
  paid APIs (no ElevenLabs, fal, Higgsfield, Seedance).

## Where things run
- Build and edit on the Mac. ALL renders and browser-heavy checks run on the Linux box:
  - HyperFrames render: `REMOTE_ONLY=1 ~/bin/remote-render <project-dir> --quality delivery -o <out.mp4>`
    (fails instead of rendering on the Mac; Linux renders are queued one at a time automatically).
  - HyperFrames check/lint/snapshot: `~/bin/remote-hf <project-dir> check` (same for other subcommands).
  - Other engines (OpenMontage, Remotion, Playwright): run on the box over `ssh ameer@ameer-linux`;
    tools and how-tos in `~/video-tools/README.md` on the box. Prefix remote commands with
    `export PATH=$HOME/.local/bin:$HOME/.local/node/bin:$PATH NODE_OPTIONS=--network-family-autoselection-attempt-timeout=3000`.
    Wrap heavy commands in `flock ~/render-jobs/.lock` so renders never overlap.
  - The mrkd dev copy runs on the box at http://127.0.0.1:8788 (local D1, remote Workers AI). Capture scripts for the v2
    assets: `assets/v2/cap.js` + `common.js` (log in inside the page; the session cookie is Secure).
- If the box is unreachable, stop and report; never render on the Mac.

## Output
`/Users/ameer/Workspace/push-marketing-system/investor-videos/<NN>-<skill>/` with `final.mp4`,
`poster.jpg`, `notes.md` (skill, duration, storyboard one line per beat, screens used, what you could
not do, exact re-render command). Keep commands bounded with timeouts; append progress to
`notes.md` as you go so work survives a stall. QC before you finish: extract a frame every 5 s
(`ffmpeg -vf fps=1/5`), look at them, fix anything unreadable, cropped, untrue or off-brand. Check that the content
engine beats (photo, branded image, reel, carousel) and Ask mrkd are all present.
