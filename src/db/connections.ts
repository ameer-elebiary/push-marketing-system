// src/db/connections.ts
export async function upsertConnection(db, accountId, platform, encryptedCreds) {
  await db.prepare(
    "INSERT INTO connections (id,account_id,platform,credentials,created_at) VALUES (?,?,?,?,?) ON CONFLICT(account_id,platform) DO UPDATE SET credentials=excluded.credentials, created_at=excluded.created_at"
  ).bind(crypto.randomUUID(), accountId, platform, encryptedCreds, Date.now()).run();
}
export async function getConnection(db, accountId, platform) {
  return await db.prepare("SELECT * FROM connections WHERE account_id = ? AND platform = ?").bind(accountId, platform).first();
}
export async function listConnections(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM connections WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
export async function deleteConnection(db, accountId, platform) {
  await db.prepare("DELETE FROM connections WHERE account_id = ? AND platform = ?").bind(accountId, platform).run();
}
