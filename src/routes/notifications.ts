import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { getNotifyPrefs, listNotifications, markAllRead, markRead, setNotifyPrefs, unreadCount } from "../db/notifications";

// src/routes/notifications.ts
export var notificationRoutes = new Hono<AppEnv>();
notificationRoutes.use("*", requireAuth);
function num2(raw2) {
  if (raw2 === void 0 || raw2.trim() === "") return void 0;
  const n = Number(raw2);
  return Number.isFinite(n) ? n : void 0;
}
function flag(raw2) {
  return raw2 === "1" || raw2 === "true";
}
notificationRoutes.get("/", requireRole("viewer"), async (c) => {
  const notifications = await listNotifications(c.env.DB, c.get("accountId"), c.get("userId"), {
    unreadOnly: flag(c.req.query("unreadOnly")),
    limit: num2(c.req.query("limit"))
  });
  return c.json({ notifications });
});
notificationRoutes.get("/count", requireRole("viewer"), async (c) => {
  return c.json({ unread: await unreadCount(c.env.DB, c.get("accountId"), c.get("userId")) });
});
notificationRoutes.get("/prefs", requireRole("viewer"), async (c) => {
  return c.json(await getNotifyPrefs(c.env.DB, c.get("accountId"), c.get("userId")));
});
notificationRoutes.post("/prefs", requireRole("viewer"), async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return c.json({ error: "invalid JSON body" }, 400);
  const patch: { approval_digest?: boolean; weekly_digest?: boolean; post_reminders?: boolean; decision_emails?: boolean } = {};
  for (const k of ["approval_digest", "weekly_digest", "post_reminders", "decision_emails"] as const) {
    if (k in payload) {
      if (typeof payload[k] !== "boolean") return c.json({ error: `${k} must be a boolean` }, 400);
      patch[k] = payload[k];
    }
  }
  if (Object.keys(patch).length === 0)
    return c.json({ error: "approval_digest, weekly_digest, post_reminders or decision_emails (boolean) required" }, 400);
  const prefs = await setNotifyPrefs(c.env.DB, c.get("accountId"), c.get("userId"), patch);
  return c.json({ ok: true, ...prefs });
});
notificationRoutes.post("/read", requireRole("viewer"), async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return c.json({ error: "invalid JSON body" }, 400);
  const { ids, all } = payload;
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  if (all === true) {
    await markAllRead(c.env.DB, accountId, userId);
    return c.json({ ok: true });
  }
  const clean = Array.isArray(ids) ? ids.filter((i) => typeof i === "string" && i.length > 0) : [];
  if (clean.length === 0) return c.json({ error: "ids (non-empty) or all:true required" }, 400);
  await markRead(c.env.DB, accountId, userId, clean);
  return c.json({ ok: true });
});
