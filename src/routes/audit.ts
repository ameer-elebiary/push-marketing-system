import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { listAudit } from "../db/audit";

// src/routes/audit.ts
export var auditRoutes = new Hono<AppEnv>();
auditRoutes.use("*", requireAuth);
function num(raw2) {
  if (raw2 === void 0 || raw2.trim() === "") return void 0;
  const n = Number(raw2);
  return Number.isFinite(n) ? n : void 0;
}
function actorKind(raw2) {
  return raw2 === "system" || raw2 === "human" ? raw2 : void 0;
}
auditRoutes.get("/", requireRole("admin"), async (c) => {
  const q = {
    entityType: c.req.query("entityType"),
    entityId: c.req.query("entityId"),
    action: c.req.query("action"),
    actorUserId: c.req.query("actorUserId"),
    actor: actorKind(c.req.query("actor")),
    since: num(c.req.query("since")),
    // The 500 hard cap lives in the DB layer and is NOT raised here — an oversized
    // limit is clamped there, never rejected.
    limit: num(c.req.query("limit"))
  };
  const entries = await listAudit(c.env.DB, c.get("accountId"), q);
  return c.json({ entries });
});
