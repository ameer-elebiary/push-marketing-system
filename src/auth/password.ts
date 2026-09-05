// src/auth/password.ts
var ITER = 1e5;
export var MIN_PASSWORD_LENGTH = 6;
function toB64(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
function fromB64(s) {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, key, 256);
  return `pbkdf2$${ITER}$${toB64(salt.buffer)}$${toB64(bits)}`;
}
export async function verifyPassword(password, stored) {
  const [scheme, iterStr, saltB64, hashB64] = String(stored ?? "").split("$");
  if (scheme !== "pbkdf2") return false;
  // A stored hash that is the right scheme but the wrong shape must fail the
  // login, not throw: atob() on a malformed salt raises, and an uncaught raise
  // here turns a bad row into a 500 on /auth/login instead of a clean 401 --
  // which also skips the rate limiter and the audit entry.
  const iterations = Number(iterStr);
  if (!saltB64 || !hashB64 || !Number.isInteger(iterations) || iterations <= 0) return false;
  let salt;
  try {
    salt = fromB64(saltB64);
  } catch {
    return false;
  }
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return timingSafeEqual(toB64(bits), hashB64);
}
export function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
