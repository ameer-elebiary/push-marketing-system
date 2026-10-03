import { enteredRowSql } from "./metrics";
import { clearApprovals } from "./approvals";
import { backoffMs, sanitizeError, shouldAbandon } from "../publish/failure";

// src/db/posts.ts
export async function insertDrafts(db, accountId, brandId, platform, goal, bodies, status = "draft") {
  const now = Date.now();
  const submittedAt = status === "pending_review" ? now : null;
  const ids = bodies.map(() => crypto.randomUUID());
  const stmts = bodies.map(
    (body, i) => db.prepare("INSERT INTO posts (id,account_id,brand_id,platform,goal,body,status,created_at,submitted_at,submitted_by) VALUES (?,?,?,?,?,?,?,?,?,NULL)").bind(ids[i], accountId, brandId, platform, goal, body, status, now, submittedAt)
  );
  await db.batch(stmts);
  return ids;
}
/**
 * These posts, newest first. For returning what a request just created: the
 * routes used to re-list the account and take the first N, which with every
 * draft sharing one created_at -- or a teammate generating at the same
 * moment -- could hand back someone else's posts.
 */
export async function listPostsByIds(db, accountId, ids: string[]) {
  if (!ids.length) return [];
  const { results } = await db.prepare(
    `SELECT * FROM posts WHERE account_id = ? AND id IN (${ids.map(() => "?").join(",")}) ORDER BY created_at DESC, id`
  ).bind(accountId, ...ids).all();
  return results;
}
/**
 * A fresh draft with the same content and media. The way to post something
 * again: a published post cannot be re-queued, since the cron would send it a
 * second time. Media is shared by key, which the sweep counts per reference.
 */
export async function duplicatePost(db, accountId, postId) {
  const id = crypto.randomUUID();
  const res = await db.prepare(
    `INSERT INTO posts (id, account_id, brand_id, platform, goal, body, status, created_at, image_key, image_alt, video_key, carousel, campaign_id, image_plain_key)
     SELECT ?, account_id, brand_id, platform, goal, body, 'draft', ?, image_key, image_alt, video_key, carousel, campaign_id, image_plain_key
     FROM posts WHERE id = ? AND account_id = ?`
  ).bind(id, Date.now(), postId, accountId).run();
  return (res.meta?.changes ?? 0) > 0 ? id : null;
}
/**
 * Posts for the calendar feed: a window around now, capped. The feed is
 * public and polled by calendar apps; reading an account's entire history on
 * every poll was unbounded work behind an unauthenticated URL.
 */
