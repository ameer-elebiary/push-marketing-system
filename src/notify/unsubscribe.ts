/**
 * One-click unsubscribe links for digest emails.
 *
 * A link in an email cannot rely on a session: the reader may be on their
 * phone, logged out, or forwarding it. So the link carries who it is for and
 * what it turns off, signed, and the route trusts the signature instead of a
 * login. Nothing secret is in the link -- only the ids and an HMAC over them --
 * so leaking one lets a stranger turn off someone's digest and nothing else.
 *
 * Keyed on CREDENTIALS_KEY because it is the one secret every deployment
 * already has to have; a missing key means no links, not weak ones.
 */

export type DigestKind = "weekly" | "approval" | "reminders" | "decisions";

const KINDS: DigestKind[] = ["weekly", "approval", "reminders", "decisions"];

function b64url(bytes: Uint8Array) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function mac(secret: string, payload: string) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))));
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** The opaque token that goes in the URL, or null when there is no key to sign with. */
export async function unsubscribeToken(secret: string | undefined, kind: DigestKind, accountId: string, userId: string) {
  if (!secret) return null;
  const payload = `${kind}.${accountId}.${userId}`;
  return `${payload}.${await mac(secret, payload)}`;
}

/** The full link, or null when it cannot be signed. */
export async function unsubscribeUrl(origin: string, secret: string | undefined, kind: DigestKind, accountId: string, userId: string) {
  const t = await unsubscribeToken(secret, kind, accountId, userId);
  return t ? `${origin}/unsubscribe/${t}` : null;
}

/** What a token says, if its signature holds; null otherwise. */
export async function verifyUnsubscribeToken(secret: string | undefined, token: string) {
  if (!secret || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [kind, accountId, userId, sig] = parts;
  if (!KINDS.includes(kind as DigestKind) || !accountId || !userId) return null;
  const expected = await mac(secret, `${kind}.${accountId}.${userId}`);
  if (!timingSafeEqual(sig, expected)) return null;
  return { kind: kind as DigestKind, accountId, userId };
}

/**
 * RFC 8058 one-click headers for a digest email. Gmail and Yahoo require these
 * of bulk senders; mail clients render them as their own unsubscribe button,
 * which is the one a reader actually finds.
 */
export function unsubscribeHeaders(url: string | null) {
  if (!url) return undefined;
  return { "List-Unsubscribe": `<${url}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}
