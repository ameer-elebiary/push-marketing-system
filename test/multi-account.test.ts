import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { testWorld } from "./helpers/app";
import { createSession } from "../src/db/sessions";
import { deleteAccountCascade, listAccountsWithOwnerPage, listMembers } from "../src/db/accounts";
import { insertDrafts } from "../src/db/posts";
import { createBrand } from "../src/db/brands";
import { runApprovalDigest } from "../src/digest/approvals";
import { notifyComment, notifyDecision } from "../src/notify/workflow";

// One email, several accounts (migration 0010). Every test here runs the real
// routes against the real schema in SQLite: the risks are a wrong JOIN, a role
// read from the wrong account, and a statement that aborts a batch -- none of
// which a string-matching fake can see.

afterEach(() => vi.unstubAllGlobals());
// Each test hashes several real passwords (PBKDF2, 100k rounds). Alone that is
// well under the default 5 s; beside the rest of the suite on a busy machine it
// once was not.
vi.setConfig({ testTimeout: 30_000 });

/**
 * Reads of users.role / users.account_id (both gone since 0010) in source text:
 * SQL in "double" or `template` literals, plus role reads off a user row.
 */
function staleUsersReads(src: string) {
  const found: string[] = [];
  if (/findUserById\([^)]*\)\)?\??\.role|\buser\??\.role\b|\.account_id\s*===\s*accountId/.test(src)) found.push("role or tenant read off a user row");
  // "…" cannot span lines; `…` can. Single-quoted SQL is not used here (it would
  // have to escape every SQL string literal), and scanning for it trips over the
  // 'owner'-style literals inside double-quoted SQL.
  const literals = [...src.matchAll(/"(?:[^"\\\n]|\\.)*"/g), ...src.matchAll(/`[^`]*`/g)];
  for (const m of literals.filter((l) => /\b(?:FROM|UPDATE|INTO)\s+users\b/.test(l[0]))) {
    const sql = m[0].replace(/default_account_id/g, "");
    const stale =
      /INTO\s+users\s*\([^)]*\b(role|account_id)\b/.test(sql) ||
      (/UPDATE\s+users\s+SET\s[\s\S]*\b(role|account_id)\b/.test(sql) && !/memberships/.test(sql)) ||
      /FROM\s+users(?:\s+u)?\s+WHERE\s[\s\S]*(?<!m\.)\b(role|account_id)\b/.test(sql) ||
      /\bu\.(role|account_id)\b/.test(sql);
    if (stale) found.push(sql.slice(0, 80));
  }
  return found;
}

/** A browser holding a session in `accountId` for `userId`. */
async function sessionIn(w: ReturnType<typeof testWorld>, userId: string, accountId: string) {
  const b = w.browser();
  b.sid = await createSession(w.db, userId, accountId);
  return b;
}

