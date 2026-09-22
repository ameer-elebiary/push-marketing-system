import type { Env } from "../types";
import { sanitizeError, scrubSecrets } from "../publish/failure";

// src/observability/capture.ts
var ERROR_LOG_CAP = 500;
var MAX_STACK_CHARS = 1500;
function truncate2(s, max) {
  return s.length > max ? s.slice(0, max - 1) + "\u2026" : s;
}
function stripControlKeepNewlines(s) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code === 10) {
      out += "\n";
      continue;
    }
    if (code <= 31 || code === 127) {
      out += " ";
      continue;
    }
    out += s[i];
  }
  return out;
}
function sanitizeStack(raw2) {
  const stack = raw2 instanceof Error && typeof raw2.stack === "string" ? raw2.stack : "";
  if (!stack.trim()) return null;
  let t = stripControlKeepNewlines(scrubSecrets(stack));
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return t ? truncate2(t, MAX_STACK_CHARS) : null;
}
export async function captureError(env: Env, ctx, err, fetchImpl = fetch) {
  try {
    const c = typeof ctx === "string" ? { source: ctx } : ctx;
    // `source` is built from the request path, and two paths carry a bearer
    // credential in a path SEGMENT rather than a query: /r/<share_token> and
    // /d/<dashboard_token>, both 32 hex characters. Unscrubbed they were
    // persisted to error_log and POSTed to ERROR_WEBHOOK_URL — handing a report
    // or dashboard link to a third party. message and stack were already
    // scrubbed; this closes the one field that was not.
    const source = truncate2(scrubSecrets(String(c.source ?? "unknown")), 200);
    const message = sanitizeError(err);
    const stack = sanitizeStack(err);
    const severity = c.severity === "critical" ? "critical" : "error";
    const accountId = c.accountId ?? null;
    const at = Date.now();
    try {
      await persist(env.DB, { source, message, stack, accountId, severity, at });
    } catch {
    }
    try {
      const url = env.ERROR_WEBHOOK_URL;
      if (url) {
        const p = postWebhook(url, { source, message, stack, account_id: accountId, severity, at }, fetchImpl);
        if (c.waitUntil) c.waitUntil(p);
        else await p;
      }
    } catch {
    }
  } catch {
  }
}
async function persist(db, row) {
  await db.prepare(
    "INSERT INTO error_log (id,source,message,stack,account_id,severity,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(crypto.randomUUID(), row.source, row.message, row.stack, row.accountId, row.severity, row.at).run();
  // error_log is capped, not append-only: every insert prunes to the newest 500
  // rows. That is deliberate — errors are operational signals, not a compliance
  // record — so a long-running tenant does not fill the table with noise. The
  // compliance-grade trail is audit_log (src/db/audit.ts), which has migration
  // 0018 triggers blocking UPDATE/DELETE and is retained past account deletion.
  await db.prepare(
    "DELETE FROM error_log WHERE seq NOT IN (SELECT seq FROM error_log ORDER BY seq DESC LIMIT ?)"
  ).bind(ERROR_LOG_CAP).run();
}
async function postWebhook(url, payload, fetchImpl) {
  try {
    await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch {
  }
}
