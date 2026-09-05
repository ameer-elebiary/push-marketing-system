// src/db/approvals.ts
async function recordApproval(db, accountId, postId, userId, decision, note) {
  const row = {
    id: crypto.randomUUID(),
    account_id: accountId,
    post_id: postId,
    user_id: userId,
    decision,
    note: note ?? null,
    created_at: Date.now()
  };
  await db.prepare(
    "INSERT INTO post_approvals (id,account_id,post_id,user_id,decision,note,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(row.id, row.account_id, row.post_id, row.user_id, row.decision, row.note, row.created_at).run();
  return row;
}
__name(recordApproval, "recordApproval");
async function listApprovals(db, accountId, postId) {
  const { results } = await db.prepare(
    "SELECT * FROM post_approvals WHERE account_id = ? AND post_id = ? ORDER BY created_at ASC, rowid ASC"
  ).bind(accountId, postId).all();
  return results;
}
__name(listApprovals, "listApprovals");
async function listApprovalsForPosts(db, accountId, postIds) {
  const out = /* @__PURE__ */ new Map();
  if (postIds.length === 0) return out;
  const unique = [...new Set(postIds)];
  const placeholders = unique.map(() => "?").join(",");
  const { results } = await db.prepare(
    `SELECT * FROM post_approvals WHERE account_id = ? AND post_id IN (${placeholders})
     ORDER BY created_at ASC, rowid ASC`
  ).bind(accountId, ...unique).all();
  for (const row of results) {
    const arr = out.get(row.post_id) ?? [];
    arr.push(row);
    out.set(row.post_id, arr);
  }
  return out;
}
__name(listApprovalsForPosts, "listApprovalsForPosts");
async function clearApprovals(db, accountId, postId) {
  await db.prepare("DELETE FROM post_approvals WHERE account_id = ? AND post_id = ?").bind(accountId, postId).run();
}
__name(clearApprovals, "clearApprovals");
