import { Hono } from "hono";
import type { AppEnv } from "../types";
import { serveMedia } from "./media-response";

/**
 * A short-lived public link to ONE stored file, for platforms that fetch the
 * image themselves (Instagram takes an image_url, never bytes).
 *
 * The signature covers the exact R2 key and the expiry, with a key derived
 * from CREDENTIALS_KEY, so a link opens that one file for an hour and nothing
 * else: no other key, no later time. Served with the same sandboxed,
 * never-sniffed headers as /media.
 */
export const MEDIA_LINK_TTL_MS = 60 * 60 * 1000;

// One import per secret per isolate: a review page can sign hundreds of files.
const hmacKeys = new Map<string, Promise<CryptoKey>>();
function hmacKey(secret: string) {
  let k = hmacKeys.get(secret);
  if (!k) hmacKeys.set(secret, k = crypto.subtle.importKey("raw", new TextEncoder().encode("mrkd-media-link:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]));
  return k;
}
const b64u = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function sign(secret: string, key: string, exp: number) {
  return b64u(await crypto.subtle.sign("HMAC", await hmacKey(secret), new TextEncoder().encode(`${exp}\n${key}`)));
}

export async function signedMediaUrl(secret: string, origin: string, key: string, now = Date.now()) {
  const exp = now + MEDIA_LINK_TTL_MS;
  return `${origin.replace(/\/$/, "")}/ml/${exp}/${await sign(secret, key, exp)}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

/** True only for an unexpired link signed for exactly this key. */
export async function checkMediaLink(secret: string, key: string, exp: string, sig: string, now = Date.now()) {
  const at = Number(exp);
  if (!/^\d+$/.test(exp) || at <= now || at > now + MEDIA_LINK_TTL_MS + 60_000) return false;
  const want = await sign(secret, key, at);
  let diff = want.length ^ sig.length;
  for (let i = 0; i < Math.min(want.length, sig.length); i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

// Someone opened an old link in a tab: a plain page, not JSON. Static, sandboxed, no script.
const GONE_HTML = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Link expired</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 20px;color:#0b0d12;background:#fff}h1{font-size:22px;margin:0 0 8px}p{color:#4a4f5c;margin:0}@media(prefers-color-scheme:dark){body{background:#0b0d12;color:#fff}p{color:#b4b9c4}}</style>
<h1>This link has expired</h1><p>Reload the review page to get a fresh one.</p></html>`;

export const mediaLinkRoutes = new Hono<AppEnv>();
mediaLinkRoutes.get("/ml/:exp/:sig/:key{.+}", async (c) => {
  const secret = c.env.CREDENTIALS_KEY;
  const key = c.req.param("key");
  const NO_STORE = { "cache-control": "private, no-store" };
  const gone = () => (c.req.header("accept") ?? "").includes("text/html")
    ? c.html(GONE_HTML, 404, { ...NO_STORE, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" })
    : c.json({ error: "not found" }, 404, NO_STORE);
  if (!secret || !(await checkMediaLink(secret, key, c.req.param("exp"), c.req.param("sig")))) return gone();
  return (await serveMedia(c.env.MEDIA, key, c.req.header("range"), NO_STORE)) ?? gone();
});
