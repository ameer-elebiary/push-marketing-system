// src/crypto/secrets.ts
function b64ToBytes(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
__name(b64ToBytes, "b64ToBytes");
function bytesToB64(b) {
  return btoa(String.fromCharCode(...b));
}
__name(bytesToB64, "bytesToB64");
async function importKey(keyB64) {
  return crypto.subtle.importKey("raw", b64ToBytes(keyB64), "AES-GCM", false, ["encrypt", "decrypt"]);
}
__name(importKey, "importKey");
async function encryptSecret(plaintext, keyB64) {
  const key = await importKey(keyB64);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(plaintext)));
  const out = new Uint8Array(iv.length + ct.length);
  out.set(iv, 0);
  out.set(ct, iv.length);
  return bytesToB64(out);
}
__name(encryptSecret, "encryptSecret");
async function decryptSecret(encB64, keyB64) {
  const key = await importKey(keyB64);
  const raw2 = b64ToBytes(encB64);
  const iv = raw2.slice(0, 12);
  const ct = raw2.slice(12);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return new TextDecoder().decode(pt);
}
__name(decryptSecret, "decryptSecret");