describe("tenant isolation: the account and the role come from the session's membership", () => {
  it("a removed member loses access on the very next request, and the session row goes", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");
    w.addSeat(x.userId, a.accountId, "editor");
    const inA = await sessionIn(w, x.userId, a.accountId);
    expect((await inA.req("POST", "/api/probe")).status).toBe(200);

    // Removed behind the session's back, the way a second admin tab would.
    w.db.sqlite.prepare("DELETE FROM memberships WHERE user_id = ? AND account_id = ?").run(x.userId, a.accountId);

    expect((await inA.req("POST", "/api/probe")).status).toBe(401);
    expect(w.db.sqlite.prepare("SELECT id FROM sessions WHERE id = ?").get(inA.sid)).toBeUndefined();
    // Their own account is untouched.
    expect((await x.b.req("POST", "/api/probe")).json.accountId).toBe(x.accountId);
  });

  it("uses the role held in the session's account, not the one held elsewhere", async () => {
    const w = testWorld();
    const a = await w.signup("acme");            // x will be owner here...
    const b = await w.signup("bravo");
    const xId = a.userId;
    w.addSeat(xId, b.accountId, "viewer");        // ...and only a viewer here.

    const inB = await sessionIn(w, xId, b.accountId);
    expect((await inB.req("POST", "/api/probe")).json).toEqual({ accountId: b.accountId, role: "viewer" });
    expect((await inB.req("GET", "/api/audit")).status).toBe(403);
    expect((await inB.req("PATCH", `/api/team/${b.userId}`, { role: "viewer" })).status).toBe(403);
    expect((await inB.req("DELETE", "/api/account")).status).toBe(403);
    expect((await inB.req("GET", "/api/account")).json.role).toBe("viewer");

    // In A the same person is owner.
    expect((await a.b.req("GET", "/api/audit")).status).toBe(200);
    expect((await a.b.req("GET", "/api/account")).json.role).toBe("owner");
  });

  it("writes the actor's role in THAT account into the audit trail", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    w.addSeat(a.userId, b.accountId, "viewer");
    const inB = await sessionIn(w, a.userId, b.accountId);
    await inB.req("POST", "/api/account/password", { oldPassword: a.password, newPassword: "a-new-password" });
    const row: any = w.db.sqlite.prepare("SELECT account_id, actor_role FROM audit_log WHERE action = 'user.password_changed'").get();
    expect(row).toEqual({ account_id: b.accountId, actor_role: "viewer" });
  });

  it("an admin of one account cannot see, change or remove someone who is only in another", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    const other = await w.signup("olga");
    w.addSeat(other.userId, a.accountId, "editor");

    expect((await b.b.req("PATCH", `/api/team/${other.userId}`, { role: "admin" })).status).toBe(404);
    await b.b.req("DELETE", `/api/team/${other.userId}`);
    const seats = w.db.sqlite.prepare("SELECT account_id, role FROM memberships WHERE user_id = ? ORDER BY account_id").all(other.userId);
    expect(seats).toHaveLength(2);
    expect((await b.b.req("GET", "/api/team")).json.members.map((m: any) => m.id)).toEqual([b.userId]);
  });

  it("src/ reads no role and no tenant from the users table any more", () => {
    // After 0010, users.role and users.account_id do not exist. A leftover read
    // fails closed at runtime, but it is also the likeliest place for a
    // cross-tenant bug to hide, so it fails the build here first.
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(e.name)) offenders.push(...staleUsersReads(readFileSync(p, "utf8")).map((s) => `${p}: ${s}`));
      }
    };
    walk(new URL("../src", import.meta.url).pathname);
    expect(offenders).toEqual([]);
  });

  it("(the guard above catches a stale read in any kind of string literal)", () => {
    expect(staleUsersReads('db.prepare("SELECT * FROM users WHERE account_id = ?")')).toHaveLength(1);
    expect(staleUsersReads("db.prepare(`UPDATE users SET role = ? WHERE id = ?`)")).toHaveLength(1);
    expect(staleUsersReads("db.prepare(`SELECT *\n  FROM users\n  WHERE account_id = ?`)")).toHaveLength(1);
    expect(staleUsersReads("db.prepare(`INSERT INTO users (id,account_id,email) VALUES (?,?,?)`)")).toHaveLength(1);
    expect(staleUsersReads("db.prepare(`SELECT u.role FROM users u WHERE u.id = ${x}`)")).toHaveLength(1);
    expect(staleUsersReads("if (!atLeast(user.role, 'admin'))")).toHaveLength(1);
    expect(staleUsersReads('db.prepare("SELECT u.email, m.role FROM users u LEFT JOIN memberships m ON m.user_id = u.id WHERE u.id = ?")')).toEqual([]);
    expect(staleUsersReads('db.prepare("UPDATE users SET default_account_id = ? WHERE id = ?")')).toEqual([]);
  });
});

