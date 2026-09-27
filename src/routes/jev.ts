// src/routes/jev.ts — Jev (TypeSafe AI) judgments for the studio.
//   POST /api/jev/content-check  { copy | post_id, platform?, brand_brief?, target_market?, brief? }
// Runs content-brand-check (+ arabic-content-qa when the copy is Arabic) and returns typed flags.
// Read-only: it never changes a post. 503 when TYPESAFE_API_KEY is not set or the API fails.
import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { assembleBrainContext, marketForLanguage } from "../brain/assembler";
import { listFacts, resolveActiveBrand } from "../db/brands";
import { getPost } from "../db/posts";
import { contentCheck, jevFor } from "../jev/content-check";
import { rateLimit } from "../mw/ratelimit";

const MARKETS = ["egypt", "saudi", "gulf", "uae", "pan_arab"];

export var jevRoutes = new Hono<AppEnv>();
jevRoutes.use("*", requireAuth);
jevRoutes.post("/content-check", requireRole("viewer"), rateLimit({ limit: 300, windowSec: 86400, keyFn: (c) => `jev:${c.get("accountId")}` }), async (c) => {
  if (!jevFor(c.env)) return c.json({ error: "content check not configured (TYPESAFE_API_KEY)" }, 503);
  const accountId = c.get("accountId");
  // A paid call per check: a sample workspace (a fresh account per person) must not
  // become a way round the per-account budget.
  const acct = await c.env.DB.prepare("SELECT is_sample FROM accounts WHERE id = ?").bind(accountId).first();
  if (acct?.is_sample) return c.json({ error: "Content checks are not available in the sample workspace." }, 403);
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) return c.json({ error: "invalid JSON body" }, 400);
  const body = payload as Record<string, unknown>;

  let copy = typeof body.copy === "string" ? body.copy : "";
  let platform = typeof body.platform === "string" ? body.platform : "";
  if (typeof body.post_id === "string") {
    const post = await getPost(c.env.DB, accountId, body.post_id);
    if (!post) return c.json({ error: "post not found" }, 404);
    if (!copy) copy = post.body;
    if (!platform) platform = post.platform;
  }
  if (!copy.trim()) return c.json({ error: "copy is required" }, 400);

  let brandBrief = typeof body.brand_brief === "string" ? body.brand_brief.trim() : "";
  let brandMarket: string | undefined;
  if (!brandBrief) {
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "no brand — complete onboarding first" }, 400);
    brandBrief = assembleBrainContext(brand.name, await listFacts(c.env.DB, accountId, brand.id), brand.language);
    brandMarket = marketForLanguage(brand.language);
  }
  // No market passed: judge the copy against the brand's own dialect, not pan-Arab,
  // where plain MSA passes for an Egyptian café.
  const targetMarket = typeof body.target_market === "string" && MARKETS.includes(body.target_market) ? body.target_market : brandMarket;
  const brief = typeof body.brief === "string" ? body.brief : undefined;

  const result = await contentCheck(c.env, { copy, brand_brief: brandBrief, intended_platform: platform || undefined, target_market: targetMarket, brief });
  if (!result) return c.json({ error: "content check unavailable — try again" }, 503);
  return c.json(result);
});
