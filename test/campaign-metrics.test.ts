import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { createCampaign } from "../src/db/campaigns";
import { insertDrafts } from "../src/db/posts";
import { recordMetric } from "../src/db/metrics";
import { metricsRoutes } from "../src/routes/metrics";
import type { AppEnv } from "../src/types";

function fakeDb() {
  const posts: any[] = [];
  const campaigns: any[] = [];
  const metrics: any[] = [];
  const sessions: any[] = [];
  const users: any[] = [];
  const accounts: any[] = [];
  const db: any = {
    prepare(sql: string) {
      const stmt: any = { sql, args: [] };
      stmt.bind = (...args: any[]) => { stmt.args = args; return stmt; };
      stmt.all = async () => {
        const table = stmt.sql.match(/FROM (\w+)/)?.[1];
        if (!table) return { results: [] };
        let out = table === "campaigns" ? [...campaigns]
          : table === "posts" ? [...posts]
          : table === "metrics" ? [...metrics]
          : table === "sessions" ? [...sessions]
          : table === "users" ? [...users]
          : table === "accounts" ? [...accounts]
          : [];
        if (stmt.sql.includes("account_id = ?")) {
          out = out.filter((r: any) => r.account_id === stmt.args[0]);
        }
        if (table === "sessions" && /WHERE (s\.)?id = \?/.test(stmt.sql)) {
          out = out.filter((r: any) => r.id === stmt.args[0]);
        }
        // requireAuth reads the session joined to the membership, for the role.
        if (table === "sessions" && stmt.sql.includes("JOIN memberships")) {
          out = out.map((s: any) => ({ ...s, role: users.find((u: any) => u.id === s.user_id && u.account_id === s.account_id)?.role ?? null }));
        }
        if (table === "users" && stmt.sql.includes("WHERE id = ?")) {
          out = out.filter((r: any) => r.id === stmt.args[0]);
        }
        if (table === "posts" && stmt.sql.includes("ORDER BY created_at DESC")) {
          out.sort((a: any, b: any) => b.created_at - a.created_at);
        }
        if (table === "metrics" && stmt.sql.includes("ORDER BY recorded_at DESC")) {
          out.sort((a: any, b: any) => b.recorded_at - a.recorded_at);
        }
        if (stmt.sql.includes("LIMIT ?")) out = out.slice(0, stmt.args[stmt.args.length - 1]);
        return { results: out };
      };
      stmt.first = async () => (await stmt.all()).results[0] ?? null;
      stmt.run = async () => {
        const a = stmt.args;
        if (stmt.sql.startsWith("INSERT INTO accounts")) {
          accounts.push({ id: a[0], name: a[1], created_at: a[2] });
        } else if (stmt.sql.startsWith("INSERT INTO users")) {
          users.push({ id: a[0], account_id: a[1], email: a[2], password_hash: a[3], role: a[4], created_at: a[5] });
        } else if (stmt.sql.startsWith("INSERT INTO campaigns")) {
          campaigns.push({ id: a[0], account_id: a[1], brand_id: a[2] ?? null, name: a[3], goal: a[4] ?? null, budget_cents: a[5], starts_at: a[6] ?? null, ends_at: a[7] ?? null, created_at: a[8], pending_budget_cents: null, budget_status: null, budget_submitted_by: null, budget_submitted_at: null, budget_reviewed_by: null, budget_reviewed_at: null, budget_review_note: null });
        } else if (stmt.sql.startsWith("INSERT INTO posts")) {
          posts.push({ id: a[0], account_id: a[1], brand_id: a[2], platform: a[3], goal: a[4], body: a[5], status: a[6] ?? "draft", created_at: a[7], campaign_id: null, scheduled_at: null, published_at: null, image_key: null, image_alt: null, submitted_at: a[8] ?? null, submitted_by: null, reviewed_at: null, reviewed_by: null, review_note: null, review_decision: null, publish_attempts: 0, publish_last_error: null, publish_next_attempt_at: null, publish_failed_at: null });
        } else if (stmt.sql.startsWith("INSERT INTO metrics")) {
          metrics.push({ id: a[0], account_id: a[1], post_id: a[2], impressions: a[3], clicks: a[4], spend_cents: a[5], revenue_cents: a[6], likes: a[7], comments: a[8], shares: a[9], recorded_at: a[10] });
        } else if (stmt.sql.startsWith("INSERT INTO sessions")) {
          sessions.push({ id: a[0], user_id: a[1], account_id: a[2], expires_at: a[3], created_at: Date.now() });
        } else if (stmt.sql.startsWith("UPDATE posts SET campaign_id = ?")) {
          const cid = a[0]; const id = a[1];
          for (const p of posts) { if (p.id === id) { p.campaign_id = cid; return { changes: 1 }; } }
        }
        return { changes: 1 };
      };
      stmt.batch = async (stmts: any[]) => { for (const s of stmts) await s.run(); return [{ changes: stmts.length }]; };
      return stmt;
    },
    batch: async (stmts: any[]) => { for (const s of stmts) await s.run(); return [{ changes: stmts.length }]; },
  };
  return db;
}

function makeApp(db: any) {
  const app = new Hono<AppEnv>();
  app.use("*", async (c: any, next: any) => {
    c.env = { DB: db, R2_BUCKET: {} as any, KV: {} as any, AI: {} as any, APP_ORIGIN: "http://localhost", OPERATOR_KEY: "x", CREDENTIALS_KEY: "x".repeat(32), STRIPE_SECRET_KEY: "sk", STRIPE_WEBHOOK_SECRET: "whsec", EMAIL_FROM: "a@b.com" };
    await next();
  });
  app.route("/api/metrics", metricsRoutes);
  return app;
}

