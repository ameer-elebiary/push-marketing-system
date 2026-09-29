import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { resolveActiveBrand } from "../db/brands";
import { CADENCE_MS, createJob, deleteJob, getJob, listJobs, setJobActive } from "../db/recurring";

// src/routes/recurring.ts
// The ones with a working connector (telegram, discord, slack, bluesky) publish
// for real; the rest are still placeholders pending each platform's approval.
var ALLOWED_PLATFORMS = ["instagram", "linkedin", "tiktok", "facebook", "x", "threads", "whatsapp", "telegram", "discord", "slack", "bluesky", "mastodon"];
var ALLOWED_CADENCE = ["daily", "weekly"];
export var recurringRoutes = new Hono<AppEnv>();
recurringRoutes.use("*", requireAuth);
recurringRoutes.post("/", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const body = await c.req.json().catch(() => ({}));
  const platform = String(body.platform ?? "");
  const cadence = String(body.cadence ?? "");
  const goal = typeof body.goal === "string" ? body.goal.trim() : "";
  if (!ALLOWED_PLATFORMS.includes(platform)) return c.json({ error: "unsupported platform" }, 400);
  if (!ALLOWED_CADENCE.includes(cadence)) return c.json({ error: "cadence must be daily or weekly" }, 400);
  if (!goal) return c.json({ error: "goal required" }, 400);
  const count = Math.min(Math.max(Math.trunc(Number(body.count) || 3), 1), 10);
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);
  const job = await createJob(c.env.DB, accountId, {
    brand_id: brand.id,
    platform,
    goal,
    count,
    cadence,
    next_run_at: Date.now() + CADENCE_MS[cadence]
  });
  return c.json({ job });
});
recurringRoutes.get("/", requireRole("viewer"), async (c) => {
  return c.json({ jobs: await listJobs(c.env.DB, c.get("accountId")) });
});
recurringRoutes.patch("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const existing = await getJob(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  const body = await c.req.json().catch(() => ({}));
  if (typeof body.active !== "boolean") return c.json({ error: "active must be a boolean" }, 400);
  await setJobActive(c.env.DB, accountId, id, body.active);
  return c.json({ ok: true });
});
recurringRoutes.delete("/:id", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const existing = await getJob(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  await deleteJob(c.env.DB, accountId, id);
  return c.json({ ok: true });
});
