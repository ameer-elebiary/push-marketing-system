// src/auth/roles.ts
var ROLES = ["viewer", "editor", "approver", "admin", "owner"];
function rank(role) {
  const i = ROLES.indexOf(role);
  return i === -1 ? -1 : i;
}
__name(rank, "rank");
function atLeast(role, min) {
  return rank(role) >= rank(min);
}
__name(atLeast, "atLeast");
function requireRole(min) {
  return async (c, next) => {
    const user = await findUserById(c.env.DB, c.get("userId"));
    if (!user) return c.json({ error: "unauthorized" }, 401);
    if (!atLeast(user.role, min)) return c.json({ error: "insufficient role" }, 403);
    c.set("role", user.role);
    await next();
  };
}
__name(requireRole, "requireRole");
