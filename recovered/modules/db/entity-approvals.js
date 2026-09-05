// src/db/entity-approvals.ts
var CAMPAIGN_BUDGET = "campaign_budget";
async function recordEntityApproval(db, accountId, entityType, entityId, userId, decision, note) {
  const row = {
    id: crypto.randomUUID(),
    account_id: accountId,
    entity_type: entityType,
    entity_id: entityId,
    user_id: userId,
    decision,
    note: note ?? null,
    created_at: Date.now()
  };
  await db.prepare(
    `INSERT INTO entity_approvals (id,account_id,entity_type,entity_id,user_id,decision,note,created_at)
     VALUES (?,?,?,?,?,?,?,?)`
  ).bind(
    row.id,
    row.account_id,
    row.entity_type,
    row.entity_id,
    row.user_id,
    row.decision,
    row.note,
    row.created_at
  ).run();
  return row;
}
__name(recordEntityApproval, "recordEntityApproval");
async function listEntityApprovals(db, accountId, entityType, entityId) {
  const { results } = await db.prepare(
    `SELECT * FROM entity_approvals
     WHERE account_id = ? AND entity_type = ? AND entity_id = ?
     ORDER BY created_at ASC, rowid ASC`
  ).bind(accountId, entityType, entityId).all();
  return results;
}
__name(listEntityApprovals, "listEntityApprovals");
async function listEntityApprovalsFor(db, accountId, entityType, entityIds) {
  const out = /* @__PURE__ */ new Map();
  if (entityIds.length === 0) return out;
  const unique = [...new Set(entityIds)];
  const placeholders = unique.map(() => "?").join(",");
  const { results } = await db.prepare(
    `SELECT * FROM entity_approvals
     WHERE account_id = ? AND entity_type = ? AND entity_id IN (${placeholders})
     ORDER BY created_at ASC, rowid ASC`
  ).bind(accountId, entityType, ...unique).all();
  for (const row of results) {
    const arr = out.get(row.entity_id) ?? [];
    arr.push(row);
    out.set(row.entity_id, arr);
  }
  return out;
}
__name(listEntityApprovalsFor, "listEntityApprovalsFor");
async function clearEntityApprovals(db, accountId, entityType, entityId) {
  await db.prepare(
    "DELETE FROM entity_approvals WHERE account_id = ? AND entity_type = ? AND entity_id = ?"
  ).bind(accountId, entityType, entityId).run();
}
__name(clearEntityApprovals, "clearEntityApprovals");
