// src/db/accounts.ts
// A users row is an identity: one email, one password. Which accounts that
// person is in, and with what role, lives in memberships (migration 0010).
// Nothing reads a role or a tenant from users -- both columns are gone.
export async function createAccountWithUser(db, accountName, email, passwordHash) {
  const now = Date.now();
  const account = { id: crypto.randomUUID(), name: accountName, created_at: now };
  const user = { id: crypto.randomUUID(), default_account_id: account.id, email, password_hash: passwordHash, role: "owner", created_at: now };
  await db.batch([
    db.prepare("INSERT INTO accounts (id,name,created_at) VALUES (?,?,?)").bind(account.id, account.name, now),
    db.prepare("INSERT INTO users (id,default_account_id,email,password_hash,created_at) VALUES (?,?,?,?,?)").bind(user.id, account.id, email, passwordHash, now),
    db.prepare("INSERT INTO memberships (user_id,account_id,role,created_at) VALUES (?,?,'owner',?)").bind(user.id, account.id, now),
    db.prepare("INSERT INTO settings (account_id, social_requires_approval) VALUES (?, 1)").bind(account.id)
  ]);
  return { account, user };
}
export async function getAccountName(db, accountId) {
  const r = await db.prepare("SELECT name FROM accounts WHERE id = ?").bind(accountId).first();
  return r?.name ?? null;
}
export async function getAccountBilling(db, accountId) {
  const r = await db.prepare("SELECT plan, plan_status, stripe_customer_id, stripe_subscription_id, paddle_customer_id, paddle_subscription_id, billing_synced_at FROM accounts WHERE id = ?").bind(accountId).first();
  return r ?? { plan: "free", plan_status: "active", stripe_customer_id: null, stripe_subscription_id: null, paddle_customer_id: null, paddle_subscription_id: null, billing_synced_at: null };
}
export async function setAccountPlan(db, accountId, plan, status) {
  await db.prepare("UPDATE accounts SET plan = ?, plan_status = ? WHERE id = ?").bind(plan, status, accountId).run();
}
/**
 * Set the plan from a provider event that happened at `at` (ms). Refused when a
 * newer event was already applied, so late or replayed deliveries cannot roll
 * the plan back. True when the row was written.
 */
export async function setAccountPlanAt(db, accountId, plan, status, at) {
  const r = await db.prepare(
    "UPDATE accounts SET plan = ?, plan_status = ?, billing_synced_at = ? WHERE id = ? AND (billing_synced_at IS NULL OR billing_synced_at <= ?)"
  ).bind(plan, status, at, accountId, at).run();
  return (r?.meta?.changes ?? 0) > 0;
}
export async function setStripeIds(db, accountId, customerId, subscriptionId) {
  await db.prepare("UPDATE accounts SET stripe_customer_id = ?, stripe_subscription_id = ? WHERE id = ?").bind(customerId, subscriptionId, accountId).run();
}
export async function setPaddleIds(db, accountId, customerId, subscriptionId) {
  await db.prepare("UPDATE accounts SET paddle_customer_id = ?, paddle_subscription_id = ? WHERE id = ?").bind(customerId, subscriptionId, accountId).run();
}
export async function findAccountByCustomer(db, customerId) {
  return await db.prepare("SELECT id FROM accounts WHERE stripe_customer_id = ?").bind(customerId).first();
}
export async function findAccountByPaddleSubscription(db, subscriptionId) {
  return await db.prepare("SELECT id FROM accounts WHERE paddle_subscription_id = ?").bind(subscriptionId).first();
}
export async function findUserByEmail(db, email) {
  return await db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
}
export async function findUserById(db, id) {
  return await db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
}
// One member of one account: the identity joined to its seat there. The role
// is the one in THIS account; the same person may hold another elsewhere.
var MEMBER_COLS = "u.id AS id, u.email AS email, m.account_id AS account_id, m.role AS role, m.created_at AS created_at";
export async function findMember(db, accountId, userId) {
  return await db.prepare(
    `SELECT ${MEMBER_COLS} FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.account_id = ? AND m.user_id = ?`
  ).bind(accountId, userId).first();
}
export async function listMembers(db, accountId) {
  const { results } = await db.prepare(
    `SELECT ${MEMBER_COLS} FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.account_id = ? ORDER BY m.created_at, u.id`
  ).bind(accountId).all();
  return results;
}
export async function listMemberEmails(db, accountId) {
  const { results } = await db.prepare(
    "SELECT u.id AS id, u.email AS email FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.account_id = ? ORDER BY m.created_at, u.id"
  ).bind(accountId).all();
  return results;
}
/** Every account this person can switch into, for the switcher. */
export async function listUserAccounts(db, userId) {
  const { results } = await db.prepare(
    "SELECT a.id AS id, a.name AS name, m.role AS role, a.is_sample AS is_sample FROM memberships m JOIN accounts a ON a.id = m.account_id WHERE m.user_id = ? ORDER BY a.name, a.id"
  ).bind(userId).all();
  return results;
}
/**
 * The account a fresh session opens in: the last one used, when it is still a
 * membership, else the oldest membership. Null means no memberships at all,
 * which login treats exactly like a wrong password.
 */