describe("removing a member from one account", () => {
  it("keeps their other account, their login and their sessions there", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");
    w.addSeat(x.userId, a.accountId, "editor");
    w.db.sqlite.prepare("UPDATE users SET default_account_id = ? WHERE id = ?").run(a.accountId, x.userId);
    const inA = await sessionIn(w, x.userId, a.accountId);

    expect((await a.b.req("DELETE", `/api/team/${x.userId}`)).status).toBe(200);

    expect(w.db.sqlite.prepare("SELECT id FROM sessions WHERE id = ?").get(inA.sid)).toBeUndefined();
    expect((await x.b.req("POST", "/api/probe")).json.accountId).toBe(x.accountId);
    // Login no longer lands in the account they left.
    expect((w.db.sqlite.prepare("SELECT default_account_id AS d FROM users WHERE id = ?").get(x.userId) as any).d).toBe(x.accountId);
    const again = w.browser();
    expect((await again.req("POST", "/auth/login", { email: x.email, password: x.password })).status).toBe(200);
    expect((await again.req("POST", "/api/probe")).json.accountId).toBe(x.accountId);
    expect(w.invariant()).toEqual({ broken: [], fk: [] });
  });

  it("removes the identity, its sessions and its reset links when it was their last seat", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(a.accountId);
    const inv = await a.b.req("POST", "/api/team/invite", { email: "new@example.com", role: "editor" });
    expect(inv.status).toBe(200);
    const id = w.userIdOf("new@example.com");
    await w.browser().req("POST", "/auth/forgot-password", { email: "new@example.com" });
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM password_resets WHERE user_id = ?").get(id)).toEqual({ n: 1 });

    await a.b.req("DELETE", `/api/team/${id}`);

    for (const t of ["users WHERE id", "memberships WHERE user_id", "sessions WHERE user_id", "password_resets WHERE user_id"]) {
      expect(w.db.sqlite.prepare(`SELECT COUNT(*) AS n FROM ${t} = ?`).get(id), t).toEqual({ n: 0 });
    }
  });

  it("refuses to remove the owner", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");
    w.addSeat(x.userId, a.accountId, "admin");
    const admin = await sessionIn(w, x.userId, a.accountId);
    await admin.req("DELETE", `/api/team/${a.userId}`);
    expect((await a.b.req("POST", "/api/probe")).status).toBe(200);
    expect(w.db.sqlite.prepare("SELECT role FROM memberships WHERE user_id = ? AND account_id = ?").get(a.userId, a.accountId)).toEqual({ role: "owner" });
  });
});

describe("deleting an account whose people also belong to other accounts", () => {
  it("commits: people only here go, people also elsewhere keep their other account and land there", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    const x = await w.signup("xavier");
    // x lives in B too, and last used A.
    w.addSeat(x.userId, a.accountId, "editor");
    w.db.sqlite.prepare("UPDATE users SET default_account_id = ? WHERE id = ?").run(a.accountId, x.userId);
    const xInA = await sessionIn(w, x.userId, a.accountId);
    // b's owner also sits in A.
    w.addSeat(b.userId, a.accountId, "viewer");
    // An A-only member, via a normal invite.
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(a.accountId);
    expect((await a.b.req("POST", "/api/team/invite", { email: "only-a@example.com", role: "editor" })).status).toBe(200);
    const onlyA = w.userIdOf("only-a@example.com");

    await deleteAccountCascade(w.db, a.accountId);

    expect(w.db.sqlite.prepare("SELECT id FROM accounts WHERE id = ?").get(a.accountId)).toBeUndefined();
    expect(w.userIdOf(a.email)).toBeUndefined();
    expect(w.db.sqlite.prepare("SELECT id FROM users WHERE id = ?").get(onlyA)).toBeUndefined();
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM memberships WHERE account_id = ?").get(a.accountId)).toEqual({ n: 0 });
    // Survivors keep their own accounts and their sessions there.
    expect(w.userIdOf(x.email)).toBe(x.userId);
    expect((w.db.sqlite.prepare("SELECT default_account_id AS d FROM users WHERE id = ?").get(x.userId) as any).d).toBe(x.accountId);
    expect((await x.b.req("POST", "/api/probe")).json.accountId).toBe(x.accountId);
    expect((await b.b.req("POST", "/api/probe")).json.accountId).toBe(b.accountId);
    expect((await xInA.req("POST", "/api/probe")).status).toBe(401);
    expect(w.invariant()).toEqual({ broken: [], fk: [] });
  });

  it("works through the route, for an owner who is also a member elsewhere", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    w.addSeat(a.userId, b.accountId, "editor");
    const r = await a.b.req("DELETE", "/api/account", { accountId: a.accountId });
    expect(r.status).toBe(200);
    expect(w.db.sqlite.prepare("SELECT id FROM accounts WHERE id = ?").get(a.accountId)).toBeUndefined();
    // Still a person, now landing in B.
    const again = w.browser();
    expect((await again.req("POST", "/auth/login", { email: a.email, password: a.password })).status).toBe(200);
    expect((await again.req("POST", "/api/probe")).json).toEqual({ accountId: b.accountId, role: "editor" });
  });
});

