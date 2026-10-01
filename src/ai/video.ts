import type { Env } from "../types";
import { imageToVideo } from "../publish/videogen";

/**
 * Pick a video generator for this environment.
 *
 * Mirrors makeImageFn. Your own server first (VIDEO_ENDPOINT -- Wan, LTX-Video,
 * anything that speaks the contract below), then Higgsfield when its keys are
 * set, then Google Veo when opted in (see veoEnabled), then nothing. Unlike images there is no free hosted fallback: Workers AI
 * has no video model. So "nothing" is a real answer and callers must say so,
 * not pretend.
 *
 *   POST {VIDEO_ENDPOINT}
 *   Authorization: Bearer {SELF_HOSTED_TOKEN}
 *   { "prompt": "...", "image": "<base64 of the start frame>" }
 *
 * answered with MP4 bytes (Content-Type: video/*) or JSON { "video": "<base64>" }.
 */

// Video takes minutes on consumer hardware. Waiting on a fetch costs a Worker
// no CPU time, only wall time.
const MAX_BYTES = 60 * 1024 * 1024;
const TIMEOUT_MS = 300_000;

export const MOTION_PROMPT =
  "Subtle cinematic product motion, gentle zoom and light sweep, social media promo, no text.";

/** True when the bytes are an MP4/MOV container (ISO base media: "ftyp" at offset 4). */
export function isMp4(bytes: Uint8Array) {
  return bytes.length >= 12 && String.fromCharCode(...bytes.slice(4, 8)) === "ftyp";
}

