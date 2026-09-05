// src/db/audience.ts
async function recordFollowers(db, accountId, brandId, platform, followers) {
  await db.prepare("INSERT INTO audience_stats (id,account_id,brand_id,platform,followers,recorded_at) VALUES (?,?,?,?,?,?)").bind(crypto.randomUUID(), accountId, brandId, platform, Math.max(0, Math.trunc(followers)), Date.now()).run();
}
__name(recordFollowers, "recordFollowers");
async function listAudience(db, accountId, brandId) {
  const { results } = await db.prepare("SELECT * FROM audience_stats WHERE account_id = ? AND brand_id = ? ORDER BY recorded_at DESC").bind(accountId, brandId).all();
  return results;
}
__name(listAudience, "listAudience");
