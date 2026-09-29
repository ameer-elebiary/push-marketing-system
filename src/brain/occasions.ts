/**
 * The dates a market plans around: religious (Umm al-Qura estimate, since
 * Islamic dates move each year and follow the moon), national and retail.
 * Shown on the calendar so a team drafts for Ramadan in January, not on the
 * first night.
 *
 * Islamic dates come from Intl's islamic-umalqura calendar. Where a runtime
 * lacks it, those occasions are simply left out rather than shown wrong. They
 * are labelled "expected": the sighting can move them a day.
 */

export type Market = "eg" | "sa" | "ae" | "gulf" | "global";
export type Occasion = { date: string; name: string; idea: string; expected?: boolean };

/** The market an account plans for, read off its reporting currency. */
export function marketForCurrency(currency: string): Market {
  return ({ EGP: "eg", SAR: "sa", AED: "ae", QAR: "gulf" } as Record<string, Market>)[currency] ?? "global";
}

const MENA: Market[] = ["eg", "sa", "ae", "gulf"];
const ALL: Market[] = [...MENA, "global"];

// Islamic calendar: [month, day, name, idea]
const HIJRI: [number, number, string, string][] = [
  [9, 1, "Ramadan begins", "Ramadan greeting and what changes at your place this month (hours, offers, iftar)"],
  [10, 1, "Eid al-Fitr", "Eid al-Fitr greeting and an Eid offer or gift idea"],
  [12, 10, "Eid al-Adha", "Eid al-Adha greeting and holiday hours or offer"],
  [1, 1, "Islamic New Year", "A short, warm Hijri New Year greeting"],
];

// Fixed Gregorian dates: [month (1-12), day, name, idea, markets]
const FIXED: [number, number, string, string, Market[]][] = [
  [1, 1, "New Year's Day", "New year, what's new: a fresh start post", ALL],
  [1, 7, "Coptic Christmas", "A warm Christmas greeting to your Coptic customers", ["eg"]],
  [2, 14, "Valentine's Day", "Gift ideas or a treat for two", ALL],
  [2, 22, "Founding Day", "A Founding Day post celebrating Saudi heritage", ["sa"]],
  [3, 21, "Mother's Day", "Mother's Day gift ideas or a thank-you to mothers", ["eg", "ae", "gulf"]],
  [9, 23, "Saudi National Day", "A National Day post in green, with an offer if you run one", ["sa"]],
  [12, 2, "UAE National Day", "A National Day (Eid Al Etihad) post, with an offer if you run one", ["ae"]],
  [12, 18, "Qatar National Day", "A National Day post, with an offer if you run one", ["gulf"]],
  [12, 25, "Christmas", "Holiday greeting and gift ideas", ["global"]],
  [12, 31, "New Year's Eve", "Thank customers for the year; tease what's next", ALL],
];

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** The day after the fourth Thursday of November: Black Friday ("White Friday" in the Arab markets). */
function fridayOffer(year: number, market: Market): Occasion {
  const d = new Date(Date.UTC(year, 10, 1));
  while (d.getUTCDay() !== 4) d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCDate(d.getUTCDate() + 22);
  const name = market === "global" ? "Black Friday" : "White Friday";
  return { date: iso(d.getTime()), name, idea: `${name} offer: what, how much, until when` };
}

let hijri: Intl.DateTimeFormat | null | undefined;
function hijriFormat(): Intl.DateTimeFormat | null {
  if (hijri !== undefined) return hijri;
  try {
    const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", timeZone: "UTC" });
    // Sanity: 2026-02-18 is 1 Ramadan. A runtime without the calendar says 2/18.
    const p = Object.fromEntries(f.formatToParts(new Date(Date.UTC(2026, 1, 18))).map((x) => [x.type, x.value]));
    hijri = p.month === "9" && p.day === "1" ? f : null;
  } catch {
    hijri = null;
  }
  return hijri;
}

/** Occasions for a market from one date to another (inclusive), in date order. */
export function occasionsBetween(fromMs: number, toMs: number, market: Market): Occasion[] {
  const out: Occasion[] = [];
  const s = new Date(fromMs);
  const from = Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate());
  const days = Math.min(400, Math.floor((toMs - from) / 86400000) + 1);
  const f = MENA.includes(market) ? hijriFormat() : null;
  for (let i = 0; i < days; i++) {
    const t = from + i * 86400000, d = new Date(t);
    const m = d.getUTCMonth() + 1, day = d.getUTCDate();
    for (const [fm, fd, name, idea, markets] of FIXED) {
      if (fm === m && fd === day && markets.includes(market)) out.push({ date: iso(t), name, idea });
    }
    if (f) {
      const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
      for (const [hm, hd, name, idea] of HIJRI) {
        if (Number(p.month) === hm && Number(p.day) === hd) out.push({ date: iso(t), name, idea, expected: true });
      }
    }
  }
  for (let y = new Date(from).getUTCFullYear(); y <= new Date(toMs).getUTCFullYear(); y++) {
    const fr = fridayOffer(y, market);
    if (fr.date >= iso(from) && fr.date <= iso(toMs)) out.push(fr);
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
