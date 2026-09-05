// src/db/recurring.ts
export var CADENCE_MS = { daily: 864e5, weekly: 6048e5 };
export async function createJob(db, accountId, input) {
  const job = {
    id: crypto.randomUUID(),
    account_id: accountId,
    brand_id: input.brand_id,
    platform: input.platform,
    goal: input.goal,
    count: input.count,
    cadence: input.cadence,
    active: 1,
    next_run_at: input.next_run_at,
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
export async function listJobs(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM recurring_jobs WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
export async function getJob(db, accountId, id) {
  return await db.prepare("SELECT * FROM recurring_jobs WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
export async function deleteJob(db, accountId, id) {
  await db.prepare("DELETE FROM recurring_jobs WHERE id = ? AND account_id = ?").bind(id, accountId).run();
}
export async function setJobActive(db, accountId, id, active) {
  await db.prepare("UPDATE recurring_jobs SET active = ? WHERE id = ? AND account_id = ?").bind(active ? 1 : 0, id, accountId).run();
}
export async function listDueJobs(db, nowMs2, limit = 50) {
  const { results } = await db.prepare(
    "SELECT * FROM recurring_jobs WHERE active = 1 AND next_run_at <= ? ORDER BY next_run_at LIMIT ?"
  ).bind(nowMs2, limit).all();
  return results;
}
export async function markJobRan(db, id, nowMs2, nextRunAt) {
  await db.prepare("UPDATE recurring_jobs SET last_run_at = ?, next_run_at = ? WHERE id = ?").bind(nowMs2, nextRunAt, id).run();
}