function b64(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function fromB64(s: string) {
  const bin = atob(s.replace(/^data:[^,]+,/, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function generateVideoSelfHosted(
  endpoint: string, token: string | undefined, image: Uint8Array, prompt: string, fetchImpl: typeof fetch = fetch,
): Promise<Uint8Array> {
  // One timeout for the whole exchange, body included: clearing it once the
  // headers arrived let a server that trickles its body hold the Worker open.
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  let bytes: Uint8Array;
  try {
    const res = await fetchImpl(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ prompt, image: b64(image) }),
      signal: ctl.signal,
    });
    if (!res.ok) throw new Error(`self-hosted video server returned ${res.status}`);
    // Refused before reading: a response past this is out of memory for a Worker.
    if (Number(res.headers?.get?.("content-length") ?? 0) > MAX_BYTES) throw new Error("self-hosted video server returned too much");
    const type = res.headers?.get?.("content-type") ?? "";
    bytes = type.startsWith("video/")
      ? new Uint8Array(await res.arrayBuffer())
      : fromB64(String(((await res.json().catch(() => ({}))) as any).video ?? ""));
  } finally {
    clearTimeout(timer);
  }
  if (bytes.byteLength > MAX_BYTES) throw new Error("self-hosted video server returned too much");
  if (!isMp4(bytes)) throw new Error("self-hosted video server returned something that is not an MP4");
  return bytes;
}

/**
 * A failure worth showing the person who asked: the message is plain words, and
 * `permanent` says whether trying again can help. Never carries the API key.
 */
export class VideoError extends Error {
  constructor(message: string, readonly permanent = false) {
    super(message);
  }
}

/*
 * Google Veo through the Gemini API.
 *
 * Checked 2026-10-01 against https://ai.google.dev/gemini-api/docs/veo (page
 * updated 2026-09-17) and https://ai.google.dev/gemini-api/docs/pricing:
 *   POST /v1beta/models/{model}:predictLongRunning, key in x-goog-api-key,
 *   { instances: [{ prompt, image: { inlineData: { mimeType, data } } }],
 *     parameters: { aspectRatio "16:9"|"9:16", durationSeconds 4|6|8, resolution "720p", personGeneration } }
 *   -> { name } ; GET /v1beta/{name} until done ;
 *   response.generateVideoResponse.generatedSamples[0].video.uri, downloaded with the key.
 * Image-to-video only allows personGeneration "allow_adult". Latency 11 s to 6 min.
 * Videos are kept 2 days. No free tier: Fast is $0.10/s at 720p, Lite $0.05/s,
 * Standard $0.40/s; a safety-blocked video is not charged.
 * NOT exercised against the live API from here (it costs money) -- the safety
 * fields (raiMediaFilteredCount/Reasons) are the likeliest to need a nudge.
 */
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
/** Fast: the docs pitch it for social content, and it is a quarter of Standard's price. */
export const DEFAULT_VEO_MODEL = "veo-3.1-fast-generate-preview";

/** Veo is paid per second, so a Gemini key for images alone must not start it. */
export function veoEnabled(env: Env) {
  return Boolean(env.GEMINI_API_KEY && (env.VIDEO_PROVIDER === "veo" || env.GEMINI_VIDEO_MODEL));
}

/** PNG or JPEG by magic bytes; the two types Veo documents. */
export function imageMime(bytes: Uint8Array) {
  return bytes[0] === 0x89 && bytes[1] === 0x50 ? "image/png" : "image/jpeg";
}

/** A Gemini error body or failed operation, as words for the person waiting. */
function veoError(status: number, message: string) {
  const m = message.toLowerCase();
  if (/billing|free tier|paid tier|prepay/.test(m)) return new VideoError("Google Veo needs billing turned on for this workspace's key \u2014 ask your workspace operator", true);
  if (status === 429 || /quota|resource_exhausted|rate limit/.test(m)) return new VideoError("Google Veo's video quota is used up for now \u2014 try again later");
  if (status === 401 || status === 403 || /api key/.test(m)) return new VideoError("Google Veo refused the key \u2014 ask your workspace operator to check it", true);
  if (/safety|responsible ai|\brai\b|blocked|prohibited|usage guidelines|violat/.test(m)) return new VideoError("Google Veo blocked this video for safety reasons \u2014 try a different image", true);
  if (status === 404) return new VideoError("the Google Veo model set for this workspace is not available \u2014 ask your workspace operator", true);
  if (status === 400) return new VideoError("Google Veo could not use this image \u2014 try a different one", true);
  return new VideoError("Google Veo is having trouble \u2014 please try again");
}

async function veoFail(res: Response) {
  const body: any = await res.json().catch(() => null);
  return veoError(res.status, String(body?.error?.message ?? body?.error?.status ?? ""));
}

const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function generateVideoVeo(
  apiKey: string, model: string | undefined, prompt: string, imageBytes: Uint8Array, mime: string,
  opts: { aspectRatio?: "9:16" | "16:9"; durationSeconds?: 4 | 6 | 8; timeoutMs?: number; pollMs?: number } = {},
  fetchImpl: typeof fetch = fetch,
): Promise<Uint8Array> {
  const headers = { "x-goog-api-key": apiKey, "content-type": "application/json" };
  const deadline = Date.now() + (opts.timeoutMs ?? TIMEOUT_MS);
  const start = await fetchImpl(`${GEMINI_BASE}/models/${encodeURIComponent(model || DEFAULT_VEO_MODEL)}:predictLongRunning`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      instances: [{ prompt, image: { inlineData: { mimeType: mime, data: b64(imageBytes) } } }],
      // 9:16 by default: these are reels. 720p is the cheapest tier.
      parameters: { aspectRatio: opts.aspectRatio ?? "9:16", durationSeconds: opts.durationSeconds ?? 6, resolution: "720p", personGeneration: "allow_adult" },
    }),
  });
  if (!start.ok) throw await veoFail(start);
  const name = String(((await start.json().catch(() => ({}))) as any).name ?? "");
  // The name goes into a URL with the key on it: only a plain resource path.
  if (!/^[\w./-]+$/.test(name) || name.includes("..")) throw new VideoError("Google Veo is having trouble \u2014 please try again");

  // Bounded backoff: 5 s, then x1.5 up to 15 s, until the shared video deadline.
  let wait = opts.pollMs ?? 5000;
  let op: any;
  for (;;) {
    if (Date.now() + wait > deadline) throw new VideoError("Google Veo took too long \u2014 please try again");
    await nap(wait);
    wait = Math.min(wait * 1.5, 15_000);
    const res = await fetchImpl(`${GEMINI_BASE}/${name}`, { headers: { "x-goog-api-key": apiKey } });
    if (!res.ok) {
      if (res.status >= 500 || res.status === 429) continue;
      throw await veoFail(res);
    }
    op = await res.json().catch(() => null);
    if (op?.done) break;
  }
  if (op.error) throw veoError(Number(op.error.code) === 8 ? 429 : 0, String(op.error.message ?? ""));
  const out = op.response?.generateVideoResponse ?? {};
  const uri = out.generatedSamples?.[0]?.video?.uri;
  if (!uri) {
    if (out.raiMediaFilteredCount || out.raiMediaFilteredReasons?.length) throw veoError(0, "safety");
    throw new VideoError("Google Veo returned no video \u2014 please try again");
  }
  // The key rides on this request, so it only goes to Google's own API host.
  if (new URL(uri).hostname !== "generativelanguage.googleapis.com") throw new VideoError("Google Veo returned a video link mrkd will not follow", true);
  const vid = await fetchImpl(uri, { headers: { "x-goog-api-key": apiKey } });
  if (!vid.ok) throw new VideoError("could not download the video from Google Veo \u2014 please try again");
  if (Number(vid.headers?.get?.("content-length") ?? 0) > MAX_BYTES) throw new VideoError("Google Veo returned a video that is too large", true);
  const bytes = new Uint8Array(await vid.arrayBuffer());
  if (bytes.byteLength > MAX_BYTES) throw new VideoError("Google Veo returned a video that is too large", true);
  if (!isMp4(bytes)) throw new VideoError("Google Veo returned something that is not a video \u2014 please try again");
  return bytes;
}

/**
 * Null when no video generator is configured; otherwise image + prompt -> MP4
 * bytes, or null on failure. Providers are tried in order; when the last one to
 * fail says why in plain words (VideoError), that is thrown instead of null.
 */
export function makeVideoFn(env: Env, fetchImpl: typeof fetch = fetch) {
  type Gen = (image: Uint8Array, prompt: string) => Promise<Uint8Array | null>;
  const gens: Gen[] = [];
  if (env.VIDEO_ENDPOINT) gens.push((image, prompt) => generateVideoSelfHosted(env.VIDEO_ENDPOINT!, env.SELF_HOSTED_TOKEN, image, prompt, fetchImpl));
  if (env.HF_API_KEY && env.HF_API_SECRET) gens.push(async (image) => (await imageToVideo(env, image, fetchImpl)) as Uint8Array | null);
  if (veoEnabled(env)) gens.push((image, prompt) => generateVideoVeo(env.GEMINI_API_KEY!, env.GEMINI_VIDEO_MODEL, prompt, image, imageMime(image), {}, fetchImpl));
  if (!gens.length) return null;
  return async (image: Uint8Array, prompt = MOTION_PROMPT) => {
    let why: unknown = null;
    for (const gen of gens) {
      try {
        const out = await gen(image, prompt);
        if (out) return out;
        why = null;
      } catch (e) {
        why = e;
      }
    }
    if (why instanceof VideoError) throw why;
    return null;
  };
}
