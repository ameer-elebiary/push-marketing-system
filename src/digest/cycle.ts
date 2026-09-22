import type { Env } from "../types";
import { listAllAccountsWithOwnerPage } from "../db/accounts";
import { auditAsSystem } from "../db/audit-actor";

// src/digest/cycle.ts
export var WEEKLY_CYCLE_KEY = "digest:weekly:cycle";
export var APPROVAL_CYCLE_KEY = "digest:approvals:cycle";
var DIGEST_AUDIT_ACCOUNT_ID = "system";
var IDLE = {
  ran: false,
  processed: 0,
  processedTotal: 0,
  complete: true,
  cursor: null,
  carriedOver: 0
};
async function readCycle(kv, key) {
  if (!kv) return null;
  const raw2 = await kv.get(key).catch(() => null);
  if (!raw2) return null;
  try {
    const parsed = JSON.parse(raw2);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
async function writeCycle(kv, key, state) {
  if (!kv) return;
  try {
    await kv.put(key, JSON.stringify(state));
  } catch {
  }
}
async function clearCycle(kv, key) {
  if (!kv) return;
  try {
    await kv.delete(key);
  } catch {
  }
}
export async function runAccountCycleTick(env: Env, opts) {
  const kv = env.RL;
  const now = opts.now ?? Date.now();
  let state = await readCycle(kv, opts.key);
  if (state) {
    if (opts.open) state = { ...state, carriedOver: state.carriedOver + 1 };
  } else {
    if (!opts.open) return IDLE;
    state = { job: opts.job, startedAt: now, cursor: null, processed: 0, ticks: 0, carriedOver: 0 };
  }
  const page = await listAllAccountsWithOwnerPage(env.DB, { after: state.cursor, limit: opts.batch });
  for (const account of page.rows) await opts.handle(account);
  const next = {
    ...state,
    processed: state.processed + page.rows.length,
    ticks: state.ticks + 1,
    // An empty page leaves the cursor where it was — there is nothing to advance past,
    // and the cycle is closing anyway.
    cursor: page.next ?? state.cursor
  };
  if (page.complete) await clearCycle(kv, opts.key);
  else await writeCycle(kv, opts.key, next);
  await auditAsSystem(env.DB, DIGEST_AUDIT_ACCOUNT_ID, {
    action: "digest.coverage",
    entity_type: "digest",
    entity_id: opts.job,
    summary: page.complete ? `${opts.job} digest cycle complete \u2014 ${next.processed} account${next.processed === 1 ? "" : "s"} covered in ${next.ticks} tick${next.ticks === 1 ? "" : "s"}` : `${opts.job} digest cycle in progress \u2014 ${next.processed} account${next.processed === 1 ? "" : "s"} covered so far`,
    meta: {
      job: opts.job,
      batch: opts.batch,
      processed_this_tick: page.rows.length,
      processed_total: next.processed,
      ticks: next.ticks,
      carried_over: next.carriedOver,
      complete: page.complete,
      started_at: next.startedAt,
      cursor_created_at: next.cursor?.createdAt ?? null,
      cursor_id: next.cursor?.id ?? null,
      kv: !!kv,
      ...opts.meta ? opts.meta() : {}
    }
  });
  return {
    ran: true,
    processed: page.rows.length,
    processedTotal: next.processed,
    complete: page.complete,
    cursor: page.complete ? null : next.cursor,
    carriedOver: next.carriedOver
  };
}
