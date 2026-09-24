import { describe, it, expect } from "vitest";
import { bestTimes, MIN_POSTS, spreadTimes } from "../src/measure/timing";

const H = 3_600_000, D = 24 * H;
// Tue 2026-09-01 00:00 UTC is a Tuesday.
const TUE = Date.UTC(2026, 8, 1);
const at = (dayOffset: number, hour: number) => TUE + dayOffset * D + hour * H;

function data(spec: { day: number; hour: number; clicks: number; imp?: number; platform?: string }[]) {
  const posts = spec.map((s, i) => ({ id: `p${i}`, platform: s.platform ?? "bluesky", published_at: at(s.day, s.hour) }));
  const metrics = spec.map((s, i) => ({ post_id: `p${i}`, clicks: s.clicks, likes: 0, comments: 0, shares: 0, impressions: s.imp ?? 100 }));
  return { posts, metrics };
}

describe("bestTimes", () => {
  it("says it is guessing when there is too little data", () => {
    const { posts, metrics } = data([{ day: 0, hour: 9, clicks: 50 }]);
    const r = bestTimes(posts, metrics);
    expect(r.source).toBe("default");
    expect(r.measured).toBe(1);
    expect(r.measured).toBeLessThan(MIN_POSTS);
  });

  it("ranks slots by engagement rate once there is enough", () => {
    // Tue 9:00 does well twice, Thu 18:00 poorly twice.
    const { posts, metrics } = data([
      { day: 0, hour: 9, clicks: 30 }, { day: 7, hour: 9, clicks: 40 },
      { day: 2, hour: 18, clicks: 2 }, { day: 9, hour: 18, clicks: 4 },
      { day: 14, hour: 9, clicks: 35 },
    ]);
    const r = bestTimes(posts, metrics);
    expect(r.source).toBe("your-data");
    expect(r.slots[0]).toMatchObject({ weekday: 2, hour: 9, posts: 3 });
    expect(r.slots[1]).toMatchObject({ weekday: 4, hour: 18 });
  });

  it("uses the reader's timezone", () => {
    // 9:00 UTC is 12:00 in UTC+3, reported as offset -180 (getTimezoneOffset).
    const { posts, metrics } = data(Array.from({ length: 6 }, (_, i) => ({ day: i * 7, hour: 9, clicks: 10 })));
    expect(bestTimes(posts, metrics, { tzOffsetMin: -180 }).slots[0].hour).toBe(12);
  });

  it("filters to one platform", () => {
    const { posts, metrics } = data([
      ...Array.from({ length: 6 }, (_, i) => ({ day: i * 7, hour: 9, clicks: 10, platform: "telegram" })),
      { day: 1, hour: 20, clicks: 99, platform: "bluesky" },
    ]);
    const r = bestTimes(posts, metrics, { platform: "telegram" });
    expect(r.measured).toBe(6);
    expect(r.slots.every((s) => s.hour === 9)).toBe(true);
  });
});

describe("spreadTimes", () => {
  const slots = [{ weekday: 2, hour: 9, score: 1, posts: 3 }, { weekday: 4, hour: 18, score: 0.5, posts: 2 }];

  it("returns exactly as many times as posts, in order, inside the window", () => {
    const from = at(0, 0), to = at(13, 23);
    const t = spreadTimes(5, from, to, slots);
    expect(t).toHaveLength(5);
    expect([...t].sort((a, b) => a - b)).toEqual(t);
    for (const x of t) expect(x >= from && x <= to).toBe(true);
  });

  it("takes the best slots first", () => {
    const t = spreadTimes(2, at(0, 0), at(6, 23), slots);
    expect(t).toEqual([at(0, 9), at(2, 18)]);
  });

  it("never puts two posts closer than the gap or over the daily cap", () => {
    // 6 posts in two weeks is achievable without the last-resort spread, so
    // the invariants must hold exactly.
    const t = spreadTimes(6, at(0, 0), at(13, 23), slots, { minGapMs: 3 * H, maxPerDay: 2 });
    expect(t).toHaveLength(6);
    for (let i = 1; i < t.length; i++) expect(t[i] - t[i - 1]).toBeGreaterThanOrEqual(3 * H);
    const perDay = new Map<number, number>();
    for (const x of t) { const d = Math.floor((x - TUE) / D); perDay.set(d, (perDay.get(d) ?? 0) + 1); }
    for (const n of perDay.values()) expect(n).toBeLessThanOrEqual(2);
  });

  it("fits everything even when the window is shorter than the gap allows", () => {
    const t = spreadTimes(4, at(0, 10), at(0, 12), slots);
    expect(t).toHaveLength(4);
  });

  it("is empty for nothing to schedule or a backwards window", () => {
    expect(spreadTimes(0, at(0, 0), at(3, 0), slots)).toEqual([]);
    expect(spreadTimes(3, at(3, 0), at(0, 0), slots)).toEqual([]);
  });
});

describe("bestTimes units", () => {
  it("never lets a raw count outrank a rate", async () => {
    // Five posts with impressions at Tue 9:00 (rate 0.3), and two without at
    // Thu 18:00 carrying big raw counts. Counts used to win on scale alone.
    const posts: any[] = [];
    const metrics: any[] = [];
    const add = (i: number, day: number, hour: number, clicks: number, imp: number) => {
      posts.push({ id: `q${i}`, platform: "x", published_at: at(day, hour) });
      metrics.push({ post_id: `q${i}`, clicks, likes: 0, comments: 0, shares: 0, impressions: imp });
    };
    for (let i = 0; i < 5; i++) add(i, i * 7, 9, 30, 100);
    add(5, 2, 18, 500, 0);
    add(6, 9, 18, 500, 0);
    const r = bestTimes(posts, metrics);
    expect(r.slots[0]).toMatchObject({ weekday: 2, hour: 9 });
    expect(r.slots.some((s) => s.hour === 18)).toBe(false);
  });
});