describe("digests and notifications go only to current members of that account", () => {
  function captureEmails() {
    const sent: Array<{ to: string; subject: string }> = [];
    vi.stubGlobal("fetch", async (_url: string, init: any) => {
      const body = JSON.parse(init.body);
      sent.push({ to: body.to[0], subject: body.subject });
      return new Response(JSON.stringify({ id: "e" }), { status: 200 });
    });
    return sent;
  }

  it("the approval digest reaches an approver only in the account where they are one", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    const x = await w.signup("xavier");
    w.addSeat(x.userId, a.accountId, "approver");
    w.addSeat(x.userId, b.accountId, "viewer");
    for (const acct of [a.accountId, b.accountId]) {
      const brand = await createBrand(w.db, acct, "br");
      await insertDrafts(w.db, acct, brand.id, "x", "g", ["please review"], "pending_review");
    }
    w.env.RESEND_API_KEY = "re_test";
    w.env.EMAIL_FROM = "noreply@app.test";
    const sent = captureEmails();

    const run: any = await runApprovalDigest(w.env, "https://app.test", Date.UTC(2026, 9, 5, 9))  // a Monday: digests skip weekends;

    const xs = run.recipients.filter((r: any) => r.userId === x.userId).map((r: any) => r.accountId);
    expect(xs).toEqual([a.accountId]);
    expect(sent.filter((s) => s.to === x.email)).toHaveLength(1);
  });

  it("a rejection email is not sent to someone removed from the account who still exists elsewhere", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");
    w.addSeat(x.userId, a.accountId, "editor");
    await a.b.req("DELETE", `/api/team/${x.userId}`);
    expect(w.userIdOf(x.email)).toBe(x.userId);   // still a person, via their own account
    w.env.RESEND_API_KEY = "re_test";
    w.env.EMAIL_FROM = "noreply@app.test";
    const sent = captureEmails();

    await notifyDecision(w.env, a.accountId, a.userId, { id: "p1", platform: "x", body: "b", submitted_by: x.userId }, "rejected", "no");

    expect(sent).toEqual([]);
  });

  it("in-app notifications are not written for someone no longer in the account", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");     // removed from A below, still exists via their own account
    const y = await w.signup("yara");       // stays in A
    w.addSeat(x.userId, a.accountId, "editor");
    w.addSeat(y.userId, a.accountId, "editor");
    await a.b.req("DELETE", `/api/team/${x.userId}`);
    const post = { id: "p1", platform: "x", body: "b", submitted_by: x.userId };

    await notifyDecision(w.env, a.accountId, a.userId, post, "rejected", "not good", { email: false });
    await notifyComment(w.env, a.accountId, a.userId, post, "a comment", [x.userId, y.userId]);

    const rows = w.db.sqlite.prepare("SELECT user_id, kind FROM notifications WHERE account_id = ? ORDER BY kind").all(a.accountId);
    expect(rows).toEqual([{ user_id: y.userId, kind: "post.commented" }]);
  });

  it("the weekly cycle sees each owned account once, and listMembers is per account", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    // a's owner is also an admin in B. Owner stays signup-only, so B's owner is still b.
    w.addSeat(a.userId, b.accountId, "admin");
    // Sorted here: two signups in the same millisecond tie on created_at.
    const page = await listAccountsWithOwnerPage(w.db, { limit: 10 });
    expect(page.rows.map((r: any) => [r.accountId, r.ownerEmail]).sort()).toEqual([[a.accountId, a.email], [b.accountId, b.email]].sort());
    expect((await listMembers(w.db, b.accountId)).map((m: any) => [m.email, m.role]).sort()).toEqual([[a.email, "admin"], [b.email, "owner"]]);
    expect((await listMembers(w.db, a.accountId)).map((m: any) => [m.email, m.role])).toEqual([[a.email, "owner"]]);
  });
});

