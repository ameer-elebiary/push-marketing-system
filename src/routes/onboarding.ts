import { CONTENT_LANGUAGES, isContentLanguage } from "../brain/assembler";
import type { AppEnv } from "../types";
import { Hono } from "hono";
import { makeModelFn } from "../ai/model";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { planLimits } from "../billing/enforce";
import { withinLimit } from "../billing/plans";
import { importBrandFromUrl } from "../brain/importer";
import { auditAsUser } from "../db/audit-actor";
import { FACT_KINDS, addFact, createBrand, deleteBrandCascade, deleteFact, getBrandForAccount, getFact, listBrandImageKeys, listBrands, listFacts, renameBrand, resolveActiveBrand, updateFact, setBrandLanguage } from "../db/brands";
import { deleteMediaKeys } from "../db/media";
import { getSettings, setActiveBrand } from "../db/settings";
import { rateLimit } from "../mw/ratelimit";

// src/routes/onboarding.ts
export var brandRoutes = new Hono<AppEnv>();
brandRoutes.use("*", requireAuth);
brandRoutes.post("/import", requireRole("editor"), rateLimit({ limit: 30, windowSec: 86400, keyFn: (c) => `import:${c.get("accountId")}` }), async (c) => {
  const { url } = await c.req.json();
  if (typeof url !== "string" || !url) return c.json({ error: "url required" }, 400);
  try {
    const proposal = await importBrandFromUrl(url, makeModelFn(c.env));
    return c.json({ proposal });
  } catch {
    return c.json({ error: "could not import from that URL \u2014 check it and try again" }, 502);
  }
});
brandRoutes.post("/", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const b = await c.req.json();
  if (!b.name) return c.json({ error: "name required" }, 400);
  const { plan } = await planLimits(c.env, accountId);
  const existing = await listBrands(c.env.DB, accountId);
  if (!withinLimit(existing.length, plan.limits.brands))
    return c.json({ error: "brand limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  const brand = await createBrand(c.env.DB, accountId, b.name);
  const add = (kind, content) => addFact(c.env.DB, accountId, brand.id, kind, content);
  if (b.voice) await add("voice", b.voice);
  if (b.audience) await add("audience", b.audience);
  for (const o of b.offers ?? []) await add("offer", o);
  for (const d of b.dos ?? []) await add("do", d);
  for (const d of b.donts ?? []) await add("dont", d);
  for (const s of b.samples ?? []) await add("sample", s);
  await setActiveBrand(c.env.DB, accountId, brand.id);
  return c.json({ brandId: brand.id });
});
brandRoutes.get("/", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ brand: null, facts: [] });
  const facts = await listFacts(c.env.DB, accountId, brand.id);
  return c.json({ brand, facts });
});
brandRoutes.get("/list", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  return c.json({ brands: await listBrands(c.env.DB, accountId) });
});
brandRoutes.post("/active", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const { brandId } = await c.req.json();
  if (!brandId) return c.json({ error: "brandId required" }, 400);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  await setActiveBrand(c.env.DB, accountId, brandId);
  return c.json({ ok: true });
});
brandRoutes.patch("/:brandId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const { name, language } = await c.req.json().catch(() => ({}));
  if (!name && language === void 0) return c.json({ error: "name or language required" }, 400);
  if (language !== void 0 && !isContentLanguage(language))
    return c.json({ error: `language must be one of ${Object.keys(CONTENT_LANGUAGES).join(", ")}` }, 400);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  if (name) await renameBrand(c.env.DB, accountId, brandId, name);
  if (language !== void 0) await setBrandLanguage(c.env.DB, accountId, brandId, language);
  return c.json({ ok: true });
});
brandRoutes.delete("/:brandId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  const imageKeys = await listBrandImageKeys(c.env.DB, accountId, brandId);
  const mediaDeleted = await deleteMediaKeys(c.env.MEDIA, accountId, imageKeys);
  await deleteBrandCascade(c.env.DB, accountId, brandId);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "brand.deleted",
    entity_type: "brand",
    entity_id: brandId,
    summary: `Deleted brand "${brand.name}" and all of its data`,
    meta: { name: brand.name, media_deleted: mediaDeleted }
  });
  const s = await getSettings(c.env.DB, accountId);
  if (s.active_brand_id === brandId) {
    await c.env.DB.prepare("UPDATE settings SET active_brand_id = NULL WHERE account_id = ?").bind(accountId).run();
  }
  return c.json({ ok: true });
});
brandRoutes.post("/:brandId/facts", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const { kind, content } = await c.req.json();
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  if (!FACT_KINDS.includes(kind)) return c.json({ error: "invalid kind" }, 400);
  if (typeof content !== "string" || !content) return c.json({ error: "content required" }, 400);
  const id = await addFact(c.env.DB, accountId, brandId, kind, content);
  return c.json({ id });
});
brandRoutes.patch("/facts/:factId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const factId = c.req.param("factId");
  const { content } = await c.req.json();
  if (typeof content !== "string" || !content) return c.json({ error: "content required" }, 400);
  const fact = await getFact(c.env.DB, accountId, factId);
  if (!fact) return c.json({ error: "not found" }, 404);
  await updateFact(c.env.DB, accountId, factId, content);
  return c.json({ ok: true });
});
brandRoutes.delete("/facts/:factId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const factId = c.req.param("factId");
  const fact = await getFact(c.env.DB, accountId, factId);
  if (!fact) return c.json({ error: "not found" }, 404);
  await deleteFact(c.env.DB, accountId, factId);
  return c.json({ ok: true });
});
