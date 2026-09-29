import type { Env } from "../types";
import { decryptSecret } from "../crypto/secrets";

/**
 * A LinkedIn sign-in lasts about 60 days and self-serve apps cannot refresh
 * it. When it lapses, LinkedIn posts quietly fall back to being posted by
 * hand. So a week before, owners and admins are told once, and once more if
 * it lapses. The notification id carries the expiry day, so each sign-in
 * warns at most twice however often this runs.
 */
export const EXPIRY_WARN_MS = 7 * 86400000;

export async function runLinkedinExpiryCheck(env: Env, now = Date.now()) {
  if (!env.CREDENTIALS_KEY) return 0;
  const { results } = await env.DB.prepare("SELECT account_id, credentials FROM connections WHERE platform = 'linkedin'").all();
  let warned = 0;
  for (const row of results || []) {
    let exp = 0, name = "";
    try {
      const creds = JSON.parse(await decryptSecret(String(row.credentials), env.CREDENTIALS_KEY));
      exp = Number(creds.expiresAt) || 0;
      name = creds.name ? String(creds.name) : "";
    } catch { continue; }
    if (!exp || exp - now > EXPIRY_WARN_MS) continue;
    const lapsed = exp <= now;
    const day = new Date(exp).toISOString().slice(0, 10);
    const title = lapsed ? "LinkedIn sign-in has expired" : `LinkedIn sign-in ends on ${day}`;
    const body = `${name ? `${name}'s profile. ` : ""}${lapsed ? "LinkedIn posts are posted by hand until someone signs in again" : "Sign in again before then so LinkedIn posts keep going out on their own"}, in Settings → Connected channels.`;
    const { results: admins } = await env.DB.prepare(
      "SELECT user_id FROM memberships WHERE account_id = ? AND role IN ('owner','admin')"
    ).bind(row.account_id).all();
    for (const m of admins || []) {
      const r = await env.DB.prepare(
        `INSERT OR IGNORE INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at)
         VALUES (?,?,?,'connection.expiring','connection','linkedin',?,?,NULL,?)`
      ).bind(`li-expiry:${m.user_id}:${row.account_id}:${day}:${lapsed ? "lapsed" : "soon"}`, row.account_id, m.user_id, title, body, now).run().catch(() => null);
      if ((r?.meta?.changes ?? 0) > 0) warned++;
    }
  }
  return warned;
}
