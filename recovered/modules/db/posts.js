// src/db/posts.ts
async function insertDrafts(db, accountId, brandId, platform, goal, bodies, status = "draft") {
  const now = Date.now();
  const submittedAt = status === "pending_review" ? now : null;
  const stmts = bodies.map(
    (body) => db.prepare("INSERT INTO posts (id,account_id,brand_id,platform,goal,body,status,created_at,submitted_at,submitted_by) VALUES (?,?,?,?,?,?,?,?,?,NULL)").bind(crypto.randomUUID(), accountId, brandId, platform, goal, body, status, now, submittedAt)
  );
  await db.batch(stmts);
}
__name(insertDrafts, "insertDrafts");
async function listPosts(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM posts WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listPosts, "listPosts");
async function getPost(db, accountId, postId) {
  return await db.prepare("SELECT * FROM posts WHERE id = ? AND account_id = ?").bind(postId, accountId).first();
}
__name(getPost, "getPost");
async function updateBody(db, accountId, postId, body) {
  await db.prepare("UPDATE posts SET body = ? WHERE id = ? AND account_id = ?").bind(body, postId, accountId).run();
}
__name(updateBody, "updateBody");
async function setImageKey(db, accountId, postId, key) {
  await db.prepare("UPDATE posts SET image_key = ? WHERE id = ? AND account_id = ?").bind(key, postId, accountId).run();
}
__name(setImageKey, "setImageKey");
async function setStatus(db, accountId, postId, status) {
  await db.prepare("UPDATE posts SET status = ? WHERE id = ? AND account_id = ?").bind(status, postId, accountId).run();
}
__name(setStatus, "setStatus");
var SUBMITTABLE_FROM = ["draft", "rejected"];
var REVIEWABLE_FROM = ["pending_review", "draft", "rejected", "approved", "ready"];
function canReview(status) {
  return REVIEWABLE_FROM.includes(status);
}
__name(canReview, "canReview");
async function submitForReview(db, accountId, postId, userId) {
  const placeholders = SUBMITTABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = 'pending_review', submitted_at = ?, submitted_by = ?,
       reviewed_at = NULL, reviewed_by = NULL, review_note = NULL, review_decision = NULL
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(Date.now(), userId, postId, accountId, ...SUBMITTABLE_FROM).run();
  if ((res.meta.changes ?? 0) === 0) return false;
  await clearApprovals(db, accountId, postId);
  return true;
}
__name(submitForReview, "submitForReview");
async function holdForApprovals(db, accountId, postId) {
  const placeholders = REVIEWABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = 'pending_review'
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(postId, accountId, ...REVIEWABLE_FROM).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(holdForApprovals, "holdForApprovals");
async function reviewPost(db, accountId, postId, decision, userId, note) {
  const placeholders = REVIEWABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = ?, reviewed_at = ?, reviewed_by = ?, review_note = ?, review_decision = ?
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(decision, Date.now(), userId, note ?? null, decision, postId, accountId, ...REVIEWABLE_FROM).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(reviewPost, "reviewPost");
async function listPendingReview(db, accountId, brandId) {
  const sql = "SELECT * FROM posts WHERE account_id = ? AND status = 'pending_review'" + (brandId ? " AND brand_id = ?" : "") + " ORDER BY COALESCE(submitted_at, created_at) ASC, id ASC";
  const stmt = brandId ? db.prepare(sql).bind(accountId, brandId) : db.prepare(sql).bind(accountId);
  const { results } = await stmt.all();
  return results;
}
__name(listPendingReview, "listPendingReview");
var CLEAR_PUBLISH_FAILURE = "publish_attempts = 0, publish_last_error = NULL, publish_next_attempt_at = NULL, publish_failed_at = NULL";
async function schedulePost(db, accountId, postId, whenMs) {
  await db.prepare(`UPDATE posts SET scheduled_at = ?, status = 'scheduled', ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND account_id = ?`).bind(whenMs, postId, accountId).run();
}
__name(schedulePost, "schedulePost");
async function markPublished(db, accountId, postId, whenMs) {
  await db.prepare(`UPDATE posts SET published_at = ?, status = 'published', ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND account_id = ?`).bind(whenMs, postId, accountId).run();
}
__name(markPublished, "markPublished");
async function deletePost(db, accountId, postId) {
  await db.batch([
    db.prepare("DELETE FROM metrics WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM corrections WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM post_comments WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    // The approval casts go with the post for the same reason the thread does: a
    // signature is a statement ABOUT this post and means nothing without it.
    db.prepare("DELETE FROM post_approvals WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM posts WHERE account_id = ? AND id = ?").bind(accountId, postId)
  ]);
}
__name(deletePost, "deletePost");
var DUE_BATCH = 200;
var DUE_PER_ACCOUNT_CAP = 50;
var DUE_SCAN_WINDOW = DUE_BATCH * 3;
async function listDuePosts(db, nowMs2) {
  const { results } = await db.prepare(
    "SELECT * FROM posts WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ? AND (publish_next_attempt_at IS NULL OR publish_next_attempt_at <= ?) ORDER BY scheduled_at, id LIMIT ?"
  ).bind(nowMs2, nowMs2, DUE_SCAN_WINDOW).all();
  const takenPerAccount = /* @__PURE__ */ new Map();
  const batch = [];
  const overflow = [];
  for (const post of results) {
    if (batch.length >= DUE_BATCH) break;
    const taken = takenPerAccount.get(post.account_id) ?? 0;
    if (taken >= DUE_PER_ACCOUNT_CAP) {
      overflow.push(post);
      continue;
    }
    takenPerAccount.set(post.account_id, taken + 1);
    batch.push(post);
  }
  for (const post of overflow) {
    if (batch.length >= DUE_BATCH) break;
    batch.push(post);
  }
  batch.sort((a, b) => (a.scheduled_at ?? 0) - (b.scheduled_at ?? 0) || a.id.localeCompare(b.id));
  return batch;
}
__name(listDuePosts, "listDuePosts");
async function markPublishedById(db, postId, whenMs) {
  await db.prepare(`UPDATE posts SET published_at = ?, status = 'published', ${CLEAR_PUBLISH_FAILURE} WHERE id = ?`).bind(whenMs, postId).run();
}
__name(markPublishedById, "markPublishedById");
async function recordPublishFailure(db, post, rawError, nowMs2) {
  const attempts = (post.publish_attempts ?? 0) + 1;
  const error = sanitizeError(rawError);
  const abandoned = shouldAbandon(attempts);
  const nextAttemptAt = abandoned ? null : nowMs2 + backoffMs(attempts);
  const res = abandoned ? await db.prepare(
    "UPDATE posts SET status = 'failed', publish_attempts = ?, publish_last_error = ?, publish_next_attempt_at = NULL, publish_failed_at = ? WHERE id = ? AND status = 'scheduled'"
  ).bind(attempts, error, nowMs2, post.id).run() : await db.prepare(
    "UPDATE posts SET publish_attempts = ?, publish_last_error = ?, publish_next_attempt_at = ? WHERE id = ? AND status = 'scheduled'"
  ).bind(attempts, error, nextAttemptAt, post.id).run();
  return { attempts, abandoned, nextAttemptAt, error, applied: (res.meta.changes ?? 0) > 0 };
}
__name(recordPublishFailure, "recordPublishFailure");
async function retryFailedPublish(db, accountId, postId, nowMs2) {
  const res = await db.prepare(
    `UPDATE posts SET status = 'scheduled', scheduled_at = ?, ${CLEAR_PUBLISH_FAILURE}
     WHERE id = ? AND account_id = ? AND status = 'failed'`
  ).bind(nowMs2, postId, accountId).run();
  return (res.meta.changes ?? 0) > 0;
}
__name(retryFailedPublish, "retryFailedPublish");
