import type { Env } from "../types";
import { accountCurrency } from "../measure/currency";
import { listAudience } from "../db/audience";
import { resolveActiveBrand } from "../db/brands";
import { listMetrics } from "../db/metrics";
import { listPosts } from "../db/posts";
import { audienceByPlatform } from "../measure/audience";
import { summarize, summarizeByPost } from "../measure/roi";
import { snippet } from "../notify/workflow";
import type { Post } from "../types";

// src/dashboard/public.ts
export async function buildPublicDashboard(env: Env, accountId, nowMs2) {
  const brand = await resolveActiveBrand(env.DB, accountId);
  const metrics = await listMetrics(env.DB, accountId);
  const roi = summarize(metrics);
  const posts = await listPosts(env.DB, accountId);
  const pmap = new Map((posts as Post[]).map((p) => [p.id, p]));
  const byPost = summarizeByPost(metrics).sort((a, b) => b.revenue_cents - a.revenue_cents);
  const topPosts = byPost.slice(0, 5).map((r) => ({
    platform: pmap.get(r.post_id)?.platform ?? "\u2014",
    snippet: (pmap.get(r.post_id)?.body ?? "").slice(0, 80),
    revenueCents: r.revenue_cents
  }));
  const platRev = new Map();
  for (const r of byPost) {
    const plat = pmap.get(r.post_id)?.platform ?? "\u2014";
    const cur = platRev.get(plat) ?? [0, 0];
    cur[0] += r.revenue_cents;
    cur[1] += r.spend_cents;
    platRev.set(plat, cur);
  }
  const byPlatform = [...platRev.entries()].map(([platform, [rev, spend]]) => ({ platform, revenueCents: rev, roiPct: spend > 0 ? (rev - spend) / spend * 100 : null })).sort((a, b) => b.revenueCents - a.revenueCents);
  const aud = brand ? await listAudience(env.DB, accountId, brand.id) : [];
  const per = audienceByPlatform(aud);
  return {
    brandName: brand?.name ?? null,
    currency: await accountCurrency(env.DB, accountId),
    updatedAt: nowMs2,
    roi: {
      revenueCents: roi.revenue_cents,
      spendCents: roi.spend_cents,
      profitCents: roi.profit_cents,
      roiPct: roi.roi_pct,
      roas: roi.roas,
      ctrPct: roi.ctr_pct,
      impressions: roi.impressions,
      clicks: roi.clicks,
      likes: roi.likes,
      comments: roi.comments,
      shares: roi.shares,
      engagementRatePct: roi.engagement_rate_pct
    },
    followers: {
      total: per.reduce((a, p) => a + p.followers, 0),
      perPlatform: per.map((p) => ({ platform: p.platform, followers: p.followers, change: p.change }))
    },
    byPlatform,
    topPosts
  };
}
