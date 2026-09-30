import type { Env } from "../types";
import { summarize } from "../measure/roi";
import type { PlanKey } from "../types";

// src/hq/stats.ts
export async function marketingStats(env: Env) {
  const one = async (sql) => (await env.DB.prepare(sql).first())?.n ?? 0;
  const accounts = await one("SELECT COUNT(*) n FROM accounts");
  const posts = await one("SELECT COUNT(*) n FROM posts");
  const brands = await one("SELECT COUNT(*) n FROM brands");
  const generations_total = await one("SELECT COALESCE(SUM(generations),0) n FROM usage");
  const planRows = (await env.DB.prepare("SELECT plan, COUNT(*) n FROM accounts GROUP BY plan")
    .all<{ plan: PlanKey; n: number }>()).results;
  const plans = { free: 0, starter: 0, pro: 0, agency: 0 };
  for (const r of planRows) if (r.plan in plans) plans[r.plan] = r.n;
  const raw2 = (await env.DB.prepare(
    "SELECT impressions,clicks,spend_cents,revenue_cents,likes,comments,shares FROM metrics"
  ).all()).results;
  const metrics = raw2.map((m) => ({
    post_id: "",
    impressions: Number(m.impressions ?? 0),
    clicks: Number(m.clicks ?? 0),
    spend_cents: Number(m.spend_cents ?? 0),
    revenue_cents: Number(m.revenue_cents ?? 0),
    likes: Number(m.likes ?? 0),
    comments: Number(m.comments ?? 0),
    shares: Number(m.shares ?? 0)
  }));
  const s = summarize(metrics);
  return {
    accounts,
    posts,
    brands,
    revenue_cents: s.revenue_cents,
    spend_cents: s.spend_cents,
    profit_cents: s.profit_cents,
    roi_pct: s.roi_pct,
    generations_total,
    plans
  };
}
