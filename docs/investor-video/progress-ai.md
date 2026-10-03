# AI output capture progress

- 2026-10-01: Read PLAN, claims, script, assets/INDEX. Box server up on :8788 (wrangler 4, local D1, remote Workers AI).
  Text model @cf/meta/llama-3.3-70b-instruct-fp8-fast, image model @cf/black-forest-labs/flux-1-schnell (box wrangler.jsonc).
- Fresh throwaway account ai-<ts>@example.test created via POST /auth/signup (creds in ~/video-tools/ai-capture/creds.json
  on the box, mode 600, never printed). Plan set to `agency` in the LOCAL D1 only. Brand "Nimbus Coffee" created with
  voice, audience, 2 offers, 1 do, 1 don't.
- Generation script ~/video-tools/ai-capture/gen.sh started (EN LinkedIn x2, repurpose to 4 channels, Saudi X x2,
  Egyptian Instagram x3, then images for 2 Arabic posts). Raw JSON in raw/, timings in timings.log.
- First run problem: the box's running dev server still had `WORKERS_AI_MODEL=@cf/google/gemma-4-26b-a4b-it` in its env
  (left over from model tests; wrangler.jsonc already said Llama 3.3 but the server had not restarted). Gemma failed
  on Arabic ("returned no text") and the English output was Gemma's, so ALL of that run was discarded
  (moved to ~/video-tools/ai-capture/old-gemma on the box, not used anywhere).
- Restarted the server with ~/video-tools/mrkd-dev4.sh; startup log confirms
  WORKERS_AI_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast and WORKERS_AI_IMAGE_MODEL=@cf/black-forest-labs/flux-1-schnell.
  New fresh account (agency, local D1) and brand; gen.sh re-run from scratch.
- Second run (Llama 3.3): LinkedIn failed 13/13 and Egyptian Instagram failed often. Cause seen in a temporary debug log
  (added on the box, then reverted with git checkout): the model's JSON array has raw newlines inside strings, so
  `firstBalancedJsonArray` returns null -> "generation failed". Retried with the unmodified app; kept only successes.
  Deleted the 12 partial repurpose drafts from the retries; ran one clean repurpose (X, Telegram, Bluesky, Instagram: 4/4).
- Images: Flux for 1 Egyptian and 1 Saudi post (3.9 s / 6.4 s). Brand import from https://pushholding.com/ (4.1 s).
- Screenshots 60-68 and recording 69/70 captured, rsynced to assets/ai/, INDEX.md and generated-posts.md written.
  INDEX.md is git-ignored (not committed).
