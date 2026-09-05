// src/observability/capture.ts
var ERROR_LOG_CAP = 500;
var MAX_STACK_CHARS = 1500;
function truncate2(s, max) {
  return s.length > max ? s.slice(0, max - 1) + "\u2026" : s;
}
__name(truncate2, "truncate");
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
__name(stripControlKeepNewlines, "stripControlKeepNewlines");
function sanitizeStack(raw2) {
  const stack = raw2 instanceof Error && typeof raw2.stack === "string" ? raw2.stack : "";
  if (!stack.trim()) return null;
  let t = stripControlKeepNewlines(scrubSecrets(stack));
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return t ? truncate2(t, MAX_STACK_CHARS) : null;
}
__name(sanitizeStack, "sanitizeStack");
async function captureError(env, ctx, err, fetchImpl = fetch) {
  try {
    const c = typeof ctx === "string" ? { source: ctx } : ctx;
    const source = truncate2(String(c.source ?? "unknown"), 200);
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
__name(captureError, "captureError");
async function persist(db, row) {
  await db.prepare(
    "INSERT INTO error_log (id,source,message,stack,account_id,severity,created_at) VALUES (?,?,?,?,?,?,?)"
  ).bind(crypto.randomUUID(), row.source, row.message, row.stack, row.accountId, row.severity, row.at).run();
  await db.prepare(
    "DELETE FROM error_log WHERE seq NOT IN (SELECT seq FROM error_log ORDER BY seq DESC LIMIT ?)"
  ).bind(ERROR_LOG_CAP).run();
}
__name(persist, "persist");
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
__name(postWebhook, "postWebhook");
