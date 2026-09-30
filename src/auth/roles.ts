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
    // Set by requireAuth from the membership in the session's account. Absent
    // means requireAuth did not run, which must fail closed, never open.
    const role = c.get("role");
    if (!role) return c.json({ error: "unauthorized" }, 401);
    if (!atLeast(role, min)) return c.json({ error: "your role cannot do this" }, 403);
    await next();
  };
}
