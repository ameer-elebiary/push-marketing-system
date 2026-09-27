// src/measure/roi.ts
export function summarizeByPost(metrics) {
  const byPost = new Map();
  for (const m of metrics) {
    const arr = byPost.get(m.post_id) ?? [];
    arr.push(m);
    byPost.set(m.post_id, arr);
  }
  return [...byPost.entries()].map(([post_id, ms]) => ({ post_id, ...summarize(ms), revenue_sources: revenueSources(ms) }));
}
/**
 * Where a post's revenue came from, read off the row ids: "so:" rows are orders
 * a store reported, "sc:" rows are Scroll's totals, anything else was entered by
 * a person. Shown beside the figure, so no number is ever unexplained.
 */
export function revenueSources(ms): Array<"store" | "scroll" | "entered"> {
  const out = new Set<"store" | "scroll" | "entered">();
  for (const m of ms) {
    if (!(Number(m.revenue_cents) > 0)) continue;
    const id = String(m.id ?? "");
    out.add(id.startsWith("so:") ? "store" : id.startsWith("sc:") ? "scroll" : "entered");
  }
  return [...out];
}
export function summarizeByGroup(metrics, keyOf) {
  const byKey = new Map();
  for (const m of metrics) {
    const k = keyOf(m.post_id);
    const arr = byKey.get(k) ?? [];
    arr.push(m);
    byKey.set(k, arr);
  }
  return [...byKey.entries()].map(([key, ms]) => ({ key, ...summarize(ms) }));
}
export var TREND_DEFAULT_DAYS = 30;
export var TREND_MAX_DAYS = 90;
var DAY_MS2 = 864e5;
function clampDays(days) {
  const n = Math.floor(Number(days));
  if (!Number.isFinite(n) || n < 1) return TREND_DEFAULT_DAYS;
  return Math.min(n, TREND_MAX_DAYS);
}
export function bucketByDay(metrics, opts: Record<string, any> = {}) {
  const days = clampDays(opts.days);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const todayIndex = Math.floor(now / DAY_MS2);
  const startIndex = todayIndex - (days - 1);
  const byDay = new Map();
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
export function summarize(metrics) {
  const sum = (f) => metrics.reduce((a, m) => a + f(m), 0);
  const impressions = sum((m) => m.impressions);
  const clicks = sum((m) => m.clicks);
  // Clicks counted through mrkd's short links ride in rows whose id starts
  // "lt:". They are real clicks, but no platform reported impressions for
  // them, so they stay out of CTR -- which otherwise went past 100%.
  const link_clicks = metrics.reduce((a, m) => a + (String(m.id ?? "").startsWith("lt:") ? m.clicks : 0), 0);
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
    ctr_pct: impressions > 0 ? (clicks - link_clicks) / impressions * 100 : null,
    link_clicks,
    likes,
    comments,
    shares,
    engagement_rate_pct: impressions > 0 ? interactions / impressions * 100 : null
  };
}
