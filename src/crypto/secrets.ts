// src/crypto/secrets.ts
function b64ToBytes(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
function bytesToB64(b) {
  return btoa(String.fromCharCode(...b));
}
/** AES-GCM accepts these key sizes and no others. */
const VALID_KEY_BYTES = [16, 24, 32];

/**
 * Why this key cannot be used, or null when it is fine.
 *
 * Without this a mis-sized CREDENTIALS_KEY surfaces as `{"error":"internal
 * error"}` from WebCrypto with nothing pointing at the cause -- which is
 * exactly how it presents when the secret was never set. Connecting a channel
 * is the only place a customer meets it, so the message has to say what to fix.
 */
export function credentialsKeyProblem(keyB64) {
  if (typeof keyB64 !== "string" || !keyB64) {
    return "credential storage is not configured — set the CREDENTIALS_KEY secret";
  }
  let bytes;
  try {
    bytes = b64ToBytes(keyB64);
  } catch {
    return "CREDENTIALS_KEY is not valid base64";
  }
  if (!VALID_KEY_BYTES.includes(bytes.length)) {
    return `CREDENTIALS_KEY decodes to ${bytes.length} bytes; it must be 16, 24 or 32`;
  }
  return null;
}

async function importKey(keyB64) {
  return crypto.subtle.importKey("raw", b64ToBytes(keyB64), "AES-GCM", false, ["encrypt", "decrypt"]);
}
export async function encryptSecret(plaintext, keyB64) {
  const key = await importKey(keyB64);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext)));
  const out = new Uint8Array(iv.length + ct.length);
  out.set(iv, 0);
  out.set(ct, iv.length);
  return bytesToB64(out);
}
export async function decryptSecret(encB64, keyB64) {
  const key = await importKey(keyB64);
  const raw2 = b64ToBytes(encB64);
  const iv = raw2.slice(0, 12);
  const ct = raw2.slice(12);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return new TextDecoder().decode(pt);
}
