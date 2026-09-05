// src/mw/ratelimit.ts
async function checkRate(kv, key, limit, windowSec, cost = 1) {
  const units = Number.isFinite(cost) && cost > 0 ? Math.ceil(cost) : 1;
  const raw2 = await kv.get(key);
  const count = raw2 ? parseInt(raw2, 10) || 0 : 0;
  const remaining = Math.max(0, limit - count);
  if (count + units > limit) return { ok: false, remaining, retryAfter: windowSec };
  await kv.put(key, String(count + units), { expirationTtl: windowSec });
  return { ok: true, remaining: limit - count - units, retryAfter: 0 };
}
__name(checkRate, "checkRate");
function rateLimited(c, retryAfter) {
  c.header("Retry-After", String(retryAfter));
  return c.json({ error: "rate limit exceeded \u2014 slow down" }, 429);
}
__name(rateLimited, "rateLimited");
function rateLimit(opts) {
  return async (c, next) => {
    const key = opts.keyFn(c);
    const res = await checkRate(c.env.RL, key, opts.limit, opts.windowSec);
    if (!res.ok) return rateLimited(c, res.retryAfter);
    await next();
  };
}
__name(rateLimit, "rateLimit");
var clientIp = /* @__PURE__ */ __name((c) => c.req.header("cf-connecting-ip") ?? "unknown", "clientIp");
