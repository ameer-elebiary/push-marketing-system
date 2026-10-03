import type { AppEnv } from "../types";
import { Hono } from "hono";
import { makeModelFn } from "../ai/model";
import { MAX_QUESTION_CHARS, SYSTEM, buildContext, buildPrompt, draftIntent, normalizeHistory } from "../ai/assistant";
import { requireAuth } from "../auth/middleware";
import { atLeast, requireRole } from "../auth/roles";
import { aiQuota } from "../billing/quota";
import { rateLimit } from "../mw/ratelimit";

// src/routes/assistant.ts — POST /api/assistant { question, history? }
// Read-only: answers from the session's own account snapshot. The only action
// it offers is a "Create drafts" button, which calls /api/studio/generate, and
// that route checks the role and plan again.
export var assistantRoutes = new Hono<AppEnv>();
assistantRoutes.use("*", requireAuth);
assistantRoutes.post("/", requireRole("viewer"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `assist:${c.get("accountId")}` }), aiQuota, async (c) => {
  const body = await c.req.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question) return c.json({ error: "question required" }, 400);
  if (question.length > MAX_QUESTION_CHARS) return c.json({ error: `keep the question under ${MAX_QUESTION_CHARS} characters` }, 400);
  const context = await buildContext(c.env.DB, c.get("accountId"));
  let answer: string;
  try {
    answer = String(await makeModelFn(c.env)(SYSTEM, buildPrompt(context, question, normalizeHistory(body?.history)))).trim().slice(0, 6000);
  } catch {
    return c.json({ error: "mrkd could not answer just now — please try again" }, 502);
  }
  if (!answer) return c.json({ error: "mrkd could not answer just now — please try again" }, 502);
  const draft = atLeast(c.get("role"), "editor") ? draftIntent(question) : null;
  return c.json({ answer, ...(draft ? { draft } : {}) });
});