function session(db: any) {
  const uId = "u1";
  const aId = "a1";
  const sid = "s1";
  db.prepare("INSERT INTO accounts (id,name,created_at) VALUES (?,?,?)").bind(aId, "Test", Date.now()).run();
  db.prepare("INSERT INTO users (id,account_id,email,password_hash,role,created_at) VALUES (?,?,?,?,?,?)").bind(uId, aId, "a@b.com", "p", "owner", Date.now()).run();
  db.prepare("INSERT INTO sessions (id,user_id,account_id,expires_at) VALUES (?,?,?,?)").bind(sid, uId, aId, Date.now() + 86400000).run();
  return sid;
}

function postIds(db: any) {
  return db.prepare("SELECT id FROM posts WHERE account_id = ? ORDER BY created_at DESC").bind("a1").all().then((r: any) => r.results.map((p: any) => p.id));
}

describe("metrics /by-campaign", () => {
  it("returns an empty list for an account with no campaigns", async () => {
    const db = fakeDb();
    const sid = session(db);
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    expect(res.status).toBe(200);
    expect((await res.json()).campaigns).toEqual([]);
  });

  it("returns campaigns that have a budget but no posts", async () => {
    const db = fakeDb();
    const sid = session(db);
    await createCampaign(db, "a1", { name: "Budget-only", budget_cents: 5000 });
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    const json = await res.json();
    expect(json.campaigns).toEqual([expect.objectContaining({ name: "Budget-only", budget_cents: 5000, posts: 0, spend_cents: 0, revenue_cents: 0, roi_pct: null })]);
  });

  it("excludes campaigns with no posts and no budget", async () => {
    const db = fakeDb();
    const sid = session(db);
    await createCampaign(db, "a1", { name: "Empty", budget_cents: 0 });
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    expect((await res.json()).campaigns).toEqual([]);
  });

  it("aggregates spend and revenue per campaign from its posts' metrics", async () => {
    const db = fakeDb();
    const sid = session(db);
    const c = await createCampaign(db, "a1", { name: "Summer push", budget_cents: 10000 });
    await insertDrafts(db, "a1", "b1", "telegram", "summer bodies", ["b1 body", "b2 body"], "draft");
    const ids = await postIds(db);
    await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ?").bind(c.id, ids[0]).run();
    await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ?").bind(c.id, ids[1]).run();
    await recordMetric(db, "a1", ids[0], { spend_cents: 1000, revenue_cents: 3000 });
    await recordMetric(db, "a1", ids[1], { spend_cents: 500, revenue_cents: 0 });
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    const json = await res.json();
    expect(json.campaigns).toEqual([{ id: c.id, name: "Summer push", goal: null, budget_cents: 10000, starts_at: null, ends_at: null, posts: 2, spend_cents: 1500, revenue_cents: 3000, roi_pct: 100 }]);
  });

  it("sorts campaigns by revenue descending", async () => {
    const db = fakeDb();
    const sid = session(db);
    const low = await createCampaign(db, "a1", { name: "Low", budget_cents: 0 });
    const high = await createCampaign(db, "a1", { name: "High", budget_cents: 0 });
    await insertDrafts(db, "a1", "b1", "telegram", "low", ["l1"], "draft");
    await insertDrafts(db, "a1", "b1", "telegram", "high", ["h1"], "draft");
    const ids = await postIds(db);
    await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ?").bind(low.id, ids[0]).run();
    await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ?").bind(high.id, ids[1]).run();
    await recordMetric(db, "a1", ids[0], { spend_cents: 100, revenue_cents: 200 });
    await recordMetric(db, "a1", ids[1], { spend_cents: 100, revenue_cents: 800 });
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    const json = await res.json();
    expect(json.campaigns.map((c: any) => c.name)).toEqual(["High", "Low"]);
    expect(json.campaigns[0].revenue_cents).toBe(800);
    expect(json.campaigns[1].revenue_cents).toBe(200);
  });

  it("returns null roi for a campaign that spent nothing", async () => {
    const db = fakeDb();
    const sid = session(db);
    const c = await createCampaign(db, "a1", { name: "No spend", budget_cents: 0 });
    await insertDrafts(db, "a1", "b1", "telegram", "nospend", ["n1"], "draft");
    const ids = await postIds(db);
    await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ?").bind(c.id, ids[0]).run();
    await recordMetric(db, "a1", ids[0], { spend_cents: 0, revenue_cents: 500 });
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    const json = await res.json();
    expect(json.campaigns[0].roi_pct).toBeNull();
    expect(json.campaigns[0].spend_cents).toBe(0);
    expect(json.campaigns[0].revenue_cents).toBe(500);
  });

  it("reports a negative roi when spend exceeds revenue", async () => {
    const db = fakeDb();
    const sid = session(db);
    const c = await createCampaign(db, "a1", { name: "Loss", budget_cents: 0 });
    await insertDrafts(db, "a1", "b1", "telegram", "loss", ["l1"], "draft");
    const ids = await postIds(db);
    await db.prepare("UPDATE posts SET campaign_id = ? WHERE id = ?").bind(c.id, ids[0]).run();
    await recordMetric(db, "a1", ids[0], { spend_cents: 2000, revenue_cents: 500 });
    const app = makeApp(db);
    const res = await app.request("/api/metrics/by-campaign", { headers: { cookie: `sid=${sid}` } });
    const json = await res.json();
    expect(json.campaigns[0].roi_pct).toBe(-75);
    expect(json.campaigns[0].spend_cents).toBe(2000);
    expect(json.campaigns[0].revenue_cents).toBe(500);
  });
});
