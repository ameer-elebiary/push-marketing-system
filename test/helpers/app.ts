import { Hono } from "hono";
import { authRoutes } from "../../src/routes/auth";
import { teamRoutes } from "../../src/routes/team";
import { accountRoutes } from "../../src/routes/account";
import { auditRoutes } from "../../src/routes/audit";
import { studioRoutes } from "../../src/routes/studio";
import { salesHookRoutes } from "../../src/routes/sales-hook";
import { connectionRoutes } from "../../src/routes/connections";
import { metricsRoutes } from "../../src/routes/metrics";
import { brandRoutes } from "../../src/routes/onboarding";
import { clientReviewApi, clientReviewPublic } from "../../src/routes/client-review";
import { billingRoutes } from "../../src/routes/billing";
import { settingsRoutes } from "../../src/routes/settings";
import { notificationRoutes } from "../../src/routes/notifications";
import { assistantRoutes } from "../../src/routes/assistant";
import { requireAuth } from "../../src/auth/middleware";
import { mediaLinkRoutes } from "../../src/mw/media-link";
import { testD1, type TestD1 } from "./d1";

// The real auth/team/account routes on a real SQLite schema, with an
// in-memory KV. Enough of the Worker to drive a login end to end.

export function memoryKv() {
  const m = new Map<string, string>();
  return {
    map: m,
    async get(k: string) { return m.has(k) ? m.get(k)! : null; },
    async put(k: string, v: string) { m.set(k, v); },
    async delete(k: string) { m.delete(k); },
  };
}

export function testWorld() {
  const db: TestD1 = testD1();
  const kv = memoryKv();
  const media = { async list() { return { objects: [], truncated: false }; }, async delete() {} };
  const env: any = { DB: db, RL: kv, MEDIA: media, APP_ORIGIN: "https://app.test", CREDENTIALS_KEY: Buffer.alloc(32, 3).toString("base64") };
  const app = new Hono();
  app.route("/auth", authRoutes);
  app.route("/api/team", teamRoutes);
  app.route("/api/account", accountRoutes);
  app.route("/api/audit", auditRoutes);
  app.route("/api/studio", studioRoutes);
  app.route("/hooks/sales", salesHookRoutes);
  app.route("/api/connections", connectionRoutes);
  app.route("/api/metrics", metricsRoutes);
  app.route("/api/brand", brandRoutes);
  app.route("/api/client-review", clientReviewApi);
  app.route("/c", clientReviewPublic);
  app.route("/", mediaLinkRoutes);
  app.route("/api/billing", billingRoutes);
  app.route("/api/settings", settingsRoutes);
  app.route("/api/notifications", notificationRoutes);
  app.route("/api/assistant", assistantRoutes);
  // A stand-in for any account-scoped write, to see which tenant it lands in.
  app.post("/api/probe", requireAuth, (c: any) => c.json({ accountId: c.get("accountId"), role: c.get("role") }));

  /** A browser: one cookie jar, many requests. */
  function browser() {
    let sid: string | null = null;
    const b = {
      get sid() { return sid; },
      set sid(v) { sid = v; },
      async req(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
        const res = await app.request(`https://app.test${path}`, {
          method,
          headers: {
            ...(body !== undefined ? { "content-type": "application/json" } : {}),
            ...(sid ? { cookie: `sid=${sid}` } : {}),
            ...headers,
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
        }, env);
        const set = res.headers.get("set-cookie");
        const m = set && /(?:^|,\s*)sid=([^;]*)/.exec(set);
        if (m) sid = m[1] || null;
        let json: any = null;
        try { json = await res.clone().json(); } catch { json = null; }
        return { status: res.status, json };
      },
    };
    return b;
  }

  /**
   * A signed-up person, email already confirmed (as if they clicked the link),
   * so tests about other things can invite. { verified: false } leaves it unproved.
   */
  async function signup(name: string, email = `${name}@example.com`, password = "password-" + name, opts: { verified?: boolean } = {}) {
    const b = browser();
    const r = await b.req("POST", "/auth/signup", { accountName: name, email, password });
    if (r.status !== 200) throw new Error(`signup ${name}: ${r.status} ${JSON.stringify(r.json)}`);
    db.sqlite.prepare("UPDATE users SET email_verified_at = ? WHERE email = ?").run(opts.verified === false ? null : Date.now(), email);
    const me = await b.req("GET", "/api/account");
    return { b, email, password, accountId: me.json.accountId as string, userId: userIdOf(email) };
  }

  function userIdOf(email: string) {
    return (db.sqlite.prepare("SELECT id FROM users WHERE email = ?").get(email) as any)?.id as string;
  }

  /** A seat added straight into the table: how a second account looked before invites could do it. */
  function addSeat(userId: string, accountId: string, role: string) {
    db.sqlite.prepare("INSERT INTO memberships (user_id, account_id, role, created_at) VALUES (?, ?, ?, ?)").run(userId, accountId, role, Date.now());
  }

  /** Every user has a seat, and login's default is one of them. Must hold after anything. */
  function invariant() {
    const broken = db.sqlite.prepare(
      "SELECT u.id FROM users u WHERE NOT EXISTS (SELECT 1 FROM memberships m WHERE m.user_id = u.id AND m.account_id = u.default_account_id)"
    ).all();
    const fk = db.sqlite.prepare("PRAGMA foreign_key_check").all();
    return { broken, fk };
  }

  /** A teammate with `role` on `accountId`, their session switched into it. */
  async function member(name: string, accountId: string, role: string) {
    const u = await signup(name);
    addSeat(u.userId, accountId, role);
    const r = await u.b.req("POST", "/auth/switch", { accountId });
    if (r.status !== 200) throw new Error(`switch ${name}: ${r.status}`);
    return u;
  }

  return { db, kv, env, app, browser, signup, member, userIdOf, addSeat, invariant };
}
