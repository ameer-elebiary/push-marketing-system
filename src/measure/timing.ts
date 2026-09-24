/**
 * When to post, from this account's own results -- and a schedule built on it.
 *
 * Each published, measured post is placed in an hour-of-week slot (weekday x
 * hour, in the reader's timezone) and scored by engagement rate: clicks,
 * likes, comments and shares over impressions, or raw interactions when a
 * platform reports no impressions. Slots are ranked by their mean.
 *
 * Too little data is said, not hidden: under MIN_POSTS measured posts the
 * answer is a set of common defaults, labelled as such, so nobody mistakes a
 * rule of thumb for their own audience.
 *
 * ponytail: a fixed UTC offset, not a timezone name; a slot drifts an hour
 * across a DST change. Store an IANA zone per account if that starts to matter.
 */

export const MIN_POSTS = 5;
const MIN_PER_SLOT = 2;
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export interface Slot { weekday: number; hour: number; score: number; posts: number }
export interface BestTimes { source: "your-data" | "default"; measured: number; slots: Slot[] }

/** Weekday 0 = Sunday, in the offset's local time. */
function local(ms: number, tzOffsetMin: number) {
  const d = new Date(ms - tzOffsetMin * 60_000);
  return { weekday: d.getUTCDay(), hour: d.getUTCHours() };
}

// Mid-morning and lunch on weekdays, early evening: the usual starting point.
const DEFAULT_SLOTS: Slot[] = [
  { weekday: 2, hour: 10, score: 0, posts: 0 },
  { weekday: 3, hour: 10, score: 0, posts: 0 },
  { weekday: 4, hour: 13, score: 0, posts: 0 },
  { weekday: 1, hour: 12, score: 0, posts: 0 },
  { weekday: 3, hour: 19, score: 0, posts: 0 },
];

export function bestTimes(posts: any[], metrics: any[], opts: { platform?: string; tzOffsetMin?: number; limit?: number } = {}): BestTimes {
  const tz = opts.tzOffsetMin ?? 0;
  const byPost = new Map<string, { i: number; n: number; imp: number; iPlatform: number }>();
  for (const m of metrics) {
    const a = byPost.get(m.post_id) ?? { i: 0, n: 0, imp: 0, iPlatform: 0 };
    const interactions = (m.clicks ?? 0) + (m.likes ?? 0) + (m.comments ?? 0) + (m.shares ?? 0);
    a.i += interactions;
    // Tracked clicks are counted by mrkd, not the platform. They stay out of a
    // platform's engagement RATE -- mixing them in ranked posts by when
    // tracking was switched on -- but they are the whole signal on a channel
    // that reports no impressions, so counts keep them.
    if (!String(m.id ?? "").startsWith("lt:")) a.iPlatform += interactions;
    a.imp += m.impressions ?? 0;
    a.n++;
    byPost.set(m.post_id, a);
  }
  const slots = new Map<string, { weekday: number; hour: number; sum: number; posts: number }>();
  const inScope = posts.filter((p) => p.published_at && (!opts.platform || p.platform === opts.platform) && byPost.has(p.id));
  // One unit for every post ranked. A rate (0.05) and a raw count (10) cannot
  // share a scale -- the counts won every time. Rates when any post has
  // impressions, and then posts without them sit out; counts otherwise.
  const byRate = inScope.some((p) => byPost.get(p.id)!.imp > 0);
  let measured = 0;
  for (const p of inScope) {
    const m = byPost.get(p.id)!;
    if (byRate && m.imp === 0) continue;
    measured++;
    const score = byRate ? m.iPlatform / m.imp : m.i;
    const { weekday, hour } = local(p.published_at, tz);
    const key = `${weekday}:${hour}`;
    const s = slots.get(key) ?? { weekday, hour, sum: 0, posts: 0 };
    s.sum += score;
    s.posts++;
    slots.set(key, s);
  }
  const limit = opts.limit ?? 5;
  if (measured < MIN_POSTS) return { source: "default", measured, slots: DEFAULT_SLOTS.slice(0, limit) };
  const ranked = [...slots.values()]
    .filter((s) => s.posts >= MIN_PER_SLOT)
    .map((s) => ({ weekday: s.weekday, hour: s.hour, score: s.sum / s.posts, posts: s.posts }))
    .sort((a, b) => b.score - a.score || b.posts - a.posts);
  // Measured but spread too thin to rank any slot twice over: still defaults.
  if (ranked.length === 0) return { source: "default", measured, slots: DEFAULT_SLOTS.slice(0, limit) };
  return { source: "your-data", measured, slots: ranked.slice(0, limit) };
}

