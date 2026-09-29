import type { AppEnv } from "../types";
import { aiQuota } from "../billing/quota";
import { Hono } from "hono";
import { makeModelFn } from "../ai/model";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { assembleBrainContext } from "../brain/assembler";
import { listAudience } from "../db/audience";
import { auditAsUser } from "../db/audit-actor";
import { listFacts, resolveActiveBrand } from "../db/brands";
import { listMetrics } from "../db/metrics";
import { listPosts } from "../db/posts";
import { deleteReport, getReport, listReports, saveReport, setShareToken } from "../db/research";
import { audienceByPlatform } from "../measure/audience";
import { topPerformers } from "../measure/performers";
import { summarize } from "../measure/roi";
import { rateLimit } from "../mw/ratelimit";
import { buildBenchmark } from "../research/benchmark";
import { analyzeCompetitor } from "../research/competitor";
import { fetchSource, marketFromSources, synthesizeMarket } from "../research/market";
import { generatePersonas } from "../research/personas";
import { webSearch } from "../research/search";
import { buildStrategy } from "../strategy/plan";

// src/routes/research.ts
var RESEARCH_RATE_LIMIT = 40;
var RESEARCH_RATE_WINDOW_SEC = 86400;
var researchRateKey = (accountId) => `research:${accountId}`;
export var researchRoutes = new Hono<AppEnv>();
researchRoutes.use("*", requireAuth);
var researchLimit = rateLimit({
  limit: RESEARCH_RATE_LIMIT,
  windowSec: RESEARCH_RATE_WINDOW_SEC,
  keyFn: (c) => researchRateKey(c.get("accountId"))
});
researchRoutes.post(
  "/competitor",
  requireRole("editor"),
  researchLimit,
  aiQuota,
  async (c) => {
    const accountId = c.get("accountId");
    const { url } = await c.req.json();
    if (typeof url !== "string" || !url) return c.json({ error: "url required" }, 400);
    let report;
    try {
      report = await analyzeCompetitor(url, makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not analyze that URL \u2014 check it and try again" }, 502);
    }
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    const id = await saveReport(c.env.DB, accountId, brand?.id ?? null, "competitor", report.name, url, JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.post(
  "/market",
  requireRole("editor"),
  researchLimit,
  aiQuota,
  async (c) => {
    const accountId = c.get("accountId");
    const { topic, sourceUrls, search } = await c.req.json();
    if (typeof topic !== "string" || !topic) return c.json({ error: "topic required" }, 400);
    const model = makeModelFn(c.env);
    let report;
    try {
      if (Array.isArray(sourceUrls) && sourceUrls.length > 0) {
        report = await marketFromSources(topic, sourceUrls.map(String), model);
      } else if (search) {
        const hits = await webSearch(c.env, topic);
        if (!hits) return c.json({ error: "web search isn't configured \u2014 paste source URLs instead, or add a search key", configured: false }, 503);
        const sources = [];
        for (const h of hits.slice(0, 5)) {
          try {
            sources.push(await fetchSource(h.url));
          } catch {
          }
        }
        if (sources.length === 0) return c.json({ error: "could not read any search results \u2014 try providing source URLs" }, 502);
        report = await synthesizeMarket(topic, sources, model);
      } else {
        return c.json({ error: "provide sourceUrls or set search:true" }, 400);
      }
    } catch {
      return c.json({ error: "could not build the market report \u2014 check inputs and try again" }, 502);
    }
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    const id = await saveReport(c.env.DB, accountId, brand?.id ?? null, "market", topic, JSON.stringify({ topic, sourceUrls: sourceUrls ?? null, search: !!search }), JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.post(
  "/personas",
  requireRole("editor"),
  researchLimit,
  aiQuota,
  async (c) => {
    const accountId = c.get("accountId");
    const { notes } = await c.req.json().catch(() => ({}));
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "add a brand first" }, 400);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts, brand.language);
    let report;
    try {
      report = await generatePersonas(brandContext, String(notes ?? ""), makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not build personas \u2014 try again" }, 502);
    }
    const id = await saveReport(c.env.DB, accountId, brand.id, "personas", `Personas \u2014 ${brand.name}`, JSON.stringify({ notes: notes ?? null }), JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.post(
  "/benchmark",
  requireRole("editor"),
  researchLimit,
  aiQuota,
  async (c) => {
    const accountId = c.get("accountId");
    const { topic, sourceUrls } = await c.req.json();
    if (typeof topic !== "string" || !topic) return c.json({ error: "topic required" }, 400);
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    const aud = brand ? await listAudience(c.env.DB, accountId, brand.id) : [];
    const perPlatform = audienceByPlatform(aud).map((p) => ({ platform: p.platform, followers: p.followers }));
    const followersTotal = perPlatform.reduce((a, p) => a + p.followers, 0);
    const roi = summarize(await listMetrics(c.env.DB, accountId));
    const own = { followersTotal, perPlatform, roiPct: roi.roi_pct, roas: roi.roas, ctrPct: roi.ctr_pct, revenueCents: roi.revenue_cents, spendCents: roi.spend_cents };
    const sources = [];
    if (Array.isArray(sourceUrls)) {
      for (const u of sourceUrls.slice(0, 6)) {
        try {
          sources.push(await fetchSource(String(u)));
        } catch {
        }
      }
    }
    let report;
    try {
      report = await buildBenchmark(topic, own, sources, makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not build the benchmark \u2014 try again" }, 502);
    }
    const id = await saveReport(c.env.DB, accountId, brand?.id ?? null, "benchmark", `Benchmark \u2014 ${topic}`, JSON.stringify({ topic, sourceUrls: sourceUrls ?? null }), JSON.stringify({ ...report, own }));
    return c.json({ id, report, own });
  }
);
researchRoutes.post(
  "/strategy",
  requireRole("editor"),
  researchLimit,
  aiQuota,
  async (c) => {
    const accountId = c.get("accountId");
    const { notes } = await c.req.json().catch(() => ({}));
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "add a brand first" }, 400);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts, brand.language);
    const metrics = await listMetrics(c.env.DB, accountId);
    const posts = await listPosts(c.env.DB, accountId);
    const winners = topPerformers(metrics, posts, brand.id).map((p) => p.body).slice(0, 5);
    let report;
    try {
      report = await buildStrategy(brandContext, winners, String(notes ?? ""), makeModelFn(c.env));
    } catch {
      return c.json({ error: "could not build the strategy \u2014 try again" }, 502);
    }
    const id = await saveReport(c.env.DB, accountId, brand.id, "strategy", `Content strategy \u2014 ${brand.name}`, JSON.stringify({ notes: notes ?? null }), JSON.stringify(report));
    return c.json({ id, report });
  }
);
researchRoutes.get("/", requireRole("viewer"), async (c) => {
  const reports = await listReports(c.env.DB, c.get("accountId"));
  return c.json({ reports: reports.map((r) => ({ id: r.id, kind: r.kind, title: r.title, input: r.input, created_at: r.created_at })) });
});
researchRoutes.get("/:id", requireRole("viewer"), async (c) => {
  const r = await getReport(c.env.DB, c.get("accountId"), c.req.param("id"));
  if (!r) return c.json({ error: "not found" }, 404);
  // `content` is stored JSON written by a model-shaped pipeline, so it is not
  // guaranteed to parse. The public share route (/r/:token in src/index.tsx)
  // already falls back to an empty object for exactly this reason; without the
  // same guard here the identical row renders fine when shared publicly and
  // 500s the owner's own API.
  let content = {};
  try {
    content = JSON.parse(r.content);
  } catch {
    content = {};
  }
  return c.json({ id: r.id, kind: r.kind, title: r.title, input: r.input, content, created_at: r.created_at });
});
researchRoutes.delete("/:id", requireRole("editor"), async (c) => {
  await deleteReport(c.env.DB, c.get("accountId"), c.req.param("id"));
  return c.json({ ok: true });
});
researchRoutes.post("/:id/share", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const r = await getReport(c.env.DB, accountId, id);
  if (!r) return c.json({ error: "not found" }, 404);
  const token = r.share_token || crypto.randomUUID().replace(/-/g, "");
  if (!r.share_token) {
    await setShareToken(c.env.DB, accountId, id, token);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "research_share.created",
      entity_type: "research_report",
      entity_id: id,
      summary: `Created a public link for the report "${r.title}" (readable by anyone who has it)`,
      meta: { kind: r.kind }
    });
  }
  return c.json({ token, url: new URL(c.req.url).origin + "/r/" + token });
});
researchRoutes.delete("/:id/share", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const r = await getReport(c.env.DB, accountId, id);
  if (!r) return c.json({ error: "not found" }, 404);
  await setShareToken(c.env.DB, accountId, id, null);
  if (r.share_token) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "research_share.revoked",
      entity_type: "research_report",
      entity_id: id,
      summary: `Revoked the public link for the report "${r.title}"`,
      meta: { kind: r.kind }
    });
  }
  return c.json({ ok: true });
});
