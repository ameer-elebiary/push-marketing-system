import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { hashPassword } from "../auth/password";
import { ROLES, rank, requireRole } from "../auth/roles";
import { planLimits } from "../billing/enforce";
import { withinLimit } from "../billing/plans";
import { createMember, findMember, findUserByEmail, listMembers, removeMember, setMemberRole } from "../db/accounts";
import { auditAsUser } from "../db/audit-actor";
import { sendEmail } from "../email/send";
import { inviteEmail } from "../email/templates";

// src/routes/team.ts
export var teamRoutes = new Hono<AppEnv>();
teamRoutes.use("*", requireAuth);
var INVITE_TTL_SEC = 604800;
/** KV key holding the only live join-invite token for this person in this account. */
export var joinInviteKey = (accountId, userId) => `invite-join:${accountId}:${userId}`;
var safe = (u) => ({ id: u.id, email: u.email, role: u.role, created_at: u.created_at });
var isRole = (r) => typeof r === "string" && ROLES.includes(r);
teamRoutes.get("/", requireRole("viewer"), async (c) => {
  const members = await listMembers(c.env.DB, c.get("accountId"));
  return c.json({ members: members.map(safe) });
});
teamRoutes.post("/invite", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  // Invites send mrkd-branded mail to any address, under an account name the
  // sender chose. Only someone who has proved their own address may do that.
  const me = await c.env.DB.prepare("SELECT email_verified_at FROM users WHERE id = ?").bind(c.get("userId")).first();
  if (!me?.email_verified_at)
    return c.json({ error: "Confirm your email address before inviting people. We sent you a link; you can resend it from the bar at the top of the page.", code: "email_unverified" }, 403);
  const { email, role } = await c.req.json();
  if (typeof email !== "string" || !email) return c.json({ error: "email required" }, 400);
  if (!isRole(role) || role === "owner") return c.json({ error: "invalid role" }, 400);
  if (rank(role) > rank(c.get("role"))) return c.json({ error: "cannot grant a role above your own" }, 403);
  const existing = await findUserByEmail(c.env.DB, email);
  if (existing && await findMember(c.env.DB, accountId, existing.id)) return c.json({ error: "already a member" }, 409);
  const { plan } = await planLimits(c.env, accountId);
  const members = await listMembers(c.env.DB, accountId);
  if (!withinLimit(members.length, plan.limits.members))
    return c.json({ error: "team member limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  const token = crypto.randomUUID();
  let invitedId;
  if (existing) {
    // Someone who already has a login (in another account). Nothing is written
    // to the database until THEY accept, while logged in as themselves: the
    // token alone -- which this response hands to the inviting admin -- must
    // never be enough to set their password or act as them. See /auth/accept-invite.
    invitedId = existing.id;
    // Nothing in the database marks a pending join, so KV holds the one live
    // token per (account, person). Re-inviting replaces it; removing the person
    // deletes it; accept refuses any token that is not the current one. Without
    // this a second invite, or one accepted before a removal, would let someone
    // the admin just removed walk back in for up to seven days.
    await c.env.RL.put("invite:" + token, JSON.stringify({ kind: "join", userId: existing.id, accountId, role, invitedBy: c.get("userId") }), { expirationTtl: INVITE_TTL_SEC });
    await c.env.RL.put(joinInviteKey(accountId, existing.id), token, { expirationTtl: INVITE_TTL_SEC });
  } else {
    const placeholder = await hashPassword(crypto.randomUUID());
    const member = await createMember(c.env.DB, accountId, email, placeholder, role);
    invitedId = member.id;
    // ph pins the link to the placeholder: once a password is set by anyone
    // (this link, or a reset), the hash no longer matches and the link is dead.
    await c.env.RL.put("invite:" + token, JSON.stringify({ kind: "new", userId: member.id, accountId, ph: placeholder }), { expirationTtl: INVITE_TTL_SEC });
  }
  const inviteUrl = new URL(c.req.url).origin + "/join?token=" + token;
  const acct = await c.env.DB.prepare("SELECT name FROM accounts WHERE id = ?").bind(accountId).first();
  const tpl = inviteEmail({ accountName: acct?.name ?? "your team", inviteUrl, role, existing: !!existing });
  const emailRes = await sendEmail(c.env, { to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "user.invited",
    entity_type: "user",
    entity_id: invitedId,
    summary: `Invited ${email} as ${role}`,
    meta: { email, role, emailed: emailRes.sent, existing_login: !!existing }
  });
  // emailed: it really went out. email_set_up: this server can send mail at all.
  return c.json({ inviteToken: token, inviteUrl, emailed: emailRes.sent, email_set_up: !!c.env.RESEND_API_KEY });
});
teamRoutes.patch("/:userId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.req.param("userId");
  const { role } = await c.req.json();
  if (!isRole(role) || role === "owner") return c.json({ error: "invalid role" }, 400);
  // The target's seat in THIS account; a person who is only in another account is not found here.
  const target = await findMember(c.env.DB, accountId, userId);
  if (!target) return c.json({ error: "not found" }, 404);
  if (target.role === "owner") return c.json({ error: "cannot change an owner's role" }, 403);
  if (rank(role) > rank(c.get("role"))) return c.json({ error: "cannot grant a role above your own" }, 403);
  await setMemberRole(c.env.DB, accountId, userId, role);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "user.role_changed",
    entity_type: "user",
    entity_id: userId,
    summary: `Changed ${target.email}'s role from ${target.role} to ${role}`,
    meta: { from: target.role, to: role, email: target.email }
  });
  return c.json({ ok: true });
});
teamRoutes.delete("/:userId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.req.param("userId");
  const target = await findMember(c.env.DB, accountId, userId).catch(() => null);
  // Also revokes a pending invite for an existing login, member or not yet.
  await c.env.RL.delete(joinInviteKey(accountId, userId));
  const removed = await removeMember(c.env.DB, accountId, userId);
  if (removed) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "user.removed",
      entity_type: "user",
      entity_id: userId,
      summary: `Removed ${target?.email ?? "a member"} from the team`,
      meta: { email: target?.email ?? null, role: target?.role ?? null }
    });
  }
  return c.json({ ok: true });
});
