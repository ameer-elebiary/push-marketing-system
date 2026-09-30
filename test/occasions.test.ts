import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { OCCASION_LOOKAHEAD_DAYS, marketForCurrency, occasionsBetween, orthodoxEaster } from "../src/brain/occasions";
import * as pages from "../src/ui/pages";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";

const D = (s: string) => Date.parse(s + "T00:00:00Z");

describe("occasions", () => {
  it("reads the market off the currency", () => {
    expect(["EGP", "SAR", "AED", "QAR", "USD"].map(marketForCurrency)).toEqual(["eg", "sa", "ae", "qa", "global"]);
  });

  it("finds Ramadan and the Eids by the Umm al-Qura calendar, marked expected", () => {
    const eg = occasionsBetween(D("2026-01-01"), D("2026-12-31"), "eg");
    const byName = Object.fromEntries(eg.map((o) => [o.name, o]));
    expect(byName["Ramadan begins"]).toMatchObject({ date: "2026-02-18", expected: true });
    expect(byName["Eid al-Fitr"].date).toBe("2026-03-20");
    expect(byName["Eid al-Adha"].date).toBe("2026-05-27");
    expect(byName["Coptic Christmas"].date).toBe("2026-01-07");
    expect(byName["White Friday"].date).toBe("2026-11-27");
    // November 2029 starts on a Thursday: the day after the fourth Thursday is the 23rd, not the last Friday.
    expect(occasionsBetween(D("2029-11-01"), D("2029-11-30"), "global").map((o) => o.date)).toEqual(["2029-11-23"]);
    expect(occasionsBetween(D("2026-12-01"), D("2026-12-31"), "qa").map((o) => o.name)).toContain("Qatar National Day");
    expect(occasionsBetween(D("2026-12-01"), D("2026-12-31"), "gulf").map((o) => o.name)).not.toContain("Qatar National Day");
    expect(eg.map((o) => o.date)).toEqual([...eg.map((o) => o.date)].sort());
  });

  it("keeps each market's own days, and gives a global brand no religious dates", () => {
    const sa = occasionsBetween(D("2026-09-01"), D("2026-12-31"), "sa").map((o) => o.name);
    expect(sa).toContain("Saudi National Day");
    expect(sa).toContain("White Friday");
    expect(sa).not.toContain("UAE National Day");
    const g = occasionsBetween(D("2026-01-01"), D("2026-12-31"), "global").map((o) => o.name);
    expect(g).not.toContain("Ramadan begins");
    expect(g).toContain("Christmas");
  });
});

describe("plan an occasion", () => {
  it("makes a campaign and three drafts for an occasion on the account's calendar, and only those", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    await createBrand(w.db, a.accountId, "Acme");
    let prompt = "";
    Object.assign(w.env, { AI: { async run(_m: string, args: any) { prompt = args.messages[1].content; return { response: '["teaser","on the day","thank you"]' }; } } });
    const g = w.db.sqlite.prepare("SELECT currency FROM settings WHERE account_id = ?").get(a.accountId) as any;
    expect(g.currency ?? "USD").toBe("USD");
    const { occasionsBetween } = await import("../src/brain/occasions");
    const next = occasionsBetween(Date.now(), Date.now() + 366 * 86_400_000, "global")[0];

    expect((await a.b.req("POST", "/api/studio/occasions/plan", { date: next.date, name: "Made-up Day" })).status).toBe(400);
    const r = await a.b.req("POST", "/api/studio/occasions/plan", { date: next.date, name: next.name, platform: "instagram" });
    expect(r.status).toBe(200);
    expect(r.json.campaign.name).toBe(`${next.name} ${next.date.slice(0, 4)}`);
    expect(r.json.posts.map((p: any) => p.body)).toEqual(["teaser", "on the day", "thank you"]);
    expect(r.json.suggested).toHaveLength(3);
    expect(prompt).toContain("a teaser a week before");
    const inCampaign = w.db.sqlite.prepare("SELECT COUNT(*) AS n FROM posts WHERE campaign_id = ? AND status = 'draft'").get(r.json.campaign.id) as any;
    expect(inCampaign.n).toBe(3);
  });
});