describe("inviting an email that already has a login", () => {
  // The takeover this guards: an admin of B invites victim@ (who owns A), keeps
  // the token the invite response hands back, and uses it to set the victim's
  // password -- then logs in as them and switches into A.
  async function setup() {
    const w = testWorld();
    const victim = await w.signup("acme", "victim@example.com", "victims-own-password");
    const b = await w.signup("bravo");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(b.accountId);
    const hashBefore = (w.db.sqlite.prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(victim.userId) as any).h;
    const inv = await b.b.req("POST", "/api/team/invite", { email: "victim@example.com", role: "editor" });
    expect(inv.status).toBe(200);
    const hash = () => (w.db.sqlite.prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(victim.userId) as any).h;
    const tokenLive = () => w.kv.map.has("invite:" + inv.json.inviteToken);
    return { w, victim, b, token: inv.json.inviteToken as string, hashBefore, hash, tokenLive };
  }

  it("never sets or changes their password, whoever holds the token", async () => {
    const { w, victim, b, token, hashBefore, hash, tokenLive } = await setup();
    // Nobody logged in.
    const anon = await w.browser().req("POST", "/auth/accept-invite", { token, password: "attacker-password" });
    expect(anon).toEqual({ status: 401, json: { error: "login_required" } });
    // The inviting admin, logged in as themselves.
    const admin = await b.b.req("POST", "/auth/accept-invite", { token, password: "attacker-password" });
    expect(admin).toEqual({ status: 401, json: { error: "login_required" } });
    expect(hash()).toBe(hashBefore);
    expect(tokenLive()).toBe(true);   // kept, so the real invitee can still use it
    expect((await w.browser().req("POST", "/auth/login", { email: victim.email, password: "attacker-password" })).status).toBe(401);
    // Nothing was written for B before the invitee acts.
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM memberships WHERE user_id = ? AND account_id = ?").get(victim.userId, b.accountId)).toEqual({ n: 0 });
  });

  it("adds the seat when they accept logged in as themselves -- password untouched, token spent", async () => {
    const { w, victim, b, token, hashBefore, hash, tokenLive } = await setup();
    expect((await w.browser().req("GET", `/auth/invite?token=${token}`)).json).toEqual({ kind: "join", accountName: "bravo" });

    const r = await victim.b.req("POST", "/auth/accept-invite", { token, password: "ignored-completely" });
    expect(r.status).toBe(200);
    expect(hash()).toBe(hashBefore);
    expect(w.db.sqlite.prepare("SELECT role FROM memberships WHERE user_id = ? AND account_id = ?").get(victim.userId, b.accountId)).toEqual({ role: "editor" });
    expect((await victim.b.req("POST", "/api/probe")).json).toEqual({ accountId: b.accountId, role: "editor" });
    expect(tokenLive()).toBe(false);
    expect((await victim.b.req("POST", "/auth/accept-invite", { token })).status).toBe(400);
    // Their own login and account are exactly as before.
    const again = w.browser();
    expect((await again.req("POST", "/auth/login", { email: victim.email, password: "victims-own-password" })).status).toBe(200);
    expect((await again.req("GET", "/api/account")).json.accounts.map((a: any) => [a.name, a.role])).toEqual([["acme", "owner"], ["bravo", "editor"]]);
    expect(w.db.sqlite.prepare("SELECT account_id, action, actor_role FROM audit_log WHERE action = 'user.joined'").get())
      .toEqual({ account_id: b.accountId, action: "user.joined", actor_role: "editor" });
    expect(w.invariant()).toEqual({ broken: [], fk: [] });
  });

  it("a leftover link cannot bring back someone the admin removed", async () => {
    const { w, victim, b, token: first } = await setup();
    const second = (await b.b.req("POST", "/api/team/invite", { email: victim.email, role: "editor" })).json.inviteToken;
    expect((await victim.b.req("POST", "/auth/accept-invite", { token: second })).status).toBe(200);
    expect((await b.b.req("DELETE", `/api/team/${victim.userId}`)).status).toBe(200);

    expect((await victim.b.req("POST", "/auth/accept-invite", { token: first })).status).toBe(400);
    expect((await victim.b.req("POST", "/auth/accept-invite", { token: second })).status).toBe(400);
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM memberships WHERE user_id = ? AND account_id = ?").get(victim.userId, b.accountId)).toEqual({ n: 0 });
  });

  it("removing someone who has not accepted yet revokes their pending invite", async () => {
    const { w, victim, b, token } = await setup();
    await b.b.req("DELETE", `/api/team/${victim.userId}`);
    expect((await w.browser().req("GET", `/auth/invite?token=${token}`)).status).toBe(404);
    expect((await victim.b.req("POST", "/auth/accept-invite", { token })).status).toBe(400);
  });

  it("dies with the inviting admin's authority: removed or demoted since, it no longer lets anyone in", async () => {
    const w = testWorld();
    const b = await w.signup("bravo");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(b.accountId);
    const admin = await w.signup("adam");
    w.addSeat(admin.userId, b.accountId, "admin");
    const adminInB = await sessionIn(w, admin.userId, b.accountId);
    const y = await w.signup("yara");
    const z = await w.signup("zed");
    const ty = (await adminInB.req("POST", "/api/team/invite", { email: y.email, role: "editor" })).json.inviteToken;
    const tz = (await adminInB.req("POST", "/api/team/invite", { email: z.email, role: "admin" })).json.inviteToken;

    w.db.sqlite.prepare("UPDATE memberships SET role = 'editor' WHERE user_id = ? AND account_id = ?").run(admin.userId, b.accountId);
    expect((await z.b.req("POST", "/auth/accept-invite", { token: tz })).status).toBe(400);
    await b.b.req("DELETE", `/api/team/${admin.userId}`);
    expect((await y.b.req("POST", "/auth/accept-invite", { token: ty })).status).toBe(400);
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM memberships WHERE account_id = ?").get(b.accountId)).toEqual({ n: 1 });
  });

  it("re-checks the seat limit at accept, and keeps the token when it is full", async () => {
    const { w, victim, b, token, tokenLive } = await setup();
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'free' WHERE id = ?").run(b.accountId);
    expect((await victim.b.req("POST", "/auth/accept-invite", { token })).status).toBe(402);
    expect(tokenLive()).toBe(true);
  });

  it("refuses to invite someone already in the account, and enforces the seat limit at invite", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const x = await w.signup("xavier");
    expect((await a.b.req("POST", "/api/team/invite", { email: x.email, role: "editor" })).status).toBe(402);  // free: 1 seat
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(a.accountId);
    expect((await a.b.req("POST", "/api/team/invite", { email: a.email, role: "editor" })).status).toBe(409);
  });
});

