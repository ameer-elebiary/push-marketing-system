import type { Env } from "../types";
import { auditAsSystem } from "../db/audit-actor";

// src/retention/media-sweep.ts
var MEDIA_SWEEP_GRACE_MS = 24 * 60 * 60 * 1e3;
var SWEEP_MAX_OBJECTS_PER_RUN = 5e3;
var SWEEP_MAX_DELETES_PER_RUN = 1e3;
var SWEEP_LIST_PAGE = 1e3;
var SWEEP_LOOKUP_CHUNK = 90;
var SWEEP_DELETE_BATCH = 1e3;
var SWEEP_CURSOR_KEY = "media-sweep:cursor";
function classifyMediaKey(key) {
  if (!key) return { kind: "unknown" };
  const slash = key.indexOf("/");
  if (slash <= 0 || slash === key.length - 1) return { kind: "unknown" };
  const head = key.slice(0, slash);
  const rest = key.slice(slash + 1);
  if (head === "wl") {
    if (rest.includes("/") || !rest.endsWith(".png")) return { kind: "unknown" };
    const accountId = rest.slice(0, -".png".length);
    return accountId ? { kind: "logo", accountId } : { kind: "unknown" };
  }
  return { kind: "post", accountId: head };
}
function keySet(rows) {
  const s = new Set();
  for (const r of rows) if (r.k) s.add(r.k);
  return s;
}
async function postsIndexPopulated(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM posts WHERE image_key IS NOT NULL").first();
  return (row?.n ?? 0) > 0;
}
async function logoIndexPopulated(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM settings WHERE wl_logo_key IS NOT NULL").first();
  return (row?.n ?? 0) > 0;
}
async function referencedKeys(db, column, table, keys, chunk) {
  const found = new Set();
  for (let i = 0; i < keys.length; i += chunk) {
    const slice = keys.slice(i, i + chunk);
    const placeholders = slice.map(() => "?").join(",");
    const { results } = await db.prepare(
      `SELECT ${column} AS k FROM ${table} WHERE ${column} IN (${placeholders})`
    ).bind(...slice).all();
    for (const k of keySet(results)) found.add(k);
  }
  return found;
}
// Carousel slides are listed inside posts.carousel (JSON), not in a column of their own.
async function carouselKeys(db, keys, chunk) {
  const found = new Set();
  for (let i = 0; i < keys.length; i += chunk) {
    const slice = keys.slice(i, i + chunk);
    const { results } = await db.prepare(
      `SELECT json_extract(j.value, '$.key') AS k FROM posts p, json_each(CASE WHEN json_valid(p.carousel) THEN p.carousel ELSE '{}' END, '$.slides') j
       WHERE p.carousel IS NOT NULL AND json_extract(j.value, '$.key') IN (${slice.map(() => "?").join(",")})`
    ).bind(...slice).all();
    for (const k of keySet(results)) found.add(k);
  }
  return found;
}
async function sweepOrphanMedia(bucket, db, kv, opts: Record<string, any> = {}) {
  const now = opts.now ?? Date.now();
  const graceMs = opts.graceMs ?? MEDIA_SWEEP_GRACE_MS;
  const maxObjects = opts.maxObjects ?? SWEEP_MAX_OBJECTS_PER_RUN;
  const maxDeletes = opts.maxDeletes ?? SWEEP_MAX_DELETES_PER_RUN;
  const pageSize = Math.min(opts.pageSize ?? SWEEP_LIST_PAGE, SWEEP_LIST_PAGE);
  const lookupChunk = opts.lookupChunk ?? SWEEP_LOOKUP_CHUNK;
  const deleteBatch = Math.min(opts.deleteBatch ?? SWEEP_DELETE_BATCH, SWEEP_DELETE_BATCH);
  const cutoff = now - graceMs;
  const report = {
    scanned: 0,
    candidates: 0,
    deleted: 0,
    skippedRecent: 0,
    unrecognised: 0,
    aborted: [],
    complete: false
  };
  const perAccount = new Map();
  const tally = (accountId, kind) => {
    const cur = perAccount.get(accountId) ?? { post: 0, logo: 0 };
    cur[kind] += 1;
    perAccount.set(accountId, cur);
  };
  let postsOk;
  let logosOk;
  let cursor = kv ? await kv.get(SWEEP_CURSOR_KEY).catch(() => null) ?? void 0 : void 0;
  const saveCursor = async (value) => {
    if (!kv) return;
    try {
      if (value) await kv.put(SWEEP_CURSOR_KEY, value);
      else await kv.delete(SWEEP_CURSOR_KEY);
    } catch {
    }
  };
  const flushAudit = async () => {
    for (const [accountId, counts] of perAccount) {
      const total = counts.post + counts.logo;
      if (total === 0) continue;
      await auditAsSystem(db, accountId, {
        action: "media.swept",
        entity_type: "media",
        entity_id: null,
        summary: `Removed ${total} orphaned media object${total === 1 ? "" : "s"} with no owning record`,
        meta: { deleted: total, post_images: counts.post, logos: counts.logo, grace_ms: graceMs }
      });
    }
  };
  for (; ; ) {
    const pageStartCursor = cursor;
    const page = await bucket.list({ cursor, limit: pageSize });
    const postCandidates = [];
    const logoCandidates = [];
    const owners = new Map();
    for (const obj of page.objects) {
      const uploaded = obj.uploaded instanceof Date ? obj.uploaded.getTime() : Number(obj.uploaded);
      if (!Number.isFinite(uploaded) || uploaded >= cutoff) {
        report.skippedRecent++;
        continue;
      }
      const cls = classifyMediaKey(obj.key);
      if (cls.kind === "unknown") {
        report.unrecognised++;
        continue;
      }
      owners.set(obj.key, cls.accountId);
      (cls.kind === "post" ? postCandidates : logoCandidates).push(obj.key);
    }
    report.candidates += postCandidates.length + logoCandidates.length;
    const orphans = [];
    if (postCandidates.length > 0) {
      if (postsOk === void 0) {
        postsOk = await postsIndexPopulated(db);
        if (!postsOk) report.aborted.push("posts-index-empty");
      }
      if (postsOk) {
        const referenced = await referencedKeys(db, "image_key", "posts", postCandidates, lookupChunk);
        // Videos live under the same prefix. Only image_key used to be looked
        // up, so every generated clip read as an orphan and was deleted the
        // first Monday after it was made.
        const videos = await referencedKeys(db, "video_key", "posts", postCandidates, lookupChunk);
        const slides = await carouselKeys(db, postCandidates, lookupChunk);
        // Same prefix again: the plain image under a branded one, and brand-kit logos.
        const plain = await referencedKeys(db, "image_plain_key", "posts", postCandidates, lookupChunk);
        const logos = await referencedKeys(db, "kit_logo_key", "brands", postCandidates, lookupChunk);
        for (const key of postCandidates) if (!referenced.has(key) && !videos.has(key) && !slides.has(key) && !plain.has(key) && !logos.has(key)) orphans.push({ key, kind: "post" });
      }
    }
    if (logoCandidates.length > 0) {
      if (logosOk === void 0) {
        logosOk = await logoIndexPopulated(db);
        if (!logosOk) report.aborted.push("logo-index-empty");
      }
      if (logosOk) {
        const referenced = await referencedKeys(db, "wl_logo_key", "settings", logoCandidates, lookupChunk);
        for (const key of logoCandidates) if (!referenced.has(key)) orphans.push({ key, kind: "logo" });
      }
    }
    const budget = maxDeletes - report.deleted;
    const doomed = orphans.slice(0, Math.max(0, budget));
    for (let i = 0; i < doomed.length; i += deleteBatch) {
      const slice = doomed.slice(i, i + deleteBatch);
      await bucket.delete(slice.map((d) => d.key));
      report.deleted += slice.length;
      for (const d of slice) tally(owners.get(d.key) ?? "unknown", d.kind);
    }
    report.scanned += page.objects.length;
    if (doomed.length < orphans.length) {
      await saveCursor(pageStartCursor);
      report.complete = false;
      await flushAudit();
      return report;
    }
    if (!page.truncated) {
      await saveCursor(void 0);
      report.complete = true;
      await flushAudit();
      return report;
    }
    cursor = page.cursor;
    if (report.scanned >= maxObjects || report.deleted >= maxDeletes) {
      await saveCursor(cursor);
      report.complete = false;
      await flushAudit();
      return report;
    }
  }
}
export async function runMediaSweep(env: Env, opts: Record<string, any> = {}) {
  return await sweepOrphanMedia(env.MEDIA, env.DB, env.RL, opts);
}
