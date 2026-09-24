/**
 * A model you run yourself, behind a URL.
 *
 * Open weights (Qwen-Image, Flux, SDXL) cost nothing to license but need a GPU
 * to run, and a Worker has none. This is the seam that lets that GPU live
 * anywhere -- a Mac mini behind a Cloudflare Tunnel today, a rented box later
 * -- without the app changing.
 *
 * The contract is deliberately tiny, so any server can speak it:
 *
 *   POST {IMAGE_ENDPOINT}
 *   Authorization: Bearer {SELF_HOSTED_TOKEN}
 *   { "prompt": "...", "width": 1024, "height": 1024 }
 *
 * and answers with either the image bytes (Content-Type: image/*) or JSON
 * `{ "image": "<base64>" }`. Either shape, so a ComfyUI wrapper and a
 * ten-line FastAPI script both work unchanged.
 */

const MAX_BYTES = 20 * 1024 * 1024;
const TIMEOUT_MS = 90_000;

/** What the bytes actually are, from their first few, or null if not an image. */
export function sniffImageType(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

function fromBase64(b64: string) {
  const bin = atob(b64.replace(/^data:[^,]+,/, ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function generateImageSelfHosted(
  endpoint: string, token: string | undefined, prompt: string, fetchImpl: typeof fetch = fetch,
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
      body: JSON.stringify({ prompt, width: 1024, height: 1024 }),
      signal: ctl.signal,
    });
    if (!res.ok) throw new Error(`self-hosted image server returned ${res.status}`);
    // Refused before reading: a response past this is out of memory for a Worker.
    if (Number(res.headers?.get?.("content-length") ?? 0) > MAX_BYTES) throw new Error("self-hosted image server returned too much");
    const type = res.headers?.get?.("content-type") ?? "";
    bytes = type.startsWith("image/")
      ? new Uint8Array(await res.arrayBuffer())
      : fromBase64(String(((await res.json().catch(() => ({}))) as any).image ?? ""));
  } finally {
    clearTimeout(timer);
  }
  if (bytes.byteLength > MAX_BYTES) throw new Error("self-hosted image server returned too much");
  if (!sniffImageType(bytes)) throw new Error("self-hosted image server returned something that is not an image");
  return bytes;
}
