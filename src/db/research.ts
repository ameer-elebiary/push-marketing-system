// src/db/research.ts
export async function saveReport(db, accountId, brandId, kind, title, input, content) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO research_reports (id,account_id,brand_id,kind,title,input,content,created_at) VALUES (?,?,?,?,?,?,?,?)").bind(id, accountId, brandId, kind, title, input, content, Date.now()).run();
  return id;
}
export async function listReports(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM research_reports WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
export async function getReport(db, accountId, id) {
  return await db.prepare("SELECT * FROM research_reports WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
export async function deleteReport(db, accountId, id) {
  await db.prepare("DELETE FROM research_reports WHERE id = ? AND account_id = ?").bind(id, accountId).run();
}
export async function setShareToken(db, accountId, id, token) {
  await db.prepare("UPDATE research_reports SET share_token = ? WHERE id = ? AND account_id = ?").bind(token, id, accountId).run();
}
export async function getReportByToken(db, token) {
  if (!token) return null;
  return await db.prepare("SELECT * FROM research_reports WHERE share_token = ?").bind(token).first();
}
