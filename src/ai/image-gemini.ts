/**
 * Image generation through the Gemini API — the "nano banana" models.
 *
 * Wire format taken from https://ai.google.dev/gemini-api/docs/image-generation
 * (checked September 2026): POST /v1beta/interactions, the key in an
 * x-goog-api-key header, and the image returned base64 inside a content block
 * of type "image". It has NOT been exercised against the live API from here —
 * that needs a key — so treat the field names as the part most likely to need
 * a nudge. The shape is defensive on purpose: anything image-shaped with base64
 * in it is accepted.
 *
 * The Flash models have a free tier; Pro (gemini-3-pro-image) does not.
 */

const GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";

/** Default to a Flash model: it is the one with a free tier. */
export const DEFAULT_GEMINI_IMAGE_MODEL = "gemini-3.1-flash-image";

function b64ToBytes(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Walk the response for the first base64 image payload.
 *
 * Deliberately structural rather than a fixed path: the documented shape nests
 * it under steps[].content[], SDKs surface it as output_image.data, and a
 * `data`/`inlineData` split exists across API versions. Searching for the shape
 * survives all of those; a hard-coded path survives none of them.
 */
export function extractImageBase64(payload) {
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== "object") return null;
    if (seen.has(node)) return null;
    seen.add(node);
    if (Array.isArray(node)) {
      for (const item of node) {
        const hit = walk(item);
        if (hit) return hit;
      }
      return null;
    }
    // { data, mime_type } or { inlineData: { data, mimeType } }
    const inline = node.inlineData ?? node.inline_data;
    if (inline && typeof inline.data === "string" && inline.data) return inline.data;
    const mime = node.mime_type ?? node.mimeType ?? "";
    const isImage = node.type === "image" || String(mime).startsWith("image/");
    if (isImage && typeof node.data === "string" && node.data) return node.data;
    for (const value of Object.values(node)) {
      const hit = walk(value);
      if (hit) return hit;
    }
    return null;
  };
  return walk(payload);
}

export async function generateImageGemini(apiKey, model, prompt, fetchImpl = fetch) {
  const res = await fetchImpl(GEMINI_INTERACTIONS_URL, {
    method: "POST",
    headers: {
      "x-goog-api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: model || DEFAULT_GEMINI_IMAGE_MODEL,
      input: [{ type: "text", text: prompt }],
    }),
  });
  if (!res.ok) {
    // The body can echo the prompt but never the key -- the key is a header.
    const detail = await res.text().catch(() => "");
    throw new Error(`Gemini image API ${res.status}: ${detail.slice(0, 200)}`);
  }
  const payload = await res.json().catch(() => null);
  const b64 = extractImageBase64(payload);
  if (!b64) throw new Error("Gemini returned no image");
  return b64ToBytes(b64);
}
