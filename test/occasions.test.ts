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
    expect(byName["Black Friday"].date).toBe("2026-11-27");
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
