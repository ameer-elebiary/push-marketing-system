import type { Env } from "../types";
import { seedDemo } from "./seed";

export var SAMPLE_ACCOUNT_NAME = "Sample — Nimbus Coffee";

// src/demo/sample.ts
// This person's sample workspace: found if it exists, built once if not. The seat
// is viewer, so nothing in it can be generated, approved or published -- it is for
// looking around, it costs nothing, and it stays as it was built.
export async function sampleAccountFor(env: Env, userId: string) {
  const found = await env.DB.prepare(
    "SELECT a.id AS id FROM memberships m JOIN accounts a ON a.id = m.account_id WHERE m.user_id = ? AND a.is_sample = 1 LIMIT 1"
  ).bind(userId).first();
  if (found?.id) return found.id as string;
  const id = crypto.randomUUID();
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO accounts (id,name,created_at,is_sample) VALUES (?,?,?,1)").bind(id, SAMPLE_ACCOUNT_NAME, now),
    env.DB.prepare("INSERT INTO memberships (user_id,account_id,role,created_at) VALUES (?,?,'viewer',?)").bind(userId, id, now),
    env.DB.prepare("INSERT INTO settings (account_id, social_requires_approval) VALUES (?, 1)").bind(id)
  ]);
  await seedDemo(env, id, userId);
  return id;
}
