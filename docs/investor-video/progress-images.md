# Free AI post images: progress

## 2026-10-01
- Old prompt: post copy pasted after "on-brand, vibrant". Arabic copy is unreadable to image models (desert lake); English words in copy came back as garbled lettering.
- New: `src/ai/image-prompt.ts`. Text model writes one English photo sentence from the post + brand offers; prompt adds photo style + "no text, letters, logos, watermarks". Brand name kept out of the prompt (klein lettered "NIMBUS COFFEE" on bags/apron when it was in). Scene doubles as alt text.
- `generateImage` now handles FLUX.2 (multipart input) and stream/binary outputs (Phoenix, SDXL) as well as `{ image: base64 }`.
- Test rig: `~/video-tools/img-test.sh` on the Linux box (real `/api/studio/posts/:id/image` route, local D1, remote Workers AI). 4 posts: ar-eg Instagram iced Spanish latte, ar-sa X cardamom cold brew (Arabic brief), en LinkedIn V60 workshop, en Instagram pistachio croissant.
- Neuron cost per 1024px image (Cloudflare pricing page): schnell ~58, klein-4b ~104, klein-9b ~1364, Phoenix ~2400, Lucid ~2800, flux-2-dev ~3750+. Free allocation is 10,000/day account-wide.
- klein-4b, prompt v1 (brand name in prompt, English copy sent as-is): Arabic posts excellent (iced latte, cold brew); LinkedIn image had "NIMBUS COFFEE" lettering + crowded cafe; croissant good. Kept in `images/_prompt-v1-klein-4b/`.
- Gotcha: `wrangler dev` on the box stopped hot-reloading `wrangler.jsonc` vars after the first `sed -i` (new inode). `img-test.sh` now restarts the server when the model changes and prints the model that actually ran (`IMG` log line). The first "schnell" and "sdxl" runs were really klein-4b; moved to `images/_klein-4b-reruns/`.
- Final prompt, same 4 posts, image-only time from the worker log (scene step adds ~1 s):

| Model | Neurons/img | Time | Verdict |
|---|---|---|---|
| flux-2-klein-9b | ~1364 | 2.3-2.9 s | Best. Realistic, on-topic (cardamom pods in the Saudi drink), zero text. WINNER |
| flux-2-klein-4b | ~104 | 24-47 s | Nearly as good, 13x cheaper, but slow on Workers AI today |
| flux-1-schnell (old default) | ~58 | 10-25 s | OK with the new prompt, glossy "AI" look, odd floating drippers; Saudi post drew a latte |
| sdxl-lightning | unlisted | 4-8 s | Weakest: plastic look, faint lettering on a glass, croissant not pistachio |
| phoenix-1.0 (2 imgs) | ~2400 | ~3 s | Good, moody/cinematic; too costly for a free default |
| lucid-origin (2 imgs) | ~2800 | ~5 s | Good, cardamom garnish; too costly |
| flux-2-dev (2 imgs) | ~3750+ | 14-16 s | Good but Saudi image lost the ice; most costly |

- All outputs came back JPEG (sniffed by bytes), so Instagram is fine with no transcoding.
- Default set to `@cf/black-forest-labs/flux-2-klein-9b` in wrangler.jsonc. Gemini key / IMAGE_ENDPOINT still win when set.
- Best 4: `images/flux-2-klein-9b/1.jpg` .. `4.jpg`.
