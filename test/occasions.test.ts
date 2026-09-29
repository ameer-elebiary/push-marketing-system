import { describe, it, expect } from "vitest";
import { marketForCurrency, occasionsBetween } from "../src/brain/occasions";

const D = (s: string) => Date.parse(s + "T00:00:00Z");

describe("occasions", () => {
  it("reads the market off the currency", () => {
    expect(["EGP", "SAR", "AED", "QAR", "USD"].map(marketForCurrency)).toEqual(["eg", "sa", "ae", "gulf", "global"]);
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
    expect(occasionsBetween(D("2026-12-01"), D("2026-12-31"), "gulf").map((o) => o.name)).toContain("Qatar National Day");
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
    const { testWorld } = await import("./helpers/app");
    const { createBrand } = await import("../src/db/brands");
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
