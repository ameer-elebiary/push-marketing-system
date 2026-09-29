import type { Env } from "../types";
import { captureError } from "./capture";

// src/observability/cron.ts
export var JOB = {
  autoPublish: "auto-publish",
  recurringGenerations: "recurring-generations",
  notificationPrune: "notification-prune",
  weeklyDigestDrain: "weekly-digest-drain",
  approvalDigestDrain: "approval-digest-drain",
  weeklyDigest: "weekly-digest",
  mediaSweep: "media-sweep",
  approvalDigest: "approval-digest",
  metricsSync: "metrics-sync",
  resultsNudge: "results-nudge",
  linkedinExpiry: "linkedin-expiry"
};
var MIN = 6e4;
var HOUR = 60 * MIN;
var DAY = 24 * HOUR;
export var CRON_JOBS = [
  { name: JOB.autoPublish, label: "Auto-publish sweep", staleAfterMs: 20 * MIN },
  { name: JOB.recurringGenerations, label: "Recurring generations", staleAfterMs: 20 * MIN },
  { name: JOB.metricsSync, label: "Engagement sync (Bluesky, Mastodon)", staleAfterMs: 20 * MIN },
  { name: JOB.notificationPrune, label: "Notification prune", staleAfterMs: 20 * MIN },
  { name: JOB.resultsNudge, label: "Results reminders", staleAfterMs: 20 * MIN },
  { name: JOB.weeklyDigestDrain, label: "Weekly digest drain", staleAfterMs: 20 * MIN },
  { name: JOB.approvalDigestDrain, label: "Approver digest drain", staleAfterMs: 20 * MIN },
  { name: JOB.weeklyDigest, label: "Weekly owner digest", staleAfterMs: 8 * DAY },
  { name: JOB.mediaSweep, label: "R2 orphan sweep", staleAfterMs: 8 * DAY },
  { name: JOB.approvalDigest, label: "Approver digest", staleAfterMs: 4 * DAY },
  { name: JOB.linkedinExpiry, label: "LinkedIn sign-in expiry warnings", staleAfterMs: 4 * DAY }
];
async function recordHeartbeat(env: Env, job, at = Date.now()) {
  try {
    await env.DB.prepare(
      `INSERT INTO cron_heartbeats (job, last_success_at) VALUES (?, ?)
       ON CONFLICT(job) DO UPDATE SET last_success_at = excluded.last_success_at`
    ).bind(job, at).run();
  } catch {
  }
}
export async function readHeartbeat(env: Env, job) {
  try {
    const row = await env.DB.prepare("SELECT last_success_at FROM cron_heartbeats WHERE job = ?").bind(job).first();
    if (!row) return null;
    const n = Number(row.last_success_at);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}
export async function runCronJob(env: Env, name, run, waitUntil) {
  try {
    await run();
    await recordHeartbeat(env, name);
  } catch (e) {
    await captureError(env, { source: `cron:${name}`, severity: "critical", waitUntil }, e);
  }
}
