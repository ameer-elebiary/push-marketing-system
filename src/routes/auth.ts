import type { AppEnv, Env } from "../types";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { MIN_PASSWORD_LENGTH, hashPassword, verifyPassword } from "../auth/password";
import { mintResetToken, parseResetToken, resetTokenMatches, sha256Hex } from "../auth/reset-token";
import { createAccountWithUser, findUserByEmail, landingAccountId } from "../db/accounts";
import { auditAsUser } from "../db/audit-actor";
import { RESET_TTL_MINUTES, RESET_TTL_MS, consumeReset, createResetForEmail, deleteUserResetsStmt, getReset } from "../db/password-reset";
import { createSession, deleteUserSessionsStmt, destroySession } from "../db/sessions";
import { sendEmail } from "../email/send";
import { passwordResetEmail, welcomeEmail } from "../email/templates";
import { checkRate, clientIp, rateLimit, rateLimited } from "../mw/ratelimit";

// src/routes/auth.ts
export var authRoutes = new Hono<AppEnv>();
var DUMMY_HASH2 = "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
function setSid(c, sid) {
  setCookie(c, "sid", sid, { httpOnly: true, secure: true, sameSite: "Lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
authRoutes.post("/signup", rateLimit({ limit: 10, windowSec: 3600, keyFn: (c) => `signup:${clientIp(c)}` }), async (c) => {
  const { accountName, email, password } = await c.req.json();
  if (!accountName || !email || !password || password.length < MIN_PASSWORD_LENGTH)
    return c.json({ error: "invalid input" }, 400);
  if (await findUserByEmail(c.env.DB, email)) return c.json({ error: "email taken" }, 409);
  const hash = await hashPassword(password);
  const { user, account } = await createAccountWithUser(c.env.DB, accountName, email, hash);
  const sid = await createSession(c.env.DB, user.id, account.id);
  setSid(c, sid);
  const appUrl = new URL(c.req.url).origin + "/app";
  const tpl = welcomeEmail({ accountName, appUrl });
  await sendEmail(c.env, { to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  return c.json({ ok: true });
});
authRoutes.post("/login", rateLimit({ limit: 20, windowSec: 900, keyFn: (c) => `login:${clientIp(c)}` }), async (c) => {
  const { email, password } = await c.req.json();
  const user = await findUserByEmail(c.env.DB, email);
  const hash = user?.password_hash ?? DUMMY_HASH2;
  const ok = await verifyPassword(password, hash);
  if (!user || !ok) return c.json({ error: "invalid credentials" }, 401);
  // Lands in the last account used. An identity with no seat anywhere gets the
  // same answer as a wrong password: nothing to log in to, and nothing leaked.
  const accountId = await landingAccountId(c.env.DB, user.id);
  if (!accountId) return c.json({ error: "invalid credentials" }, 401);
  const sid = await createSession(c.env.DB, user.id, accountId);
  setSid(c, sid);
  return c.json({ ok: true });
});
authRoutes.post("/accept-invite", rateLimit({ limit: 20, windowSec: 900, keyFn: (c) => `accept:${clientIp(c)}` }), async (c) => {
  const { token, password } = await c.req.json();
  if (typeof token !== "string" || !token) return c.json({ error: "invalid token" }, 400);
  const raw2 = await c.env.RL.get("invite:" + token);
  if (!raw2) return c.json({ error: "invalid or expired invite" }, 400);
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) return c.json({ error: "invalid input" }, 400);
  // The app writes this value itself, but a KV read that comes back truncated
  // or otherwise malformed must fail the invite, not throw: an uncaught throw
  // here is a 500 that also leaves the invite token undeleted.
  let invite: any = null;
  try {
    invite = JSON.parse(raw2);
  } catch {
    invite = null;
  }
  const userId = invite?.userId;
  const accountId = invite?.accountId;
  if (typeof userId !== "string" || typeof accountId !== "string") {
    await c.env.RL.delete("invite:" + token);
    return c.json({ error: "invalid or expired invite" }, 400);
  }
  const hash = await hashPassword(password);
  // Sets the password of an identity whose ONLY seat is the inviting account.
  // Anyone who already belongs somewhere else owns their password; an invite
  // link must never be able to set it (see migration 0010).
  const res = await c.env.DB.prepare(
    "UPDATE users SET password_hash = ?1 WHERE id = ?2 AND EXISTS (SELECT 1 FROM memberships WHERE user_id = ?2 AND account_id = ?3) AND NOT EXISTS (SELECT 1 FROM memberships WHERE user_id = ?2 AND account_id <> ?3)"
  ).bind(hash, userId, accountId).run();
  if (res.meta.changes !== 1) {
    await c.env.RL.delete("invite:" + token);
    return c.json({ error: "invite no longer valid" }, 400);
  }
  await c.env.RL.delete("invite:" + token);
  const sid = await createSession(c.env.DB, userId, accountId);
  setSid(c, sid);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "user.joined",
    entity_type: "user",
    entity_id: userId,
    summary: "Accepted an invite and joined the account"
  });
  return c.json({ ok: true });
});
var BAD_TOKEN = { error: "invalid or expired reset link" };
var RESET_IP_LIMIT = 5;
var RESET_EMAIL_LIMIT = 3;
var RESET_WINDOW_SEC = 3600;
async function deliverReset(env: Env, opts) {
  try {
    const row = await getReset(env.DB, opts.selector);
    if (!row) return;
    const tpl = passwordResetEmail({ resetUrl: opts.resetUrl, expiresMinutes: RESET_TTL_MINUTES });
    const sent = await sendEmail(env, { to: opts.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
    await auditAsUser(env.DB, row.account_id, row.user_id, {
      action: "user.password_reset_requested",
      entity_type: "user",
      entity_id: row.user_id,
      summary: "Requested a password reset link",
      meta: { emailed: sent.sent }
    });
  } catch {
  }
}
authRoutes.post(
  "/forgot-password",
  rateLimit({ limit: RESET_IP_LIMIT, windowSec: RESET_WINDOW_SEC, keyFn: (c) => `pwreset-ip:${clientIp(c)}` }),
  async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const raw2 = body.email;
    const email = typeof raw2 === "string" ? raw2.trim() : "";
    if (!email || email.length > 320) return c.json({ error: "invalid input" }, 400);
    const emailKey = `pwreset-em:${await sha256Hex(email.toLowerCase())}`;
    const perEmail = await checkRate(c.env.RL, emailKey, RESET_EMAIL_LIMIT, RESET_WINDOW_SEC);
    if (!perEmail.ok) return rateLimited(c, perEmail.retryAfter);
    const minted = await mintResetToken();
    const created = await createResetForEmail(c.env.DB, {
      selector: minted.selector,
      tokenHash: minted.hash,
      email,
      now: Date.now(),
      ttlMs: RESET_TTL_MS
    });
    if (created) {
      const resetUrl = `${new URL(c.req.url).origin}/reset?token=${minted.token}`;
      const work = deliverReset(c.env, { email, selector: minted.selector, resetUrl });
      try {
        c.executionCtx.waitUntil(work);
      } catch {
        await work;
      }
    }
    return c.json({ ok: true });
  }
);
authRoutes.post(
  "/reset-password",
  rateLimit({ limit: 20, windowSec: 900, keyFn: (c) => `pwreset-set:${clientIp(c)}` }),
  async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const { token, password } = body;
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH)
      return c.json({ error: "invalid input" }, 400);
    const parsed = parseResetToken(token);
    if (!parsed) return c.json(BAD_TOKEN, 400);
    const row = await getReset(c.env.DB, parsed.selector);
    const matches = await resetTokenMatches(parsed.token, row?.token_hash ?? null);
    if (!row || !matches) return c.json(BAD_TOKEN, 400);
    if (!await consumeReset(c.env.DB, row.id, Date.now())) return c.json(BAD_TOKEN, 400);
    const hash = await hashPassword(password);
    const [pw] = await c.env.DB.batch([
      // The password belongs to the identity, not to one account.
      c.env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(hash, row.user_id),
      // EVERY session, including any an intruder is holding. See deleteUserSessionsStmt —
      // in this batch, so the password change and the logout land together or not at all.
      deleteUserSessionsStmt(c.env.DB, row.user_id),
      // The spent link is erased, not just flagged — see deleteUserResetsStmt.
      deleteUserResetsStmt(c.env.DB, row.user_id)
    ]);
    if ((pw.meta?.changes ?? 0) !== 1) return c.json(BAD_TOKEN, 400);
    // The new session opens where a login would. The reset row's account is only
    // where the user landed when they asked, and they may have left it since.
    const accountId = await landingAccountId(c.env.DB, row.user_id);
    if (!accountId) return c.json({ ok: true });
    const sid = await createSession(c.env.DB, row.user_id, accountId);
    setSid(c, sid);
    await auditAsUser(c.env.DB, accountId, row.user_id, {
      action: "user.password_reset",
      entity_type: "user",
      entity_id: row.user_id,
      summary: "Reset their password using an emailed link, ending all other sessions"
    });
    return c.json({ ok: true });
  }
);
authRoutes.post("/logout", async (c) => {
  const sid = getCookie(c, "sid");
  if (sid) await destroySession(c.env.DB, sid);
  deleteCookie(c, "sid", { path: "/" });
  return c.json({ ok: true });
});
