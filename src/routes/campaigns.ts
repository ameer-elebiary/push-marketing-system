import type { AppEnv, Env } from "../types";
import { Hono } from "hono";
import { MAX_BUDGET_CENTS, evaluateBudgetChange, formatCents, isCentsInput } from "../approval/budget";
import { approvalProgress, evaluateCast } from "../approval/policy";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { auditAsUser } from "../db/audit-actor";
import { resolveActiveBrand } from "../db/brands";
import { approveBudget, assignPostToCampaign, createCampaign, deleteCampaign, getCampaign, listCampaigns, listPostsInCampaign, rejectBudget, submitBudgetForReview, updateCampaign } from "../db/campaigns";
import { CAMPAIGN_BUDGET, clearEntityApprovals, listEntityApprovals, recordEntityApproval } from "../db/entity-approvals";
import { listMetrics } from "../db/metrics";
import { getPost, listPosts } from "../db/posts";
import { getApprovalPolicy, getBudgetThreshold } from "../db/settings";
import { campaignRoi } from "../measure/campaign";
import { accountCurrency } from "../measure/currency";
import { notifyBudgetApprovalNeeded, notifyBudgetDecision, notifyBudgetSubmitted } from "../notify/budget";

// src/routes/campaigns.ts
export var campaignRoutes = new Hono<AppEnv>();
campaignRoutes.use("*", requireAuth);
var BUDGET_ERROR = `budget_cents must be a whole number of cents between 0 and ${MAX_BUDGET_CENTS}`;
var MAX_NOTE_CHARS2 = 1e3;
function normalizeNote2(raw2) {
  if (typeof raw2 !== "string") return void 0;
  const trimmed = raw2.trim();
  if (!trimmed) return void 0;
  const points = [...trimmed];
  return points.length > MAX_NOTE_CHARS2 ? points.slice(0, MAX_NOTE_CHARS2).join("") : trimmed;
}
async function readJson2(c) {
  const parsed = await c.req.json().catch(() => null);
  return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
}
function budgetShape(cp) {
  return {
    budget_cents: cp.budget_cents,
    pending_budget_cents: cp.pending_budget_cents,
    budget_status: cp.budget_status,
    budget_submitted_by: cp.budget_submitted_by,
    budget_submitted_at: cp.budget_submitted_at
  };
}
campaignRoutes.post("/", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const body = await readJson2(c);
  if (!body) return c.json({ error: "invalid JSON body" }, 400);
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return c.json({ error: "name required" }, 400);
  const hasBudget = body.budget_cents !== void 0 && body.budget_cents !== null;
  if (hasBudget && !isCentsInput(body.budget_cents)) return c.json({ error: BUDGET_ERROR }, 400);
  const requested = hasBudget ? body.budget_cents : 0;
  const threshold = await getBudgetThreshold(c.env.DB, accountId);
  const verdict = evaluateBudgetChange({ current: 0, requested, threshold });
  const parked = verdict.effect === "review";
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  const campaign = await createCampaign(c.env.DB, accountId, {
    name,
    goal: typeof body.goal === "string" ? body.goal : null,
    budget_cents: parked ? 0 : verdict.amount,
    brand_id: brand?.id ?? null,
    starts_at: body.starts_at,
    ends_at: body.ends_at
  });
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "campaign.created",
    entity_type: "campaign",
    entity_id: campaign.id,
    summary: `Created campaign "${name}"`,
    meta: { budget_cents: campaign.budget_cents, ...parked ? { pending_budget_cents: verdict.amount } : {} }
  });
  if (parked) {
    await submitBudgetForReview(c.env.DB, accountId, campaign.id, verdict.amount, userId);
    await auditBudgetSubmitted(c.env.DB, accountId, userId, campaign, 0, verdict.amount, threshold);
    await notifyBudgetSubmitted(c.env, accountId, userId, campaign, verdict.amount, 0);
  }
  const fresh = await getCampaign(c.env.DB, accountId, campaign.id) ?? campaign;
  return c.json({ campaign: fresh, budget_pending: parked });
});
campaignRoutes.get("/", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const [campaigns, posts, metrics] = await Promise.all([
    listCampaigns(c.env.DB, accountId),
    listPosts(c.env.DB, accountId),
    listMetrics(c.env.DB, accountId)
  ]);
  const rows = campaigns.map((cp) => {
    const postIds = posts.filter((p) => p.campaign_id === cp.id).map((p) => p.id);
    return { ...cp, roi: campaignRoi(cp.id, cp.budget_cents, postIds, metrics) };
  });
  return c.json({ campaigns: rows });
});
campaignRoutes.get("/:id", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  const [posts, metrics] = await Promise.all([
    listPostsInCampaign(c.env.DB, accountId, id),
    listMetrics(c.env.DB, accountId)
  ]);
  const roi = campaignRoi(id, campaign.budget_cents, posts.map((p) => p.id), metrics);
  return c.json({ campaign, posts, roi });
});
campaignRoutes.patch("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const existing = await getCampaign(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  const body = await readJson2(c);
  if (!body) return c.json({ error: "invalid JSON body" }, 400);
  const sendsBudget = "budget_cents" in body && body.budget_cents !== void 0 && body.budget_cents !== null;
  if (sendsBudget && !isCentsInput(body.budget_cents)) return c.json({ error: BUDGET_ERROR }, 400);
  const threshold = sendsBudget ? await getBudgetThreshold(c.env.DB, accountId) : 0;
  const verdict = sendsBudget ? evaluateBudgetChange({ current: existing.budget_cents, requested: body.budget_cents, threshold }) : null;
  let parked = verdict?.effect === "review";
  const alreadyPendingSame = verdict !== null && existing.budget_status === "pending_review" && existing.pending_budget_cents === verdict.amount;
  if (alreadyPendingSame) parked = false;
  await updateCampaign(c.env.DB, accountId, id, {
    name: typeof body.name === "string" ? body.name : void 0,
    goal: "goal" in body ? body.goal : void 0,
    // Only an "apply" verdict reaches the live column. "review" is parked below and
    // "none" is not a change.
    budget_cents: verdict?.effect === "apply" && !alreadyPendingSame ? verdict.amount : void 0,
    starts_at: "starts_at" in body ? body.starts_at : void 0,
    ends_at: "ends_at" in body ? body.ends_at : void 0
  });
  if (parked && verdict) {
    await submitBudgetForReview(c.env.DB, accountId, id, verdict.amount, userId);
    await auditBudgetSubmitted(c.env.DB, accountId, userId, existing, verdict.from, verdict.amount, threshold);
    await notifyBudgetSubmitted(c.env, accountId, userId, existing, verdict.amount, verdict.from);
  } else if (verdict?.effect === "apply" && verdict.amount !== verdict.from && !alreadyPendingSame) {
    const cur = await accountCurrency(c.env.DB, accountId);
    await auditAsUser(c.env.DB, accountId, userId, {
      action: "campaign.budget_changed",
      entity_type: "campaign",
      entity_id: id,
      summary: `Budget ${formatCents(verdict.from, cur)} \u2192 ${formatCents(verdict.amount, cur)} on "${existing.name}"`,
      meta: { from: verdict.from, to: verdict.amount, threshold, approval_required: false }
    });
  }
  const fresh = await getCampaign(c.env.DB, accountId, id);
  return c.json({ ok: true, budget_pending: !!parked, ...fresh ? { budget: budgetShape(fresh) } : {} });
});
async function auditBudgetSubmitted(db, accountId, userId, campaign, from, to, threshold) {
  const cur = await accountCurrency(db, accountId);
  await auditAsUser(db, accountId, userId, {
    action: "campaign.budget_submitted",
    entity_type: "campaign",
    entity_id: campaign.id,
    summary: `Requested a budget of ${formatCents(to, cur)} on "${campaign.name}" (was ${formatCents(from, cur)})`,
    // FROM AND TO, ALWAYS. "approved a budget change" without the numbers is not an
    // audit trail anybody can act on.
    meta: { from, to, threshold }
  });
}
campaignRoutes.delete("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const existing = await getCampaign(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  await deleteCampaign(c.env.DB, accountId, id);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "campaign.deleted",
    entity_type: "campaign",
    entity_id: id,
    summary: `Deleted campaign "${existing.name}"`,
    meta: {
      budget_cents: existing.budget_cents,
      pending_budget_cents: existing.pending_budget_cents,
      budget_status: existing.budget_status
    }
  });
  return c.json({ ok: true });
});
async function decideOnBudget(env: Env, accountId, userId, campaign, decision, note) {
  const pending = campaign.pending_budget_cents ?? 0;
  const policy = await getApprovalPolicy(env.DB, accountId);
  const casts = await listEntityApprovals(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id);
  const verdict = evaluateCast({
    policy,
    post: { submitted_by: campaign.budget_submitted_by },
    actorUserId: userId,
    casts,
    decision,
    entity: "budget"
  });
  if (!verdict.allowed) return { outcome: "blocked", reason: verdict.reason, message: verdict.message };
  if (verdict.decision === "rejected") {
    const ok = await rejectBudget(env.DB, accountId, campaign.id, pending, userId, note ?? null);
    if (!ok) return { outcome: "stale" };
    await clearEntityApprovals(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id);
    await recordEntityApproval(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id, userId, "rejected", note ?? null);
    const cur = await accountCurrency(env.DB, accountId);
    await auditAsUser(env.DB, accountId, userId, {
      action: "campaign.budget_rejected",
      entity_type: "campaign",
      entity_id: campaign.id,
      summary: `Rejected a budget of ${formatCents(pending, cur)} on "${campaign.name}" \u2014 it stays at ${formatCents(campaign.budget_cents, cur)}`,
      meta: { from: campaign.budget_cents, to: campaign.budget_cents, requested: pending, ...note ? { note } : {} }
    });
    await notifyBudgetDecision(env, accountId, userId, campaign, "rejected", pending, campaign.budget_cents, note);
    return {
      outcome: "changed",
      progress: { recorded: true, have: 0, need: policy.approvals_required, remaining: policy.approvals_required }
    };
  }
  if (verdict.effect === "partial") {
    await recordEntityApproval(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id, userId, "approved", note ?? null);
    const after = await listEntityApprovals(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id);
    const settled = approvalProgress(after, policy);
    if (settled.complete) {
      const applied2 = await approveBudget(env.DB, accountId, campaign.id, pending, userId, note ?? null);
      if (applied2) {
        await auditBudgetApproved(env, accountId, userId, campaign, pending, settled.have, settled.need, note, true);
        await notifyBudgetDecision(env, accountId, userId, campaign, "approved", pending, pending, note);
        return { outcome: "changed", progress: { recorded: true, have: settled.have, need: settled.need, remaining: 0 } };
      }
      return { outcome: "stale" };
    }
    const progress = {
      recorded: true,
      have: settled.have,
      need: settled.need,
      remaining: settled.remaining
    };
    const cur = await accountCurrency(env.DB, accountId);
    await auditAsUser(env.DB, accountId, userId, {
      action: "campaign.budget_approval_cast",
      entity_type: "campaign",
      entity_id: campaign.id,
      summary: `Approved a budget of ${formatCents(pending, cur)} on "${campaign.name}" (${progress.have} of ${progress.need}) \u2014 still needs sign-off`,
      meta: {
        from: campaign.budget_cents,
        to: pending,
        have: progress.have,
        need: progress.need,
        remaining: progress.remaining,
        ...note ? { note } : {}
      }
    });
    await notifyBudgetApprovalNeeded(
      env,
      accountId,
      userId,
      campaign,
      pending,
      progress,
      casts.map((x) => x.user_id)
    );
    return { outcome: "partial", progress };
  }
  const applied = await approveBudget(env.DB, accountId, campaign.id, pending, userId, note ?? null);
  if (!applied) return { outcome: "stale" };
  await recordEntityApproval(env.DB, accountId, CAMPAIGN_BUDGET, campaign.id, userId, "approved", note ?? null);
  await auditBudgetApproved(env, accountId, userId, campaign, pending, verdict.have, verdict.need, note, false);
  await notifyBudgetDecision(env, accountId, userId, campaign, "approved", pending, pending, note);
  return {
    outcome: "changed",
    progress: { recorded: true, have: verdict.have, need: verdict.need, remaining: verdict.remaining }
  };
}
async function auditBudgetApproved(env: Env, accountId, userId, campaign, amount, have, need, note, raced) {
  const cur = await accountCurrency(env.DB, accountId);
  await auditAsUser(env.DB, accountId, userId, {
    action: "campaign.budget_approved",
    entity_type: "campaign",
    entity_id: campaign.id,
    summary: `Approved a budget of ${formatCents(amount, cur)} on "${campaign.name}" (was ${formatCents(campaign.budget_cents, cur)})`,
    // HOW MANY SIGNATURES THIS RESTED ON is the question a compliance reader asks first
    // about a money decision, and one the status alone cannot answer.
    meta: {
      from: campaign.budget_cents,
      to: amount,
      approvals: have,
      required: need,
      ...note ? { note } : {},
      ...raced ? { raced: true } : {}
    }
  });
}
campaignRoutes.post("/:id/budget-review", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson2(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { decision, note } = payload;
  if (decision !== "approved" && decision !== "rejected")
    return c.json({ error: 'decision must be "approved" or "rejected"' }, 400);
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  if (campaign.budget_status !== "pending_review" || campaign.pending_budget_cents == null)
    return c.json({ error: "no budget change is waiting for review on this campaign" }, 409);
  const result = await decideOnBudget(c.env, accountId, userId, campaign, decision, normalizeNote2(note));
  if (result.outcome === "blocked")
    return c.json({ error: result.message, reason: result.reason }, 403);
  if (result.outcome === "stale")
    return c.json({ error: "this budget request changed while you were reviewing it \u2014 reload and try again" }, 409);
  const fresh = await getCampaign(c.env.DB, accountId, id);
  return c.json({
    ok: true,
    changed: result.outcome === "changed",
    approval: result.progress,
    ...fresh ? { budget: budgetShape(fresh) } : {}
  });
});
campaignRoutes.post("/:id/assign", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const { postId } = await c.req.json().catch(() => ({}));
  if (!postId) return c.json({ error: "postId required" }, 400);
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  const post = await getPost(c.env.DB, accountId, String(postId));
  if (!post) return c.json({ error: "not found" }, 404);
  await assignPostToCampaign(c.env.DB, accountId, post.id, id);
  return c.json({ ok: true });
});
campaignRoutes.post("/:id/unassign", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const { postId } = await c.req.json().catch(() => ({}));
  if (!postId) return c.json({ error: "postId required" }, 400);
  const campaign = await getCampaign(c.env.DB, accountId, id);
  if (!campaign) return c.json({ error: "not found" }, 404);
  const post = await getPost(c.env.DB, accountId, String(postId));
  if (!post) return c.json({ error: "not found" }, 404);
  await assignPostToCampaign(c.env.DB, accountId, post.id, null);
  return c.json({ ok: true });
});
