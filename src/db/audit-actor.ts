import { recordAudit } from "./audit";

// src/db/audit-actor.ts
var SYSTEM_ACTOR_EMAIL = "system@cron";
var SYSTEM_ACTOR_ROLE = "system";
// The role recorded is the actor's role in the account the entry is written
// to. One person can be owner in one account and viewer in another, and an
// audit row claiming "owner" in the wrong one would be a false record.
export async function resolveActor(db, userId, accountId) {
  const row = await db.prepare(
    "SELECT u.email AS email, m.role AS role FROM users u LEFT JOIN memberships m ON m.user_id = u.id AND m.account_id = ? WHERE u.id = ?"
  ).bind(accountId, userId).first().catch(() => null);
  return { actor_user_id: userId, actor_email: row?.email ?? null, actor_role: row?.role ?? null };
}
export async function auditAsUser(db, accountId, userId, entry) {
  await recordAudit(db, { ...entry, account_id: accountId, ...await resolveActor(db, userId, accountId) });
}
export async function auditAsSystem(db, accountId, entry) {
  await recordAudit(db, {
    ...entry,
    account_id: accountId,
    actor_user_id: null,
    actor_email: SYSTEM_ACTOR_EMAIL,
    actor_role: SYSTEM_ACTOR_ROLE
  });
}
