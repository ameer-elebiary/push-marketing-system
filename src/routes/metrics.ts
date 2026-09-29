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
import { accountCurrency } from "../measure/currency";
import { rateLimit } from "../mw/ratelimit";
import { INSIGHT_MAX_BYTES, readInsights } from "../measure/insights";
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
// Every published post and what it did, for a client report or a spreadsheet.
// Money in the account's currency, as plain decimals; cells that would start a
// formula are neutralised.
metricsRoutes.get("/export.csv", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const [metrics, posts, campaigns, cur] = await Promise.all([
    listMetrics(c.env.DB, accountId), listPosts(c.env.DB, accountId), listCampaigns(c.env.DB, accountId), accountCurrency(c.env.DB, accountId),
  ]);
  const byPost = new Map(summarizeByPost(metrics).map((r) => [r.post_id, r]));
  const camp = new Map(campaigns.map((x) => [x.id, x.name]));
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const dec = (cents) => (Number(cents || 0) / 100).toFixed(2);
  const src = { store: "store", scroll: "scroll", entered: "entered" };
  const head = ["published", "channel", "campaign", "post", "impressions", "clicks", "likes", "comments", "shares", `spend_${cur}`, `revenue_${cur}`, "roi_pct", "revenue_from", "link"];
  const rows = (posts as Post[]).filter((p) => p.status === "published")
    .sort((a, b) => Number(b.published_at) - Number(a.published_at))
    .map((p) => {
      const r: any = byPost.get(p.id) ?? {};
      const at = p.published_at ? new Date(Number(p.published_at)).toISOString().slice(0, 10) : "";
      const link = /^https?:\/\//.test(String((p as any).external_id ?? "")) ? (p as any).external_id : "";
      return [at, p.platform, p.campaign_id ? camp.get(p.campaign_id) ?? "" : "", String(p.body ?? "").replace(/\s+/g, " ").slice(0, 200),
        r.impressions ?? 0, r.clicks ?? 0, r.likes ?? 0, r.comments ?? 0, r.shares ?? 0, dec(r.spend_cents), dec(r.revenue_cents),
        r.roi_pct == null ? "" : Math.round(r.roi_pct), (r.revenue_sources ?? []).map((s) => src[s] ?? s).join(" + "), link].map(cell).join(",");
    });
  return new Response("\ufeff" + [head.join(","), ...rows].join("\r\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="mrkd-results.csv"', "cache-control": "no-store" },
  });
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
// What the bytes actually are, not what the upload claims.
function imageType(b: Uint8Array): string | null {
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === "RIFF" && String.fromCharCode(...b.subarray(8, 12)) === "WEBP") return "image/webp";
  return null;
}
// Read a post's numbers off a screenshot of its insights. Fills the form for
// a person to check; saves nothing.
metricsRoutes.post("/:postId/read-screenshot", requireRole("editor"),
  rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `insights:${c.get("accountId")}` }), async (c) => {
  if (!c.env.ANTHROPIC_API_KEY) return c.json({ error: "reading screenshots is not set up on this server", configured: false }, 503);
  const post = await getPost(c.env.DB, c.get("accountId"), c.req.param("postId"));
  if (!post) return c.json({ error: "not found" }, 404);
  const form = await c.req.formData().catch(() => null);
  const file = form?.get("image");
  if (!file || typeof file === "string") return c.json({ error: "attach a screenshot" }, 400);
  if (file.size > INSIGHT_MAX_BYTES) return c.json({ error: "that screenshot is over 5 MB" }, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return c.json({ error: "send a PNG, JPEG or WebP screenshot" }, 415);
  try {
    const read = await readInsights({ apiKey: c.env.ANTHROPIC_API_KEY, model: c.env.ANTHROPIC_MODEL, bytes, mediaType: type });
    const found = Object.values(read).filter((v) => v != null).length;
    return c.json({ read, found });
  } catch {
    return c.json({ error: "could not read that screenshot \u2014 try again, or type the numbers" }, 502);
  }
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
