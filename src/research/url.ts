// A cited source is model output, and the model reads pages we fetched: a hostile
// page can plant a javascript: URL as its "source". Only plain web links survive.
export function safeHttpUrl(s: unknown): string | null {
  if (typeof s !== "string" || !s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : null;
  } catch {
    return null;
  }
}
