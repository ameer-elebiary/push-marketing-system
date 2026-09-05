// src/db/research.ts
async function saveReport(db, accountId, brandId, kind, title2, input2, content) {
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO research_reports (id,account_id,brand_id,kind,title,input,content,created_at) VALUES (?,?,?,?,?,?,?,?)").bind(id, accountId, brandId, kind, title2, input2, content, Date.now()).run();
  return id;
}
__name(saveReport, "saveReport");
async function listReports(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM research_reports WHERE account_id = ? ORDER BY created_at DESC").bind(accountId).all();
  return results;
}
__name(listReports, "listReports");
async function getReport(db, accountId, id) {
  return await db.prepare("SELECT * FROM research_reports WHERE id = ? AND account_id = ?").bind(id, accountId).first();
}
__name(getReport, "getReport");
async function deleteReport(db, accountId, id) {
  await db.prepare("DELETE FROM research_reports WHERE id = ? AND account_id = ?").bind(id, accountId).run();
}
__name(deleteReport, "deleteReport");
async function setShareToken(db, accountId, id, token) {
  await db.prepare("UPDATE research_reports SET share_token = ? WHERE id = ? AND account_id = ?").bind(token, id, accountId).run();
}
__name(setShareToken, "setShareToken");
async function getReportByToken(db, token) {
  if (!token) return null;
  return await db.prepare("SELECT * FROM research_reports WHERE share_token = ?").bind(token).first();
}
__name(getReportByToken, "getReportByToken");
