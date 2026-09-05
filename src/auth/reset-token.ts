import { timingSafeEqual } from "./password";

// src/auth/reset-token.ts
var RESET_TOKEN_PREFIX = "prst_";
function b64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function mintResetToken() {
  const selector = b64url(crypto.getRandomValues(new Uint8Array(16)));
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const token = `${RESET_TOKEN_PREFIX}${selector}.${verifier}`;
  return { token, selector, hash: await sha256Hex(token) };
}
var SAFE_SEGMENT = /^[A-Za-z0-9_-]+$/;
export function parseResetToken(raw2) {
  if (typeof raw2 !== "string") return null;
  if (!raw2.startsWith(RESET_TOKEN_PREFIX)) return null;
  const parts = raw2.slice(RESET_TOKEN_PREFIX.length).split(".");
  if (parts.length !== 2) return null;
  const [selector, verifier] = parts;
  if (!SAFE_SEGMENT.test(selector) || !SAFE_SEGMENT.test(verifier)) return null;
  return { selector, token: raw2 };
}
var DUMMY_HASH = "0".repeat(64);
export async function resetTokenMatches(raw2, storedHash) {
  const candidate = await sha256Hex(raw2);
  const matches = timingSafeEqual(candidate, storedHash ?? DUMMY_HASH);
  return matches && storedHash !== null;
}
