import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { listAudience, recordFollowers } from "../db/audience";
import { getBrandForAccount, resolveActiveBrand } from "../db/brands";
import { RESULT_FIELDS, enteredTotals, listMetrics, recordMetric, setEnteredResults } from "../db/metrics";
import { getPost, listPosts } from "../db/posts";
import { listCampaigns } from "../db/campaigns";
import { audienceByPlatform } from "../measure/audience";
import { TREND_DEFAULT_DAYS, TREND_MAX_DAYS, bucketByDay, summarize, summarizeByGroup, summarizeByPost } from "../measure/roi";
import { snippet } from "../notify/workflow";
import type { Post } from "../types";

// src/routes/metrics.ts
export var metricsRoutes = new Hono<AppEnv>();
metricsRoutes.use("*", requireAuth);
metricsRoutes.get("/summary", requireRole("viewer"), async (c) => {
  const metrics = await listMetrics(c.env.DB, c.get("accountId"));
  return c.json(summarize(metrics));
});
metricsRoutes.get("/by-post", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const metrics = await listMetrics(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  const pmap = new Map((posts as Post[]).map((p) => [p.id, p]));
  const rows = summarizeByPost(metrics).map((r) => ({
    ...r,
    platform: pmap.get(r.post_id)?.platform ?? "unknown",
    snippet: (pmap.get(r.post_id)?.body ?? "").slice(0, 80)
  })).sort((a, b) => b.revenue_cents - a.revenue_cents);
  return c.json({ posts: rows });
});
metricsRoutes.get("/by-platform", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const metrics = await listMetrics(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  const platformOf = new Map(posts.map((p) => [p.id, p.platform]));
  const rows = summarizeByGroup(metrics, (postId) => platformOf.get(postId) ?? "unknown").sort((a, b) => b.revenue_cents - a.revenue_cents);
  return c.json({ platforms: rows });
});
metricsRoutes.get("/trend", requireRole("viewer"), async (c) => {
  const raw2 = c.req.query("days");
  let days = TREND_DEFAULT_DAYS;
  if (raw2 !== void 0) {
    const n = Number(raw2);
    if (!Number.isInteger(n) || n < 1 || n > TREND_MAX_DAYS) {
      return c.json({ error: `days must be an integer between 1 and ${TREND_MAX_DAYS}` }, 400);
    }
    days = n;
  }
  const metrics = await listMetrics(c.env.DB, c.get("accountId"));
  return c.json({ days, series: bucketByDay(metrics, { days }) });
});
metricsRoutes.post("/audience", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const { platform, followers, brandId } = await c.req.json();
  if (typeof platform !== "string" || !platform) return c.json({ error: "platform required" }, 400);
  if (!Number.isFinite(Number(followers))) return c.json({ error: "followers must be a number" }, 400);
  const brand = brandId ? await getBrandForAccount(c.env.DB, accountId, brandId) : await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand" }, 400);
  await recordFollowers(c.env.DB, accountId, brand.id, platform, Number(followers));
  return c.json({ ok: true });
});
metricsRoutes.get("/audience", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ platforms: [], total: 0 });
  const stats = await listAudience(c.env.DB, accountId, brand.id);
  const platforms = audienceByPlatform(stats);
  const total = platforms.reduce((a, p) => a + p.followers, 0);
  return c.json({ platforms, total });
});
// Entered results as totals: read them all to fill the form, save one post's.
metricsRoutes.get("/entered", requireRole("viewer"), async (c) => {
  return c.json({ results: await enteredTotals(c.env.DB, c.get("accountId")) });
});
metricsRoutes.put("/:postId/entered", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const post = await getPost(c.env.DB, accountId, c.req.param("postId"));
  if (!post) return c.json({ error: "not found" }, 404);
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return c.json({ error: "send the results as JSON" }, 400);
  for (const f of RESULT_FIELDS) {
    const v = body[f];
    if (v != null && (typeof v !== "number" || !Number.isFinite(v) || v < 0)) return c.json({ error: `${f} must be a number, 0 or more` }, 400);
  }
  await setEnteredResults(c.env.DB, accountId, post.id, body);
  return c.json({ ok: true, results: (await enteredTotals(c.env.DB, accountId))[post.id] });
});
metricsRoutes.post("/:postId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const postId = c.req.param("postId");
  const post = await getPost(c.env.DB, accountId, postId);
  if (!post) return c.json({ error: "not found" }, 404);
  const body = await c.req.json();
  await recordMetric(c.env.DB, accountId, postId, body);
  return c.json({ ok: true });
});

metricsRoutes.get("/by-campaign", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const campaigns = await listCampaigns(c.env.DB, accountId);
  const metrics = await listMetrics(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  // Metrics are a time series, many rows per post. summarizeByPost folds them;
  // a Map keyed straight off the rows kept only the last row and undercounted.
  const metricsByPost = new Map(summarizeByPost(metrics).map((r) => [r.post_id, r]));
  const rows = campaigns
    .map((c) => {
      const cposts = (posts as Post[]).filter((p) => p.campaign_id === c.id);
      const spent = cposts.reduce((s, p) => s + (metricsByPost.get(p.id)?.spend_cents ?? 0), 0);
      const earned = cposts.reduce((s, p) => s + (metricsByPost.get(p.id)?.revenue_cents ?? 0), 0);
      const roi = spent > 0 ? (earned - spent) / spent * 100 : null;
      return {
        id: c.id,
        name: c.name,
        goal: c.goal,
        budget_cents: c.budget_cents,
        starts_at: c.starts_at,
        ends_at: c.ends_at,
        posts: cposts.length,
        spend_cents: spent,
        revenue_cents: earned,
        roi_pct: roi,
      };
    })
    .filter((r) => r.posts > 0 || r.budget_cents > 0)
    .sort((a, b) => b.revenue_cents - a.revenue_cents);
  return c.json({ campaigns: rows });
});
