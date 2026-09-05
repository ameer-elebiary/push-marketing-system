import { getCookie } from "hono/cookie";
import { getSession } from "../db/sessions";

// src/auth/middleware.ts
export async function requireAuth(c, next) {
  const sid = getCookie(c, "sid");
  if (!sid) return c.json({ error: "unauthorized" }, 401);
  const session = await getSession(c.env.DB, sid);
  if (!session) return c.json({ error: "unauthorized" }, 401);
  c.set("accountId", session.account_id);
  c.set("userId", session.user_id);
  await next();
}
export async function requirePage(c, next) {
  const sid = getCookie(c, "sid");
  const session = sid ? await getSession(c.env.DB, sid) : null;
  if (!session) return c.redirect("/login", 303);
  c.set("accountId", session.account_id);
  c.set("userId", session.user_id);
  await next();
}
