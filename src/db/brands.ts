import { getSettings } from "./settings";

// src/db/brands.ts
export var FACT_KINDS = ["voice", "audience", "offer", "do", "dont", "sample"];
export async function createBrand(db, accountId, name) {
  const brand = { id: crypto.randomUUID(), account_id: accountId, name, created_at: Date.now() };
  await db.prepare("INSERT INTO brands (id,account_id,name,created_at) VALUES (?,?,?,?)").bind(brand.id, brand.account_id, brand.name, brand.created_at).run();
  return brand;
}
export async function getBrandForAccount(db, accountId, brandId) {
  return await db.prepare("SELECT * FROM brands WHERE id = ? AND account_id = ?").bind(brandId, accountId).first();
}
export async function listBrands(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM brands WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
export async function setBrandLanguage(db, accountId, brandId, language) {
  await db.prepare("UPDATE brands SET language = ? WHERE id = ? AND account_id = ?").bind(language, brandId, accountId).run();
}
export async function renameBrand(db, accountId, brandId, name) {
  await db.prepare("UPDATE brands SET name = ? WHERE id = ? AND account_id = ?").bind(name, brandId, accountId).run();
}
export async function addFact(db, accountId, brandId, kind, content) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO brand_facts (id,brand_id,account_id,kind,content,created_at) VALUES (?,?,?,?,?,?)").bind(id, brandId, accountId, kind, content, Date.now()).run();
  return id;
}
// Brand form fields hold one fact each: edit the oldest of that kind, or add it.
export async function setFirstFact(db, accountId, brandId, kind, content) {
  const f = await db.prepare("SELECT id FROM brand_facts WHERE account_id = ? AND brand_id = ? AND kind = ? ORDER BY created_at LIMIT 1").bind(accountId, brandId, kind).first();
  if (f) await updateFact(db, accountId, f.id, content);
  else await addFact(db, accountId, brandId, kind, content);
}
export async function listFacts(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM brand_facts WHERE account_id = ? AND brand_id = ? ORDER BY created_at").bind(accountId, brandId).all();
  return results;
}
export async function getFact(db, accountId, factId) {
  return await db.prepare("SELECT * FROM brand_facts WHERE id = ? AND account_id = ?").bind(factId, accountId).first();
}
export async function updateFact(db, accountId, factId, content) {
  await db.prepare("UPDATE brand_facts SET content = ? WHERE id = ? AND account_id = ?").bind(content, factId, accountId).run();
}
export async function deleteFact(db, accountId, factId) {
  await db.prepare("DELETE FROM brand_facts WHERE id = ? AND account_id = ?").bind(factId, accountId).run();
}
export async function listBrandImageKeys(db, accountId, brandId, limit = 1e4) {
  // Every file the brand owns: post images, the plain originals of branded ones, and its logo.
  const { results } = await db.prepare(
    `SELECT image_key AS k FROM posts WHERE account_id = ? AND brand_id = ? AND image_key IS NOT NULL
     UNION SELECT image_plain_key FROM posts WHERE account_id = ? AND brand_id = ? AND image_plain_key IS NOT NULL
     UNION SELECT kit_logo_key FROM brands WHERE account_id = ? AND id = ? AND kit_logo_key IS NOT NULL LIMIT ?`
  ).bind(accountId, brandId, accountId, brandId, accountId, brandId, limit).all();
  return results.map((r) => r.k);
}
/** Colours and font; null clears one. Only the fields given are touched. */
export async function setBrandKit(db, accountId, brandId, kit: { primary?: string | null; accent?: string | null; font?: string | null }) {
  const cols = { primary: "kit_primary", accent: "kit_accent", font: "kit_font" };
  const set = Object.keys(cols).filter((k) => kit[k] !== undefined);
  if (!set.length) return;
  await db.prepare(`UPDATE brands SET ${set.map((k) => `${cols[k]} = ?`).join(", ")} WHERE id = ? AND account_id = ?`).bind(...set.map((k) => kit[k]), brandId, accountId).run();
}
export async function setBrandLogo(db, accountId, brandId, key) {
  await db.prepare("UPDATE brands SET kit_logo_key = ? WHERE id = ? AND account_id = ?").bind(key, brandId, accountId).run();
}
export async function deleteBrandCascade(db, accountId, brandId) {
  await db.batch([
    db.prepare("DELETE FROM metrics WHERE account_id = ? AND post_id IN (SELECT id FROM posts WHERE brand_id = ? AND account_id = ?)").bind(accountId, brandId, accountId),
    db.prepare("DELETE FROM tracked_links WHERE account_id = ? AND post_id IN (SELECT id FROM posts WHERE brand_id = ? AND account_id = ?)").bind(accountId, brandId, accountId),
    db.prepare("DELETE FROM corrections WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM client_feedback WHERE account_id = ? AND post_id IN (SELECT id FROM posts WHERE brand_id = ? AND account_id = ?)").bind(accountId, brandId, accountId),
    db.prepare("DELETE FROM client_review_links WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM posts WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM brand_facts WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM brands WHERE account_id = ? AND id = ?").bind(accountId, brandId)
  ]);
}
export async function resolveActiveBrand(db, accountId) {
  const s = await getSettings(db, accountId);
  if (s.active_brand_id) {
    const b = await getBrandForAccount(db, accountId, s.active_brand_id);
    if (b) return b;
  }
  return await db.prepare("SELECT * FROM brands WHERE account_id = ? ORDER BY created_at DESC LIMIT 1").bind(accountId).first();
}
