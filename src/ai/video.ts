import type { Env } from "../types";
import { imageToVideo } from "../publish/videogen";

/**
 * Pick a video generator for this environment.
 *
 * Mirrors makeImageFn. Your own server first (VIDEO_ENDPOINT -- Wan, LTX-Video,
 * anything that speaks the contract below), then Higgsfield when its keys are
 * set, then nothing. Unlike images there is no free hosted fallback: Workers AI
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

/** Null when no video generator is configured; otherwise image + prompt -> MP4 bytes, or null on failure. */
export function makeVideoFn(env: Env, fetchImpl: typeof fetch = fetch) {
  const higgsfield = env.HF_API_KEY && env.HF_API_SECRET
    ? async (image: Uint8Array) => (await imageToVideo(env, image, fetchImpl)) as Uint8Array | null
    : null;
  if (env.VIDEO_ENDPOINT) {
    return async (image: Uint8Array, prompt = MOTION_PROMPT) => {
      try {
        return await generateVideoSelfHosted(env.VIDEO_ENDPOINT!, env.SELF_HOSTED_TOKEN, image, prompt, fetchImpl);
      } catch {
        return higgsfield ? higgsfield(image) : null;
      }
    };
  }
  return higgsfield ? async (image: Uint8Array) => higgsfield(image) : null;
}
