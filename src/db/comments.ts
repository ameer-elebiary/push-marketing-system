// src/db/comments.ts
var MAX_COMMENT_CHARS = 4e3;
export function normalizeCommentBody(raw2) {
  if (typeof raw2 !== "string") return null;
  const trimmed = raw2.trim();
  if (!trimmed) return null;
  const points = [...trimmed];
  return points.length > MAX_COMMENT_CHARS ? points.slice(0, MAX_COMMENT_CHARS).join("") : trimmed;
}
// authorName is for someone who is not a member (a client): userId is then null.
export async function addComment(db, accountId, postId, userId, body, kind = "comment", authorName: string | null = null) {
  const row = {
    id: crypto.randomUUID(),
    account_id: accountId,
    post_id: postId,
    user_id: userId,
    body: normalizeCommentBody(body) ?? "",
    kind,
    author_name: authorName,
    created_at: Date.now()
  };
  await db.prepare(
    "INSERT INTO post_comments (id,account_id,post_id,user_id,body,kind,author_name,created_at) VALUES (?,?,?,?,?,?,?,?)"
  ).bind(row.id, row.account_id, row.post_id, row.user_id, row.body, row.kind, row.author_name, row.created_at).run();
  return row;
}
export async function listComments(db, accountId, postId) {
  const { results } = await db.prepare(
    "SELECT * FROM post_comments WHERE account_id = ? AND post_id = ? ORDER BY created_at ASC, rowid ASC"
  ).bind(accountId, postId).all();
  return results;
}
export async function getComment(db, accountId, commentId) {
  return await db.prepare("SELECT * FROM post_comments WHERE id = ? AND account_id = ?").bind(commentId, accountId).first();
}
export async function deleteComment(db, accountId, commentId) {
  const res = await db.prepare("DELETE FROM post_comments WHERE id = ? AND account_id = ?").bind(commentId, accountId).run();
  return (res.meta.changes ?? 0) > 0;
}
