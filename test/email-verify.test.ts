import { describe, it, expect, vi, afterEach } from "vitest";
import app from "../src/index";
import { testWorld } from "./helpers/app";
import { mintResetToken } from "../src/auth/reset-token";
import { createResetForEmail } from "../src/db/password-reset";

// Signup and invites used to mail any address without proof it was the signer's.
// Now signup sends only a fixed confirm-your-email message, and inviting waits
// until the inviter's own address is proved.

afterEach(() => vi.unstubAllGlobals());

type Mail = { to: string; subject: string; html: string; text: string };
function mailWorld() {
  const w = testWorld();
  w.env.RESEND_API_KEY = "re_test";
  w.env.EMAIL_FROM = "noreply@app.test";
  const sent: Mail[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: any) => {
    const b = JSON.parse(init.body);
    sent.push({ to: b.to[0], subject: b.subject, html: b.html, text: b.text });
    return Response.json({ id: "e" });
  });
  const ctx: any = { waitUntil() {}, passThroughOnException() {} };
  // The page routes (/verify) live on the full Worker, not the test app.
  const page = (method: string, path: string, sid?: string | null) =>
    (app as any).fetch(new Request(`https://app.test${path}`, { method, headers: sid ? { cookie: `sid=${sid}` } : {} }), w.env, ctx) as Promise<Response>;
  const verifiedAt = (email: string) => (w.db.sqlite.prepare("SELECT email_verified_at AS v FROM users WHERE email = ?").get(email) as any)?.v ?? null;
  const tokenIn = (m: Mail) => /token=(pmev_[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/.exec(m.text)?.[1] as string;
  // A real signup through the route, with mail on: the user is NOT auto-verified.
  async function rawSignup(name: string) {
    const b = w.browser();
    const email = `${name}@example.com`;
    expect((await b.req("POST", "/auth/signup", { accountName: name, email, password: "password-" + name })).status).toBe(200);
    // Pro, so the free plan's seat limit never stands in for the check under test.
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = (SELECT default_account_id FROM users WHERE email = ?)").run(email);
    const mail = sent.filter((m) => m.to === email).at(-1)!;
    return { b, email, mail, token: tokenIn(mail) };
  }
  return { w, sent, page, verifiedAt, tokenIn, rawSignup };
}

describe("signup sends a confirm-your-email link, not the welcome", () => {
  it("carries no text the signer chose, and the welcome goes only after confirming", async () => {
    const { sent, page, verifiedAt, rawSignup } = mailWorld();
    const s = await rawSignup("Totally-Legit-Bank");
    expect(sent).toHaveLength(1);
    expect(s.mail.subject).toMatch(/confirm your email/i);
    for (const part of [s.mail.subject, s.mail.html, s.mail.text]) expect(part).not.toContain("Totally-Legit-Bank");
    expect(s.token).toBeTruthy();
    expect(verifiedAt(s.email)).toBeNull();
    expect((await s.b.req("GET", "/api/account")).json.verified).toBe(false);

    const r = await page("POST", `/verify?token=${s.token}`);
    expect(r.status).toBe(303);
    expect(r.headers.get("location")).toBe("/app?verified=1");
    expect(verifiedAt(s.email)).not.toBeNull();
    expect((await s.b.req("GET", "/api/account")).json.verified).toBe(true);
    expect(sent).toHaveLength(2);
    expect(sent[1].subject).toMatch(/welcome/i);
  });

  it("GET only asks: a mail scanner opening the link confirms nothing", async () => {
    const { page, verifiedAt, rawSignup } = mailWorld();
    const s = await rawSignup("acme");
    const r = await page("GET", `/verify?token=${s.token}`);
    expect(r.status).toBe(200);
    expect(await r.text()).toContain('<form method="post"');
    expect(verifiedAt(s.email)).toBeNull();
    // ...and the link still works for the human who clicks the button.
    expect((await page("POST", `/verify?token=${s.token}`)).status).toBe(303);
  });

  it("is single use", async () => {
    const { page, rawSignup, w } = mailWorld();
    const s = await rawSignup("acme");
    expect((await page("POST", `/verify?token=${s.token}`)).status).toBe(303);
    // Logged out: a spent link is just not valid.
    expect((await page("POST", `/verify?token=${s.token}`)).status).toBe(400);
    expect((await page("GET", `/verify?token=${s.token}`)).status).toBe(400);
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM email_verifications").get()).toEqual({ n: 0 });
  });

  it("expires after 24 hours", async () => {
    const { page, verifiedAt, rawSignup, w } = mailWorld();
    const s = await rawSignup("acme");
    const row = w.db.sqlite.prepare("SELECT created_at, expires_at FROM email_verifications").get() as any;
    expect(row.expires_at - row.created_at).toBe(24 * 3600 * 1000);
    w.db.sqlite.prepare("UPDATE email_verifications SET expires_at = ?").run(Date.now() - 1);
    const get = await page("GET", `/verify?token=${s.token}`, s.b.sid);
    expect(get.status).toBe(400);
    // Logged in and still unproved: the dead-link page offers a new one.
    expect(await get.text()).toContain("vfResend");
    expect((await page("POST", `/verify?token=${s.token}`)).status).toBe(400);
    expect(verifiedAt(s.email)).toBeNull();
  });

  it("refuses a wrong token, a tampered one, and a password-reset token", async () => {
    const { page, verifiedAt, rawSignup } = mailWorld();
    const s = await rawSignup("acme");
    const [sel] = s.token.slice(5).split(".");
    const reset = await mintResetToken();
    for (const bad of [`pmev_${sel}.${"A".repeat(43)}`, s.token.slice(0, -2), "pmev_x.y", reset.token, "", "garbage"]) {
      expect((await page("POST", `/verify?token=${encodeURIComponent(bad)}`)).status).toBe(400);
    }
    expect(verifiedAt(s.email)).toBeNull();
  });

  it("resend mints a fresh link (the old one dies) and is limited to 5 an hour", async () => {
    const { sent, page, rawSignup, tokenIn } = mailWorld();
    const s = await rawSignup("acme");
    for (let i = 0; i < 5; i++) expect((await s.b.req("POST", "/auth/verify/resend")).status).toBe(200);
    expect((await s.b.req("POST", "/auth/verify/resend")).status).toBe(429);
    expect(sent).toHaveLength(6);
    expect((await page("POST", `/verify?token=${s.token}`)).status).toBe(400);
    expect((await page("POST", `/verify?token=${tokenIn(sent[5])}`)).status).toBe(303);
  });

  it("resend needs a login and does nothing for someone already confirmed", async () => {
    const { w, sent } = mailWorld();
    expect((await w.browser().req("POST", "/auth/verify/resend")).status).toBe(401);
    const a = await w.signup("acme");
    const n = sent.length;
    expect((await a.b.req("POST", "/auth/verify/resend")).json).toEqual({ ok: true, verified: true });
    expect(sent).toHaveLength(n);
  });
});

describe("inviting waits until the inviter's own address is proved", () => {
  it("403s with a clear message, sends nothing, then works after confirming", async () => {
    const { w, sent, page, rawSignup } = mailWorld();
    const s = await rawSignup("acme");
    const n = sent.length;
    const r = await s.b.req("POST", "/api/team/invite", { email: "someone@elsewhere.com", role: "editor" });
    expect(r.status).toBe(403);
    expect(r.json.code).toBe("email_unverified");
    expect(r.json.error).toMatch(/confirm your email/i);
    expect(sent).toHaveLength(n);
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM users WHERE email = 'someone@elsewhere.com'").get()).toEqual({ n: 0 });

    await page("POST", `/verify?token=${s.token}`);
    expect((await s.b.req("POST", "/api/team/invite", { email: "someone@elsewhere.com", role: "editor" })).status).toBe(200);
  });
});

describe("other proofs of ownership count", () => {
  it("completing a password reset marks the address verified and kills confirm links", async () => {
    const { w, verifiedAt, rawSignup } = mailWorld();
    const s = await rawSignup("acme");
    const t = await mintResetToken();
    await createResetForEmail(w.db, { selector: t.selector, tokenHash: t.hash, email: s.email, now: Date.now() });
    expect((await w.browser().req("POST", "/auth/reset-password", { token: t.token, password: "a-new-password" })).status).toBe(200);
    expect(verifiedAt(s.email)).not.toBeNull();
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM email_verifications").get()).toEqual({ n: 0 });
  });

  it("accepting an emailed invite (new login) does not confirm the address: the admin holds the link too", async () => {
    const { w, verifiedAt } = mailWorld();
    const admin = await w.signup("acme");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(admin.accountId);
    const inv = await admin.b.req("POST", "/api/team/invite", { email: "new@example.com", role: "editor" });
    expect(inv.status).toBe(200);
    expect(verifiedAt("new@example.com")).toBeNull();
    expect((await w.browser().req("POST", "/auth/accept-invite", { token: inv.json.inviteToken, password: "new-password" })).status).toBe(200);
    expect(verifiedAt("new@example.com")).toBeNull();
  });

  it("accepting a join invite does not confirm the address either", async () => {
    const { w, verifiedAt, rawSignup } = mailWorld();
    const admin = await w.signup("acme");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(admin.accountId);
    const x = await rawSignup("xavier");
    const inv = await admin.b.req("POST", "/api/team/invite", { email: x.email, role: "viewer" });
    expect(inv.status).toBe(200);
    expect((await x.b.req("POST", "/auth/accept-invite", { token: inv.json.inviteToken })).status).toBe(200);
    expect(verifiedAt(x.email)).toBeNull();
  });
});

describe("a pending link never blocks deleting the person", () => {
  it("goes with the user (ON DELETE CASCADE)", async () => {
    const { w, rawSignup } = mailWorld();
    const s = await rawSignup("acme");
    const me = await s.b.req("GET", "/api/account");
    expect((await s.b.req("DELETE", "/api/account", { accountId: me.json.accountId })).status).toBe(200);
    expect(w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM email_verifications").get()).toEqual({ n: 0 });
    expect(w.invariant().fk).toEqual([]);
  });
});

describe("local dev (no RESEND_API_KEY)", () => {
  it("counts the address as verified at signup, since no link could arrive", async () => {
    const w = testWorld();
    const b = w.browser();
    expect((await b.req("POST", "/auth/signup", { accountName: "dev", email: "dev@example.com", password: "password-dev" })).status).toBe(200);
    expect((w.db.sqlite.prepare("SELECT email_verified_at AS v FROM users WHERE email = 'dev@example.com'").get() as any).v).not.toBeNull();
    expect((await b.req("GET", "/api/account")).json.verified).toBe(true);
  });
});

describe("migration 0024", () => {
  it("counts everyone who existed before it as verified", async () => {
    const { testD1, migrationFiles, migrationSql } = await import("./helpers/d1");
    const db = testD1({ upTo: "0023_post_assignee.sql" });
    db.sqlite.prepare("INSERT INTO accounts (id, name, created_at) VALUES ('a1', 'A', 1)").run();
    db.sqlite.prepare("INSERT INTO users (id, default_account_id, email, password_hash, created_at) VALUES ('u1', 'a1', 'old@example.com', 'x', 1234)").run();
    db.sqlite.exec(migrationSql(migrationFiles().find((f) => f.startsWith("0024_"))!));
    expect(db.sqlite.prepare("SELECT email_verified_at AS v FROM users WHERE id = 'u1'").get()).toEqual({ v: 1234 });
  });
});
