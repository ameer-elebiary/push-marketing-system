import { BRAND_CSS, brandPalette, brandVars } from "./brand-accent";
import { safeHttpUrl } from "../research/url";
import { DESIGN_CSS } from "./design";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "../brand/identity";

type Section2Props = { title?: any; children?: any };
type BulletsProps = { items?: any };
type SourceListProps = { sources?: any };
type CompetitorBodyProps = { d?: any };
type MarketBodyProps = { d?: any };
type PersonasBodyProps = { d?: any };
type BenchmarkBodyProps = { d?: any };
type StrategyBodyProps = { d?: any };
type BodyProps = { kind?: any; data?: any };
type PublicReportProps = { kind?: any; title?: any; createdAt?: any; data?: any; branding?: any };

// src/ui/report.tsx
function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
var Section2 = ({ title, children }: Section2Props) => <section class="sec">
  <h2>{title}</h2>
  {children}
</section>;
var Bullets = ({ items }: BulletsProps) => {
  const arr = Array.isArray(items) ? items.filter((x) => x != null && String(x) !== "") : [];
  if (!arr.length) return null;
  return <ul>{arr.map((x) => <li>{String(x)}</li>)}</ul>;
};
var SourceList = ({ sources }: SourceListProps) => {
  // Only http(s): reports saved before the server filtered sources may hold anything.
  const arr = Array.isArray(sources) ? sources.map(safeHttpUrl).filter(Boolean) : [];
  if (!arr.length) return null;
  return <ul class="src">{arr.map((s) => <li><a href={s} target="_blank" rel="noopener nofollow">{hostOf(s)}</a></li>)}</ul>;
};
var CompetitorBody = ({ d }: CompetitorBodyProps) => <>
  {d.positioning ? <p class="lede">{String(d.positioning)}</p> : null}
  {Array.isArray(d.offerings) && d.offerings.length ? <Section2 title="Offerings"><Bullets items={d.offerings} /></Section2> : null}
  {Array.isArray(d.strengths) && d.strengths.length ? <Section2 title="Strengths"><Bullets items={d.strengths} /></Section2> : null}
  {Array.isArray(d.weaknesses) && d.weaknesses.length ? <Section2 title="Weaknesses"><Bullets items={d.weaknesses} /></Section2> : null}
  {Array.isArray(d.opportunities_for_us) && d.opportunities_for_us.length ? <Section2 title="Opportunities for us"><Bullets items={d.opportunities_for_us} /></Section2> : null}
