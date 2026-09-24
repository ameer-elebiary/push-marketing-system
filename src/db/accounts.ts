// src/db/accounts.ts
export async function createAccountWithUser(db, accountName, email, passwordHash) {
  const now = Date.now();
  const account = { id: crypto.randomUUID(), name: accountName, created_at: now };
  const user = { id: crypto.randomUUID(), account_id: account.id, email, password_hash: passwordHash, role: "owner", created_at: now };
  await db.batch([
    db.prepare("INSERT INTO accounts (id,name,created_at) VALUES (?,?,?)").bind(account.id, account.name, now),
    db.prepare("INSERT INTO users (id,account_id,email,password_hash,role,created_at) VALUES (?,?,?,?,?,?)").bind(user.id, user.account_id, user.email, user.password_hash, user.role, now),
    db.prepare("INSERT INTO settings (account_id, social_requires_approval) VALUES (?, 1)").bind(account.id)
  ]);
  return { account, user };
}
export async function getAccountName(db, accountId) {
  const r = await db.prepare("SELECT name FROM accounts WHERE id = ?").bind(accountId).first();
  return r?.name ?? null;
}
export async function getAccountBilling(db, accountId) {
  const r = await db.prepare("SELECT plan, plan_status, stripe_customer_id, stripe_subscription_id FROM accounts WHERE id = ?").bind(accountId).first();
  return r ?? { plan: "free", plan_status: "active", stripe_customer_id: null, stripe_subscription_id: null };
}
export async function setAccountPlan(db, accountId, plan, status) {
  await db.prepare("UPDATE accounts SET plan = ?, plan_status = ? WHERE id = ?").bind(plan, status, accountId).run();
}
export async function setStripeIds(db, accountId, customerId, subscriptionId) {
  await db.prepare("UPDATE accounts SET stripe_customer_id = ?, stripe_subscription_id = ? WHERE id = ?").bind(customerId, subscriptionId, accountId).run();
}
export async function findAccountByCustomer(db, customerId) {
  return await db.prepare("SELECT id FROM accounts WHERE stripe_customer_id = ?").bind(customerId).first();
}
export async function findUserByEmail(db, email) {
  return await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
}
export async function findUserById(db, id) {
  return await db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
}
export async function listMembers(db, accountId) {
  const { results } = await db.prepare("SELECT * FROM users WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
export async function listMemberEmails(db, accountId) {
  const { results } = await db.prepare("SELECT id, email FROM users WHERE account_id = ? ORDER BY created_at").bind(accountId).all();
  return results;
}
export async function listAccountsWithOwnerPage(db, opts: Record<string, any> = {}) {
  const limit = Math.max(1, Math.trunc(opts.limit ?? 100));
  const after = opts.after ?? null;
  const keyset = after ? "AND (a.created_at > ? OR (a.created_at = ? AND a.id > ?))" : "";
  const sql = "SELECT a.id AS accountId, a.name AS name, a.created_at AS createdAt, (SELECT u.email FROM users u WHERE u.account_id = a.id AND u.role = 'owner' ORDER BY u.created_at, u.id LIMIT 1) AS ownerEmail, (SELECT u.id FROM users u WHERE u.account_id = a.id AND u.role = 'owner' ORDER BY u.created_at, u.id LIMIT 1) AS ownerId FROM accounts a WHERE EXISTS (SELECT 1 FROM users u2 WHERE u2.account_id = a.id AND u2.role = 'owner') " + keyset + " ORDER BY a.created_at, a.id LIMIT ?";
  const binds = after ? [after.createdAt, after.createdAt, after.id, limit] : [limit];
  const { results } = await db.prepare(sql).bind(...binds).all();
  const last = results[results.length - 1];
  return {
    rows: results,
    next: last ? { createdAt: last.createdAt, id: last.accountId } : null,
    // A SHORT page means the keyspace is exhausted. A FULL page never claims
    // completion even if it happens to be the last one — the next tick asks again,
    // gets nothing, and closes the cycle. One wasted query is the right price for
    // never guessing that there is nothing left.
    complete: results.length < limit
  };
}
export async function createMember(db, accountId, email, passwordHash, role) {
  const now = Date.now();
  const user = { id: crypto.randomUUID(), account_id: accountId, email, password_hash: passwordHash, role, created_at: now };
  await db.prepare("INSERT INTO users (id,account_id,email,password_hash,role,created_at) VALUES (?,?,?,?,?,?)").bind(user.id, user.account_id, user.email, user.password_hash, user.role, user.created_at).run();
  return user;
}
export async function setMemberRole(db, accountId, userId, role) {
  await db.prepare("UPDATE users SET role = ? WHERE id = ? AND account_id = ?").bind(role, userId, accountId).run();
}
export async function removeMember(db, accountId, userId) {
  const [, users] = await db.batch([
    db.prepare(
      "DELETE FROM sessions WHERE account_id = ? AND user_id IN (SELECT id FROM users WHERE id = ? AND account_id = ? AND role != 'owner')"
    ).bind(accountId, userId, accountId),
    db.prepare("DELETE FROM users WHERE id = ? AND account_id = ? AND role != 'owner'").bind(userId, accountId)
  ]);
  return (users.meta?.changes ?? 0) > 0;
}
export async function updatePassword(db, userId, passwordHash) {
  await db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(passwordHash, userId).run();
}
var ACCOUNT_SCOPED_TABLES = [
  "metrics",
  "tracked_links",
  "corrections",
  // Comments carry review feedback about people's work — they must not outlive the account.
  "post_comments",
  // Approval casts name WHO signed off on WHOSE work — same class of content as the comments.
  "post_approvals",
  // Budget approval casts (migration 0025) — who signed off on whose spending request.
  "entity_approvals",
  "scroll_pushes",
  "posts",
  "campaigns",
  "recurring_jobs",
  "audience_stats",
  "research_reports",
  "brand_facts",
  "brands",
  "connections",
  "usage",
  // Notifications carry rejection notes (free text about a person's work).
  "notifications",
  // Per-user notification preferences (migration 0024).
  "notify_prefs",
  "sessions",
  // Outstanding password-reset links (migration 0028) — inert once the user row is gone,
  // but account-scoped rows naming a deleted tenant's users, so "delete" has to mean it.
  "password_resets",
  "settings",
  "users"
];
export async function deleteAccountCascade(db, accountId) {
  await db.batch([
    ...ACCOUNT_SCOPED_TABLES.map((t) => db.prepare(`DELETE FROM ${t} WHERE account_id = ?`).bind(accountId)),
    db.prepare("DELETE FROM accounts WHERE id = ?").bind(accountId)
  ]);
}
