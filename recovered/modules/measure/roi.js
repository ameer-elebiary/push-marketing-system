// src/measure/roi.ts
function summarizeByPost(metrics) {
  const byPost = /* @__PURE__ */ new Map();
  for (const m of metrics) {
    const arr = byPost.get(m.post_id) ?? [];
    arr.push(m);
    byPost.set(m.post_id, arr);
  }
  return [...byPost.entries()].map(([post_id, ms]) => ({ post_id, ...summarize(ms) }));
}
__name(summarizeByPost, "summarizeByPost");
function summarizeByGroup(metrics, keyOf) {
  const byKey = /* @__PURE__ */ new Map();
  for (const m of metrics) {
    const k = keyOf(m.post_id);
    const arr = byKey.get(k) ?? [];
    arr.push(m);
    byKey.set(k, arr);
  }
  return [...byKey.entries()].map(([key, ms]) => ({ key, ...summarize(ms) }));
}
__name(summarizeByGroup, "summarizeByGroup");
var TREND_DEFAULT_DAYS = 30;
var TREND_MAX_DAYS = 90;
var DAY_MS2 = 864e5;
function clampDays(days) {
  const n = Math.floor(Number(days));
  if (!Number.isFinite(n) || n < 1) return TREND_DEFAULT_DAYS;
  return Math.min(n, TREND_MAX_DAYS);
}
__name(clampDays, "clampDays");
function bucketByDay(metrics, opts = {}) {
  const days = clampDays(opts.days);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const todayIndex = Math.floor(now / DAY_MS2);
  const startIndex = todayIndex - (days - 1);
  const byDay = /* @__PURE__ */ new Map();
  for (const m of metrics) {
    const idx = Math.floor(m.recorded_at / DAY_MS2);
    if (idx < startIndex || idx > todayIndex) continue;
    const arr = byDay.get(idx) ?? [];
    arr.push(m);
    byDay.set(idx, arr);
  }
  const out = [];
  for (let idx = startIndex; idx <= todayIndex; idx++) {
    const rows = byDay.get(idx) ?? [];
    const dayStart = idx * DAY_MS2;
    out.push({
      day: new Date(dayStart).toISOString().slice(0, 10),
      day_start: dayStart,
      count: rows.length,
      // Compose, never re-implement: an empty day → zeros + null roi/roas/ctr.
      ...summarize(rows)
    });
  }
  return out;
}
__name(bucketByDay, "bucketByDay");
function summarize(metrics) {
  const sum = /* @__PURE__ */ __name((f) => metrics.reduce((a, m) => a + f(m), 0), "sum");
  const impressions = sum((m) => m.impressions);
  const clicks = sum((m) => m.clicks);
  const spend_cents = sum((m) => m.spend_cents);
  const revenue_cents = sum((m) => m.revenue_cents);
  const profit_cents = revenue_cents - spend_cents;
  const likes = sum((m) => m.likes);
  const comments = sum((m) => m.comments);
  const shares = sum((m) => m.shares);
  const interactions = likes + comments + shares;
  return {
    impressions,
    clicks,
    spend_cents,
    revenue_cents,
    profit_cents,
    roi_pct: spend_cents > 0 ? profit_cents / spend_cents * 100 : null,
    roas: spend_cents > 0 ? revenue_cents / spend_cents : null,
    ctr_pct: impressions > 0 ? clicks / impressions * 100 : null,
    likes,
    comments,
    shares,
    engagement_rate_pct: impressions > 0 ? interactions / impressions * 100 : null
  };
}
__name(summarize, "summarize");
