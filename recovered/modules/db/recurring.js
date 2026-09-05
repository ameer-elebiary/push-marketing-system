// src/db/recurring.ts
var CADENCE_MS = { daily: 864e5, weekly: 6048e5 };
async function createJob(db, accountId, input2) {
  const job = {
    id: crypto.randomUUID(),
    account_id: accountId,
    brand_id: input2.brand_id,
    platform: input2.platform,
    goal: input2.goal,
    count: input2.count,
    cadence: input2.cadence,
    active: 1,
    next_run_at: input2.next_run_at,
    last_run_at: null,
    created_at: Date.now()
  };
  await db.prepare(
    "INSERT INTO recurring_jobs (id,account_id,brand_id,platform,goal,count,cadence,active,next_run_at,last_run_at,created_at) VALUES (?,?,?,?,?,?,?,1,?,NULL,?)"
  ).bind(
    job.id,
    job.account_id,
    job.brand_id,
    job.platform,
    job.goal,
    job.count,
    job.cadence,
    job.next_run_at,
    job.created_at
  ).run();
  return job;
}
__name(createJob, "createJob");
async function listJobs(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM recurring_jobs WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listJobs, "listJobs");
async function getJob(db, accountId, id) {
  return await db.prepare("SELECT * FROM recurring_jobs WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
__name(getJob, "getJob");
async function deleteJob(db, accountId, id) {
  await db.prepare("DELETE FROM recurring_jobs WHERE id = ? AND account_id = ?").bind(id, accountId).run();
}
__name(deleteJob, "deleteJob");
async function setJobActive(db, accountId, id, active) {
  await db.prepare("UPDATE recurring_jobs SET active = ? WHERE id = ? AND account_id = ?").bind(active ? 1 : 0, id, accountId).run();
}
__name(setJobActive, "setJobActive");
async function listDueJobs(db, nowMs2, limit = 50) {
  const { results } = await db.prepare(
    "SELECT * FROM recurring_jobs WHERE active = 1 AND next_run_at <= ? ORDER BY next_run_at LIMIT ?"
  ).bind(nowMs2, limit).all();
  return results;
}
__name(listDueJobs, "listDueJobs");
async function markJobRan(db, id, nowMs2, nextRunAt) {
  await db.prepare("UPDATE recurring_jobs SET last_run_at = ?, next_run_at = ? WHERE id = ?").bind(nowMs2, nextRunAt, id).run();
}
__name(markJobRan, "markJobRan");
