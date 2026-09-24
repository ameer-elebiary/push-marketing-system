import type { Env } from "../types";
import { generatePosts } from "../ai/generate";
import { makeModelFn } from "../ai/model";
import { planLimits } from "../billing/enforce";
import { withinLimit } from "../billing/plans";
import { currentPeriod, getUsage, incrUsage } from "../billing/usage";
import { assembleBrainContext, assembleLearnings } from "../brain/assembler";
import { auditAsSystem } from "../db/audit-actor";
import { getBrandForAccount, listFacts } from "../db/brands";
import { listCorrections } from "../db/corrections";
import { listMetrics } from "../db/metrics";
import { insertDrafts, listPosts } from "../db/posts";
import { CADENCE_MS, listDueJobs, markJobRan } from "../db/recurring";
import { getSettings } from "../db/settings";
import { topPerformers } from "../measure/performers";

// src/recurring/run.ts
export async function runDueGenerations(env: Env, nowMs2) {
  const due = await listDueJobs(env.DB, nowMs2);
  let ran = 0;
  for (const job of due) {
    const next = nowMs2 + (CADENCE_MS[job.cadence] ?? CADENCE_MS.weekly);
    try {
      const brand = await getBrandForAccount(env.DB, job.account_id, job.brand_id);
      if (!brand) {
        await markJobRan(env.DB, job.id, nowMs2, next);
        continue;
      }
      const { plan } = await planLimits(env, job.account_id);
      const period = currentPeriod(nowMs2);
      const used = await getUsage(env.DB, job.account_id, period);
      if (!withinLimit(used, plan.limits.generationsPerMonth)) {
        await markJobRan(env.DB, job.id, nowMs2, next);
        continue;
      }
      const facts = await listFacts(env.DB, job.account_id, brand.id);
      const brandContext = assembleBrainContext(brand.name, facts, brand.language);
      const corrections = await listCorrections(env.DB, job.account_id, brand.id);
      const allPosts = await listPosts(env.DB, job.account_id);
      const approved = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
      const performers = topPerformers(await listMetrics(env.DB, job.account_id), allPosts, brand.id);
      const learnings = assembleLearnings(corrections, approved, performers);
      const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
      const n = Math.min(Math.max(job.count, 1), 10);
      const bodies = await generatePosts(
        { brandContext: fullContext, platform: job.platform, goal: job.goal, count: n },
        makeModelFn(env)
      );
      const { social_requires_approval } = await getSettings(env.DB, job.account_id);
      const status = social_requires_approval ? "pending_review" : "draft";
      await insertDrafts(env.DB, job.account_id, brand.id, job.platform, job.goal, bodies, status);
      await incrUsage(env.DB, job.account_id, period, bodies.length);
      await auditAsSystem(env.DB, job.account_id, {
        action: "post.generated",
        entity_type: "recurring_job",
        entity_id: job.id,
        summary: `Generated ${bodies.length} ${job.platform} post${bodies.length === 1 ? "" : "s"} automatically`,
        meta: {
          job_id: job.id,
          brand_id: brand.id,
          platform: job.platform,
          goal: job.goal,
          cadence: job.cadence,
          count: bodies.length,
          status
        }
      });
      await markJobRan(env.DB, job.id, nowMs2, next);
      ran++;
    } catch {
      try {
        await markJobRan(env.DB, job.id, nowMs2, next);
      } catch {
      }
    }
  }
  return ran;
}
