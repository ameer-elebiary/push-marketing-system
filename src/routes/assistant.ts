import type { AppEnv } from "../types";
import { Hono } from "hono";
import { makeModelFn } from "../ai/model";
import { MAX_QUESTION_CHARS, SYSTEM, buildContext, buildPrompt, draftIntent, draftTexts, normalizeHistory } from "../ai/assistant";
import { resolveActiveBrand } from "../db/brands";
import { insertDrafts, listPostsByIds } from "../db/posts";
import { GENERATABLE_PLATFORMS } from "../publish/limits";
import { requireAuth } from "../auth/middleware";
import { atLeast, requireRole } from "../auth/roles";
import { aiQuota } from "../billing/quota";
import { rateLimit } from "../mw/ratelimit";
import { stripForeign } from "../ai/script-guard";
import { isArabic } from "../jev/content-check";

// src/routes/assistant.ts — POST /api/assistant { question, history? }
// Read-only: answers from the session's own account snapshot. The only action
// it offers is a "Create drafts" button for the posts the answer listed, which
// calls POST /api/assistant/drafts; that route checks the role again.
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
  const intent = atLeast(c.get("role"), "editor") ? draftIntent(question) : null;
  const texts = intent ? draftTexts(answer, 10) : [];
  const draft = texts.length ? { platform: intent!.platform, count: texts.length, goal: intent!.goal, texts } : null;
  return c.json({ answer, ...(draft ? { draft } : {}) });
});
/**
 * Saves the posts an answer showed as drafts, word for word. Editors and up,
 * like any draft. No generation is counted: the answer that wrote them already
 * was. An editor can type or import any draft anyway, so this only bounds size.
 */
export const MAX_ASK_DRAFT_CHARS = 5000;
assistantRoutes.post("/drafts", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `assist-drafts:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const body = await c.req.json().catch(() => null);
  const platform = String(body?.platform ?? "");
  if (!GENERATABLE_PLATFORMS.includes(platform)) return c.json({ error: "unsupported platform" }, 400);
  const texts = Array.isArray(body?.texts) ? body.texts.map((t) => (typeof t === "string" ? t.trim() : "")) : [];
  if (!texts.length || texts.length > 10 || texts.some((t) => !t || t.length > MAX_ASK_DRAFT_CHARS))
    return c.json({ error: `send 1 to 10 posts, each up to ${MAX_ASK_DRAFT_CHARS} characters` }, 400);
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);
  const goal = typeof body?.goal === "string" && body.goal.trim() ? body.goal.trim().slice(0, 200) : "Ask mrkd";
  // No model call here to retry with, so stray foreign-script words in Arabic are just removed.
  const clean = texts.map((t) => (isArabic(t) ? stripForeign(t) : t));
  const ids = await insertDrafts(c.env.DB, accountId, brand.id, platform, goal, clean);
  const rows = await listPostsByIds(c.env.DB, accountId, ids);
  return c.json({ posts: ids.map((id) => rows.find((p) => p.id === id)).filter(Boolean) });
});