describe("the invite link for a new email", () => {
  async function invited() {
    const w = testWorld();
    const a = await w.signup("acme");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(a.accountId);
    const inv = await a.b.req("POST", "/api/team/invite", { email: "new@example.com", role: "editor" });
    return { w, a, token: inv.json.inviteToken as string, id: w.userIdOf("new@example.com") };
  }

  it("works once", async () => {
    const { w, token } = await invited();
    expect((await w.browser().req("GET", `/auth/invite?token=${token}`)).json.kind).toBe("new");
    expect((await w.browser().req("POST", "/auth/accept-invite", { token, password: "first-password" })).status).toBe(200);
    expect((await w.browser().req("POST", "/auth/accept-invite", { token, password: "second-password" })).status).toBe(400);
    expect((await w.browser().req("POST", "/auth/login", { email: "new@example.com", password: "first-password" })).status).toBe(200);
  });

  it("is dead once the invitee has set a password another way (reset)", async () => {
    const { w, token, id } = await invited();
    const { mintResetToken } = await import("../src/auth/reset-token");
    const { createResetForEmail } = await import("../src/db/password-reset");
    const t = await mintResetToken();
    await createResetForEmail(w.db, { selector: t.selector, tokenHash: t.hash, email: "new@example.com", now: Date.now() });
    expect((await w.browser().req("POST", "/auth/reset-password", { token: t.token, password: "my-real-password" })).status).toBe(200);
    const after = (w.db.sqlite.prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(id) as any).h;

    // The inviting admin still holds the unused link.
    expect((await w.browser().req("POST", "/auth/accept-invite", { token, password: "admin-chosen" })).status).toBe(400);
    expect((w.db.sqlite.prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(id) as any).h).toBe(after);
  });

  it("a pre-0010 link (no kind, no ph) still works for a placeholder whose only seat is that account", async () => {
    const { w, a, id } = await invited();
    await w.kv.put("invite:legacy", JSON.stringify({ userId: id, accountId: a.accountId }));
    const joiner = w.browser();
    expect((await joiner.req("POST", "/auth/accept-invite", { token: "legacy", password: "legacy-password" })).status).toBe(200);
    expect((await joiner.req("POST", "/api/probe")).json).toEqual({ accountId: a.accountId, role: "editor" });
    expect((await w.browser().req("POST", "/auth/login", { email: "new@example.com", password: "legacy-password" })).status).toBe(200);
  });

  it("a pre-0010 token (no kind, no ph) cannot set the password of someone with another seat", async () => {
    const { w, a, id } = await invited();
    const b = await w.signup("bravo");
    w.addSeat(id, b.accountId, "viewer");
    const before = (w.db.sqlite.prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(id) as any).h;
    await w.kv.put("invite:legacy", JSON.stringify({ userId: id, accountId: a.accountId }));
    expect((await w.browser().req("POST", "/auth/accept-invite", { token: "legacy", password: "admin-chosen" })).status).toBe(400);
    expect((w.db.sqlite.prepare("SELECT password_hash AS h FROM users WHERE id = ?").get(id) as any).h).toBe(before);
  });
});

