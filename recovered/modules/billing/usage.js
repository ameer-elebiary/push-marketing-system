// src/billing/usage.ts
async function getUsage(db, accountId, period) {
  const row = await db.prepare("SELECT generations FROM usage WHERE account_id = ? AND period = ?").bind(accountId, period).first();
  return row?.generations ?? 0;
}
__name(getUsage, "getUsage");
async function incrUsage(db, accountId, period, by = 1) {
  await db.prepare(
    "INSERT INTO usage (account_id, period, generations) VALUES (?,?,?) ON CONFLICT(account_id, period) DO UPDATE SET generations = generations + ?"
  ).bind(accountId, period, by, by).run();
}
__name(incrUsage, "incrUsage");
function currentPeriod(nowMs2) {
  const d = new Date(nowMs2);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
__name(currentPeriod, "currentPeriod");
