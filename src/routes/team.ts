import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { hashPassword } from "../auth/password";
import { ROLES, rank, requireRole } from "../auth/roles";
import { planLimits } from "../billing/enforce";
import { withinLimit } from "../billing/plans";
import { createMember, findUserByEmail, findUserById, listMembers, removeMember, setMemberRole } from "../db/accounts";
import { auditAsUser } from "../db/audit-actor";
import { sendEmail } from "../email/send";
import { inviteEmail } from "../email/templates";

// src/routes/team.ts
export var teamRoutes = new Hono<AppEnv>();
teamRoutes.use("*", requireAuth);
var INVITE_TTL_SEC = 604800;
var safe = (u) => ({ id: u.id, email: u.email, role: u.role, created_at: u.created_at });
var isRole = (r) => typeof r === "string" && ROLES.includes(r);
teamRoutes.get("/", requireRole("viewer"), async (c) => {
  const members = await listMembers(c.env.DB, c.get("accountId"));
  return c.json({ members: members.map(safe) });
});
teamRoutes.post("/invite", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const { email, role } = await c.req.json();
  if (typeof email !== "string" || !email) return c.json({ error: "email required" }, 400);
  if (!isRole(role) || role === "owner") return c.json({ error: "invalid role" }, 400);
  const inviter = await findUserById(c.env.DB, c.get("userId"));
  if (!inviter || rank(role) > rank(inviter.role)) return c.json({ error: "cannot grant a role above your own" }, 403);
  const existing = await findUserByEmail(c.env.DB, email);
  if (existing && existing.account_id === accountId) return c.json({ error: "already a member" }, 409);
  if (existing) return c.json({ error: "email already in use" }, 409);
  const { plan } = await planLimits(c.env, accountId);
  const members = await listMembers(c.env.DB, accountId);
  if (!withinLimit(members.length, plan.limits.members))
    return c.json({ error: "team member limit reached \u2014 upgrade your plan", upgrade: true }, 402);
  const placeholder = await hashPassword(crypto.randomUUID());
  const member = await createMember(c.env.DB, accountId, email, placeholder, role);
  const token = crypto.randomUUID();
  await c.env.RL.put("invite:" + token, JSON.stringify({ userId: member.id, accountId }), { expirationTtl: INVITE_TTL_SEC });
  const inviteUrl = new URL(c.req.url).origin + "/join?token=" + token;
  const acct = await c.env.DB.prepare("SELECT name FROM accounts WHERE id = ?").bind(accountId).first();
  const tpl = inviteEmail({ accountName: acct?.name ?? "your team", inviteUrl, role });
  const emailRes = await sendEmail(c.env, { to: email, subject: tpl.subject, html: tpl.html, text: tpl.text });
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "user.invited",
    entity_type: "user",
    entity_id: member.id,
    summary: `Invited ${email} as ${role}`,
    meta: { email, role, emailed: emailRes.sent }
  });
  return c.json({ inviteToken: token, inviteUrl, emailed: emailRes.sent });
});
teamRoutes.patch("/:userId", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.req.param("userId");
  const { role } = await c.req.json();
  if (!isRole(role) || role === "owner") return c.json({ error: "invalid role" }, 400);
  const target = await findUserById(c.env.DB, userId);
  if (!target || target.account_id !== accountId) return c.json({ error: "not found" }, 404);
  if (target.role === "owner") return c.json({ error: "cannot change an owner's role" }, 403);
  const actor = await findUserById(c.env.DB, c.get("userId"));
  if (!actor || rank(role) > rank(actor.role)) return c.json({ error: "cannot grant a role above your own" }, 403);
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
  const found = await findUserById(c.env.DB, userId).catch(() => null);
  const target = found?.account_id === accountId ? found : null;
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
