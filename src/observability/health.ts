import type { Env } from "../types";
import { CRON_JOBS, readHeartbeat } from "./cron";

// src/observability/health.ts
var DEFAULT_LIMIT3 = 50;
var MAX_LIMIT3 = 200;
function clampLimit2(raw2) {
  const n = Math.trunc(Number(raw2));
  return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_LIMIT3) : DEFAULT_LIMIT3;
}
export async function systemHealth(env: Env, nowMs2 = Date.now(), limit = DEFAULT_LIMIT3) {
  const { results: errs } = await env.DB.prepare(
    "SELECT id,source,message,stack,account_id,severity,created_at FROM error_log ORDER BY created_at DESC, seq DESC LIMIT ?"
  ).bind(clampLimit2(limit)).all();
  const { results: counts } = await env.DB.prepare(
    "SELECT source, COUNT(*) AS count FROM error_log GROUP BY source ORDER BY count DESC, source ASC LIMIT 50"
  ).bind().all();
  const total = (await env.DB.prepare("SELECT COUNT(*) AS n FROM error_log").first())?.n ?? 0;
  const heartbeats = await Promise.all(
    CRON_JOBS.map(async (j) => {
      const last = await readHeartbeat(env, j.name);
      const status = last == null ? "never" : nowMs2 - last > j.staleAfterMs ? "stale" : "ok";
      return {
        name: j.name,
        label: j.label,
        last_success_at: last,
        stale_after_ms: j.staleAfterMs,
        status,
        stale: status === "stale"
      };
    })
  );
  return { errors: errs, counts_by_source: counts, heartbeats, error_count: total };
}
