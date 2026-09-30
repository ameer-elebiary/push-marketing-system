import { describe, it, expect } from "vitest";
import { bucketByDay, summarize, summarizeByGroup, summarizeByPost, TREND_DEFAULT_DAYS, TREND_MAX_DAYS } from "../src/measure/roi";
import { PLANS, planFor, withinLimit } from "../src/billing/plans";
import { currentPeriod } from "../src/billing/usage";
import { brandPalette } from "../src/ui/brand-accent";

const DAY = 86_400_000;
const metric = (over = {}) => ({
  post_id: "p1",
  impressions: 0, clicks: 0, spend_cents: 0, revenue_cents: 0,
  likes: 0, comments: 0, shares: 0, recorded_at: 0,
  ...over,
});

describe("summarize", () => {
  it("adds up the raw counters and derives profit", () => {
    const s = summarize([
      metric({ impressions: 100, clicks: 10, spend_cents: 500, revenue_cents: 2000 }),
      metric({ impressions: 100, clicks: 5, spend_cents: 500, revenue_cents: 1000 }),
    ]);
    expect(s.impressions).toBe(200);
    expect(s.clicks).toBe(15);
    expect(s.spend_cents).toBe(1000);
    expect(s.revenue_cents).toBe(3000);
    expect(s.profit_cents).toBe(2000);
  });

  it("returns null, not Infinity or NaN, when there is nothing to divide by", () => {
    // A rate with a zero denominator is unknown, not zero -- rendering it as
    // 0% would claim a measurement that was never made.
    const s = summarize([]);
    expect(s.roi_pct).toBeNull();
    expect(s.roas).toBeNull();
    expect(s.ctr_pct).toBeNull();
    expect(s.engagement_rate_pct).toBeNull();
    expect(s.impressions).toBe(0);
  });

  it("computes roi, roas and ctr once there is spend and reach", () => {
    const s = summarize([metric({ impressions: 1000, clicks: 50, spend_cents: 1000, revenue_cents: 3000 })]);
    expect(s.roas).toBe(3);
    expect(s.roi_pct).toBe(200);
    expect(s.ctr_pct).toBe(5);
  });

  it("reports a loss as negative roi rather than clamping at zero", () => {
    const s = summarize([metric({ spend_cents: 1000, revenue_cents: 250 })]);
    expect(s.profit_cents).toBe(-750);
    expect(s.roi_pct).toBe(-75);
  });

  it("counts likes, comments and shares together as engagement", () => {
    const s = summarize([metric({ impressions: 1000, likes: 10, comments: 5, shares: 5 })]);
    expect(s.engagement_rate_pct).toBe(2);
  });
});

describe("summarizeByPost / summarizeByGroup", () => {
  it("keeps each post's metrics separate", () => {
    const rows = summarizeByPost([
      metric({ post_id: "a", clicks: 1 }),
      metric({ post_id: "b", clicks: 2 }),
      metric({ post_id: "a", clicks: 3 }),
    ]);
    expect(rows).toHaveLength(2);
    expect(rows.find((r) => r.post_id === "a")!.clicks).toBe(4);
    expect(rows.find((r) => r.post_id === "b")!.clicks).toBe(2);
  });

  it("groups by whatever the caller maps a post onto", () => {
    const brandOf = (id: string) => (id === "a" ? "brand1" : "brand2");
    const rows = summarizeByGroup(
      [metric({ post_id: "a", clicks: 1 }), metric({ post_id: "z", clicks: 2 })],
      brandOf,
    );
    expect(rows.map((r) => r.key).sort()).toEqual(["brand1", "brand2"]);
  });
});

