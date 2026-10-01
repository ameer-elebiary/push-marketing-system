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
