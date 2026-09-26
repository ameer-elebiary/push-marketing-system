import type { Env } from "../types";
import { deleteAccountCascade } from "../db/accounts";
import { seedDemo } from "./seed";

export var SAMPLE_ACCOUNT_NAME = "Sample — Nimbus Coffee";
// A build older than this that never finished is dead, not in progress.
var STALE_BUILD_MS = 120_000;

export class SampleBusy extends Error {}

// src/demo/sample.ts
// This person's sample workspace: found if it exists, built once if not. The seat
// is viewer, so nothing in it can be generated, approved or published -- it is for
// looking around, it costs nothing, and it stays as it was built.
//
// One per person is enforced by the UNIQUE sample_user_id (0012): a parallel
// request loses the INSERT and is told to retry. sample_ready is written last, so
// a build that died half way is never returned; once stale it is thrown away.
export async function sampleAccountFor(env: Env, userId: string, now = Date.now()) {
  const db = env.DB;
  const row = await db.prepare("SELECT id, sample_ready, created_at FROM accounts WHERE sample_user_id = ?").bind(userId).first();
  if (row?.sample_ready) return row.id as string;
  if (row) {
    if (now - Number(row.created_at) < STALE_BUILD_MS) throw new SampleBusy();
    await deleteAccountCascade(db, row.id);
  }
  const id = crypto.randomUUID();
  const claimed = await db.prepare(
    "INSERT OR IGNORE INTO accounts (id,name,created_at,is_sample,sample_user_id) VALUES (?,?,?,1,?)"
  ).bind(id, SAMPLE_ACCOUNT_NAME, now, userId).run();
  if ((claimed.meta?.changes ?? 0) !== 1) throw new SampleBusy();
  await db.batch([
    db.prepare("INSERT INTO memberships (user_id,account_id,role,created_at) VALUES (?,?,'viewer',?)").bind(userId, id, now),
    db.prepare("INSERT INTO settings (account_id, social_requires_approval) VALUES (?, 1)").bind(id)
  ]);
  await seedDemo(env, id, userId);
  await db.prepare("UPDATE accounts SET sample_ready = 1 WHERE id = ?").bind(id).run();
  return id;
}
