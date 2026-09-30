/**
 * Stored files are served only as the image and video types mrkd writes,
 * sandboxed and never sniffed: whatever a stored object claims to be, it can
 * never run as a page on this origin.
 */
const SAFE_MEDIA_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "video/mp4"];
export function mediaHeaders(stored: string | undefined): Record<string, string> {
  const t = String(stored ?? "").toLowerCase().split(";")[0].trim();
  return {
    "content-type": SAFE_MEDIA_TYPES.includes(t) ? t : "application/octet-stream",
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; sandbox",
    "content-disposition": "inline",
  };
}

/** `bytes=a-b`, `bytes=a-` and `bytes=-n` as an R2 range; anything else is ignored. */
export function parseRange(h: string | undefined): { offset: number; length?: number } | { suffix: number } | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(h ?? "");
  if (!m || (m[1] === "" && m[2] === "")) return null;
  if (m[1] === "") return { suffix: Number(m[2]) };
  const offset = Number(m[1]);
  if (m[2] === "") return { offset };
  const end = Number(m[2]);
  return end >= offset ? { offset, length: end - offset + 1 } : null;
}

/**
 * One stored object, with byte ranges: Safari will not play a <video> from a
 * server that ignores them -- it asks for bytes 0-1 first and gives up on a 200.
 */
export async function serveMedia(bucket, key: string, rangeHeader: string | undefined, extra: Record<string, string> = {}): Promise<Response | null> {
  const range = parseRange(rangeHeader);
  const obj = await bucket.get(key, range ? { range } : undefined);
  if (!obj) return null;
  const headers: Record<string, string> = { ...mediaHeaders(obj.httpMetadata?.contentType ?? "image/jpeg"), "accept-ranges": "bytes", ...extra };
  if (range && "range" in obj && obj.range) {
    const r = obj.range as { offset: number; length: number };
    headers["content-range"] = `bytes ${r.offset}-${r.offset + r.length - 1}/${obj.size}`;
    headers["content-length"] = String(r.length);
    return new Response(obj.body, { status: 206, headers });
  }
  headers["content-length"] = String(obj.size);
  return new Response(obj.body, { headers });
}
