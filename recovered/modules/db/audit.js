// src/db/audit.ts
var DEFAULT_LIMIT = 100;
var MAX_LIMIT = 500;
function safeJsonStringify(meta2) {
  if (meta2 === null || meta2 === void 0) return null;
  try {
    return JSON.stringify(meta2) ?? null;
  } catch {
    return null;
  }
}
__name(safeJsonStringify, "safeJsonStringify");
function parseMeta(raw2) {
  if (!raw2) return null;
  try {
    const parsed = JSON.parse(raw2);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
__name(parseMeta, "parseMeta");
async function recordAudit(db, entry) {
  try {
    await db.prepare(
      "INSERT INTO audit_log (id,account_id,actor_user_id,actor_email,actor_role,action,entity_type,entity_id,summary,meta,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
    ).bind(
      crypto.randomUUID(),
      entry.account_id,
      entry.actor_user_id ?? null,
      entry.actor_email ?? null,
      entry.actor_role ?? null,
      entry.action,
      entry.entity_type,
      entry.entity_id ?? null,
      entry.summary ?? null,
      safeJsonStringify(entry.meta),
      Date.now()
    ).run();
  } catch {
  }
}
__name(recordAudit, "recordAudit");
async function listAudit(db, accountId, opts = {}) {
  const where = ["account_id = ?"];
  const vals = [accountId];
  if (opts.entityType !== void 0) {
    where.push("entity_type = ?");
    vals.push(opts.entityType);
  }
  if (opts.entityId !== void 0) {
    where.push("entity_id = ?");
    vals.push(opts.entityId);
  }
  if (opts.action !== void 0) {
    where.push("action = ?");
    vals.push(opts.action);
  }
  if (opts.actorUserId !== void 0) {
    where.push("actor_user_id = ?");
    vals.push(opts.actorUserId);
  }
  if (opts.actor === "system") {
    where.push("actor_user_id IS NULL");
  } else if (opts.actor === "human") {
    where.push("actor_user_id IS NOT NULL");
  }
  if (opts.since !== void 0 && Number.isFinite(Number(opts.since))) {
    where.push("created_at >= ?");
    vals.push(Math.trunc(Number(opts.since)));
  }
  const requested = Math.trunc(Number(opts.limit));
  const limit = Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_LIMIT) : DEFAULT_LIMIT;
  vals.push(limit);
  const { results } = await db.prepare(
    `SELECT * FROM audit_log WHERE ${where.join(" AND ")} ORDER BY created_at DESC, seq DESC LIMIT ?`
  ).bind(...vals).all();
  return results.map((r) => ({ ...r, meta: parseMeta(r.meta) }));
}
__name(listAudit, "listAudit");
