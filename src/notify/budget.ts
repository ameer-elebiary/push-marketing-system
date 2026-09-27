import type { Env } from "../types";
import { formatCents } from "../approval/budget";
import { atLeast } from "../auth/roles";
import { listMembers } from "../db/accounts";
import { notify } from "../db/notifications";
import { accountCurrency } from "../measure/currency";

// src/notify/budget.ts
var NAME_CHARS = 80;
function shortName(name) {
  const trimmed = String(name ?? "").trim();
  if (!trimmed) return "a campaign";
  const points = [...trimmed];
  return points.length > NAME_CHARS ? points.slice(0, NAME_CHARS).join("") + "\u2026" : trimmed;
}
export async function notifyBudgetSubmitted(env: Env, accountId, actorUserId, campaign, amountCents, fromCents) {
  try {
    const cur = await accountCurrency(env.DB, accountId);
    const members = await listMembers(env.DB, accountId);
    const reviewers = members.filter((m) => m.id !== actorUserId && atLeast(m.role, "approver"));
    for (const m of reviewers) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "campaign.budget_submitted",
        entity_type: "campaign",
        entity_id: campaign.id,
        title: `A ${formatCents(amountCents, cur)} budget on "${shortName(campaign.name)}" is waiting for your review`,
        body: `Currently ${formatCents(fromCents, cur)}. It will not take effect until it is approved.`
      });
    }
  } catch {
  }
}
export async function notifyBudgetApprovalNeeded(env: Env, accountId, actorUserId, campaign, amountCents, progress, alreadyCastUserIds = []) {
  try {
    const cur = await accountCurrency(env.DB, accountId);
    const cast = new Set(alreadyCastUserIds.filter((id) => !!id));
    cast.add(actorUserId);
    const members = await listMembers(env.DB, accountId);
    const remaining = members.filter((m) => !cast.has(m.id) && atLeast(m.role, "approver"));
    if (remaining.length === 0) return;
    for (const m of remaining) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "campaign.budget_approval_needed",
        entity_type: "campaign",
        entity_id: campaign.id,
        title: `A ${formatCents(amountCents, cur)} budget on "${shortName(campaign.name)}" has ${progress.have} of ${progress.need} approvals \u2014 it needs yours`,
        body: "It will not take effect until it is fully approved."
      });
    }
  } catch {
  }
}
export async function notifyBudgetDecision(env: Env, accountId, actorUserId, campaign, decision, amountCents, liveCents, note) {
  try {
    const cur = await accountCurrency(env.DB, accountId);
    const recipient = campaign.budget_submitted_by ?? null;
    if (!recipient || recipient === actorUserId) return;
    const rejected = decision === "rejected";
    await notify(env.DB, {
      account_id: accountId,
      user_id: recipient,
      kind: rejected ? "campaign.budget_rejected" : "campaign.budget_approved",
      entity_type: "campaign",
      entity_id: campaign.id,
      title: `The ${formatCents(amountCents, cur)} budget on "${shortName(campaign.name)}" was ${decision}`,
      body: note ?? (rejected ? `The budget stays at ${formatCents(liveCents, cur)}.` : `The budget is now ${formatCents(liveCents, cur)}.`)
    });
  } catch {
  }
}
