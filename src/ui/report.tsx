import { Fragment, jsxDEV } from "hono/jsx/jsx-dev-runtime";
import { BRAND_CSS, brandPalette, brandVars } from "./brand-accent";
import { DESIGN_CSS } from "./design";

// src/ui/report.tsx
function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
var Section2 = ({ title, children }) => jsxDEV("section", { class: "sec", children: [
  jsxDEV("h2", { children: title }),
  children
] });
var Bullets = ({ items }) => {
  const arr = Array.isArray(items) ? items.filter((x) => x != null && String(x) !== "") : [];
  if (!arr.length) return null;
  return jsxDEV("ul", { children: arr.map((x) => jsxDEV("li", { children: String(x) })) });
};
var SourceList = ({ sources }) => {
  const arr = Array.isArray(sources) ? sources.map(String).filter(Boolean) : [];
  if (!arr.length) return null;
  return jsxDEV("ul", { class: "src", children: arr.map((s) => jsxDEV("li", { children: jsxDEV("a", { href: s, target: "_blank", rel: "noopener nofollow", children: hostOf(s) }) })) });
};
var CompetitorBody = ({ d }) => jsxDEV(Fragment, { children: [
  d.positioning ? jsxDEV("p", { class: "lede", children: String(d.positioning) }) : null,
  Array.isArray(d.offerings) && d.offerings.length ? jsxDEV(Section2, { title: "Offerings", children: jsxDEV(Bullets, { items: d.offerings }) }) : null,
  Array.isArray(d.strengths) && d.strengths.length ? jsxDEV(Section2, { title: "Strengths", children: jsxDEV(Bullets, { items: d.strengths }) }) : null,
  Array.isArray(d.weaknesses) && d.weaknesses.length ? jsxDEV(Section2, { title: "Weaknesses", children: jsxDEV(Bullets, { items: d.weaknesses }) }) : null,
  Array.isArray(d.opportunities_for_us) && d.opportunities_for_us.length ? jsxDEV(Section2, { title: "Opportunities for us", children: jsxDEV(Bullets, { items: d.opportunities_for_us }) }) : null
] });
var MarketBody = ({ d }) => {
  const citations = Array.isArray(d.citations) ? d.citations : [];
  return jsxDEV(Fragment, { children: [
    d.overview ? jsxDEV("p", { class: "lede", children: String(d.overview) }) : null,
    d.size_and_growth ? jsxDEV("div", { class: "stat", children: [
      jsxDEV("div", { class: "stat-label", children: "Size & growth" }),
      jsxDEV("div", { class: "stat-value", children: String(d.size_and_growth) })
    ] }) : null,
    Array.isArray(d.trends) && d.trends.length ? jsxDEV(Section2, { title: "Trends", children: jsxDEV(Bullets, { items: d.trends }) }) : null,
    Array.isArray(d.segments) && d.segments.length ? jsxDEV(Section2, { title: "Segments", children: jsxDEV(Bullets, { items: d.segments }) }) : null,
    Array.isArray(d.opportunities) && d.opportunities.length ? jsxDEV(Section2, { title: "Opportunities", children: jsxDEV(Bullets, { items: d.opportunities }) }) : null,
    citations.length ? jsxDEV(Section2, { title: "Sources & citations", children: jsxDEV("ul", { class: "src", children: citations.map((c) => jsxDEV("li", { children: [
      String(c.claim),
      " \u2014 ",
      jsxDEV("a", { href: String(c.source), target: "_blank", rel: "noopener nofollow", children: hostOf(String(c.source)) })
    ] })) }) }) : Array.isArray(d.sources) && d.sources.length ? jsxDEV(Section2, { title: "Sources", children: jsxDEV(SourceList, { sources: d.sources }) }) : null
  ] });
};
var PersonasBody = ({ d }) => {
  const personas = Array.isArray(d.personas) ? d.personas : [];
  if (!personas.length) return jsxDEV("p", { class: "lede", children: "No personas." });
  return jsxDEV(Fragment, { children: personas.map((p) => jsxDEV("div", { class: "persona", children: [
    jsxDEV("h2", { children: String(p.name || "Persona") }),
    p.snapshot ? jsxDEV("p", { class: "lede", children: String(p.snapshot) }) : null,
    Array.isArray(p.goals) && p.goals.length ? jsxDEV(Fragment, { children: [
      jsxDEV("h3", { children: "Goals" }),
      jsxDEV(Bullets, { items: p.goals })
    ] }) : null,
    Array.isArray(p.pains) && p.pains.length ? jsxDEV(Fragment, { children: [
      jsxDEV("h3", { children: "Pains" }),
      jsxDEV(Bullets, { items: p.pains })
    ] }) : null,
    Array.isArray(p.channels) && p.channels.length ? jsxDEV(Fragment, { children: [
      jsxDEV("h3", { children: "Channels" }),
      jsxDEV(Bullets, { items: p.channels })
    ] }) : null,
    Array.isArray(p.hooks) && p.hooks.length ? jsxDEV(Fragment, { children: [
      jsxDEV("h3", { children: "Hooks" }),
      jsxDEV(Bullets, { items: p.hooks })
    ] }) : null
  ] })) });
};
var BenchmarkBody = ({ d }) => {
  const rows = Array.isArray(d.rows) ? d.rows : [];
  return jsxDEV(Fragment, { children: [
    d.summary ? jsxDEV("p", { class: "lede", children: String(d.summary) }) : null,
    jsxDEV("div", { class: "tbl-wrap", children: jsxDEV("table", { children: [
      jsxDEV("thead", { children: jsxDEV("tr", { children: [
        jsxDEV("th", { children: "Metric" }),
        jsxDEV("th", { children: "You" }),
        jsxDEV("th", { children: "Typical" }),
        jsxDEV("th", { children: "Verdict" })
      ] }) }),
      jsxDEV("tbody", { children: rows.length ? rows.map((r) => jsxDEV("tr", { children: [
        jsxDEV("td", { class: "metric", children: String(r.metric ?? "") }),
        jsxDEV("td", { children: String(r.yours ?? "") }),
        jsxDEV("td", { children: [
          String(r.typical ?? ""),
          r.grounded && r.source ? jsxDEV(Fragment, { children: [
            " ",
            jsxDEV("a", { href: String(r.source), target: "_blank", rel: "noopener nofollow", class: "src-link", children: [
              "(",
              hostOf(String(r.source)),
              ")"
            ] })
          ] }) : jsxDEV("span", { class: "est", children: "estimate \u2014 no source" }),
          r.note ? jsxDEV("div", { class: "note", children: String(r.note) }) : null
        ] }),
        jsxDEV("td", { children: String(r.verdict ?? "") })
      ] })) : jsxDEV("tr", { children: jsxDEV("td", { colspan: 4, children: "No rows." }) }) })
    ] }) }),
    jsxDEV("p", { class: "fine", children: '"Typical" figures are only marked grounded when they come from a cited source; everything else is flagged as an estimate.' })
  ] });
};
var StrategyBody = ({ d }) => {
  const pillars = Array.isArray(d.pillars) ? d.pillars : [];
  const cadence = Array.isArray(d.cadence) ? d.cadence : [];
  const angles = Array.isArray(d.angles_by_persona) ? d.angles_by_persona : [];
  const cal = Array.isArray(d.starter_calendar) ? d.starter_calendar : [];
  return jsxDEV(Fragment, { children: [
    d.positioning_summary ? jsxDEV("div", { class: "posbox", children: [
      jsxDEV("div", { class: "stat-label light", children: "Positioning" }),
      jsxDEV("div", { class: "posbox-txt", children: String(d.positioning_summary) })
    ] }) : null,
    pillars.length ? jsxDEV(Section2, { title: "Content pillars", children: pillars.map((p) => jsxDEV("div", { class: "pillar", children: [
      jsxDEV("div", { class: "pillar-theme", children: String(p.theme ?? "") }),
      p.why ? jsxDEV("div", { class: "pillar-why", children: String(p.why) }) : null
    ] })) }) : null,
    cadence.length ? jsxDEV(Section2, { title: "Cadence", children: cadence.map((c) => jsxDEV("div", { class: "cad", children: [
      jsxDEV("strong", { children: String(c.platform ?? "") }),
      " \xB7 ",
      String(c.frequency ?? ""),
      Array.isArray(c.formats) && c.formats.length ? jsxDEV("div", { class: "cad-fmt", children: c.formats.map(String).join(" \xB7 ") }) : null
    ] })) }) : null,
    angles.length ? jsxDEV(Section2, { title: "Angles by persona", children: angles.map((a) => jsxDEV("div", { class: "angle", children: [
      jsxDEV("h3", { children: String(a.persona || "Persona") }),
      jsxDEV(Bullets, { items: a.angles })
    ] })) }) : null,
    cal.length ? jsxDEV(Section2, { title: "Starter calendar", children: jsxDEV("div", { class: "tbl-wrap", children: jsxDEV("table", { children: [
      jsxDEV("thead", { children: jsxDEV("tr", { children: [
        jsxDEV("th", { children: "Week" }),
        jsxDEV("th", { children: "Platform" }),
        jsxDEV("th", { children: "Pillar" }),
        jsxDEV("th", { children: "Idea" }),
        jsxDEV("th", { children: "Goal" })
      ] }) }),
      jsxDEV("tbody", { children: cal.map((it) => jsxDEV("tr", { children: [
        jsxDEV("td", { class: "metric", children: String(it.week ?? "") }),
        jsxDEV("td", { children: String(it.platform ?? "") }),
        jsxDEV("td", { children: String(it.pillar ?? "") }),
        jsxDEV("td", { children: String(it.idea ?? "") }),
        jsxDEV("td", { children: String(it.goal ?? "") })
      ] })) })
    ] }) }) }) : null
  ] });
};
var Body = ({ kind, data }) => {
  const d = data || {};
  switch (kind) {
    case "market":
      return jsxDEV(MarketBody, { d });
    case "personas":
      return jsxDEV(PersonasBody, { d });
    case "benchmark":
      return jsxDEV(BenchmarkBody, { d });
    case "strategy":
      return jsxDEV(StrategyBody, { d });
    default:
      return jsxDEV(CompetitorBody, { d });
  }
};
var KIND_LABEL = {
  market: "Market Report",
  personas: "Audience Personas",
  benchmark: "Benchmark",
  strategy: "Content Strategy",
  competitor: "Competitor Insights"
};
var REPORT_CSS = `
.toolbar{position:sticky;top:0;z-index:20;background:var(--glass-1);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:var(--spec),0 1px 0 var(--hairline);padding:10px clamp(14px,3vw,26px);
display:flex;justify-content:flex-end;gap:10px}
.sheet{max-width:820px;margin:clamp(18px,3vw,34px) auto clamp(40px,6vw,80px);
background:var(--glass-1);-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
border-radius:var(--r-panel);box-shadow:var(--spec),var(--shadow-2);
padding:clamp(24px,5vw,60px)}
.rpt-logo{max-height:46px;max-width:200px;width:auto;margin:0 0 16px;display:block;border-radius:8px}
.rpt-head{border-top:3px solid var(--brand);padding-top:22px;
padding-bottom:22px;margin-bottom:30px;border-bottom:1px solid var(--hairline)}
.rpt-head h1{font-size:clamp(27px,4.2vw,40px);line-height:1.05;letter-spacing:-.03em;
font-weight:700;margin:0 0 14px;overflow-wrap:anywhere}
.kicker{display:block;font-size:11px;font-weight:640;letter-spacing:.085em;text-transform:uppercase;
color:var(--accent-ink);margin:0 0 10px}
.meta{font-size:12.5px;color:var(--ink-3);display:flex;gap:12px;flex-wrap:wrap;align-items:center;
font-family:var(--font-mono);letter-spacing:0}
.meta .dot{opacity:.45}
.sec{margin:28px 0}
.sec h2{font-size:19px;font-weight:640;letter-spacing:-.018em;margin:0 0 12px;padding-bottom:7px;
border-bottom:1px solid var(--hairline)}
.sheet h3{font-size:11px;font-weight:640;letter-spacing:.075em;text-transform:uppercase;
color:var(--ink-3);margin:16px 0 5px}
p.lede{font-size:16.5px;line-height:1.55;color:var(--ink-2);margin:0 0 14px;max-width:68ch}
.sheet ul{margin:6px 0 0;padding-left:20px}
.sheet li{margin:6px 0;color:var(--ink);max-width:66ch}
.sheet li::marker{color:var(--accent-ink)}
ul.src{list-style:none;padding-left:0;font-size:13.5px}
ul.src li{margin:7px 0;color:var(--ink-2)}
.sheet a{color:var(--accent-ink);text-decoration:underline;text-decoration-thickness:1px;
text-underline-offset:3px;overflow-wrap:anywhere}
.stat{background:var(--glass-2);border-radius:var(--r-inner);padding:14px 18px;margin:18px 0;
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-2)}
.stat-label{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.075em;
color:var(--ink-3);font-weight:640}
.stat-label.light{color:rgba(255,255,255,.72)}
.stat-value{font-size:19px;font-weight:640;letter-spacing:-.02em;margin-top:4px;color:var(--ink)}
.persona{background:var(--glass-2);border-radius:var(--r-inner);padding:18px 20px;margin:0 0 14px;
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-2)}
.persona h2{border:none;padding:0;margin:0 0 4px;font-size:19px}
.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:8px}
.sheet table{width:100%;border-collapse:collapse;font-size:13.5px}
.sheet th{text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.075em;
color:var(--ink-3);font-weight:640;padding:8px 10px;border-bottom:2px solid var(--brand-line);
white-space:nowrap}
.sheet td{padding:10px;border-bottom:1px solid var(--hairline-2);color:var(--ink);vertical-align:top}
.sheet tr:last-child td{border-bottom:0}
td.metric{font-weight:600}
.src-link{font-size:12px}
.est{display:inline-block;font-size:10.5px;font-weight:620;color:var(--warn);
background:var(--warn-wash);border-radius:var(--r-chip);padding:1px 8px;margin-left:6px;
white-space:nowrap}
.note{font-size:12px;color:var(--ink-3);margin-top:4px}
.fine{font-size:12px;color:var(--ink-3);margin-top:14px}
.posbox{background:var(--brand);color:#fff;border-radius:var(--r-inner);padding:18px 20px;margin:0 0 22px;
box-shadow:var(--spec),0 10px 26px -14px var(--brand-glow)}
html[data-branded] .posbox{color:var(--on-brand)}
html[data-branded] .posbox .stat-label.light{color:var(--on-brand);opacity:.72}
.posbox-txt{font-size:16.5px;line-height:1.5;margin-top:5px}
.pillar{background:var(--glass-2);border-radius:var(--r-control);padding:12px 16px;margin:0 0 8px;
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pillar-theme{font-weight:640;font-size:15.5px;letter-spacing:-.014em}
.pillar-why{color:var(--ink-2);font-size:13.5px;margin-top:2px}
.cad{border-top:1px solid var(--hairline-2);padding:10px 0}
.cad:first-child{border-top:0}
.cad-fmt{color:var(--ink-3);font-size:13px;margin-top:2px}
.angle{margin:0 0 10px}
.rpt-foot{margin-top:40px;padding-top:18px;border-top:1px solid var(--hairline);
font-size:12px;color:var(--ink-3);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.rpt-foot strong{color:var(--ink-2);font-weight:600}
@media (prefers-color-scheme:dark){
/* A customer logo is usually dark artwork on transparency; on the dark ground it would
   disappear, so it sits on a light plate rather than being inverted. */
.rpt-logo{background:rgba(255,255,255,.92);padding:5px 9px}
}

/* --- PRINT ---------------------------------------------------------------
 * The deliverable. Opaque paper, no material, no chrome, and pages that break
 * where a person would break them. */
@page{margin:16mm}
@media print{
:root{
--ground:#fff;--glass-1:#fff;--glass-2:#fff;--glass-solid:#fff;--blur:none;
--ink:#000;--ink-2:#242c38;--ink-3:#454e5c;
--hairline:#b9bec6;--hairline-2:#d8dbe1;--spec:none;--shadow-1:none;--shadow-2:none;
--brand-ink:var(--brand-ink-l);--accent-ink:var(--brand-ink-l);
--warn:#6b4a00;--warn-wash:#f3ecd8;
}
html,body{background:#fff}
body{font-size:10.5pt;line-height:1.45;color:#000;
-webkit-print-color-adjust:exact;print-color-adjust:exact}
body::before{display:none}
.toolbar{display:none !important}
*{-webkit-backdrop-filter:none !important;backdrop-filter:none !important;
box-shadow:none !important;text-shadow:none !important}
.pm-wrap{padding:0;max-width:none}
.sheet{max-width:none;margin:0;padding:0;border-radius:0;background:#fff !important}
.rpt-logo{background:none;padding:0}
.stat,.persona,.pillar{background:#fff !important;border:1px solid #b9bec6}
.posbox{background:var(--brand) !important;color:var(--on-brand) !important;
border-radius:8px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet a{color:#000;text-decoration:underline}
.rpt-head{break-after:avoid;page-break-after:avoid}
h1,h2,h3,.pillar-theme,.stat-label{break-after:avoid;page-break-after:avoid}
.sec,.persona,.pillar,.stat,.posbox,.cad,.angle,.rpt-foot,li,tr,ul.src{
break-inside:avoid;page-break-inside:avoid}
thead{display:table-header-group}
tfoot{display:table-footer-group}
p,li{orphans:3;widows:3}
.tbl-wrap{overflow:visible}
.sheet table{font-size:9.5pt}
p.lede,.posbox-txt{font-size:11.5pt}
.sec h2{font-size:13pt}
.rpt-head h1{font-size:20pt}
}`;
export var PublicReport = ({ kind, title, createdAt, data, branding }) => {
  const dateStr = new Date(Number(createdAt) || Date.now()).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  const kindLabel = KIND_LABEL[kind] || "Research Report";
  const brandName = branding?.name || "PUSH Marketing System";
  const palette = brandPalette(branding?.accent);
  const logoUrl = branding?.logoUrl || null;
  const whiteLabeled = !!branding?.whiteLabeled;
  return jsxDEV("html", { lang: "en", style: brandVars(palette), "data-branded": palette.isDefault ? void 0 : "", children: [
    jsxDEV("head", { children: [
      jsxDEV("meta", { charset: "utf-8" }),
      jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      jsxDEV("meta", { name: "robots", content: "noindex, nofollow" }),
      jsxDEV("title", { children: title }),
      jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      jsxDEV("style", { dangerouslySetInnerHTML: { __html: BRAND_CSS } }),
      jsxDEV("style", { dangerouslySetInnerHTML: { __html: REPORT_CSS } })
    ] }),
    jsxDEV("body", { children: [
      jsxDEV("div", { class: "toolbar", children: jsxDEV("button", { type: "button", class: "btn btn-accent", onclick: "window.print()", children: "Print / Save as PDF" }) }),
      jsxDEV("div", { class: "pm-wrap", children: jsxDEV("article", { class: "sheet", children: [
        jsxDEV("header", { class: "rpt-head", children: [
          logoUrl ? jsxDEV("img", { class: "rpt-logo", src: logoUrl, alt: brandName }) : null,
          jsxDEV("p", { class: "kicker", children: kindLabel }),
          jsxDEV("h1", { children: title }),
          jsxDEV("div", { class: "meta", children: [
            jsxDEV("span", { children: [
              "Prepared with ",
              brandName
            ] }),
            jsxDEV("span", { class: "dot", children: "\u2022" }),
            jsxDEV("span", { children: dateStr })
          ] })
        ] }),
        jsxDEV(Body, { kind, data }),
        jsxDEV("footer", { class: "rpt-foot", children: [
          jsxDEV("span", { children: [
            jsxDEV("strong", { children: brandName }),
            whiteLabeled ? null : " \u2014 your marketing department, as software."
          ] }),
          jsxDEV("span", { children: "Confidential \u2014 prepared for the recipient." })
        ] })
      ] }) })
    ] })
  ] });
};
