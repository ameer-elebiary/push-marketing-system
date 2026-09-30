import type { AppEnv, Env } from "../types";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { MIN_PASSWORD_LENGTH, hashPassword, verifyPassword } from "../auth/password";
import { VERIFY_TOKEN_PREFIX, mintResetToken, parseResetToken, resetTokenMatches, sha256Hex } from "../auth/reset-token";
import { createAccountWithUser, findMember, findUserByEmail, findUserById, landingAccountId, listMembers } from "../db/accounts";
import { ROLES, atLeast, rank } from "../auth/roles";
import { joinInviteKey } from "./team";
import { requireAuth } from "../auth/middleware";
import { planLimits } from "../billing/enforce";
import { withinLimit } from "../billing/plans";
import { auditAsUser } from "../db/audit-actor";
import { RESET_TTL_MINUTES, RESET_TTL_MS, consumeReset, createResetForEmail, deleteUserResetsStmt, getReset } from "../db/password-reset";
import { createSession, deleteUserSessionsStmt, destroySession, getSession, switchSessionAccount } from "../db/sessions";
import { sendEmail } from "../email/send";
import { SampleBusy, sampleAccountFor } from "../demo/sample";
import { confirmEmail, passwordResetEmail, welcomeEmail } from "../email/templates";
import { VERIFY_TTL_HOURS, consumeVerification, createVerification, deleteUserVerificationsStmt, getVerification, markVerifiedStmt } from "../db/email-verify";
import { checkRate, clientIp, rateLimit, rateLimited } from "../mw/ratelimit";
import { setCurrency, setMarket } from "../db/settings";

