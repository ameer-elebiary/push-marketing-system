// src/db/scroll.ts
async function recordScrollPush(db, accountId, postId, scrollPostId) {
  await db.prepare(
    "INSERT INTO scroll_pushes (id,account_id,post_id,scroll_post_id,created_at) VALUES (?,?,?,?,?)"
  ).bind(crypto.randomUUID(), accountId, postId, scrollPostId, Date.now()).run();
}
__name(recordScrollPush, "recordScrollPush");
async function getScrollPush(db, accountId, postId) {
  return await db.prepare(
    "SELECT * FROM scroll_pushes WHERE post_id = ? AND account_id = ? ORDER BY created_at DESC LIMIT 1"
  ).bind(postId, accountId).first();
}
__name(getScrollPush, "getScrollPush");