</>;
var MarketBody = ({ d }: MarketBodyProps) => {
  const citations = Array.isArray(d.citations) ? d.citations : [];
  return <>
    {d.overview ? <p class="lede">{String(d.overview)}</p> : null}
    {d.size_and_growth ? <div class="stat">
      <div class="stat-label">{"Size & growth"}</div>
      <div class="stat-value">{String(d.size_and_growth)}</div>
    </div> : null}
    {Array.isArray(d.trends) && d.trends.length ? <Section2 title="Trends"><Bullets items={d.trends} /></Section2> : null}
    {Array.isArray(d.segments) && d.segments.length ? <Section2 title="Segments"><Bullets items={d.segments} /></Section2> : null}
    {Array.isArray(d.opportunities) && d.opportunities.length ? <Section2 title="Opportunities"><Bullets items={d.opportunities} /></Section2> : null}
    {citations.length ? <Section2 title="Sources & citations">
      <ul class="src">
        {citations.map((c) => <li>
          {String(c.claim)}
          {" \u2014 "}
          {safeHttpUrl(c.source) ? <a href={safeHttpUrl(c.source)} target="_blank" rel="noopener nofollow">{hostOf(String(c.source))}</a> : <span>{hostOf(String(c.source))}</span>}
        </li>)}
      </ul>
    </Section2> : Array.isArray(d.sources) && d.sources.length ? <Section2 title="Sources"><SourceList sources={d.sources} /></Section2> : null}
  </>;
};
var PersonasBody = ({ d }: PersonasBodyProps) => {
  const personas = Array.isArray(d.personas) ? d.personas : [];
  if (!personas.length) return <p class="lede">No personas.</p>;
  return <>
    {personas.map((p) => <div class="persona">
      <h2>{String(p.name || "Persona")}</h2>
      {p.snapshot ? <p class="lede">{String(p.snapshot)}</p> : null}
      {Array.isArray(p.goals) && p.goals.length ? <>
        <h3>Goals</h3>
        <Bullets items={p.goals} />
      </> : null}
      {Array.isArray(p.pains) && p.pains.length ? <>
        <h3>Pains</h3>
        <Bullets items={p.pains} />
      </> : null}
      {Array.isArray(p.channels) && p.channels.length ? <>
        <h3>Channels</h3>
        <Bullets items={p.channels} />
      </> : null}
      {Array.isArray(p.hooks) && p.hooks.length ? <>
        <h3>Hooks</h3>
        <Bullets items={p.hooks} />
      </> : null}
    </div>)}
  </>;
};
var BenchmarkBody = ({ d }: BenchmarkBodyProps) => {
  const rows = Array.isArray(d.rows) ? d.rows : [];
  return <>
    {d.summary ? <p class="lede">{String(d.summary)}</p> : null}
    <div class="tbl-wrap">
      <table>
        <thead>
          <tr>
            <th>Metric</th>
            <th>You</th>
            <th>Typical</th>
            <th>Verdict</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((r) => <tr>
            <td class="metric">{String(r.metric ?? "")}</td>
            <td>{String(r.yours ?? "")}</td>
            <td>
              {String(r.typical ?? "")}
              {r.grounded && safeHttpUrl(r.source) ? <>
                {" "}
                <a href={safeHttpUrl(r.source)} target="_blank" rel="noopener nofollow" class="src-link">
                  {"("}
                  {hostOf(String(r.source))}
                  {")"}
                </a>
              </> : <span class="est">{"estimate \u2014 no source"}</span>}
              {r.note ? <div class="note">{String(r.note)}</div> : null}
            </td>
            <td>{String(r.verdict ?? "")}</td>
          </tr>) : <tr><td colspan={4}>No rows.</td></tr>}
        </tbody>
      </table>
    </div>
    <p class="fine">
      {'"Typical" figures are only marked grounded when they come from a cited source; everything else is flagged as an estimate.'}
    </p>
  </>;
};
var StrategyBody = ({ d }: StrategyBodyProps) => {
  const pillars = Array.isArray(d.pillars) ? d.pillars : [];
  const cadence = Array.isArray(d.cadence) ? d.cadence : [];
  const angles = Array.isArray(d.angles_by_persona) ? d.angles_by_persona : [];
  const cal = Array.isArray(d.starter_calendar) ? d.starter_calendar : [];
  return <>
    {d.positioning_summary ? <div class="posbox">
      <div class="stat-label light">Positioning</div>
      <div class="posbox-txt">{String(d.positioning_summary)}</div>
    </div> : null}
    {pillars.length ? <Section2 title="Content pillars">
      {pillars.map((p) => <div class="pillar">
        <div class="pillar-theme">{String(p.theme ?? "")}</div>
        {p.why ? <div class="pillar-why">{String(p.why)}</div> : null}
      </div>)}
    </Section2> : null}
    {cadence.length ? <Section2 title="Cadence">
      {cadence.map((c) => <div class="cad">
        <strong>{String(c.platform ?? "")}</strong>
        {" \xB7 "}
        {String(c.frequency ?? "")}
        {Array.isArray(c.formats) && c.formats.length ? <div class="cad-fmt">{c.formats.map(String).join(" \xB7 ")}</div> : null}
      </div>)}
    </Section2> : null}
    {angles.length ? <Section2 title="Angles by persona">
      {angles.map((a) => <div class="angle">
        <h3>{String(a.persona || "Persona")}</h3>
        <Bullets items={a.angles} />
      </div>)}
    </Section2> : null}
    {cal.length ? <Section2 title="Starter calendar">
      <div class="tbl-wrap">
        <table>
          <thead>
            <tr>
              <th>Week</th>
              <th>Platform</th>
              <th>Pillar</th>
              <th>Idea</th>
              <th>Goal</th>
            </tr>
          </thead>
          <tbody>
            {cal.map((it) => <tr>
              <td class="metric">{String(it.week ?? "")}</td>
              <td>{String(it.platform ?? "")}</td>
              <td>{String(it.pillar ?? "")}</td>
              <td>{String(it.idea ?? "")}</td>
              <td>{String(it.goal ?? "")}</td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </Section2> : null}
  </>;
};
var Body = ({ kind, data }: BodyProps) => {
  const d = data || {};
  switch (kind) {
    case "market":
      return <MarketBody d={d} />;
    case "personas":
      return <PersonasBody d={d} />;
    case "benchmark":
      return <BenchmarkBody d={d} />;
    case "strategy":
      return <StrategyBody d={d} />;
    default:
      return <CompetitorBody d={d} />;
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
export var PublicReport = ({ kind, title, createdAt, data, branding }: PublicReportProps) => {
  const dateStr = new Date(Number(createdAt) || Date.now()).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
  const kindLabel = KIND_LABEL[kind] || "Research Report";
  const brandName = branding?.name || PRODUCT_NAME;
  const palette = brandPalette(branding?.accent);
  const logoUrl = branding?.logoUrl || null;
  const whiteLabeled = !!branding?.whiteLabeled;
  return <html lang="en" style={brandVars(palette)} data-branded={palette.isDefault ? void 0 : ""}>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light dark" />
      <meta name="robots" content="noindex, nofollow" />
      <title>{title}</title>
      <style dangerouslySetInnerHTML={{ __html: DESIGN_CSS }} />
      <style dangerouslySetInnerHTML={{ __html: BRAND_CSS }} />
      <style dangerouslySetInnerHTML={{ __html: REPORT_CSS }} />
    </head>
    <body>
      <div class="toolbar">
        <button type="button" class="btn btn-accent" onclick="window.print()">Print / Save as PDF</button>
      </div>
      <div class="pm-wrap">
        <article class="sheet">
          <header class="rpt-head">
            {logoUrl ? <img class="rpt-logo" src={logoUrl} alt={brandName} /> : null}
            <p class="kicker">{kindLabel}</p>
            <h1>{title}</h1>
            <div class="meta">
              <span>
                {"Prepared with "}
                {brandName}
              </span>
              <span class="dot">{"\u2022"}</span>
              <span>{dateStr}</span>
            </div>
          </header>
          <Body kind={kind} data={data} />
          <footer class="rpt-foot">
            <span>
              <strong>{brandName}</strong>
              {whiteLabeled ? null : ` \u2014 ${PRODUCT_TAGLINE}`}
            </span>
            <span>{"Confidential \u2014 prepared for the recipient."}</span>
          </footer>
        </article>
      </div>
    </body>
  </html>;
};
