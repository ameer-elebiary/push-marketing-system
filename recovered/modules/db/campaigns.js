// src/db/campaigns.ts
var clampCents = normalizeCents;
var orNull = /* @__PURE__ */ __name((v) => {
  if (v === null || v === void 0 || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
}, "orNull");
async function createCampaign(db, accountId, input2) {
  const campaign = {
    id: crypto.randomUUID(),
    account_id: accountId,
    brand_id: input2.brand_id ?? null,
    name: input2.name,
    goal: input2.goal ?? null,
    budget_cents: clampCents(input2.budget_cents),
    starts_at: orNull(input2.starts_at),
    ends_at: orNull(input2.ends_at),
    created_at: Date.now(),
    pending_budget_cents: null,
    budget_status: null,
    budget_submitted_by: null,
    budget_submitted_at: null,
    budget_reviewed_by: null,
    budget_reviewed_at: null,
    budget_review_note: null
  };
  await db.prepare(
    "INSERT INTO campaigns (id,account_id,brand_id,name,goal,budget_cents,starts_at,ends_at,created_at) VALUES (?,?,?,?,?,?,?,?,?)"
  ).bind(
    campaign.id,
    campaign.account_id,
    campaign.brand_id,
    campaign.name,
    campaign.goal,
    campaign.budget_cents,
    campaign.starts_at,
    campaign.ends_at,
    campaign.created_at
  ).run();
  return campaign;
}
__name(createCampaign, "createCampaign");
async function listCampaigns(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM campaigns WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listCampaigns, "listCampaigns");
async function getCampaign(db, accountId, id) {
  return await db.prepare("SELECT * FROM campaigns WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
__name(getCampaign, "getCampaign");
async function updateCampaign(db, accountId, id, fields) {
  const sets = [];
  const vals = [];
  if (typeof fields.name === "string") {
    sets.push("name = ?");
    vals.push(fields.name);
  }
  if (fields.goal !== void 0) {
    sets.push("goal = ?");
    vals.push(fields.goal ?? null);
  }
  if (fields.budget_cents !== void 0) {
    sets.push("budget_cents = ?");
    vals.push(clampCents(fields.budget_cents));
  }
  if (fields.starts_at !== void 0) {
    sets.push("starts_at = ?");
    vals.push(orNull(fields.starts_at));
  }
  if (fields.ends_at !== void 0) {
    sets.push("ends_at = ?");
    vals.push(orNull(fields.ends_at));
  }
  if (sets.length === 0) return;
  vals.push(id, accountId);
  await db.prepare(`UPDATE campaigns SET ${sets.join(", ")} WHERE id = ? AND account_id = ?`).bind(...vals).run();
}
__name(updateCampaign, "updateCampaign");
async function deleteCampaign(db, accountId, id) {
  await db.batch([
    db.prepare("UPDATE posts SET campaign_id = NULL WHERE account_id = ? AND campaign_id = ?").bind(accountId, id),
    db.prepare("DELETE FROM entity_approvals WHERE account_id = ? AND entity_type = ? AND entity_id = ?").bind(accountId, CAMPAIGN_BUDGET, id),
    db.prepare("DELETE FROM campaigns WHERE account_id = ? AND id = ?").bind(accountId, id)
  ]);
}
__name(deleteCampaign, "deleteCampaign");
async function submitBudgetForReview(db, accountId, id, amountCents, userId) {
  await clearEntityApprovals(db, accountId, CAMPAIGN_BUDGET, id);
  await db.prepare(
    `UPDATE campaigns
        SET pending_budget_cents = ?, budget_status = 'pending_review',
            budget_submitted_by = ?, budget_submitted_at = ?,
            budget_reviewed_by = NULL, budget_reviewed_at = NULL, budget_review_note = NULL
      WHERE id = ? AND account_id = ?`
  ).bind(clampCents(amountCents), userId, Date.now(), id, accountId).run();
}
__name(submitBudgetForReview, "submitBudgetForReview");
async function approveBudget(db, accountId, id, expectedCents, userId, note) {
  const res = await db.prepare(
    `UPDATE campaigns
        SET budget_cents = pending_budget_cents, pending_budget_cents = NULL,
            budget_status = 'approved', budget_reviewed_by = ?, budget_reviewed_at = ?,
            budget_review_note = ?
      WHERE id = ? AND account_id = ?
        AND budget_status = 'pending_review' AND pending_budget_cents = ?`
  ).bind(userId, Date.now(), note ?? null, id, accountId, clampCents(expectedCents)).run();
  return (res.meta?.changes ?? 0) > 0;
}
__name(approveBudget, "approveBudget");
async function rejectBudget(db, accountId, id, expectedCents, userId, note) {
  const res = await db.prepare(
    `UPDATE campaigns
        SET pending_budget_cents = NULL, budget_status = 'rejected',
            budget_reviewed_by = ?, budget_reviewed_at = ?, budget_review_note = ?
      WHERE id = ? AND account_id = ?
        AND budget_status = 'pending_review' AND pending_budget_cents = ?`
  ).bind(userId, Date.now(), note ?? null, id, accountId, clampCents(expectedCents)).run();
  return (res.meta?.changes ?? 0) > 0;
}
__name(rejectBudget, "rejectBudget");
async function listPendingBudgets(db, accountId) {
  const { results } = await db.prepare(
    `SELECT * FROM campaigns
      WHERE account_id = ? AND budget_status = 'pending_review'
      ORDER BY budget_submitted_at ASC, rowid ASC`
  ).bind(accountId).all();
  return results;
}
__name(listPendingBudgets, "listPendingBudgets");
async function assignPostToCampaign(db, accountId, postId, campaignId) {
  await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ? AND account_id = ?").bind(campaignId, postId, accountId).run();
}
__name(assignPostToCampaign, "assignPostToCampaign");
async function listPostsInCampaign(db, accountId, campaignId) {
  const { results } = await db.prepare("SELECT * FROM posts WHERE account_id = ? AND campaign_id = ? ORDER BY created_at DESC").bind(accountId, campaignId).all();
  return results;
}
__name(listPostsInCampaign, "listPostsInCampaign");
