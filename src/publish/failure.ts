// src/publish/failure.ts
export var MAX_PUBLISH_ATTEMPTS = 5;
var BACKOFF_MS = [
  5 * 6e4,
  // after failure 1
  15 * 6e4,
  // after failure 2
  45 * 6e4,
  // after failure 3
  135 * 6e4
  // after failure 4
];
var BACKOFF_MAX_MS = 4 * 60 * 6e4;
export function shouldAbandon(attempts) {
  return attempts >= MAX_PUBLISH_ATTEMPTS;
}
export function backoffMs(attempts) {
  const idx = Math.max(0, Math.trunc(attempts) - 1);
  return Math.min(BACKOFF_MS[idx] ?? BACKOFF_MS[BACKOFF_MS.length - 1], BACKOFF_MAX_MS);
}
var MAX_ERROR_CHARS = 200;
var REDACTED = "[redacted]";
var SCRUBBERS = [
  // Telegram-shaped bot token: numeric id, colon, long opaque tail.
  [/\b\d{5,}:[A-Za-z0-9_-]{20,}\b/g, REDACTED],
  // Any URL: keep the host (genuinely useful for diagnosis, never secret), drop the
  // path and query, which are where keys hide (`?api_key=`, `/bot<token>/`, signed URLs).
  [/\b(https?:\/\/[^\s/"']+)(\/[^\s"']*)?/gi, `$1/${REDACTED}`],
  // Authorization headers, in either spelling.
  [/\b(bearer|basic)\s+[A-Za-z0-9._~+/=-]{8,}/gi, `$1 ${REDACTED}`],
  [/\b(authorization|proxy-authorization)\s*[:=]\s*\S+/gi, `$1: ${REDACTED}`],
  // key=value / "key": "value" for anything that names itself a secret.
  [
    /\b([A-Za-z0-9_-]*(?:token|secret|password|passwd|api[_-]?key|access[_-]?key|credential|signature|auth)[A-Za-z0-9_-]*)\s*["']?\s*[:=]\s*["']?[^\s,;"'&}]+/gi,
    `$1=${REDACTED}`
  ],
  // CATCH-ALL for opaque high-entropy runs that named none of the above: 20+ chars of
  // token alphabet containing BOTH letters and digits. Deliberately last and
  // deliberately blunt — it will occasionally redact a harmless request id, which is a
  // trade we take, because the alternative failure mode is a permanent credential leak
  // into an append-only trail. Ordinary prose ("Unauthorized", "channel not found")
  // has no digits and is untouched.
  [/\b(?=[A-Za-z0-9_-]*[A-Za-z])(?=[A-Za-z0-9_-]*\d)[A-Za-z0-9_-]{20,}\b/g, REDACTED]
];
export function scrubSecrets(text) {
  for (const [pattern, replacement] of SCRUBBERS) text = text.replace(pattern, replacement);
  return text;
}
/**
 * Redact secrets we hold the exact value of, then run the pattern scrubber.
 *
 * scrubSecrets can only recognise a secret by its SHAPE, so it misses a short
 * or low-entropy one -- a Mastodon token like `tok_abc123` is under the
 * entropy threshold and is not in key=value form, so a provider echoing
 * "bad token tok_abc123" leaked it verbatim. At a connector we always know the
 * credential we just used, and matching it by value catches what no pattern
 * can. Belt and braces, in that order.
 */
export function redactKnown(text, ...secrets) {
  let out = String(text ?? "");
  for (const secret of secrets) {
    // Only substantial values: redacting a 3-character "token" would blank
    // half the message and tell the operator nothing.
    if (typeof secret !== "string" || secret.length < 6) continue;
    out = out.split(secret).join(REDACTED);
  }
  return scrubSecrets(out);
}

export function sanitizeError(raw2) {
  let text = typeof raw2 === "string" ? raw2 : raw2 instanceof Error ? raw2.message : "";
  if (!text || !text.trim()) return "publish failed (no error detail)";
  text = scrubSecrets(text);
  text = text.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return "publish failed (no error detail)";
  return text.length > MAX_ERROR_CHARS ? text.slice(0, MAX_ERROR_CHARS - 1) + "\u2026" : text;
}