describe("switching accounts", () => {
  async function twoAccounts() {
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("bravo");
    const c = await w.signup("charlie");
    w.addSeat(a.userId, b.accountId, "viewer");   // a's owner is a viewer in B, not in C
    return { w, a, b, c };
  }
  const sessionAccount = (w: any, sid: string) => (w.db.sqlite.prepare("SELECT account_id AS id FROM sessions WHERE id = ?").get(sid) as any).id;

  it("only into an account you are a member of; anything else is the same 404, and nothing moves", async () => {
    const { w, a, c } = await twoAccounts();
    const notMember = await a.b.req("POST", "/auth/switch", { accountId: c.accountId });
    const noSuch = await a.b.req("POST", "/auth/switch", { accountId: "no-such-account" });
    expect(notMember).toEqual({ status: 404, json: { error: "not found" } });
    expect(noSuch).toEqual(notMember);
    expect(sessionAccount(w, a.b.sid!)).toBe(a.accountId);
    expect((await a.b.req("POST", "/api/probe")).json).toEqual({ accountId: a.accountId, role: "owner" });
    expect((await w.browser().req("POST", "/auth/switch", { accountId: c.accountId })).status).toBe(401);
  });

  it("moves the session, takes that account's role, is audited there, and becomes where login lands", async () => {
    const { w, a, b } = await twoAccounts();
    expect((await a.b.req("POST", "/auth/switch", { accountId: b.accountId })).status).toBe(200);
    expect((await a.b.req("POST", "/api/probe")).json).toEqual({ accountId: b.accountId, role: "viewer" });
    expect((await a.b.req("GET", "/api/audit")).status).toBe(403);
    expect(w.db.sqlite.prepare("SELECT account_id, actor_role FROM audit_log WHERE action = 'session.switched'").get())
      .toEqual({ account_id: b.accountId, actor_role: "viewer" });
    const again = w.browser();
    await again.req("POST", "/auth/login", { email: a.email, password: a.password });
    expect((await again.req("POST", "/api/probe")).json.accountId).toBe(b.accountId);
    // And back.
    expect((await a.b.req("POST", "/auth/switch", { accountId: a.accountId })).status).toBe(200);
    expect((await a.b.req("GET", "/api/audit")).status).toBe(200);
  });

  it("is POST only", async () => {
    const { w, a, b } = await twoAccounts();
    expect((await a.b.req("GET", `/auth/switch?accountId=${b.accountId}`)).status).toBe(404);
    expect(sessionAccount(w, a.b.sid!)).toBe(a.accountId);
    expect((await a.b.req("POST", "/api/probe")).json.accountId).toBe(a.accountId);
  });

  it("refuses a request from a tab still showing the other account (409), and writes nothing", async () => {
    const { w, a, b } = await twoAccounts();
    w.db.sqlite.prepare("UPDATE memberships SET role = 'admin' WHERE user_id = ? AND account_id = ?").run(a.userId, b.accountId);
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro'").run();
    // Tab 1 loaded on A. Tab 2 (same cookie) switches to B.
    await a.b.req("POST", "/auth/switch", { accountId: b.accountId });
    const stale = await a.b.req("POST", "/api/team/invite", { email: "meant-for-a@example.com", role: "editor" }, { "X-Account-Id": a.accountId });
    expect(stale).toEqual({ status: 409, json: { error: "account_switched" } });
    expect(w.userIdOf("meant-for-a@example.com")).toBeUndefined();
    // A tab that knows it is on B, or a client that sends no header, carries on.
    expect((await a.b.req("POST", "/api/probe", undefined, { "X-Account-Id": b.accountId })).status).toBe(200);
    expect((await a.b.req("POST", "/api/probe")).status).toBe(200);
  });

  it("deleting an account needs its id in the body, and it must be the session's", async () => {
    const { w, a, b } = await twoAccounts();
    const stillThere = (id: string) => !!w.db.sqlite.prepare("SELECT id FROM accounts WHERE id = ?").get(id);
    expect((await a.b.req("DELETE", "/api/account")).status).toBe(400);
    expect((await a.b.req("DELETE", "/api/account", { accountId: b.accountId })).status).toBe(400);
    expect(stillThere(a.accountId) && stillThere(b.accountId)).toBe(true);
    expect((await a.b.req("DELETE", "/api/account", { accountId: a.accountId })).status).toBe(200);
    expect(stillThere(a.accountId)).toBe(false);
    expect(stillThere(b.accountId)).toBe(true);
  });
});

