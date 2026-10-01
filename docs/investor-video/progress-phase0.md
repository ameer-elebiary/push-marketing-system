# Phase 0 progress

- 2026-10-01: Read PLAN.md. Dev server up on :8787 (wrangler dev --local, already running).
- Claims inventory delegated to a code-reading agent (draft in scratchpad), to be verified and merged here.
- Local AI is unavailable: `wrangler whoami` says the Cloudflare token is invalid, so the Workers AI binding
  (text + images) fails locally (POST /api/studio/generate -> 502). No ANTHROPIC/GEMINI/video keys in .dev.vars.
  So: drafts were added through the app's own CSV import (POST /api/studio/import); no AI image or video could be
  generated for screenshots.
- Throwaway account demo-<rand>@example.test created via POST /auth/signup (password kept in scratchpad only).
  Seeded through the app API: brand + facts, 9 drafts (2 Egyptian Arabic), submit/approve/comments, hand-off +
  marked posted + entered results, 1 schedule, recurring job, 2 campaigns, client review link, link-in-bio,
  public dashboard link, 3 team invites.
- Free plan blocks click tracking and >1 member, so the throwaway account's plan was set to `agency` directly in
  the LOCAL D1 (no billing provider locally). Local only; nothing touched remotely.
- Sample workspace (Nimbus Coffee, read-only) used for ROI numbers (labelled Demo data in the app).
- Captured 39 screenshots (2880x1620 frames + 2x clips) into assets/ with assets/INDEX.md. Not captured: AI image/video
  output, generated text, Jev QA result, Meta connect card (reasons in INDEX.md).
- claims.md: 113 features (93 live, 15 live with key, 5 built waiting on Meta review) + product numbers.
  `npx vitest run`: 1,370 passed, 2 skipped, 134 files.
- script.md: 8-beat ~60 s narrative, wording rules, 20- and 50-word descriptions.
- Phase 0 done.
