// src/db/corrections.ts
async function recordCorrection(db, accountId, brandId, postId, before, after) {
  if (before === after) return;
  await db.prepare("INSERT INTO corrections (id,account_id,brand_id,post_id,before,after,created_at) VALUES (?,?,?,?,?,?,?)").bind(crypto.randomUUID(), accountId, brandId, postId, before, after, Date.now()).run();
}
__name(recordCorrection, "recordCorrection");
async function listCorrections(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM corrections WHERE account_id = ? AND brand_id = ? ORDER BY created_at").bind(accountId, brandId).all();
  return results;
}
__name(listCorrections, "listCorrections");
