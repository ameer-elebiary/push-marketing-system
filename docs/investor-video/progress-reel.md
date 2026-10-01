# Free reel maker — progress

Browser-rendered 9:16 reel from a post's image + hook lines, saved as the post's video.

- 2026-10-01: read studio video routes, media serving, handoff, More menu. Plan: POST /api/studio/posts/:id/reel (bytes sniffed MP4/WebM, 40 MB cap, editor, audit), client REEL_JS (canvas 1080x1920 @30fps, WebCodecs H.264 + tiny in-house MP4 muxer, MediaRecorder fallback).
- 2026-10-01: server route committed (692788a). Client REEL_JS (src/ui/reel.ts) + dialog in Studio + tests (reel-client 18, reel-upload 7). Next: real-browser check on :8787.
- 2026-10-01: browser check on :8787 (Chrome, Browser pane). Throwaway account, 2 imported Instagram posts (EN + AR), test image put in local R2 (no image model locally).
  - WebCodecs path: avc1.42e028 (Constrained Baseline 4.0). 10 s Clean reel encoded in ~1.4 s, saved 3.3 MB; 12 s Bold (Arabic) 2.5 MB; 8 s Brand 1.3 MB.
  - ffprobe on the stored files: h264 Baseline, 1080x1920, yuv420p, 30 fps, 300/360/240 frames, moov before mdat (fast start).
  - Saved video plays in the post card (duration 10, 1080x1920, frames decoding). Audit rows "Reel made in browser" present.
  - Fallback forced (VideoEncoder hidden): Chrome MediaRecorder gave MP4 H.264 too (8 s, 2.1 MB, ~27 fps avg, fragmented).
  - Evidence: docs/investor-video/reel-shots/ (dialog screenshots, frame strips from the stored MP4s).
- Help: docs/help/channels.md "Make a reel from a post"; src/help/content.ts regenerated.
- 2026-10-01 review fixes: a033453 (route: live 409, approved->draft, fresh key per reel, streamed 40 MB cap, Scroll MP4 only), 0f2da28 (schedulable passes the post to needsHand), 258d466 (client: right-hand safe column, centred Clean/Bold, fonts loaded before measuring, abortable upload, no lookbehind, encoder errors logged).
- Demo reels on the Linux box (headless Google Chrome via Playwright, under flock ~/render-jobs/.lock), pulled to docs/investor-video/reels/ (not committed):
  - reel-ar-bold.mp4 (12 s, 3.7 MB), reel-en-clean.mp4 (10 s, 5.9 MB), reel-en-brand.mp4 (10 s, 5.2 MB); all H.264 Constrained Baseline 1080x1920 via WebCodecs. strip-*.png and dialog-*.png beside them.
  - Workers AI's free daily allocation (10,000 neurons) was used up, so generate/image returned 502. Posts are real Llama 3.3 output from earlier today (assets/ai/generated-posts.md: Egyptian #546e491e, English #c6a6809e), imported; images are real flux-2-klein-9b output (assets/ai/images/flux-2-klein-9b/1.jpg and 3.jpg), put in the box's local R2.
  - Script: ~/video-tools/ui-demo/reel-demo.js (MODE=setup, then MODE=reels).
