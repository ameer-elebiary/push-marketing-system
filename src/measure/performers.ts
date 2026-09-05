import { summarizeByPost } from "./roi";
import type { Post } from "../types";

// src/measure/performers.ts
export function topPerformers(metrics, posts, brandId, limit = 5) {
  const byId = new Map((posts as Post[]).map((p) => [p.id, p]));
  return summarizeByPost(metrics).filter((r) => byId.get(r.post_id)?.brand_id === brandId && r.revenue_cents > 0).sort((a, b) => b.revenue_cents - a.revenue_cents).slice(0, limit).map((r) => ({ body: byId.get(r.post_id)?.body ?? "", revenue_cents: r.revenue_cents, roi_pct: r.roi_pct })).filter((p) => p.body.length > 0);
}
