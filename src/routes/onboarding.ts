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
import { FACT_KINDS, addFact, createBrand, deleteBrandCascade, deleteFact, getBrandForAccount, getFact, listBrandImageKeys, listBrands, listFacts, renameBrand, resolveActiveBrand, setFirstFact, updateFact, setBrandLanguage, setBrandKit, setBrandLogo } from "../db/brands";
import { isHexColour, KIT_FONTS, MAX_LOGO_BYTES } from "../brand/kit";
import { sniffImageType } from "../ai/selfhosted";
import { readCapped } from "./studio";
import { deleteMediaKeys } from "../db/media";
import { getSettings, setActiveBrand } from "../db/settings";
import { rateLimit } from "../mw/ratelimit";
import { aiQuota } from "../billing/quota";
import { bioOff, bioTaps, isReservedSlug, normalizeSlug, setBioSlug } from "../db/bio";

// src/routes/onboarding.ts
export var brandRoutes = new Hono<AppEnv>();
brandRoutes.use("*", requireAuth);
brandRoutes.post("/import", requireRole("editor"), rateLimit({ limit: 30, windowSec: 86400, keyFn: (c) => `import:${c.get("accountId")}` }), aiQuota, async (c) => {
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
// The active brand's link-in-bio page: its address, and turning it on or off.
brandRoutes.get("/bio", requireRole("viewer"), async (c) => {
  const brand = await resolveActiveBrand(c.env.DB, c.get("accountId"));
  if (!brand) return c.json({ brand: null, slug: null, url: null });
  const origin = (c.env.APP_ORIGIN ?? new URL(c.req.url).origin).replace(/\/$/, "");
  const on = !!(brand.bio_slug && brand.bio_on);
  // The page lists tracked links: with tracking off it would stay empty.
  const tracking = !!(await getSettings(c.env.DB, c.get("accountId"))).link_tracking;
  const taps = on ? await bioTaps(c.env.DB, c.get("accountId"), brand.id) : 0;
  return c.json({ brand: { id: brand.id, name: brand.name }, slug: brand.bio_slug ?? null, on, tracking, taps, url: on ? `${origin}/b/${brand.bio_slug}` : null });
});
brandRoutes.put("/bio", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "add a brand first" }, 400);
  const acct = await c.env.DB.prepare("SELECT is_sample FROM accounts WHERE id = ?").bind(accountId).first();
  if (acct?.is_sample) return c.json({ error: "the sample workspace cannot publish a page" }, 403);
  const body = await c.req.json().catch(() => null);
  const off = body?.slug === null || body?.slug === "";
  const slug = off ? null : normalizeSlug(body?.slug);
  if (!off && !slug) return c.json({ error: "use 3 to 40 lowercase letters, numbers or hyphens, e.g. nimbus-coffee" }, 400);
  if (slug && isReservedSlug(slug)) return c.json({ error: "that address is reserved \u2014 try your brand's name" }, 409);
  if (off) await bioOff(c.env.DB, accountId, brand.id);
  const res = off ? "ok" : await setBioSlug(c.env.DB, accountId, brand.id, slug!);
  if (res === "taken") return c.json({ error: "that address is taken \u2014 try another" }, 409);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: slug ? "brand.bio_on" : "brand.bio_off",
    entity_type: "brand",
    entity_id: brand.id,
    summary: slug ? `Link-in-bio page on at /b/${slug}` : "Link-in-bio page turned off",
    meta: { from: brand.bio_slug ?? null, to: slug }
  });
  const origin = (c.env.APP_ORIGIN ?? new URL(c.req.url).origin).replace(/\/$/, "");
  const tracking = !!(await getSettings(c.env.DB, accountId)).link_tracking;
  return c.json({ ok: true, slug: slug ?? brand.bio_slug ?? null, on: !!slug, tracking, url: slug ? `${origin}/b/${slug}` : null });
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
  const { name, language, voice, audience, dont } = await c.req.json().catch(() => ({}));
  // The brand form saves name, voice, audience and one rule onto the loaded brand.
  const fields = { voice, audience, dont };
  const hasFacts = Object.values(fields).some((v) => typeof v === "string" && v.trim());
  if (!name && language === void 0 && !hasFacts) return c.json({ error: "name or language required" }, 400);
  if (language !== void 0 && !isContentLanguage(language))
    return c.json({ error: `language must be one of ${Object.keys(CONTENT_LANGUAGES).join(", ")}` }, 400);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  if (name) await renameBrand(c.env.DB, accountId, brandId, name);
  if (language !== void 0) await setBrandLanguage(c.env.DB, accountId, brandId, language);
  for (const [kind, v] of Object.entries(fields)) {
    if (typeof v === "string" && v.trim()) await setFirstFact(c.env.DB, accountId, brandId, kind, v.trim());
  }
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
// The brand kit: colours as #RRGGBB and a headline font. Absent leaves a field, null or "" clears it.
brandRoutes.put("/:brandId/kit", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const b = await c.req.json().catch(() => null);
  if (!b || typeof b !== "object" || Array.isArray(b)) return c.json({ error: "send the kit as JSON" }, 400);
  const val = (v) => (v === undefined ? undefined : v === null || v === "" ? null : v);
  const kit = { primary: val(b.primary), accent: val(b.accent), font: val(b.font) };
  for (const k of ["primary", "accent"]) {
    if (kit[k] != null && !isHexColour(kit[k])) return c.json({ error: `${k} must be a colour like #0071E3` }, 400);
    if (kit[k]) kit[k] = kit[k].toUpperCase();
  }
  if (kit.font != null && !KIT_FONTS.includes(kit.font)) return c.json({ error: `font must be one of ${KIT_FONTS.join(", ")}` }, 400);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  await setBrandKit(c.env.DB, accountId, brandId, kit);
  return c.json({ ok: true });
});
// The logo: PNG, JPEG or WebP by its bytes (an SVG is a script on this origin), 2 MB at most.
// Stored under the account's prefix, so /media serves it to this account only.
brandRoutes.post("/:brandId/logo", requireRole("editor"), rateLimit({ limit: 30, windowSec: 86400, keyFn: (c) => `logo:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  if (Number(c.req.header("content-length") ?? 0) > MAX_LOGO_BYTES) return c.json({ error: "the logo is over 2 MB" }, 413);
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  const bytes = await readCapped(c.req.raw, MAX_LOGO_BYTES);
  if (!bytes) return c.json({ error: "the logo is over 2 MB" }, 413);
  const type = sniffImageType(bytes);
  if (!type) return c.json({ error: "the logo must be a PNG, JPEG or WebP image" }, 415);
  // A new name every time, so a cached old logo is never shown as the new one.
  const key = `${accountId}/brand-${brandId}-${Date.now()}.${type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg"}`;
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: type } });
  await setBrandLogo(c.env.DB, accountId, brandId, key);
  if (brand.kit_logo_key) await deleteMediaKeys(c.env.MEDIA, accountId, [brand.kit_logo_key]).catch(() => 0);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "brand.logo_changed",
    entity_type: "brand",
    entity_id: brandId,
    summary: `Uploaded a logo for "${brand.name}"`,
    meta: { bytes: bytes.byteLength, type }
  });
  return c.json({ ok: true, logo_key: key });
});
brandRoutes.delete("/:brandId/logo", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const brandId = c.req.param("brandId");
  const brand = await getBrandForAccount(c.env.DB, accountId, brandId);
  if (!brand) return c.json({ error: "not found" }, 404);
  await setBrandLogo(c.env.DB, accountId, brandId, null);
  if (brand.kit_logo_key) await deleteMediaKeys(c.env.MEDIA, accountId, [brand.kit_logo_key]).catch(() => 0);
  return c.json({ ok: true });
});
