import { describe, it, expect } from "vitest";
import app from "../src/index";
import { Landing, Pricing } from "../src/ui/pages";
import { PLANS, PEGS } from "../src/billing/plans";
import { COPY } from "../src/ui/landing-copy";

// The Arabic marketing pages (/ar MSA, /ar/eg Egyptian) and the English ones share
// one structure. These pin what the copy doc (docs/landing-ar.md) and SEO need.
const get = (path: string): Promise<Response> => (app as any).fetch(new Request(`https://app.test${path}`), { APP_ORIGIN: "https://app.test" }, { waitUntil() {}, passThroughOnException() {} });
const html = async (path: string) => { const r = await get(path); expect(r.status, path).toBe(200); return r.text(); };
const headings = (h: string) => [...h.matchAll(/<(h1|h2)[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => m[2].replace(/<[^>]+>/g, "").trim());

const PAGES: Array<[string, string, string | null]> = [
  ["/", "en", null], ["/pricing", "en", null],
  ["/ar", "ar", "rtl"], ["/ar/pricing", "ar", "rtl"],
  ["/ar/eg", "ar-EG", "rtl"], ["/ar/eg/pricing", "ar-EG", "rtl"],
];

describe("marketing pages in three languages", () => {
  for (const [path, lang, dir] of PAGES) {
    it(`${path} is ${lang}${dir ? " and right-to-left" : ""}, with hreflang alternates`, async () => {
      const h = await html(path);
      const tag = h.match(/<html[^>]*>/)![0];
      expect(tag).toContain(`lang="${lang}"`);
      if (dir) expect(tag).toContain(`dir="${dir}"`); else expect(tag).not.toContain("dir=");
      const pricing = path.endsWith("pricing");
      const alt = (hl: string, p: string) => `<link rel="alternate" hreflang="${hl}" href="https://mrkd.pushholding.com${p}"/>`;
      expect(h).toContain(alt("en", pricing ? "/pricing" : "/"));
      expect(h).toContain(alt("ar", pricing ? "/ar/pricing" : "/ar"));
      expect(h).toContain(alt("ar-EG", pricing ? "/ar/eg/pricing" : "/ar/eg"));
      expect(h).toContain(alt("x-default", pricing ? "/pricing" : "/"));
      expect(h).toContain(`<link rel="canonical" href="https://mrkd.pushholding.com${path}"/>`);
    });
  }

  it("Arabic titles open with Arabic, not with the Latin brand", async () => {
    for (const p of ["/ar", "/ar/eg", "/ar/pricing", "/ar/eg/pricing"]) {
      const title = (await html(p)).match(/<title>([^<]*)<\/title>/)![1];
      expect(title, p).toMatch(/^[؀-ۿ]/);
    }
  });

  it("main Arabic headings carry no English leftovers", async () => {
    for (const p of ["/ar", "/ar/eg", "/ar/pricing", "/ar/eg/pricing"]) {
      const hs = headings(await html(p));
      expect(hs.length, p).toBeGreaterThan(p.endsWith("pricing") ? 1 : 8);
      for (const t of hs) expect(t.replace(/mrkd/g, ""), `${p}: ${t}`).not.toMatch(/[A-Za-z]/);
    }
  });

  it("the brand name and figures are isolated with <bdi> in Arabic copy", async () => {
    const h = await html("/ar/eg");
    expect(h).toContain("<bdi>mrkd</bdi> بيكتب بوستاتك");
    expect(h).toMatch(/<bdi>‎?\$150<\/bdi>/);
  });

  it("the English page carries the three new sections", async () => {
    const hs = headings(await html("/"));
    expect(hs).toContain("Every season on your calendar, a month early.");
    expect(hs).toContain("A bio link that counts your visits.");
    expect(hs).toContain("Send your client a review link on WhatsApp.");
  });

  it("language links point at the matching page, both ways", async () => {
    expect(await html("/")).toContain('href="/ar" hreflang="ar" lang="ar">العربية</a>');
    expect(await html("/pricing")).toContain('href="/ar/pricing" hreflang="ar"');
    const ar = await html("/ar");
    expect(ar).toContain('href="/ar/eg" hreflang="ar-EG" lang="ar-EG">المصرية</a>');
    expect(ar).toContain('href="/" hreflang="en" lang="en">English</a>');
    expect(await html("/ar/eg/pricing")).toContain('href="/ar/pricing" hreflang="ar" lang="ar">الفصحى</a>');
  });

  it("signup on the Arabic pages posts to the same endpoint", async () => {
    for (const p of ["/ar", "/ar/eg"]) expect(await html(p)).toContain('action="/auth/signup"');
  });

  it("the sitemap lists the Arabic pages", async () => {
    const x = await (await get("/sitemap.xml")).text();
    for (const p of ["/ar", "/ar/eg", "/ar/pricing", "/ar/eg/pricing"]) expect(x).toContain(`<loc>https://app.test${p}</loc>`);
  });

  it("the Arabic landing's inline scripts parse", async () => {
    for (const l of ["ar", "eg"] as const) {
      const h = String(await Landing({ locale: l }));
      for (const m of h.matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) new Function(m[1]);
    }
  });
});

describe("Arabic plan cards read the plan data", () => {
  const text = async (p: any) => String(await p).replace(/<[^>]+>/g, "");
  it("prices and yearly prices come from plans.ts; SAR/AED only on the Gulf page, not Egypt's", async () => {
    for (const l of ["ar", "eg"] as const) {
      const t = await text(Pricing({ locale: l, billing: true }));
      for (const p of Object.values(PLANS) as any[]) {
        if (!p.monthlyCents) continue;
        expect(t).toContain(`$${p.monthlyCents / 100}`);
        expect(t).toContain(`$${p.annualMonthlyCents / 100}`);
        const sar = String(Math.round(p.monthlyCents / 100 * PEGS.SAR));
        if (l === "ar") expect(t).toContain(sar);
        else expect(t).not.toContain("ر.س");
      }
    }
  });
  it("a price change in plans.ts shows up on the Arabic page", async () => {
    const was = PLANS.starter.monthlyCents;
    PLANS.starter.monthlyCents = 3100;
    try {
      const t = await text(Pricing({ locale: "ar", billing: true }));
      expect(t).toContain("$31 شهريًا");
      expect(t).toContain(`نحو ${Math.round(31 * PEGS.SAR)} ر.س`);
      expect(t).not.toContain("$29 شهريًا");
    } finally { PLANS.starter.monthlyCents = was; }
  });
  it("Arabic counts agree with the number", async () => {
    const eg = await text(Pricing({ locale: "eg" }));
    for (const s of ["براند واحد", "براندين", "5 براندات", "15 براند", "3 أعضاء في الفريق", "قناتين", "1,200 مسودة بوست"]) expect(eg).toContain(s);
    const ar = await text(Pricing({ locale: "ar" }));
    for (const s of ["علامة تجارية واحدة", "علامتان تجاريتان", "5 علامات تجارية", "15 علامة تجارية", "قناتان", "عدد غير محدود من أعضاء الفريق"]) expect(ar).toContain(s);
  });
  it("billing off: the not-on-sale line, and no upgrade promise", async () => {
    const off = await text(Pricing({ locale: "eg", billing: false }));
    expect(off).toContain("الباقات المدفوعة لسه مش متاحة للشراء.");
    expect(off).not.toContain("ورقّي من جوه البرنامج");
    const on = await text(Pricing({ locale: "eg", billing: true }));
    expect(on).not.toContain("الباقات المدفوعة لسه مش متاحة للشراء.");
    expect(on).toContain("ابدأ مجانًا، ورقّي من جوه البرنامج");
  });
  it("the English cards are unchanged", async () => {
    const t = await text(Pricing({ billing: true }));
    for (const s of ["$29/mo", "or $24/mo billed yearly", "about SAR 109 or AED 107, plus VAT where it applies", "2 brands", "1 team member", "Unlimited channels", "Start free, upgrade in-app"]) expect(t).toContain(s);
  });
});

describe("product features in every language", () => {
  const keys = (o: object) => Object.keys(o).sort();
  it("the landing and pricing feature lists have the same keys in all three languages", () => {
    const en = COPY.en;
    expect(keys(en.make.items)).toEqual(["ask", "brand", "carousel", "guard", "image", "reel"]);
    for (const l of ["ar", "eg"] as const) {
      expect(keys(COPY[l].make.items), l).toEqual(keys(en.make.items));
      expect(keys(COPY[l].pricing.included), l).toEqual(keys(en.pricing.included));
      for (const f of Object.values(COPY[l].make.items)) { expect(f.h, l).toBeTruthy(); expect(f.p, l).toBeTruthy(); }
      for (const s of Object.values(COPY[l].pricing.included)) expect(s, l).toMatch(/[\u0600-\u06FF]/);
    }
  });
  it("every landing page shows the features, and never says Facebook or Instagram auto-posting is live", async () => {
    for (const p of ["/", "/ar", "/ar/eg"]) {
      const h = await html(p);
      expect(h, p).toContain('class="lp-feats"');
      expect((h.match(/<li><h3>/g) ?? []).length, p).toBe(6);
    }
    expect(COPY.en.make.small).toContain("launches after Meta's review");
    expect(COPY.ar.make.small).toContain("بعد اكتمال مراجعة ميتا");
    expect(COPY.eg.make.small).toContain("بعد ما ميتا تخلّص مراجعتها");
  });
  it("the pricing pages list what every plan includes", async () => {
    for (const [p, l] of [["/pricing", "en"], ["/ar/pricing", "ar"], ["/ar/eg/pricing", "eg"]] as const) {
      const t = (await html(p)).replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
      expect(t, p).toContain(COPY[l].pricing.includedH);
      for (const s of [...Object.values(COPY[l].pricing.included), COPY[l].pricing.includedNote]) expect(t, p).toContain(s);
    }
    expect(COPY.en.pricing.included.reel).toContain("English voice-over");
  });
});