// src/routes/auth.ts
export var authRoutes = new Hono<AppEnv>();
var DUMMY_HASH2 = "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
// A new account starts in the money and market of where it signed up from.
// Kuwait, Bahrain and Oman have no currency of their own here: USD, gulf market.
var COUNTRY_START: Record<string, { currency?: string; market?: string }> = {
  EG: { currency: "EGP" }, SA: { currency: "SAR" }, AE: { currency: "AED" }, QA: { currency: "QAR" },
  KW: { market: "gulf" }, BH: { market: "gulf" }, OM: { market: "gulf" }
};
export function signupDefaults(country: unknown) {
  return typeof country === "string" ? COUNTRY_START[country.toUpperCase()] ?? null : null;
}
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
  const start = signupDefaults((c.req.raw as any).cf?.country);
  if (start?.currency) await setCurrency(c.env.DB, account.id, start.currency);
  if (start?.market) await setMarket(c.env.DB, account.id, start.market);
  const sid = await createSession(c.env.DB, user.id, account.id);
  setSid(c, sid);
  if (!c.env.RESEND_API_KEY) {
    // Local dev: no mail can go out, so no link could ever arrive. Count the
    // address as proved, or a dev account could never invite anyone.
    await markVerifiedStmt(c.env.DB, user.id, Date.now()).run();
  } else {
    // Not the welcome email: that carries the account name, which the signer
    // chose. Until the address is proved, it gets only the fixed confirm text.
    await sendVerification(c.env, user.id, email, new URL(c.req.url).origin);
  }
  return c.json({ ok: true });
});
async function sendVerification(env: Env, userId: string, email: string, origin: string) {
  const minted = await mintResetToken(VERIFY_TOKEN_PREFIX);
  await createVerification(env.DB, { selector: minted.selector, tokenHash: minted.hash, userId, now: Date.now() });
  const tpl = confirmEmail({ verifyUrl: `${origin}/verify?token=${minted.token}`, expiresHours: VERIFY_TTL_HOURS });
  return sendEmail(env, { to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
}
/** The live verification row for a raw token, or null. Reads only. */
export async function liveVerification(db, token, now = Date.now()) {
  const parsed = parseResetToken(token, VERIFY_TOKEN_PREFIX);
  if (!parsed) return null;
  const row = await getVerification(db, parsed.selector);
  const matches = await resetTokenMatches(parsed.token, row?.token_hash ?? null);
  return row && matches && row.expires_at > now ? row : null;
}
/**
 * Confirms the address behind a token (POST /verify). Single use: every link the
 * person has is burned. The welcome email goes now, to the proved owner.
 */
export async function confirmEmailToken(env: Env, token, origin: string) {
  const row = await liveVerification(env.DB, token);
  if (!row) return false;
  const before = await findUserById(env.DB, row.user_id);
  if (!before || !await consumeVerification(env.DB, row, Date.now())) return false;
  const accountId = await landingAccountId(env.DB, row.user_id);
  if (accountId) {
    await auditAsUser(env.DB, accountId, row.user_id, {
      action: "user.email_verified",
      entity_type: "user",
      entity_id: row.user_id,
      summary: "Confirmed their email address"
    });
  }
  if (!before.email_verified_at) {
    const acct = accountId ? await env.DB.prepare("SELECT name FROM accounts WHERE id = ?").bind(accountId).first() : null;
    const tpl = welcomeEmail({ accountName: acct?.name ?? "there", appUrl: origin + "/app" });
    await sendEmail(env, { to: before.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  }
  return true;
}
authRoutes.post(
  "/verify/resend",
  requireAuth,
  rateLimit({ limit: 5, windowSec: 3600, keyFn: (c) => `verify-resend:${c.get("userId")}` }),
  async (c) => {
    const user = await findUserById(c.env.DB, c.get("userId"));
    if (!user) return c.json({ error: "unauthorized" }, 401);
    if (user.email_verified_at) return c.json({ ok: true, verified: true });
    const sent = await sendVerification(c.env, user.id, user.email, new URL(c.req.url).origin);
    return c.json({ ok: true, emailed: sent.sent });
  }
);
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
// Invites come in two kinds (see POST /api/team/invite):
//   new  -- a placeholder identity was created; the link sets its password once.
//   join -- the email already has a login. The link adds a seat, and ONLY for
//           the person logged in as that identity. It never touches a password:
//           the inviting admin sees the token, and a token that could set the
//           password of someone who is also in another company would be a
//           takeover of that other company.
// Tokens written before 0010 carry no kind; they were always "new".
async function readInvite(kv, token) {
  if (typeof token !== "string" || !token) return null;
  const raw2 = await kv.get("invite:" + token);
  if (!raw2) return null;
  // The app writes this value itself, but a KV read that comes back truncated
  // or otherwise malformed must fail the invite, not throw: an uncaught throw
  // here is a 500 that also leaves the invite token undeleted.
  let invite: any = null;
  try {
    invite = JSON.parse(raw2);
  } catch {
    invite = null;
  }
  if (typeof invite?.userId !== "string" || typeof invite?.accountId !== "string") {
    await kv.delete("invite:" + token);
    return null;
  }
  const kind = invite.kind === "join" ? "join" : "new";
  // A join token is live only while it is THE token for this person here:
  // re-inviting replaced it, or removing the person revoked it.
  if (kind === "join" && await kv.get(joinInviteKey(invite.accountId, invite.userId)) !== token) {
    await kv.delete("invite:" + token);
    return null;
  }
  return { ...invite, kind };
}
// What the Join page needs to show before anyone clicks: which account, and
// whether to ask for a password or for a login. Nothing here changes state.
authRoutes.get("/invite", rateLimit({ limit: 60, windowSec: 900, keyFn: (c) => `invite-info:${clientIp(c)}` }), async (c) => {
  const invite = await readInvite(c.env.RL, c.req.query("token"));
  if (!invite) return c.json({ error: "invalid or expired invite" }, 404);
  const acct = await c.env.DB.prepare("SELECT name FROM accounts WHERE id = ?").bind(invite.accountId).first();
  if (!acct) return c.json({ error: "invalid or expired invite" }, 404);
  return c.json({ kind: invite.kind, accountName: acct.name });
});
async function acceptJoin(c, token, invite) {
  const { userId, accountId } = invite;
  // Logged in, as the invited identity. Anything else is 401 and the token is
  // KEPT, so the right person can still use it after logging in.
  const sid = getCookie(c, "sid");
  const session = sid ? await getSession(c.env.DB, sid) : null;
  if (!session || session.user_id !== userId) return c.json({ error: "login_required" }, 401);
  const spend = async () => {
    await c.env.RL.delete("invite:" + token);
    await c.env.RL.delete(joinInviteKey(accountId, userId));
  };
  if (!ROLES.includes(invite.role) || invite.role === "owner") {
    await spend();
    return c.json({ error: "invalid or expired invite" }, 400);
  }
  // The invite is only as good as the person who sent it, now: an admin who
  // has since been removed or demoted cannot still let someone in.
  const inviter = typeof invite.invitedBy === "string" ? await findMember(c.env.DB, accountId, invite.invitedBy) : null;
  if (!inviter || !atLeast(inviter.role, "admin") || rank(invite.role) > rank(inviter.role)) {
    await spend();
    return c.json({ error: "invite no longer valid" }, 400);
  }
  // The seat limit is checked again here: other invites may have been accepted
  // since this one was sent.
  if (!await findMember(c.env.DB, accountId, userId)) {
    const { plan } = await planLimits(c.env, accountId);
    const members = await listMembers(c.env.DB, accountId);
    if (!withinLimit(members.length, plan.limits.members))
      return c.json({ error: "team member limit reached — ask the account admin to upgrade", upgrade: true }, 402);
  }
  try {
    await c.env.DB.prepare("INSERT OR IGNORE INTO memberships (user_id, account_id, role, created_at) VALUES (?, ?, ?, ?)")
      .bind(userId, accountId, invite.role, Date.now()).run();
  } catch {
    // The account is gone (the foreign key refused the seat).
    await spend();
    return c.json({ error: "invite no longer valid" }, 400);
  }
  await spend();
  // Accepting an invite does NOT confirm the address: the admin who sent it
  // also holds the link, so it proves nothing about who owns the inbox. The
  // person confirms like anyone else (the banner's Resend).
  await switchSessionAccount(c.env.DB, sid, accountId);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "user.joined",
    entity_type: "user",
    entity_id: userId,
    summary: "Accepted an invite with an existing login and joined the account"
  });
  return c.json({ ok: true });
}
authRoutes.post("/accept-invite", rateLimit({ limit: 20, windowSec: 900, keyFn: (c) => `accept:${clientIp(c)}` }), async (c) => {
  const { token, password } = await c.req.json();
  if (typeof token !== "string" || !token) return c.json({ error: "invalid token" }, 400);
  const invite = await readInvite(c.env.RL, token);
  if (!invite) return c.json({ error: "invalid or expired invite" }, 400);
  if (invite.kind === "join") return acceptJoin(c, token, invite);
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) return c.json({ error: "invalid input" }, 400);
  const { userId, accountId } = invite;
  const hash = await hashPassword(password);
  // A compare-and-swap on the placeholder. It sets the password only while the
  // hash is still the one the invite created (ph), so once the invitee has set
  // or reset it, this link is dead -- the inviting admin does not keep a
  // working password-setter for seven days. And only for an identity whose one
  // seat is the inviting account: anyone who belongs elsewhere owns their
  // password. Tokens from before 0010 have no ph and rely on the second guard.
  const ph = typeof invite.ph === "string" ? invite.ph : null;
  const res = await c.env.DB.prepare(
    "UPDATE users SET password_hash = ?1 WHERE id = ?2 AND (?4 IS NULL OR password_hash = ?4) AND EXISTS (SELECT 1 FROM memberships WHERE user_id = ?2 AND account_id = ?3) AND NOT EXISTS (SELECT 1 FROM memberships WHERE user_id = ?2 AND account_id <> ?3)"
  ).bind(hash, userId, accountId, ph).run();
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
      deleteUserResetsStmt(c.env.DB, row.user_id),
      // The link came by email, so the address is proved; any confirm link is moot.
      markVerifiedStmt(c.env.DB, row.user_id, Date.now()),
      deleteUserVerificationsStmt(c.env.DB, row.user_id)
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
// Move this session to another account the same person belongs to. POST only:
// the cookie is SameSite=Lax, so a cross-site POST carries no session, whereas
// a GET ?account= switch could be fired by any page to flip someone between
// their own accounts and make their next write land in the wrong one.
authRoutes.post(
  "/switch",
  requireAuth,
  rateLimit({ limit: 60, windowSec: 900, keyFn: (c) => `switch:${c.get("userId")}` }),
  async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const accountId = body?.accountId;
    // "No such account" and "not a member" get the same answer, so the switch
    // cannot be used to probe which accounts exist.
    if (typeof accountId !== "string" || !accountId) return c.json({ error: "not found" }, 404);
    // The sample is entered only through /auth/sample, which never makes it the
    // landing account; /switch would.
    const target = await c.env.DB.prepare("SELECT is_sample FROM accounts WHERE id = ?").bind(accountId).first();
    if (!target || target.is_sample) return c.json({ error: "not found" }, 404);
    if (!await switchSessionAccount(c.env.DB, getCookie(c, "sid"), accountId)) return c.json({ error: "not found" }, 404);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "session.switched",
      entity_type: "user",
      entity_id: c.get("userId"),
      // No "from": this row is read by this account's admins, and which other
      // accounts the person belongs to is none of their business.
      summary: "Switched into this account"
    });
    return c.json({ ok: true, accountId });
  }
);
// Into this person's sample workspace, built on first use. Same POST-only rule as
// /switch. The session moves; where the next login lands does not.
authRoutes.post(
  "/sample",
  requireAuth,
  rateLimit({ limit: 20, windowSec: 900, keyFn: (c) => `sample:${c.get("userId")}` }),
  async (c) => {
    let accountId;
    try {
      accountId = await sampleAccountFor(c.env, c.get("userId"));
    } catch (e) {
      if (e instanceof SampleBusy) return c.json({ error: "Your sample workspace is being built. Try again in a moment." }, 409);
      throw e;
    }
    if (!await switchSessionAccount(c.env.DB, getCookie(c, "sid"), accountId, Date.now(), false)) return c.json({ error: "Your session has ended. Log in again to open the sample workspace." }, 404);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "session.switched",
      entity_type: "user",
      entity_id: c.get("userId"),
      summary: "Opened the sample workspace"
    });
    return c.json({ ok: true, accountId });
  }
);
authRoutes.post("/logout", async (c) => {
  const sid = getCookie(c, "sid");
  if (sid) await destroySession(c.env.DB, sid);
  deleteCookie(c, "sid", { path: "/" });
  return c.json({ ok: true });
});
