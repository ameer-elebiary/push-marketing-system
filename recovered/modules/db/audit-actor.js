// src/db/audit-actor.ts
var SYSTEM_ACTOR_EMAIL = "system@cron";
var SYSTEM_ACTOR_ROLE = "system";
async function resolveActor(db, userId) {
  const user = await findUserById(db, userId).catch(() => null);
  return { actor_user_id: userId, actor_email: user?.email ?? null, actor_role: user?.role ?? null };
}
__name(resolveActor, "resolveActor");
async function auditAsUser(db, accountId, userId, entry) {
  await recordAudit(db, { ...entry, account_id: accountId, ...await resolveActor(db, userId) });
}
__name(auditAsUser, "auditAsUser");
async function auditAsSystem(db, accountId, entry) {
  await recordAudit(db, {
    ...entry,
    account_id: accountId,
    actor_user_id: null,
    actor_email: SYSTEM_ACTOR_EMAIL,
    actor_role: SYSTEM_ACTOR_ROLE
  });
}
__name(auditAsSystem, "auditAsSystem");
