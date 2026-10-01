import type { Env } from "../types";
import { decryptSecret, encryptSecret } from "../crypto/secrets";
import { auditAsSystem } from "../db/audit-actor";
import { META_PLATFORMS } from "../publish/channels/meta";

/**
 * Meta refused the stored Page token (revoked, password changed, permission
 * removed). Page tokens have no fixed expiry, so this is the only way one
 * ends: both rows get expiresAt = now, needsHand turns true, and Facebook and
 * Instagram posts go back to being posted by hand. Owners and admins are told
 * once per day it happens, the same way a lapsed LinkedIn sign-in is.
 */
export async function lapseMetaConnection(env: Env, accountId: string, now = Date.now()) {
  if (!env.CREDENTIALS_KEY) return false;
  let lapsedAny = false, name = "";
  for (const platform of META_PLATFORMS) {
    const row = await env.DB.prepare("SELECT credentials FROM connections WHERE account_id = ? AND platform = ?").bind(accountId, platform).first().catch(() => null);
    if (!row) continue;
    let creds;
    try { creds = JSON.parse(await decryptSecret(String(row.credentials), env.CREDENTIALS_KEY)); } catch { continue; }
    name ||= creds.pageName ? String(creds.pageName) : "";
    if (Number(creds.expiresAt) > 0 && Number(creds.expiresAt) <= now) continue;
    creds.expiresAt = now;
    // UPDATE, not upsert: keeps the row's place and created_at.
    await env.DB.prepare("UPDATE connections SET credentials = ? WHERE account_id = ? AND platform = ?")
      .bind(await encryptSecret(JSON.stringify(creds), env.CREDENTIALS_KEY), accountId, platform).run();
    lapsedAny = true;
  }
  if (!lapsedAny) return false;
  await auditAsSystem(env.DB, accountId, {
    action: "connection.lapsed", entity_type: "connection", entity_id: "facebook",
    summary: "Meta stopped accepting the Facebook & Instagram connection — posts there go back to being posted by hand",
    meta: { platforms: META_PLATFORMS },
  }).catch(() => {});
  const day = new Date(now).toISOString().slice(0, 10);
  const title = "Facebook & Instagram need reconnecting";
  const body = `${name ? `${name}: ` : ""}Meta stopped accepting mrkd's access, so Facebook and Instagram posts are posted by hand until an admin reconnects, in Settings → Channels.`;
  const { results: admins } = await env.DB.prepare("SELECT user_id FROM memberships WHERE account_id = ? AND role IN ('owner','admin')").bind(accountId).all();
  for (const m of admins || []) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO notifications (id,account_id,user_id,kind,entity_type,entity_id,title,body,read_at,created_at)
       VALUES (?,?,?,'connection.expiring','connection','facebook',?,?,NULL,?)`
    ).bind(`meta-lapsed:${m.user_id}:${accountId}:${day}`, accountId, m.user_id, title, body, now).run().catch(() => null);
  }
  return true;
}
