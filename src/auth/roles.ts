import { findUserById } from "../db/accounts";

// src/auth/roles.ts
export var ROLES = ["viewer", "editor", "approver", "admin", "owner"];
export function rank(role) {
  const i = ROLES.indexOf(role);
  return i === -1 ? -1 : i;
}
export function atLeast(role, min) {
  return rank(role) >= rank(min);
}
export function requireRole(min) {
  return async (c, next) => {
    const user = await findUserById(c.env.DB, c.get("userId"));
    if (!user) return c.json({ error: "unauthorized" }, 401);
    if (!atLeast(user.role, min)) return c.json({ error: "insufficient role" }, 403);
    c.set("role", user.role);
    await next();
  };
}
