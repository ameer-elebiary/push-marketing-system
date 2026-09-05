// src/db/brands.ts
var FACT_KINDS = ["voice", "audience", "offer", "do", "dont", "sample"];
async function createBrand(db, accountId, name) {
  const brand = { id: crypto.randomUUID(), account_id: accountId, name, created_at: Date.now() };
  await db.prepare("INSERT INTO brands (id,account_id,name,created_at) VALUES (?,?,?,?)").bind(brand.id, brand.account_id, brand.name, brand.created_at).run();
  return brand;
}
__name(createBrand, "createBrand");
async function getBrandForAccount(db, accountId, brandId) {
  return await db.prepare("SELECT * FROM brands WHERE id = ? AND account_id = ?").bind(brandId, accountId).first();
}
__name(getBrandForAccount, "getBrandForAccount");
async function listBrands(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM brands WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
__name(listBrands, "listBrands");
async function renameBrand(db, accountId, brandId, name) {
  await db.prepare("UPDATE brands SET name = ? WHERE id = ? AND account_id = ?").bind(name, brandId, accountId).run();
}
__name(renameBrand, "renameBrand");
async function addFact(db, accountId, brandId, kind, content) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO brand_facts (id,brand_id,account_id,kind,content,created_at) VALUES (?,?,?,?,?,?)").bind(id, brandId, accountId, kind, content, Date.now()).run();
  return id;
}
__name(addFact, "addFact");
async function listFacts(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM brand_facts WHERE account_id = ? AND brand_id = ? ORDER BY created_at").bind(accountId, brandId).all();
  return results;
}
__name(listFacts, "listFacts");
async function getFact(db, accountId, factId) {
  return await db.prepare("SELECT * FROM brand_facts WHERE id = ? AND account_id = ?").bind(factId, accountId).first();
}
__name(getFact, "getFact");
async function updateFact(db, accountId, factId, content) {
  await db.prepare("UPDATE brand_facts SET content = ? WHERE id = ? AND account_id = ?").bind(content, factId, accountId).run();
}
__name(updateFact, "updateFact");
async function deleteFact(db, accountId, factId) {
  await db.prepare("DELETE FROM brand_facts WHERE id = ? AND account_id = ?").bind(factId, accountId).run();
}
__name(deleteFact, "deleteFact");
async function listBrandImageKeys(db, accountId, brandId, limit = 1e4) {
  const { results } = await db.prepare(
    "SELECT image_key FROM posts WHERE account_id = ? AND brand_id = ? AND image_key IS NOT NULL LIMIT ?"
  ).bind(accountId, brandId, limit).all();
  return results.map((r) => r.image_key);
}
__name(listBrandImageKeys, "listBrandImageKeys");
async function deleteBrandCascade(db, accountId, brandId) {
  await db.batch([
    db.prepare("DELETE FROM metrics WHERE account_id = ? AND post_id IN (SELECT id FROM posts WHERE brand_id = ? AND account_id = ?)").bind(accountId, brandId, accountId),
    db.prepare("DELETE FROM corrections WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM posts WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM brand_facts WHERE account_id = ? AND brand_id = ?").bind(accountId, brandId),
    db.prepare("DELETE FROM brands WHERE account_id = ? AND id = ?").bind(accountId, brandId)
  ]);
}
__name(deleteBrandCascade, "deleteBrandCascade");
async function resolveActiveBrand(db, accountId) {
  const s = await getSettings(db, accountId);
  if (s.active_brand_id) {
    const b = await getBrandForAccount(db, accountId, s.active_brand_id);
    if (b) return b;
  }
  return await db.prepare("SELECT * FROM brands WHERE account_id = ? ORDER BY created_at DESC LIMIT 1").bind(accountId).first();
}
__name(resolveActiveBrand, "resolveActiveBrand");
