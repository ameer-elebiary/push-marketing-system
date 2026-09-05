import { summarize } from "./roi";

// src/measure/campaign.ts
export function campaignRoi(campaignId, budgetCents, postIds, metrics) {
  const ids = new Set(postIds);
  const own = metrics.filter((m) => ids.has(m.post_id));
  const s = summarize(own);
  const budget = Math.max(0, Math.trunc(budgetCents));
  return {
    campaign_id: campaignId,
    postCount: postIds.length,
    revenue_cents: s.revenue_cents,
    spend_cents: s.spend_cents,
    profit_cents: s.profit_cents,
    roi_pct: s.roi_pct,
    roas: s.roas,
    budget_cents: budget,
    budget_used_pct: budget > 0 ? s.spend_cents / budget * 100 : null
  };
}
