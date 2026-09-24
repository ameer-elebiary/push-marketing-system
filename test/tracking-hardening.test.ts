import { describe, it, expect } from "vitest";
import { firstClickRecently, pruneCodes } from "../src/publish/tracking";
import { summarize } from "../src/measure/roi";
import { bestTimes } from "../src/measure/timing";

function fakeCache() {
  const m = new Map<string, Response>();
  return { async match(r: Request) { return m.get(r.url) ?? undefined; }, async put(r: Request, res: Response) { m.set(r.url, res); } } as any;
}

describe("click dedupe", () => {
  it("counts the first click from a visitor, not the repeats", async () => {
    const cache = fakeCache();
    expect(await firstClickRecently("1.2.3.4", "Abcd2345", cache)).toBe(true);
    expect(await firstClickRecently("1.2.3.4", "Abcd2345", cache)).toBe(false);
    // A different visitor, or a different link, is a new click.
    expect(await firstClickRecently("5.6.7.8", "Abcd2345", cache)).toBe(true);
    expect(await firstClickRecently("1.2.3.4", "Wxyz6789", cache)).toBe(true);
  });
  it("never stores the IP in the key", async () => {
    const cache = fakeCache();
    const seen: string[] = [];
    await firstClickRecently("203.0.113.9", "Abcd2345", { match: async (r: Request) => { seen.push(r.url); }, put: async () => {} } as any);
    expect(seen[0]).not.toContain("203.0.113.9");
    void cache;
  });
});

describe("pruneCodes", () => {
  it("keeps the codes in the text that went out and drops the rest", async () => {
    const runs: any[] = [];
    const db = { prepare: (sql: string) => ({ bind: (...a: any[]) => ({ run: async () => { runs.push({ sql, a }); } }) }) } as any;
    await pruneCodes(db, "acct", "p1", "Go https://mrkd.pushholding.com/l/Abcd2345 now", "https://mrkd.pushholding.com");
    expect(runs[0].sql).toContain("code NOT IN (?)");
    expect(runs[0].a).toEqual(["acct", "p1", "Abcd2345"]);
  });
  it("drops every code when the sent text has none", async () => {
    const runs: any[] = [];
    const db = { prepare: (sql: string) => ({ bind: (...a: any[]) => ({ run: async () => { runs.push({ sql, a }); } }) }) } as any;
    await pruneCodes(db, "acct", "p1", "no links now", "https://mrkd.pushholding.com");
    expect(runs[0].sql).not.toContain("NOT IN");
  });
});

describe("tracked clicks in ROI", () => {
  it("count as clicks but stay out of CTR, which could pass 100%", () => {
    const s = summarize([
      { id: "m1", impressions: 100, clicks: 10, spend_cents: 0, revenue_cents: 0, likes: 0, comments: 0, shares: 0 },
      { id: "lt:p1:2026-09-24", impressions: 0, clicks: 500, spend_cents: 0, revenue_cents: 0, likes: 0, comments: 0, shares: 0 },
    ]);
    expect(s.clicks).toBe(510);
    expect(s.link_clicks).toBe(500);
    expect(s.ctr_pct).toBe(10);
  });
});

describe("tracked clicks in best times", () => {
  const H = 3_600_000, D = 24 * H, TUE = Date.UTC(2026, 8, 1);
  it("are the whole signal on channels without impressions", () => {
    const posts = Array.from({ length: 6 }, (_, i) => ({ id: `p${i}`, platform: "discord", published_at: TUE + i * 7 * D + 9 * H }));
    const metrics = posts.map((p) => ({ id: `lt:${p.id}:d`, post_id: p.id, clicks: 5, likes: 0, comments: 0, shares: 0, impressions: 0 }));
    const r = bestTimes(posts, metrics, { platform: "discord" });
    expect(r.source).toBe("your-data");
    expect(r.slots[0].hour).toBe(9);
  });
});