export async function landingAccountId(db, userId) {
  const r = await db.prepare(
    "SELECT m.account_id AS account_id FROM memberships m JOIN users u ON u.id = m.user_id JOIN accounts a ON a.id = m.account_id WHERE m.user_id = ? ORDER BY a.is_sample, (m.account_id = u.default_account_id) DESC, m.created_at, m.account_id LIMIT 1"
  ).bind(userId).first();
  return r?.account_id ?? null;
}
export async function listAccountsWithOwnerPage(db, opts: Record<string, any> = {}) {
  const limit = Math.max(1, Math.trunc(opts.limit ?? 100));
  const after = opts.after ?? null;
  const keyset = after ? "AND (a.created_at > ? OR (a.created_at = ? AND a.id > ?))" : "";
  const owner = "FROM memberships m JOIN users u ON u.id = m.user_id WHERE m.account_id = a.id AND m.role = 'owner' ORDER BY m.created_at, u.id LIMIT 1";
  const sql = `SELECT a.id AS accountId, a.name AS name, a.created_at AS createdAt, (SELECT u.email ${owner}) AS ownerEmail, (SELECT u.id ${owner}) AS ownerId FROM accounts a WHERE EXISTS (SELECT 1 FROM memberships m2 WHERE m2.account_id = a.id AND m2.role = 'owner') ` + keyset + " ORDER BY a.created_at, a.id LIMIT ?";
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
/** A brand-new identity whose only seat is this account (an invite to an unknown email). */
export async function createMember(db, accountId, email, passwordHash, role) {
  const now = Date.now();
  const user = { id: crypto.randomUUID(), default_account_id: accountId, account_id: accountId, email, password_hash: passwordHash, role, created_at: now };
  await db.batch([
    db.prepare("INSERT INTO users (id,default_account_id,email,password_hash,created_at) VALUES (?,?,?,?,?)").bind(user.id, accountId, email, passwordHash, now),
    db.prepare("INSERT INTO memberships (user_id,account_id,role,created_at) VALUES (?,?,?,?)").bind(user.id, accountId, role, now)
  ]);
  return user;
}
export async function setMemberRole(db, accountId, userId, role) {
  // Owner is signup-only and never changes hands here; the guard is in the SQL
  // so a caller that forgot to check cannot demote one.
  await db.prepare("UPDATE memberships SET role = ? WHERE user_id = ? AND account_id = ? AND role <> 'owner'").bind(role, userId, accountId).run();
}
/**
 * Take a person out of ONE account. They keep every other seat, their login
 * and their other sessions; only when this was their last seat does the
 * identity itself go. One batch, so a half-removed member cannot exist.
 * Owners are refused by every statement, so removing one is a no-op.
 */
export async function removeMember(db, accountId, userId) {
  // A seat in one's own sample workspace is not a seat: it must not keep a login alive.
  const noSeatLeft = `NOT EXISTS (SELECT 1 FROM memberships WHERE user_id = ?1 AND ${REAL_SEAT})`;
  const [, seat] = await db.batch([
    // Their sessions IN THIS ACCOUNT. Every request re-checks the membership
    // anyway (requireAuth), so this is tidiness, not the security boundary.
    db.prepare(
      "DELETE FROM sessions WHERE user_id = ?1 AND account_id = ?2 AND EXISTS (SELECT 1 FROM memberships WHERE user_id = ?1 AND account_id = ?2 AND role <> 'owner')"
    ).bind(userId, accountId),
    db.prepare("DELETE FROM memberships WHERE user_id = ?1 AND account_id = ?2 AND role <> 'owner'").bind(userId, accountId),
    // Login must not land in an account they just left.
    db.prepare(
      `UPDATE users SET default_account_id = (SELECT account_id FROM memberships WHERE user_id = ?1 AND ${REAL_SEAT} ORDER BY created_at, account_id LIMIT 1) WHERE id = ?1 AND default_account_id = ?2 AND EXISTS (SELECT 1 FROM memberships WHERE user_id = ?1 AND ${REAL_SEAT}) AND NOT EXISTS (SELECT 1 FROM memberships WHERE user_id = ?1 AND account_id = ?2)`
    ).bind(userId, accountId),
    // Last seat gone: the identity goes too, exactly as a removal did before.
    db.prepare(`DELETE FROM sessions WHERE user_id = ?1 AND ${noSeatLeft}`).bind(userId),
    db.prepare(`DELETE FROM password_resets WHERE user_id = ?1 AND ${noSeatLeft}`).bind(userId),
    db.prepare(`DELETE FROM memberships WHERE user_id = ?1 AND ${noSeatLeft}`).bind(userId),
    db.prepare("DELETE FROM users WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM memberships WHERE user_id = users.id)").bind(userId)
  ]);
  await dropOrphanSamples(db);
  return (seat.meta?.changes ?? 0) > 0;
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
  // A client's answers carry their name and notes; the links go with them.
  "client_feedback",
  "client_review_links",
  // Checkouts this account started (migration 0026): only a provider reference and a plan.
  "billing_checkouts",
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
  // Seats in this account (migration 0010). users has no account_id any more:
  // the people who were ONLY here are deleted by identity, below.
  "memberships",
  "settings"
];
// People whose every seat is in this account. They go with it; anyone who
// also belongs somewhere else keeps their login and their other accounts.
// A seat in a real account. A sample-workspace seat never keeps a person alive.
var REAL_SEAT = "account_id NOT IN (SELECT id FROM accounts WHERE is_sample = 1)";
var ONLY_HERE = `SELECT user_id FROM memberships WHERE account_id = ?1 AND user_id NOT IN (SELECT user_id FROM memberships WHERE account_id <> ?1 AND ${REAL_SEAT})`;
// Samples whose person is gone. Keyed on sample_user_id, not on memberships, so it
// holds whether or not the seat row was cascaded away with the user.
export async function dropOrphanSamples(db) {
  const { results } = await db.prepare(
    "SELECT id FROM accounts WHERE is_sample = 1 AND (sample_user_id IS NULL OR sample_user_id NOT IN (SELECT id FROM users))"
  ).all();
  for (const r of results || []) await deleteAccountCascade(db, r.id);
}
export async function deleteAccountCascade(db, accountId) {
  await db.batch([
    // Identities first: sessions reference users, and a user deleted here takes
    // its seat in this account with it (ON DELETE CASCADE).
    db.prepare(`DELETE FROM sessions WHERE user_id IN (${ONLY_HERE})`).bind(accountId),
    db.prepare(`DELETE FROM password_resets WHERE user_id IN (${ONLY_HERE})`).bind(accountId),
    db.prepare(`DELETE FROM memberships WHERE user_id IN (${ONLY_HERE}) AND account_id <> ?1`).bind(accountId),
    db.prepare(`DELETE FROM users WHERE id IN (${ONLY_HERE})`).bind(accountId),
    // Survivors whose login landed here now land in one of their other accounts.
    db.prepare(
      `UPDATE users SET default_account_id = (SELECT account_id FROM memberships WHERE user_id = users.id AND account_id <> ?1 AND ${REAL_SEAT} ORDER BY created_at, account_id LIMIT 1) WHERE default_account_id = ?1`
    ).bind(accountId),
    ...ACCOUNT_SCOPED_TABLES.map((t) => db.prepare(`DELETE FROM ${t} WHERE account_id = ?`).bind(accountId)),
    db.prepare("DELETE FROM accounts WHERE id = ?").bind(accountId)
  ]);
}