describe("bucketByDay", () => {
  const now = 10_000 * DAY + 12 * 3_600_000;   // midday, to catch off-by-one edges

  it("emits one bucket per day including today", () => {
    const out = bucketByDay([], { days: 7, now });
    expect(out).toHaveLength(7);
    expect(out.at(-1)!.day).toBe(new Date(10_000 * DAY).toISOString().slice(0, 10));
  });

  it("fills empty days with zeros and null rates instead of skipping them", () => {
    const out = bucketByDay([], { days: 3, now });
    expect(out.every((d) => d.count === 0 && d.impressions === 0)).toBe(true);
    expect(out.every((d) => d.roi_pct === null)).toBe(true);
  });

  it("places a metric in the day it was recorded", () => {
    const out = bucketByDay([metric({ recorded_at: 9_999 * DAY + 1, clicks: 7 })], { days: 3, now });
    expect(out.at(-2)!.clicks).toBe(7);
    expect(out.at(-1)!.clicks).toBe(0);
  });

  it("drops metrics outside the window in either direction", () => {
    const out = bucketByDay(
      [metric({ recorded_at: 9_000 * DAY, clicks: 5 }), metric({ recorded_at: 10_050 * DAY, clicks: 9 })],
      { days: 3, now },
    );
    expect(out.reduce((a, d) => a + d.clicks, 0)).toBe(0);
  });

  it("clamps the window rather than trusting the query string", () => {
    expect(bucketByDay([], { days: 0, now })).toHaveLength(TREND_DEFAULT_DAYS);
    expect(bucketByDay([], { days: -5, now })).toHaveLength(TREND_DEFAULT_DAYS);
    expect(bucketByDay([], { days: "abc", now })).toHaveLength(TREND_DEFAULT_DAYS);
    expect(bucketByDay([], { days: 9999, now })).toHaveLength(TREND_MAX_DAYS);
  });
});

describe("plan limits", () => {
  it("falls back to free for an unknown or missing plan", () => {
    expect(planFor(undefined).key).toBe("free");
    expect(planFor("enterprise").key).toBe("free");
    expect(planFor("pro").key).toBe("pro");
  });

  it("treats -1 as unlimited", () => {
    expect(withinLimit(9_999_999, -1)).toBe(true);
    expect(PLANS.agency.limits.members).toBe(-1);
  });

  it("blocks at the limit, not one past it", () => {
    expect(withinLimit(0, 1)).toBe(true);
    expect(withinLimit(1, 1)).toBe(false);
    expect(withinLimit(2, 1)).toBe(false);
  });

  it("orders the four plans: each tier lifts drafts and brands", () => {
    const tiers = [PLANS.free, PLANS.starter, PLANS.pro, PLANS.agency];
    for (let i = 1; i < tiers.length; i++) {
      expect(tiers[i - 1].limits.generationsPerMonth).toBeLessThan(tiers[i].limits.generationsPerMonth);
      expect(tiers[i - 1].limits.brands).toBeLessThan(tiers[i].limits.brands);
      expect(tiers[i - 1].monthlyCents).toBeLessThan(tiers[i].monthlyCents);
    }
  });
});

describe("currentPeriod", () => {
  it("keys usage by UTC year-month, zero padded", () => {
    expect(currentPeriod(Date.UTC(2026, 0, 15))).toBe("2026-01");
    expect(currentPeriod(Date.UTC(2026, 11, 31))).toBe("2026-12");
  });

  it("uses UTC, so a late-evening call does not roll the month early", () => {
    // 2026-01-31T23:30Z is still January everywhere in UTC terms.
    expect(currentPeriod(Date.UTC(2026, 0, 31, 23, 30))).toBe("2026-01");
  });
});

describe("brandPalette", () => {
  it("falls back to the default hex for anything malformed", () => {
    const fallback = brandPalette(null);
    for (const bad of ["", "red", "#fff", "#12345", "#gggggg", "1b2a44"]) {
      expect(brandPalette(bad), bad).toEqual(fallback);
    }
  });

  it("accepts a valid six-digit hex in either case", () => {
    expect(brandPalette("#AABBCC")).toEqual(brandPalette("#aabbcc"));
  });

  it("emits only well-formed hex colours", () => {
    for (const input of ["#000000", "#ffffff", "#1b2a44", "#ff0000"]) {
      for (const [k, v] of Object.entries(brandPalette(input))) {
        if (typeof v === "string" && v.startsWith("#")) {
          expect(v, `${input} -> ${k}`).toMatch(/^#[0-9a-f]{6}$/);
        }
      }
    }
  });
});