describe("Sham el-Nessim", () => {
  it("is the Monday after Coptic Easter, for Egypt only", async () => {
    // Coptic (Orthodox) Easter Sundays, from the published calendars.
    expect([2024, 2025, 2026, 2027, 2028].map(orthodoxEaster)).toEqual(["2024-05-05", "2025-04-20", "2026-04-12", "2027-05-02", "2028-04-16"]);
    for (const [y, day] of [[2025, "2025-04-21"], [2026, "2026-04-13"], [2027, "2027-05-03"]] as const) {
      const eg = occasionsBetween(D(`${y}-01-01`), D(`${y}-12-31`), "eg").find((o) => o.name === "Sham el-Nessim");
      expect(eg).toMatchObject({ date: day, idea: "Spring day out: a Sham el-Nessim offer or greeting" });
      expect(new Date(D(day)).getUTCDay()).toBe(1);
      expect(occasionsBetween(D(`${y}-01-01`), D(`${y}-12-31`), "sa").map((o) => o.name)).not.toContain("Sham el-Nessim");
    }
  });
});

describe("market setting", () => {
  it("starts from the currency, and once picked, occasions follow it", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const s0 = (await a.b.req("GET", "/api/settings")).json;
    expect([s0.market, s0.market_effective]).toEqual([null, "global"]);
    expect((await a.b.req("GET", "/api/studio/occasions")).json.market).toBe("global");
    expect((await a.b.req("PATCH", "/api/settings", { market: "mars" })).status).toBe(400);
    expect((await a.b.req("PATCH", "/api/settings", { market: "eg" })).status).toBe(200);
    // A Cairo business reporting in USD keeps Ramadan.
    const occ = (await a.b.req("GET", "/api/studio/occasions")).json;
    expect(occ.market).toBe("eg");
    expect(occ.occasions.map((o: any) => o.name)).toContain("Sham el-Nessim");
    expect((await a.b.req("GET", "/api/settings")).json).toMatchObject({ currency: "USD", market: "eg", market_effective: "eg" });
    // Changing the currency later does not move a market someone picked.
    await a.b.req("PATCH", "/api/settings", { currency: "SAR" });
    expect((await a.b.req("GET", "/api/studio/occasions")).json.market).toBe("eg");
  });

  it("Studio and the weekly digest look the same distance ahead", async () => {
    const html = String(await (pages.AppShell({}) as any));
    expect(html).toContain(`if(days>${OCCASION_LOOKAHEAD_DAYS}) return;`);
    const weekly = readFileSync(new URL("../src/digest/weekly.ts", import.meta.url), "utf8");
    expect(weekly).toContain("now + OCCASION_LOOKAHEAD_DAYS * 86400000");
  });
});

describe("market settings", () => {
  it("working days follow each market's weekend", async () => {
    const { isWorkday } = await import("../src/brain/occasions");
    // 0 Sun .. 6 Sat
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => isWorkday("eg", d))).toEqual([true, true, true, true, true, false, false]);
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => isWorkday("ae", d))).toEqual([false, true, true, true, true, true, false]);
    expect(isWorkday("global", 0)).toBe(false);
  });

  it("a picked market can go back to following the currency", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    w.db.sqlite.prepare("UPDATE settings SET currency = 'EGP' WHERE account_id = ?").run(a.accountId);
    expect((await a.b.req("PATCH", "/api/settings", { market: "sa" })).status).toBe(200);
    expect((await a.b.req("GET", "/api/settings")).json).toMatchObject({ market: "sa", market_effective: "sa" });
    expect((await a.b.req("PATCH", "/api/settings", { market: "" })).status).toBe(200);
    expect((await a.b.req("GET", "/api/settings")).json).toMatchObject({ market: null, market_effective: "eg" });
    expect((await a.b.req("PATCH", "/api/settings", { market: "mars" })).status).toBe(400);
  });
});
