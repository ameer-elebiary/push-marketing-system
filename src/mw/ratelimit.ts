// src/mw/ratelimit.ts

/** Cloudflare KV refuses an expirationTtl below this. */
var KV_MIN_TTL_SEC = 60;

/**
 * Read the stored counter. Values written before the window start was recorded
 * are plain integers; treating those as zero would hand every client currently
 * being limited a fresh budget the moment this deploys.
 */
function readWindow(raw, now, windowSec) {
  const fresh = { count: 0, startedAt: now };
  if (!raw) return fresh;
  let state;
  if (raw[0] === "{") {
    try {
      state = JSON.parse(raw);
    } catch {
      return fresh;
    }
  } else {
    const legacy = parseInt(raw, 10);
    if (!Number.isFinite(legacy)) return fresh;
    state = { count: legacy, startedAt: now };
  }
  const count = Number(state?.count);
  const startedAt = Number(state?.startedAt);
  if (!Number.isFinite(count) || !Number.isFinite(startedAt)) return fresh;
  // A clock that jumped backwards, or a window that has run its course.
  if (startedAt > now || now - startedAt >= windowSec * 1000) return fresh;
  return { count: Math.max(0, count), startedAt };
}

export async function checkRate(kv, key, limit, windowSec, cost = 1, now = Date.now()) {
  const units = Number.isFinite(cost) && cost > 0 ? Math.ceil(cost) : 1;
  const { count, startedAt } = readWindow(await kv.get(key), now, windowSec);
  const remaining = Math.max(0, limit - count);
  const leftSec = Math.max(1, Math.ceil(windowSec - (now - startedAt) / 1000));

  if (count + units > limit) {
    // Time until this window actually resets, not the full window length --
    // a caller 800 seconds into a 900 second window should be told 100.
    return { ok: false, remaining, retryAfter: leftSec };
  }

  // The TTL tracks the REMAINING window, never the full one. Writing the full
  // windowSec on every success slid the window forward with each call, so a
  // client that kept using the product never got a fresh budget: a 60-per-day
  // AI limit became 60 ever, as long as they came back within 24 hours. The
  // stored startedAt is what actually bounds the window; the TTL is only there
  // so abandoned keys get collected.
  await kv.put(key, JSON.stringify({ count: count + units, startedAt }), {
    expirationTtl: Math.max(KV_MIN_TTL_SEC, leftSec),
  });
  return { ok: true, remaining: limit - count - units, retryAfter: 0 };
}
export function rateLimited(c, retryAfter) {
  c.header("Retry-After", String(retryAfter));
  return c.json({ error: "rate limit exceeded \u2014 slow down" }, 429);
}
export function rateLimit(opts) {
  return async (c, next) => {
    const key = opts.keyFn(c);
    const res = await checkRate(c.env.RL, key, opts.limit, opts.windowSec);
    if (!res.ok) return rateLimited(c, res.retryAfter);
    await next();
  };
}
export var clientIp = (c) => c.req.header("cf-connecting-ip") ?? "unknown";
