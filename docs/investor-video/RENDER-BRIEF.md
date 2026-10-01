# Render brief (shared by all 9 renders)

Read first, in this order: `PLAN.md` (rules, story spine), `claims.md` (what is true, with status),
`script.md` (shared narrative and on-screen lines), `assets/INDEX.md` (real screenshots).
Real AI output (posts, images, a generate clip) lands in `assets/ai/` from a capture running now;
check `assets/INDEX.md` for the "AI output" section. If it is not there yet, plan and build the
other beats first, then poll every few minutes (max 45 min) before building the content-engine beat.

## Your job
Make ONE investor video for mrkd with your assigned skill, using that skill's best option, following
its workflow and gates exactly. Do not use a different skill's workflow.

## Non-negotiables
- Give mrkd full credit: the content engine (posts for every channel in English + Egyptian, Saudi and
  MSA Arabic, AI images with alt text, short videos from a post's image, repurpose one idea to every
  channel, recurring posts, occasion campaigns), the workflow (Brand Brain, roles, approvals, client
  review link on WhatsApp, comments, audit trail, calendar, publish checks), publishing, and money per
  post (tracked links, store sales, ROI per post/platform/campaign, losses called out, public
  dashboard, white-label). Lead with the content engine + workflow + money.
- Every claim on screen must be in `claims.md`. Status wording: `live` = say it plainly; `live with key`
  = fine to show as a feature (it is built); `built, waiting on platform review` = "built, launching
  after Meta review" — never "live". Video generation = "short videos from a post's image", not
  "reels editor". No invented customers, users, revenue, growth or market numbers.
- Demo numbers (Nimbus Coffee sample) carry a visible "Demo data" label. Real AI output from
  `assets/ai/` may be labelled "Real output".
- Never show Instagram/TikTok/X/Threads/WhatsApp as auto-posting today.
- Brand: lowercase mrkd, cobalt #0071E3, Onest (font files and tokens in `src/ui/design.tsx`; logo
  masters in `brand/`), the three-stroke m; middle stroke = design language. Close: "Revenue, not
  reach." / "Let's talk." / "A PUSH Holding product". Professional, no generic SaaS phrasing.
- English, 16:9 1920x1080, about 60 s (±15 s), 30 fps.
- Audio: soft UI sound effects only, no music. Exception: OpenMontage may use its free local Piper
  voice-over. No paid APIs (no ElevenLabs, fal, Higgsfield, Seedance).

## Where things run
- Build and edit on the Mac. ALL renders and browser-heavy checks run on the Linux box:
  - HyperFrames render: `REMOTE_ONLY=1 ~/bin/remote-render <project-dir> --quality delivery -o <out.mp4>`
    (fails instead of rendering on the Mac; Linux renders are queued one at a time automatically).
  - HyperFrames check/lint/snapshot: `~/bin/remote-hf <project-dir> check` (same for other subcommands).
  - Other engines (OpenMontage, Remotion, Playwright): run on the box over `ssh ameer@ameer-linux`;
    tools and how-tos in `~/video-tools/README.md` on the box. Prefix remote commands with
    `export PATH=$HOME/.local/bin:$HOME/.local/node/bin:$PATH NODE_OPTIONS=--network-family-autoselection-attempt-timeout=3000`.
    Wrap heavy commands in `flock ~/render-jobs/.lock` so renders never overlap.
- If the box is unreachable, stop and report; never render on the Mac.

## Output
`/Users/ameer/Workspace/push-marketing-system/investor-videos/<NN>-<skill>/` with `final.mp4`,
`poster.jpg`, `notes.md` (skill, duration, storyboard one line per beat, screens used, what you could
not do, exact re-render command). Keep commands bounded with timeouts; append progress to
`notes.md` as you go so work survives a stall. QC before you finish: extract a frame every 5 s
(`ffmpeg -vf fps=1/5`), look at them, fix anything unreadable, cropped, untrue or off-brand.