describe("single-account people see no change", () => {
  it("signup, login, change role, invite a new email, accept, reset: as before", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const me = await a.b.req("GET", "/api/account");
    expect(me.json).toMatchObject({ account: { id: a.accountId, name: "acme" }, email: a.email, role: "owner" });
    expect(me.json.accounts).toEqual([{ id: a.accountId, name: "acme", role: "owner", is_sample: 0 }]);
    expect((await w.browser().req("POST", "/auth/signup", { accountName: "dup", email: a.email, password: "whatever-1" })).status).toBe(409);

    // Free plan allows one member; raise it so the invite fits.
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(a.accountId);
    const inv = await a.b.req("POST", "/api/team/invite", { email: "ed@example.com", role: "editor" });
    expect(inv.status).toBe(200);
    const ed = w.browser();
    expect((await ed.req("POST", "/auth/accept-invite", { token: inv.json.inviteToken, password: "ed-password" })).status).toBe(200);
    expect((await ed.req("POST", "/api/probe")).json).toEqual({ accountId: a.accountId, role: "editor" });
    const edId = w.userIdOf("ed@example.com");

    expect((await a.b.req("PATCH", `/api/team/${edId}`, { role: "approver" })).status).toBe(200);
    expect((await ed.req("POST", "/api/probe")).json.role).toBe("approver");
    expect((await ed.req("PATCH", `/api/team/${a.userId}`, { role: "viewer" })).status).toBe(403);

    const out = w.browser();
    expect((await out.req("POST", "/auth/login", { email: "ed@example.com", password: "wrong-password" })).status).toBe(401);
    expect((await out.req("POST", "/auth/login", { email: "ed@example.com", password: "ed-password" })).status).toBe(200);
    expect((await out.req("POST", "/api/probe")).json).toEqual({ accountId: a.accountId, role: "approver" });

    // Reset: the stored selector is the token's first half; mint one we know.
    const { mintResetToken } = await import("../src/auth/reset-token");
    const { createResetForEmail } = await import("../src/db/password-reset");
    const t = await mintResetToken();
    expect(await createResetForEmail(w.db, { selector: t.selector, tokenHash: t.hash, email: "ed@example.com", now: Date.now() })).toBe(true);
    const r = w.browser();
    expect((await r.req("POST", "/auth/reset-password", { token: t.token, password: "ed-new-password" })).status).toBe(200);
    expect((await r.req("POST", "/api/probe")).json).toEqual({ accountId: a.accountId, role: "approver" });
    expect((await ed.req("POST", "/api/probe")).status).toBe(401);   // every other session ended
    expect(w.invariant()).toEqual({ broken: [], fk: [] });
  });
});