/**
 * `count` times between `from` and `to`, placed on the best slots.
 *
 * Every occurrence of every ranked slot in the window is a candidate; the
 * better slots are taken first, no two posts closer than `minGapMs`, no more
 * than `maxPerDay` on one local day. If the window runs out of good slots the
 * rest go at the top slot's hour on the emptiest remaining days, so the
 * schedule always holds every post. Returned in time order.
 */
export function spreadTimes(
  count: number, fromMs: number, toMs: number, slots: Slot[],
  opts: { tzOffsetMin?: number; minGapMs?: number; maxPerDay?: number } = {},
): number[] {
  const tz = opts.tzOffsetMin ?? 0;
  const gap = opts.minGapMs ?? 3 * HOUR;
  const perDay = opts.maxPerDay ?? 2;
  if (count <= 0 || toMs <= fromMs) return [];
  const useSlots = slots.length ? slots : DEFAULT_SLOTS;

  // Local midnight of the first day, as a UTC instant.
  const startLocal = new Date(fromMs - tz * 60_000);
  const day0 = Date.UTC(startLocal.getUTCFullYear(), startLocal.getUTCMonth(), startLocal.getUTCDate()) + tz * 60_000;

  const candidates: { at: number; rank: number }[] = [];
  for (let d = day0; d < toMs; d += DAY) {
    const wd = new Date(d - tz * 60_000 + HOUR).getUTCDay();
    useSlots.forEach((s, rank) => {
      if (s.weekday !== wd) return;
      const at = d + s.hour * HOUR;
      if (at >= fromMs && at <= toMs) candidates.push({ at, rank });
    });
  }
  candidates.sort((a, b) => a.rank - b.rank || a.at - b.at);

  const dayOf = (ms: number) => Math.floor((ms - day0) / DAY);
  const chosen: number[] = [];
  const perDayCount = new Map<number, number>();
  const fits = (at: number) =>
    (perDayCount.get(dayOf(at)) ?? 0) < perDay && chosen.every((c) => Math.abs(c - at) >= gap);
  const take = (at: number) => { chosen.push(at); perDayCount.set(dayOf(at), (perDayCount.get(dayOf(at)) ?? 0) + 1); };

  for (const c of candidates) {
    if (chosen.length >= count) break;
    if (fits(c.at)) take(c.at);
  }
  // Fill: top slot's hour, emptiest days first, then the rest of the window.
  const hour = useSlots[0].hour;
  const days = Math.max(1, Math.ceil((toMs - day0) / DAY));
  for (let round = 0; chosen.length < count && round < count + days; round++) {
    let best = -1;
    for (let d = 0; d < days; d++) {
      const at = day0 + d * DAY + hour * HOUR;
      if (at < fromMs || at > toMs || !fits(at)) continue;
      if (best < 0 || (perDayCount.get(d) ?? 0) < (perDayCount.get(best) ?? 0)) best = d;
    }
    if (best < 0) break;
    take(day0 + best * DAY + hour * HOUR);
  }
  // A window too tight for the gap still schedules everything, evenly.
  if (chosen.length < count) {
    const need = count - chosen.length;
    const step = (toMs - fromMs) / (need + 1);
    for (let i = 1; i <= need; i++) chosen.push(Math.round(fromMs + i * step));
  }
  return chosen.sort((a, b) => a - b).slice(0, count);
}