export async function listCalendarPosts(db, accountId, now = Date.now()) {
  const from = now - 90 * 86_400_000;
  const to = now + 366 * 86_400_000;
  const { results } = await db.prepare(
    `SELECT id, platform, body, status, scheduled_at, published_at FROM posts
     WHERE account_id = ? AND COALESCE(published_at, scheduled_at) BETWEEN ? AND ?
     ORDER BY COALESCE(published_at, scheduled_at) LIMIT 1000`
  ).bind(accountId, from, to).all();
  return results;
}
export async function listPosts(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM posts WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
export async function getPost(db, accountId, postId) {
  return await db.prepare("SELECT * FROM posts WHERE id = ? AND account_id = ?").bind(postId, accountId).first();
}
// Refuses a Live post in the same statement, so a publish landing between the
// route's read and this write cannot let the words change after they went out.
export async function updateBody(db, accountId, postId, body) {
  const r = await db.prepare("UPDATE posts SET body = ? WHERE id = ? AND account_id = ? AND status <> 'published'").bind(body, postId, accountId).run();
  return (r.meta?.changes ?? 0) === 1;
}
export async function setVideoKey(db, accountId, postId, key) {
  await db.prepare("UPDATE posts SET video_key = ? WHERE id = ? AND account_id = ?").bind(key, postId, accountId).run();
}
// Refuses a Live post in the same statement, like updateBody: slides landing after a publish would disagree with what went out.
export async function setCarousel(db, accountId, postId, json) {
  const r = await db.prepare("UPDATE posts SET carousel = ? WHERE id = ? AND account_id = ? AND status <> 'published'").bind(json, postId, accountId).run();
  return (r.meta?.changes ?? 0) === 1;
}
export async function setImageKey(db, accountId, postId, key, alt = null) {
  // The clip was animated from the old image. Keeping it would send a video
  // of a picture the author has just replaced. The sweep collects the file.
  // A new picture is plain: a branded version of the old one has nothing to go back to.
  await db.prepare("UPDATE posts SET image_key = ?, image_alt = ?, video_key = NULL, image_plain_key = NULL WHERE id = ? AND account_id = ?").bind(key, alt, postId, accountId).run();
}
/**
 * A branded image on the post, the plain one kept to go back to. The video
 * stays: it shows the same picture. Not on a live post, in the same statement.
 */
export async function setBrandedImage(db, accountId, postId, key, plainKey) {
  const r = await db.prepare("UPDATE posts SET image_key = ?, image_plain_key = ? WHERE id = ? AND account_id = ? AND status <> 'published'").bind(key, plainKey, postId, accountId).run();
  return (r.meta?.changes ?? 0) === 1;
}
export async function revertBrandedImage(db, accountId, postId) {
  const r = await db.prepare("UPDATE posts SET image_key = image_plain_key, image_plain_key = NULL WHERE id = ? AND account_id = ? AND image_plain_key IS NOT NULL AND status <> 'published'").bind(postId, accountId).run();
  return (r.meta?.changes ?? 0) === 1;
}
/** Off the schedule and back to draft, with its approval votes gone. */
export async function revertToDraft(db, accountId, postId) {
  await db.batch([
    db.prepare("UPDATE posts SET status = 'draft', scheduled_at = NULL WHERE id = ? AND account_id = ? AND status <> 'published'").bind(postId, accountId),
    db.prepare("DELETE FROM post_approvals WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
  ]);
}
export async function setStatus(db, accountId, postId, status) {
  await db.prepare("UPDATE posts SET status = ? WHERE id = ? AND account_id = ?").bind(status, postId, accountId).run();
}
var SUBMITTABLE_FROM = ["draft", "rejected"];
var REVIEWABLE_FROM = ["pending_review", "draft", "rejected", "approved", "ready"];
export function canReview(status) {
  return REVIEWABLE_FROM.includes(status);
}
export async function submitForReview(db, accountId, postId, userId) {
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
export async function holdForApprovals(db, accountId, postId) {
  const placeholders = REVIEWABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = 'pending_review'
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(postId, accountId, ...REVIEWABLE_FROM).run();
  return (res.meta.changes ?? 0) > 0;
}
export async function reviewPost(db, accountId, postId, decision, userId, note) {
  const placeholders = REVIEWABLE_FROM.map(() => "?").join(",");
  const res = await db.prepare(
    `UPDATE posts SET status = ?, reviewed_at = ?, reviewed_by = ?, review_note = ?, review_decision = ?
     WHERE id = ? AND account_id = ? AND status IN (${placeholders})`
  ).bind(decision, Date.now(), userId, note ?? null, decision, postId, accountId, ...REVIEWABLE_FROM).run();
  return (res.meta.changes ?? 0) > 0;
}
/**
 * What needs a person today, for the Studio's Today strip. Each list is small
 * and capped: it is a to-do line, not a report.
 */
export async function todayFor(db, accountId: string, opts: { autoSynced: string[] }, now = Date.now()) {
  const hand = await db.prepare(
    `SELECT id, platform, body, scheduled_at, assignee_id FROM posts WHERE account_id = ? AND status = 'scheduled'
       AND handoff_notified_at IS NOT NULL ORDER BY scheduled_at LIMIT 20`
  ).bind(accountId).all();
  const failed = await db.prepare(
    "SELECT id, platform, body FROM posts WHERE account_id = ? AND status = 'failed' ORDER BY publish_failed_at DESC LIMIT 20"
  ).bind(accountId).all();
  const review = await db.prepare("SELECT COUNT(*) AS n FROM posts WHERE account_id = ? AND status = 'pending_review'").bind(accountId).first();
  const results = await db.prepare(
    `SELECT COUNT(*) AS n FROM posts p WHERE p.account_id = ? AND p.status = 'published'
       AND p.published_at <= ? AND p.published_at > ?
       AND p.platform NOT IN (${opts.autoSynced.map(() => "?").join(",") || "''"})
       AND NOT EXISTS (SELECT 1 FROM metrics m WHERE m.post_id = p.id AND (${enteredRowSql("m.")} OR m.id LIKE 'sync:%'))`
  ).bind(accountId, now - RESULTS_NUDGE_AFTER_MS, now - 30 * 86400000, ...opts.autoSynced).first();
  const handN = await db.prepare(
    "SELECT COUNT(*) AS n FROM posts WHERE account_id = ? AND status = 'scheduled' AND handoff_notified_at IS NOT NULL"
  ).bind(accountId).first();
  return {
    handCount: Number(handN?.n) || 0,
    hand: hand.results || [],
    failed: failed.results || [],
    review: Number(review?.n) || 0,
    results: Number(results?.n) || 0,
  };
}
export async function listPendingReview(db, accountId, brandId?) {
  const sql = "SELECT * FROM posts WHERE account_id = ? AND status = 'pending_review'" + (brandId ? " AND brand_id = ?" : "") + " ORDER BY COALESCE(submitted_at, created_at) ASC, id ASC";
  const stmt = brandId ? db.prepare(sql).bind(accountId, brandId) : db.prepare(sql).bind(accountId);
  const { results } = await stmt.all();
  return results;
}
var CLEAR_PUBLISH_FAILURE = "publish_attempts = 0, publish_last_error = NULL, publish_next_attempt_at = NULL, publish_failed_at = NULL";
export async function schedulePost(db, accountId, postId, whenMs) {
  await db.prepare(`UPDATE posts SET scheduled_at = ?, status = 'scheduled', handoff_notified_at = NULL, ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND account_id = ?`).bind(whenMs, postId, accountId).run();
}
/**
 * Posts out for three days whose results nobody has entered, on channels mrkd
 * cannot read numbers from itself (nor a post it already synced: Facebook and
 * Instagram ones it published). Store sales and link clicks arrive on their
 * own, so they do not count as "entered"; reach and likes still need a person.
 */
export const RESULTS_NUDGE_AFTER_MS = 3 * 86400000;
export async function listResultsDue(db, now: number, autoSynced: string[], limit = 100) {
  const { results } = await db.prepare(
    `SELECT p.* FROM posts p
     WHERE p.status = 'published' AND p.results_nudged_at IS NULL
       AND p.published_at <= ? AND p.published_at > ?
       AND p.platform NOT IN (${autoSynced.map(() => "?").join(",") || "''"})
       AND NOT EXISTS (SELECT 1 FROM metrics m WHERE m.post_id = p.id AND (${enteredRowSql("m.")} OR m.id LIKE 'sync:%'))
     ORDER BY p.published_at LIMIT ?`
  ).bind(now - RESULTS_NUDGE_AFTER_MS, now - 7 * 86400000, ...autoSynced, limit).all();
  return results || [];
}
export async function markResultsNudged(db, postId, whenMs) {
  await db.prepare("UPDATE posts SET results_nudged_at = ? WHERE id = ?").bind(whenMs, postId).run();
}
/**
 * Claim a due hand-posted post for its one reminder. Only the sweep that flips
 * the stamp from NULL, for the time it was due, may send it: an overlapping
 * sweep, a reschedule, a delete or an "I posted it" in between all make this
 * false, and the caller then says nothing.
 */
export async function markHandoffNotified(db, postId, scheduledAt, whenMs) {
  const r = await db.prepare(
    "UPDATE posts SET handoff_notified_at = ? WHERE id = ? AND status = 'scheduled' AND scheduled_at = ? AND handoff_notified_at IS NULL"
  ).bind(whenMs, postId, scheduledAt).run();
  return (r?.meta?.changes ?? 0) === 1;
}
/** True when this call published it; false when it was already published (the first record stands). */
export async function markPublished(db, accountId, postId, whenMs, externalId = null) {
  const r = await db.prepare(`UPDATE posts SET published_at = ?, status = 'published', external_id = ?, ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND account_id = ? AND status <> 'published'`).bind(whenMs, externalId, postId, accountId).run();
  return (r?.meta?.changes ?? 1) > 0;
}
export async function deletePost(db, accountId, postId) {
  await db.batch([
    db.prepare("DELETE FROM metrics WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    // Deleting the post is how an owner takes back a wrong link; left behind,
    // the code kept redirecting and each click re-created metrics for a post
    // that no longer existed.
    db.prepare("DELETE FROM tracked_links WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM corrections WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM client_feedback WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM post_comments WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    // The approval casts go with the post for the same reason the thread does: a
    // signature is a statement ABOUT this post and means nothing without it.
    db.prepare("DELETE FROM post_approvals WHERE account_id = ? AND post_id = ?").bind(accountId, postId),
    db.prepare("DELETE FROM posts WHERE account_id = ? AND id = ?").bind(accountId, postId)
  ]);
}
var DUE_BATCH = 200;
var DUE_PER_ACCOUNT_CAP = 50;
var DUE_SCAN_WINDOW = DUE_BATCH * 3;
export async function listDuePosts(db, nowMs2) {
  const { results } = await db.prepare(
    "SELECT * FROM posts WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ? AND (publish_next_attempt_at IS NULL OR publish_next_attempt_at <= ?) AND handoff_notified_at IS NULL ORDER BY scheduled_at, id LIMIT ?"
  ).bind(nowMs2, nowMs2, DUE_SCAN_WINDOW).all();
  const takenPerAccount = new Map();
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
export async function markPublishedById(db, postId, whenMs, externalId = null) {
  const r = await db.prepare(`UPDATE posts SET published_at = ?, status = 'published', external_id = ?, ${CLEAR_PUBLISH_FAILURE} WHERE id = ? AND status <> 'published'`).bind(whenMs, externalId, postId).run();
  return (r?.meta?.changes ?? 1) > 0;
}
/**
 * Two cron sweeps can overlap (a slow publish, a retried invocation) and both
 * read the same due post. Only the sweep whose UPDATE moves the post's next
 * attempt forward may publish it; the other skips it. The lease also stops a
 * sweep that dies mid-publish from blocking the post forever: it is due again
 * once the lease runs out. A failure overwrites it with the real backoff.
 */
export const PUBLISH_LEASE_MS = 10 * 60_000;
export async function claimDuePost(db, postId, nowMs2) {
  const r = await db.prepare(
    "UPDATE posts SET publish_next_attempt_at = ? WHERE id = ? AND status = 'scheduled' AND handoff_notified_at IS NULL AND (publish_next_attempt_at IS NULL OR publish_next_attempt_at <= ?)"
  ).bind(nowMs2 + PUBLISH_LEASE_MS, postId, nowMs2).run();
  return (r.meta?.changes ?? 0) > 0;
}
/** Give a claimed post back, due now (it is being handed to a person instead). */
export async function releaseDuePost(db, postId) {
  await db.prepare("UPDATE posts SET publish_next_attempt_at = NULL WHERE id = ? AND status = 'scheduled'").bind(postId).run();
}
export async function recordPublishFailure(db, post, rawError, nowMs2, permanent = false) {
  const attempts = (post.publish_attempts ?? 0) + 1;
  const error = sanitizeError(rawError);
  // A missing connector or a missing connection will still be missing in six
  // hours, so a permanent failure abandons on the first attempt rather than
  // burning the retry budget and delaying the notification that says so.
  const abandoned = permanent || shouldAbandon(attempts);
  const nextAttemptAt = abandoned ? null : nowMs2 + backoffMs(attempts);
  const res = abandoned ? await db.prepare(
    "UPDATE posts SET status = 'failed', publish_attempts = ?, publish_last_error = ?, publish_next_attempt_at = NULL, publish_failed_at = ? WHERE id = ? AND status = 'scheduled'"
  ).bind(attempts, error, nowMs2, post.id).run() : await db.prepare(
    "UPDATE posts SET publish_attempts = ?, publish_last_error = ?, publish_next_attempt_at = ? WHERE id = ? AND status = 'scheduled'"
  ).bind(attempts, error, nextAttemptAt, post.id).run();
  return { attempts, abandoned, nextAttemptAt, error, applied: (res.meta.changes ?? 0) > 0 };
}
export async function retryFailedPublish(db, accountId, postId, nowMs2) {
  const res = await db.prepare(
    `UPDATE posts SET status = 'scheduled', scheduled_at = ?, ${CLEAR_PUBLISH_FAILURE}
     WHERE id = ? AND account_id = ? AND status = 'failed'`
  ).bind(nowMs2, postId, accountId).run();
  return (res.meta.changes ?? 0) > 0;
}
