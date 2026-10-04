import { raw } from "hono/html";
import { REEL_JS } from "./reel";
import { CAROUSEL_JS } from "./carousel";
import { BRANDED_JS } from "./branded";
import { Mark, PageHead, Panel, SecNav, Section, Shard, Skeleton, SkeletonRows, TopNav, Wordmark, statusLabel } from "./design";
import { MARK_INNER, MARK_STROKES, MARK_VIEWBOX } from "../brand/assets";
import { CONTENT_LANGUAGES } from "../brain/assembler";
import { MARKETS, OCCASION_LOOKAHEAD_DAYS } from "../brain/occasions";
import { Layout } from "./layout";
import { ConsentBanner, Footer } from "./legal";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "../brand/identity";
import { PEGS, PLANS } from "../billing/plans";
import { COPY, HTML_LANG, LangSwitch, PATHS, alternates, bd, type Forms, type Locale, type MarketingPage } from "./landing-copy";
import { CURRENCIES } from "../measure/currency";
var CURRENCY_NAME: Record<string, string> = { USD: "US dollar (USD)", EUR: "Euro (EUR)", GBP: "British pound (GBP)", EGP: "Egyptian pound (EGP)", SAR: "Saudi riyal (SAR)", AED: "UAE dirham (AED)", QAR: "Qatari riyal (QAR)" };
import { GENERATABLE_PLATFORMS } from "../publish/limits";
import { HANDOFF_PLATFORMS, IMPLEMENTED_PLATFORMS, hasConnector, needsHand } from "../publish/connector";

type MarketingNavProps = { home?: any; locale?: Locale; page?: MarketingPage };

// src/ui/pages.tsx
export var MarketingNav = ({ home, locale = "en", page = "home" }: MarketingNavProps) => {
  const t = COPY[locale].nav;
  return <nav class="mk-nav">
  <div class="pm-wrap">
    <a class="pm-brand" href={home || "#top"}>
      <Mark />
      <Wordmark />
    </a>
    <div class="pm-row" style="gap:4px">
      <LangSwitch locale={locale} page={page} cls="btn btn-sm btn-quiet mk-lang" />
      <a class="btn btn-sm btn-quiet mk-how" href={home ? `${home}#how` : "#how"}>{t.how}</a>
      <a class="btn btn-sm btn-quiet" href={PATHS[locale].pricing}>{t.pricing}</a>
      <a class="btn btn-sm btn-quiet mk-login" href={home ? "/app" : "#start"} onclick={home ? void 0 : "showLogin()"}>{t.login}</a>
      <a class="btn btn-sm btn-accent" href={home ? `${home}#start` : "#start"}>{t.start}</a>
    </div>
  </div>
</nav>;
};
/**
 * The platform options, in one place, labelled with what they actually do.
 *
 * The two selects were hand-typed and disagreed with each other and with the
 * server: one offered three platforms, none of which can publish; the other
 * listed mastodon twice. Saying "draft only" on the face of the option is the
 * honest version of what the settings page used to bury in a paragraph.
 */
// Display names for platform slugs; a slug is data, not a label.
var PLATFORM_LABEL: Record<string, string> = { telegram: "Telegram", bluesky: "Bluesky", mastodon: "Mastodon", discord: "Discord",
  instagram: "Instagram", linkedin: "LinkedIn", facebook: "Facebook", tiktok: "TikTok", x: "X", threads: "Threads", slack: "Slack", whatsapp: "WhatsApp" };
var platformLabel = (p: string) => PLATFORM_LABEL[p] || p;
// The order people pick from: where small businesses actually post first.
var CHANNEL_ORDER = ["instagram", "facebook", "whatsapp", "tiktok", "linkedin", "x", "threads", "telegram", "discord", "slack", "bluesky", "mastodon"];
var byChannelOrder = (list: string[]) => [...list].sort((a, b) => (CHANNEL_ORDER.indexOf(a) + 1 || 99) - (CHANNEL_ORDER.indexOf(b) + 1 || 99));
// Who posts on a channel before the page has read the account's connections:
// the same rule the scheduler uses (needsHand), with nothing connected yet.
// channelMode() in the studio script upgrades it once /api/connections answers.
var channelNote = (p: string) => needsHand(p, null) ? "you post it" : hasConnector(p) ? "connect it first" : "draft only";
var PlatformOptions = ({ plain }: { plain?: any }) => <>
  {byChannelOrder(GENERATABLE_PLATFORMS).map((p) => (
    <option value={p} data-ch={plain ? void 0 : p}>
      {plain ? platformLabel(p) : `${platformLabel(p)} \u2014 ${channelNote(p)}`}
    </option>
  ))}
</>;

// Four step shards, the same markup pmSteps() writes in the app, rendered on the server.
var STEP_LABEL = ["", "Draft", "In review", "Scheduled", "Live"];
var Steps = ({ at, label }: { at: number; label?: any }) => <span class="pm-steps" data-at={String(at)}>
  <span aria-hidden="true">{raw('<svg><use href="#pm-sh"/></svg>'.repeat(4))}</span>{label ?? STEP_LABEL[at]}
</span>;
var BigShard = ({ cls }: { cls: string }) => <svg class={"lp-bsh " + cls} aria-hidden="true">{raw('<use href="#pm-sh"/>')}</svg>;
// The ledger and desk below are EXAMPLES, labelled as such on the page: the
// product promise is that nothing is modelled, so the page must not pretend either.
// The words of each row come from COPY[locale].proof.rows, in the same order.
var LEDGER = [
  { ch: "Telegram", at: 4, w: 100, v: "$260" },
  { ch: "Telegram", at: 4, w: 35, v: "$90" },
  { ch: "Bluesky", at: 4, w: 23, v: "$60", loss: true },
  { ch: "Mastodon", at: 3, w: 0, v: "–" }
];

// What search engines read about the product: the plans are the real ones.
var LANDING_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: PRODUCT_NAME,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: "Writes your posts, gets them approved and published, and shows what each one earned.",
  offers: Object.values(PLANS).map((p: any) => ({ "@type": "Offer", name: p.name, price: String(p.monthlyCents / 100), priceCurrency: "USD" })),
  publisher: { "@type": "Organization", name: "PUSH Holding" }
};
var Check = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>;
/** The landing page, in English (/), MSA (/ar) or Egyptian Arabic (/ar/eg): one structure, three sets of words. */
export var Landing = ({ locale = "en" }: { locale?: Locale }) => {
  const t = COPY[locale], rtl = locale !== "en", b = (s: string) => bd(s, rtl);
  return <Layout title={t.meta.title} description={t.meta.description} wide chrome={<MarketingNav locale={locale} />} canonical={PATHS[locale].home} jsonLd={rtl ? undefined : LANDING_LD} lang={HTML_LANG[locale]} alternates={alternates("home")}>
  <div class="lp">
    <style dangerouslySetInnerHTML={{ __html: `
        /* Direction D: the mark opens, the ledger proves, the steps explain, the desk shows. */
        .lp-hero{position:relative;overflow:hidden;padding:clamp(56px,8vw,104px) 0 clamp(120px,14vw,190px)}
        .lp-hero .pm-wrap{position:relative;z-index:2}
        .lp-display{font-size:clamp(58px,11vw,126px);font-weight:900;line-height:.92;letter-spacing:-.055em;margin:0;max-width:9ch}
        .lp-display .q{display:block;color:#767E8C}
        .lp-hero .mk-sub{margin:28px 0 30px;max-width:36ch}
        /* Sized off the viewport and pinned to the end edge, so it never runs under the headline.
           In RTL it moves to the left; the glyph itself is never mirrored. */
        .lp-mark{position:absolute;z-index:1;inset-inline-end:-6vw;bottom:-40px;height:min(36vw,560px);color:var(--accent)}
        .lp-proof .pm-wrap{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(32px,5vw,64px);align-items:center}
        .lp-ledger{background:var(--glass-1);border-radius:var(--r-panel);padding:clamp(18px,2.4vw,26px);
          box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        .lp-ledger .hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px}
        .lp-ledger .hd h3{margin:0;font-size:16px}
        .lp-ex{display:inline-block;background:var(--accent-wash);color:var(--accent-ink);font-size:12.5px;font-weight:650;
          padding:3px 10px;border-radius:980px;white-space:nowrap}
        .lp-row{display:grid;grid-template-columns:1fr minmax(60px,110px) 64px;gap:14px;align-items:center;padding:13px 0;border-top:1px solid var(--hairline-2)}
        .lp-row .t{font-size:14.5px;line-height:1.35;color:var(--ink)}
        .lp-row .m{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:5px;font-size:12.5px;color:var(--ink-3)}
        .lp-bar{height:7px;border-radius:4px;background:var(--hairline-2);overflow:hidden}
        .lp-bar i{display:block;height:100%;background:var(--accent);border-radius:4px}
        .lp-row .v{font-size:17px;font-weight:700;text-align:end;font-variant-numeric:tabular-nums}
        /* A post that lost money is told by its spend note, not by red: red is for failures. */
        .lp-row .v.loss{color:var(--ink)}
        .lp-row .v.none{color:var(--ink-3)}
        .lp-ledger .ft{display:flex;justify-content:space-between;align-items:baseline;padding-top:14px;border-top:1px solid var(--hairline);
          font-size:14px;color:var(--ink-2)}
        .lp-ledger .ft b{color:var(--ink);font-size:20px;font-variant-numeric:tabular-nums}
        /* The steps band: navy, cut along the m's own rising edge (37.8 degrees). Not mirrored in RTL: the cut is the logo's angle. */
        .lp-steps{background:var(--navy);color:#fff;padding:clamp(110px,12vw,150px) 0 clamp(60px,8vw,88px);
          clip-path:polygon(0 clamp(56px,7vw,92px),100% 0,100% 100%,0 100%)}
        .lp-steps .mk-h2{color:#fff;max-width:18ch}
        .lp-steps .mk-lede{color:#9DA9C4;margin-top:14px;max-width:46ch}
        .lp-bsteps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:42px;padding:0;list-style:none}
        .lp-bsteps li{border-top:1px solid var(--navy-line,#1B2741);padding-top:20px}
        .lp-bsh{width:44px;height:48px;display:block}
        .lp-bsh.first{fill:none;stroke:#fff;stroke-width:1.5px}
        .lp-bsh.on{fill:#4C9BFF}
        /* Live is its own state: white on navy, as ink is on white. */
        .lp-bsh.live{fill:#fff}
        .lp-bsh.review{fill:var(--warn)}
        .lp-bsteps b{display:block;font-size:18px;margin-top:14px}
        .lp-bsteps span{display:block;font-size:14.5px;color:#9DA9C4;margin-top:6px;line-height:1.5}
        .lp-desk-band{padding-bottom:0}
        /* The mock ends on an edge, so the white band after it does not read as a clip. */
        .lp-desk-band + .mk-band{box-shadow:inset 0 1px 0 var(--hairline)}
        .lp-shot{margin-top:40px;background:var(--glass-1);border-radius:16px 16px 0 0;overflow:hidden;
          box-shadow:inset 0 0 0 1px var(--hairline),0 -24px 60px -44px rgba(11,13,18,.4);display:grid;grid-template-columns:200px 1fr;min-height:420px}
        .lp-rail{border-inline-end:1px solid var(--hairline-2);padding:20px 14px;font-size:13px}
        .lp-rail .pm-word{height:16px;color:var(--accent);margin:0 0 18px;margin-inline-start:6px;display:block;width:auto}
        .lp-rail .g{font-size:12px;color:var(--ink-3);margin:14px 6px 6px}
        .lp-rail .it{padding:7px 8px;border-radius:8px;color:var(--ink-2)}
        .lp-rail .it.on{background:var(--glass-2);color:var(--ink);font-weight:650}
        .lp-rail .c{float:inline-end;background:var(--accent);color:#fff;border-radius:5px;font-size:11px;padding:0 6px}
        .lp-desk{background:var(--ground);padding:clamp(20px,2.6vw,30px)}
        .lp-desk .h{font-size:clamp(24px,2.8vw,34px);font-weight:900;letter-spacing:-.04em;line-height:1.05;margin:0}
        .lp-desk .h span{display:block;color:#767E8C}
        .lp-deskg{display:grid;grid-template-columns:1.2fr 1fr;gap:14px;margin-top:20px}
        .lp-card{background:var(--glass-1);border-radius:12px;box-shadow:inset 0 0 0 1px var(--hairline);padding:14px 16px}
        .lp-card h3{margin:0 0 6px;font-size:14px}
        .lp-li{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--hairline-2);font-size:13px;color:var(--ink)}
        .lp-li .tx{flex:1;min-width:0}
        .lp-li .w{color:var(--warn);font-size:12px;font-weight:600;white-space:nowrap}
        .lp-li .v{font-weight:700;font-variant-numeric:tabular-nums}
        .lp-lang .pm-wrap{display:grid;grid-template-columns:1fr 1.2fr;gap:clamp(28px,5vw,56px);align-items:center}
        .lp-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .lp-post{background:var(--glass-2);border-radius:12px;padding:16px 18px;font-size:15px;line-height:1.6;margin:0}
        .lp-post .h{display:block;font-size:12.5px;font-weight:600;color:var(--ink-3);margin-bottom:8px}
        .lp-post[dir="rtl"]{text-align:right}
        .lp-for{display:grid;grid-template-columns:1fr 1fr;gap:clamp(24px,5vw,64px);margin-top:30px}
        .lp-for-h{margin:0;font-size:18px}
        .lp-small{margin:18px 0 0;max-width:64ch;font-size:14px;line-height:1.55;color:var(--ink-3)}
        .lp-make .mk-lede{max-width:60ch}
        .lp-feats{list-style:none;padding:0;margin:36px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(20px,3vw,36px) clamp(20px,3vw,40px)}
        .lp-feats li{border-top:1px solid var(--hairline);padding-top:18px}
        .lp-feats h3{margin:0;font-size:17px}
        .lp-feats p{margin:8px 0 0;font-size:14.5px;line-height:1.55;color:var(--ink-2)}
        .lp-duo{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,5vw,72px)}
        .lp-duo .mk-h2{font-size:clamp(24px,2.9vw,32px)}
        .lp-start-band .pm-wrap{display:grid;grid-template-columns:1.02fr .98fr;gap:clamp(28px,5vw,64px);align-items:center}
        .lp-checks{list-style:none;padding:0;margin:22px 0 0;display:grid;gap:11px}
        .lp-checks li{display:flex;gap:11px;align-items:flex-start;color:var(--ink-2);font-size:15px}
        .lp-checks svg{flex:none;width:18px;height:18px;color:var(--accent-ink);margin-top:2px}
        .lp-start{background:var(--glass-1);
            border-radius:var(--r-panel);padding:clamp(24px,3vw,34px);
            box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-2);
            width:100%;max-width:440px;margin-inline-start:auto}
        .lp-start .submit{width:100%;margin-top:14px}
        .lp-toggle{margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)}
        .lp-toggle a,.lp-link{color:var(--accent-ink);font-weight:600;cursor:pointer;text-decoration:none}
        .lp-link{font:inherit;font-weight:600;background:none;border:0;padding:0;min-height:0;box-shadow:none}
        /* Example mocks lower down: the English app, left to right, marked with the Example badge.
           They show what the text beside them says, so screen readers skip them. */
        .lp-split{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(28px,5vw,64px);align-items:center}
        .lp-mock{background:var(--glass-1);border-radius:var(--r-panel);padding:clamp(16px,2.2vw,22px);
          box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        .lp-mock .hd{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:6px}
        .lp-mock .hd h3{margin:0;font-size:15px}
        .lp-occ{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--hairline-2)}
        .lp-occ .d{text-align:center;line-height:1.1;border-radius:10px;background:var(--glass-2);box-shadow:inset 0 0 0 1px var(--hairline-2);padding:6px 0}
        .lp-occ .d small{display:block;font-size:11px;color:var(--ink-3);font-weight:600}
        .lp-occ .d b{font-size:17px;font-variant-numeric:tabular-nums}
        .lp-occ .n{font-size:14.5px;font-weight:650;color:var(--ink)}
        .lp-occ .s{display:block;font-size:12.5px;color:var(--ink-3);margin-top:3px}
        .lp-fbtn{display:inline-flex;align-items:center;white-space:nowrap;font-size:12.5px;font-weight:600;color:var(--ink);
          background:var(--glass-1);border-radius:var(--r-control);padding:6px 11px;box-shadow:inset 0 0 0 1px var(--hairline-strong)}
        .lp-fbtn.acc{background:var(--accent);color:#fff;box-shadow:none}
        .lp-duo .lp-mock,.lp-duo .lp-phone{margin-top:26px}
        .lp-phone{position:relative;width:min(100%,272px);border-radius:34px;padding:10px;background:var(--ink);box-shadow:var(--shadow-2)}
        .lp-phone>.lp-ex{position:absolute;top:-12px;inset-inline-end:-14px;box-shadow:0 0 0 3px var(--ground)}
        .lp-phone .scr{border-radius:25px;background:var(--ground);padding:26px 16px 18px;min-height:380px}
        .lp-phone .url{font-size:11px;color:var(--ink-3);text-align:center;margin:-12px 0 18px}
        .lp-phone .nm{display:block;font-size:22px;font-weight:800;letter-spacing:-.03em;line-height:1.1}
        .lp-phone .sub{display:block;font-size:12.5px;color:var(--ink-3);margin:4px 0 16px}
        .lp-blink{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 13px;margin-top:8px;border-radius:12px;
          background:var(--glass-solid);box-shadow:var(--shadow-1),inset 0 0 0 1px var(--hairline);font-size:13.5px;font-weight:600}
        .lp-blink i{font-style:normal;font-size:11.5px;font-weight:650;color:var(--accent-ink);background:var(--accent-wash);border-radius:980px;padding:2px 8px;white-space:nowrap}
        .lp-phone .made{margin-top:18px;text-align:center;font-size:11px;color:var(--ink-3)}
        .lp-rev .meta{display:block;font-size:12.5px;color:var(--ink-3);font-weight:600;padding-top:10px;border-top:1px solid var(--hairline-2)}
        .lp-rev .tx{margin:8px 0 12px;font-size:14.5px;line-height:1.45;color:var(--ink)}
        .lp-rev .act{display:flex;gap:8px;flex-wrap:wrap}
        .lp-role{background:var(--glass-1);border-radius:var(--r-panel);padding:clamp(18px,2.4vw,24px);box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-1)}
        .lp-frag{margin:16px 0 4px;padding:14px;border-radius:12px;background:var(--ground);box-shadow:inset 0 0 0 1px var(--hairline-2);font-size:13px}
        .lp-frag .top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
        .lp-frag .q{font-size:12px;color:var(--ink-3);font-weight:600}
        .lp-frag .tx{margin:10px 0 12px;font-size:14px;line-height:1.45;color:var(--ink)}
        .lp-frag .kv{display:flex;justify-content:space-between;align-items:baseline;padding:8px 0;border-top:1px solid var(--hairline-2);margin-top:8px}
        .lp-frag .kv span{color:var(--ink-3)}
        .lp-frag .kv b{font-size:18px;font-variant-numeric:tabular-nums}
        .lp-frag .kv b.ok{color:var(--ok)}
        .lp-frag .logo{font-size:11px;font-weight:650;color:var(--ink-3);border:1px dashed var(--hairline-strong);border-radius:6px;padding:3px 8px}
        /* Arabic display type: taller lines so dots and descenders are not clipped, no ch cap. */
        .lp-display:lang(ar){line-height:1.25;max-width:none;font-size:clamp(50px,9.5vw,112px)}
        @media (max-width:860px){
          .lp-hero{padding-bottom:0}
          .lp-mark{position:static;display:block;height:220px;margin:36px 0 -30px;margin-inline:auto -70px}
          .lp-proof .pm-wrap,.lp-lang .pm-wrap,.lp-start-band .pm-wrap,.lp-duo,.lp-split{grid-template-columns:1fr}
          .lp-bsteps{grid-template-columns:repeat(2,minmax(0,1fr))}
          .lp-shot{grid-template-columns:1fr}
          .lp-rail{display:none}
          .lp-deskg{grid-template-columns:1fr}
          .lp-start{margin:0 auto}
          .lp-for{grid-template-columns:1fr}
          .lp-feats{grid-template-columns:repeat(2,minmax(0,1fr))}
        }
        @media (max-width:520px){
          .mk-how{display:none}
          .lp-mark{height:120px;margin:26px 0 -18px;margin-inline:auto -36px}
          .lp-pair,.lp-feats{grid-template-columns:1fr}
          .lp-row{grid-template-columns:1fr 64px}
          .lp-bar{display:none}
        }
      ` }} />
    <section id="top" class="lp-hero">
      <div class="pm-wrap">
        <h1 class="lp-display">{t.hero.l1}<span class="q">{t.hero.l2}</span></h1>
        <p class="mk-sub">{b(t.hero.sub)}</p>
        <div class="pm-row" style="gap:10px">
          <a class="btn btn-lg btn-accent" href="#start">{t.hero.cta}</a>
          <a class="btn btn-lg" href="#how">{t.hero.cta2}</a>
        </div>
      </div>
      <svg class="lp-mark" viewBox={MARK_VIEWBOX} aria-hidden="true">{raw(MARK_INNER)}</svg>
    </section>
    <section class="mk-band paper lp-proof">
      <div class="pm-wrap">
        <div>
          <h2 class="mk-h2">{t.proof.h2}</h2>
          <p class="mk-lede" style="margin-top:14px">{t.proof.lede}</p>
        </div>
        <div class="lp-ledger" role="img" aria-label={t.proof.aria}>
          <div class="hd"><h3>{t.proof.card}</h3><span class="lp-ex">{t.proof.badge}</span></div>
          {LEDGER.map((r, i) => { const w = t.proof.rows[i]; return <div class="lp-row" aria-hidden="true">
            <div>
              <div class="t">{w.body}</div>
              <div class="m">{b(r.ch)}<Steps at={r.at} label={w.note ? b(`${t.steps.labels[r.at]}${t.proof.join}${w.note}`) : t.steps.labels[r.at]} /></div>
            </div>
            <div class="lp-bar">{r.w ? <i style={`width:${r.w}%`} /> : null}</div>
            <div class={"v" + (r.loss ? " loss" : "") + (r.w ? "" : " none")}>{b(r.v)}</div>
          </div>; })}
          <div class="ft" aria-hidden="true"><span>{b(t.proof.foot)}</span><b>{b("$410")}</b></div>
        </div>
      </div>
    </section>
    <section id="how" class="lp-steps">
      <div class="pm-wrap">
        <h2 class="mk-h2">{t.steps.h2}</h2>
        <p class="mk-lede">{t.steps.lede}</p>
        <ol class="lp-bsteps">
          {["first", "review", "on", "live"].map((cls, i) => <li><BigShard cls={cls} /><b>{t.steps.labels[i + 1]}</b><span>{b(t.steps.items[i])}</span></li>)}
        </ol>
      </div>
    </section>
    <section class="mk-band lp-desk-band">
      <div class="pm-wrap">
        <h2 class="mk-h2">{t.desk.h2}</h2>
        <p class="mk-lede" style="margin-top:14px">{t.desk.lede}</p>
        {/* The mockup is the real app, and the app is English: it stays English and left-to-right on every page. */}
        <div class="lp-shot" role="img" aria-label={t.desk.aria} dir={rtl ? "ltr" : undefined}>
          <div class="lp-rail" aria-hidden="true" lang={rtl ? "en" : undefined}>
            <Wordmark />
            <div class="g">Create</div><div class="it on">Studio</div><div class="it">Review <span class="c">2</span></div><div class="it">Calendar</div><div class="it">Research</div>
            <div class="g">Measure</div><div class="it">ROI</div><div class="it">Campaigns</div>
          </div>
          <div class="lp-desk" aria-hidden="true" lang={rtl ? "en" : undefined}>
            <span class="lp-ex" style="margin-bottom:12px" lang={rtl ? HTML_LANG[locale] : undefined} dir={rtl ? "rtl" : undefined}>{t.desk.badge}</span>
            <p class="h">{"2 posts need you."}<span>{"Posts earned $1,030 in 30 days."}</span></p>
            <div class="lp-deskg">
              <div class="lp-card"><h3>Needs you</h3>
                <div class="lp-li"><Steps at={2} label="" /><span class="tx">{"Friday is filter coffee day."}</span><span class="w">13 min waiting</span></div>
                <div class="lp-li"><Steps at={2} label="" /><span class="tx">{"Rainy morning? The corner seats are free."}</span><span class="w">1h waiting</span></div>
              </div>
              <div class="lp-card"><h3>What earned</h3>
                <div class="lp-li"><span class="tx">{"Weekend plans? Start them here."}</span><span class="v">$260</span></div>
                <div class="lp-li"><span class="tx">{"The Ethiopia roast is back."}</span><span class="v">$210</span></div>
                <div class="lp-li"><span class="tx">{"Your laptop, our Wi-Fi."}</span><span class="v">$90</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="mk-band paper lp-lang">
      <div class="pm-wrap">
        <div>
          <h2 class="mk-h2">{t.lang.h2}</h2>
          <p class="mk-lede" style="margin-top:14px">{t.lang.lede}</p>
          {t.lang.note ? <p class="lp-small">{t.lang.note}</p> : null}
        </div>
        <div class="lp-pair">
          <p class="lp-post" lang={rtl ? "en" : undefined} dir={rtl ? "ltr" : undefined}><span class="h">{"English \xB7 Telegram"}</span>{"Weekend plans? Start them here. New single-origin just dropped."}</p>
          <p class="lp-post" lang={locale === "ar" ? "ar-SA" : "ar-EG"} dir="rtl"><span class="h">{t.lang.sample.label}</span><span>{t.lang.sample.body}</span></p>
        </div>
      </div>
    </section>
    <section class="mk-band lp-make">
      <div class="pm-wrap">
        <h2 class="mk-h2">{t.make.h2}</h2>
        <p class="mk-lede" style="margin-top:14px">{b(t.make.lede)}</p>
        <ul class="lp-feats">
          {Object.values(t.make.items).map((f) => <li><h3>{b(f.h)}</h3><p>{b(f.p)}</p></li>)}
        </ul>
        <p class="lp-small">{b(t.make.small)}</p>
      </div>
    </section>
    <section class="mk-band tint">
      <div class="pm-wrap">
        <h2 class="mk-h2">{t.teams.h2}</h2>
        <div class="lp-for">
          <div class="lp-role">
            <h3 class="lp-for-h">{t.teams.inhouse}</h3>
            <div class="lp-frag" aria-hidden="true" dir={rtl ? "ltr" : undefined}>
              <div class="top" lang={rtl ? "en" : undefined}><Steps at={2} label="In review" /><span class="q">{"1 of 2 approvals"}</span></div>
              <p class="tx" lang={rtl ? "en" : undefined}>{"Friday is filter coffee day. Bring a friend, the second cup is on us."}</p>
              <div class="top"><span style="display:flex;gap:8px" lang={rtl ? "en" : undefined}><span class="lp-fbtn acc">Approve</span><span class="lp-fbtn">Reject</span></span><span class="lp-ex" lang={rtl ? HTML_LANG[locale] : undefined} dir={rtl ? "rtl" : undefined}>{t.proof.badge}</span></div>
            </div>
            <ul class="lp-checks">{t.teams.inList.map((s) => <li><Check />{s}</li>)}</ul>
          </div>
          <div class="lp-role">
            <h3 class="lp-for-h">{t.teams.agencies}</h3>
            <div class="lp-frag" aria-hidden="true" dir={rtl ? "ltr" : undefined}>
              <div class="top" lang={rtl ? "en" : undefined}><b>{"Nimbus Coffee \xB7 October report"}</b><span class="logo">{"Your logo"}</span></div>
              <div class="kv" lang={rtl ? "en" : undefined}><span>Revenue</span><b class="ok">{"$1,030"}</b></div>
              <div class="kv" lang={rtl ? "en" : undefined}><span>Spend</span><b>{"$310"}</b></div>
              <div class="top" style="margin-top:6px"><span class="q" lang={rtl ? "en" : undefined}>{"Shared with the client as a live link"}</span><span class="lp-ex" lang={rtl ? HTML_LANG[locale] : undefined} dir={rtl ? "rtl" : undefined}>{t.proof.badge}</span></div>
            </div>
            <ul class="lp-checks">{t.teams.agList.map((s) => <li><Check />{s}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
    <section class="mk-band">
      <div class="pm-wrap lp-split">
        <div>
          <h2 class="mk-h2">{t.occasions.h2}</h2>
          <p class="mk-lede" style="margin-top:14px">{b(t.occasions.lede)}</p>
          <p class="lp-small">{b(t.occasions.small)}</p>
        </div>
        <div class="lp-mock" aria-hidden="true" dir={rtl ? "ltr" : undefined}>
          <div class="hd"><h3 lang={rtl ? "en" : undefined}>Coming up</h3><span class="lp-ex" lang={rtl ? HTML_LANG[locale] : undefined} dir={rtl ? "rtl" : undefined}>{t.proof.badge}</span></div>
          <div lang={rtl ? "en" : undefined}>
            <div class="lp-occ"><span class="d"><small>Nov</small><b>27</b></span><span><span class="n">White Friday</span><span class="s">{"3 posts drafted"}</span></span><Steps at={2} label="In review" /></div>
            <div class="lp-occ"><span class="d"><small>Feb</small><b>{"\u22488"}</b></span><span><span class="n">Ramadan</span><span class="s">{"Expected date. The moon can move it a day."}</span></span><span class="lp-fbtn acc">Draft 3 posts</span></div>
            <div class="lp-occ"><span class="d"><small>Mar</small><b>21</b></span><span><span class="n">{"Mother's Day"}</span><span class="s">{"A run-up post, the day, a last call"}</span></span><span class="lp-fbtn">Draft 3 posts</span></div>
          </div>
        </div>
      </div>
    </section>
    <section class="mk-band tint">
      <div class="pm-wrap lp-duo">
        <div>
          <h2 class="mk-h2">{t.bio.h2}</h2>
          <p class="mk-lede" style="margin-top:14px">{b(t.bio.lede)}</p>
          <div class="lp-phone" aria-hidden="true" dir={rtl ? "ltr" : undefined}>
            <span class="lp-ex" lang={rtl ? HTML_LANG[locale] : undefined} dir={rtl ? "rtl" : undefined}>{t.proof.badge}</span>
            <div class="scr" lang={rtl ? "en" : undefined}>
              <div class="url">{"/b/nimbus-coffee"}</div>
              <b class="nm">Nimbus Coffee</b><span class="sub">From our latest posts</span>
              <div class="lp-blink">{"Order the new single-origin"}<i>412 visits</i></div>
              <div class="lp-blink">{"Book a Saturday cupping"}<i>128 visits</i></div>
              <div class="lp-blink">{"Find the caf\u00E9"}<i>96 visits</i></div>
              <div class="made">{"Made with mrkd"}</div>
            </div>
          </div>
        </div>
        <div>
          <h2 class="mk-h2">{t.review.h2}</h2>
          <p class="mk-lede" style="margin-top:14px">{t.review.lede}</p>
          <div class="lp-mock lp-rev" aria-hidden="true" dir={rtl ? "ltr" : undefined}>
            <div class="hd"><h3 lang={rtl ? "en" : undefined}>{"Posts for your review"}</h3><span class="lp-ex" lang={rtl ? HTML_LANG[locale] : undefined} dir={rtl ? "rtl" : undefined}>{t.proof.badge}</span></div>
            <div lang={rtl ? "en" : undefined}>
              <span class="meta">{"Nimbus Coffee \xB7 Instagram \xB7 Fri 10:00"}</span>
              <p class="tx">{"We roast Monday, it's on your desk Wednesday. Order by Sunday night."}</p>
              <div class="act"><span class="lp-fbtn acc">Looks good</span><span class="lp-fbtn">Ask for changes</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section id="start" class="mk-band paper lp-start-band">
      <div class="pm-wrap">
        <div>
          <h2 class="mk-h2">{t.start.h2}</h2>
          <p class="mk-lede">{t.start.lede}</p>
          <ul class="lp-checks">{t.start.checks.map((s) => <li><Check />{s}</li>)}</ul>
        </div>
        <div class="lp-start">
          <div id="signupBox">
            <h2>{t.start.su.h}</h2>
            <p class="pm-sub" style="margin-bottom:18px">{t.start.su.sub}</p>
            <form method="post" action="/auth/signup" onsubmit="return toJson(this)">
              <label for="su-company">{t.start.su.company}</label>
              <input id="su-company" name="accountName" required />
              <label for="su-email">{t.start.su.email}</label>
              <input id="su-email" type="email" name="email" required dir={rtl ? "ltr" : undefined} />
              <label for="su-password">{t.start.su.password}</label>
              <input id="su-password" type="password" name="password" required minlength={8} dir={rtl ? "ltr" : undefined} />
              <button type="submit" class="btn btn-lg btn-accent submit">{t.start.su.submit}</button>
            </form>
            <p class="lp-toggle" style="margin-top:10px;color:var(--ink-3)">
              {t.start.su.agree[0]}
              <a href="/terms">{t.start.su.agree[1]}</a>
              {t.start.su.agree[2]}
              <a href="/privacy">{t.start.su.agree[3]}</a>
              {t.start.su.agree[4]}
            </p>
            <p class="lp-toggle">
              {t.start.su.have}
              <button type="button" class="lp-link" onclick="toggleAuth()">{t.start.su.login}</button>
            </p>
          </div>
          <div id="loginBox" style="display:none">
            <h2>{t.start.li.h}</h2>
            <p class="pm-sub" style="margin-bottom:18px">{t.start.li.sub}</p>
            <form method="post" action="/auth/login" onsubmit="return toJson(this)">
              <label for="li-email">{t.start.li.email}</label>
              <input id="li-email" type="email" name="email" required dir={rtl ? "ltr" : undefined} />
              <label for="li-password">{t.start.li.password}</label>
              <input id="li-password" type="password" name="password" required dir={rtl ? "ltr" : undefined} />
              <p style="margin:6px 0 0;text-align:end">
                <a href="/forgot" style="color:var(--accent-ink);font-weight:600;font-size:13px">{t.start.li.forgot}</a>
              </p>
              <button type="submit" class="btn btn-lg btn-accent submit">{t.start.li.submit}</button>
            </form>
            <p class="lp-toggle">
              {t.start.li.new}
              <button type="button" class="lp-link" onclick="toggleAuth()">{t.start.li.create}</button>
            </p>
          </div>
        </div>
      </div>
    </section>
    <Footer locale={locale} />
  </div>
  <ConsentBanner locale={locale} />
  <script dangerouslySetInnerHTML={{ __html: `
      async function toJson(f){ event.preventDefault();
        const d=Object.fromEntries(new FormData(f).entries());
        const r=await fetch(f.action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        if(r.ok){ location.href='/app'; return false; }
        // Server errors are short English codes; say them in the page's language.
        var e=(await r.json().catch(function(){ return {}; })).error||'', E=${JSON.stringify(t.start.errs).replace(/</g, "\\u003c")};
        pmToast(r.status===429?E.many:e==='email taken'?E.taken:e==='invalid credentials'?E.creds:e==='invalid input'?E.input:E.other); return false; }
      function toggleAuth(){ var s=document.getElementById('signupBox'), l=document.getElementById('loginBox');
        var showLogin=(l.style.display==='none'); l.style.display=showLogin?'block':'none'; s.style.display=showLogin?'none':'block';
        var f=(showLogin?l:s).querySelector('input'); if(f) f.focus(); }
      function showLogin(){ var s=document.getElementById('signupBox'), l=document.getElementById('loginBox');
        l.style.display='block'; s.style.display='none'; }
    ` }} />
</Layout>;
};
export var NotFound = () => <Layout title={`Page not found \u2014 ${PRODUCT_NAME}`} wide chrome={<MarketingNav home="/" />}>
  <section class="mk-band">
    <div class="pm-wrap" style="max-width:720px">
      <h1 class="mk-h2">{"This page isn't here."}<span style="display:block;color:#767E8C">{"The link may be old, or mistyped."}</span></h1>
      <div class="pm-row" style="gap:10px;margin-top:28px">
        <a class="btn btn-lg btn-accent" href="/app">Go to Studio</a>
        <a class="btn btn-lg" href="/">Home</a>
      </div>
    </div>
  </section>
  <Footer />
</Layout>;
// Plan cards, rendered on the server from src/billing/plans.ts: every figure is
// read from PLANS and PEGS here, and only the words around it come from COPY.
var usd = (cents: number) => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);
var fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
// Arabic nouns change with the number (1, 2, 3-10, 11+), so the form is picked by
// the language's own plural rules rather than English "n === 1 ? '' : 's'".
var count = (lang: string, n: number, f: Forms) =>
  n === -1 ? f.unlimited : fill(f[new Intl.PluralRules(lang).select(n) as keyof Forms] ?? f.other, { n: n.toLocaleString("en-US") });
// One recommendation, stated as a recommendation: there is no sales data to
// call anything "most popular", and saying so would be the page pretending.
var POP: Record<string, boolean> = { starter: true };
var PlanCard = ({ p, locale, billing }: { p: any; locale: Locale; billing: boolean }) => {
  const c = COPY[locale].pricing, lang = HTML_LANG[locale], b = (s: string) => bd(s, locale !== "en"), L = p.limits || {};
  const isFree = p.key === "free", pop = POP[p.key];
  // Usage counts drafted posts (incrUsage adds one per post), so say that.
  // Click tracking is refused on free (settings route, 402), so it is listed only where it works.
  const features = [count(lang, L.brands, c.brands), count(lang, L.generationsPerMonth, c.gens), count(lang, L.members, c.members), count(lang, L.connections, c.channels)]
    .concat(isFree ? [] : [c.clicks]);
  return <div class={"lp-plan" + (pop ? " pop" : "")}>
    {pop ? <span class="pop-tag">{c.rec}</span> : null}
    <p class="pname">{b(p.name)}</p>
    <div class="pprice">{b(p.monthlyCents ? fill(c.perMonth, { p: usd(p.monthlyCents) }) : usd(0))}</div>
    {/* The billing lines sit in a fixed-height block, so every card's list starts on one line. */}
    <div class="pnotes">
      {p.annualMonthlyCents ? <p class="pnote">{b(fill(c.annual, { p: usd(p.annualMonthlyCents) }))}</p> : null}
      {p.monthlyCents ? <p class="pnote">{b(fill(c.local, { sar: String(Math.round(p.monthlyCents / 100 * PEGS.SAR)), aed: String(Math.round(p.monthlyCents / 100 * PEGS.AED)) }))}</p> : null}
    </div>
    {/* One span per feature: the li is a flex row, and a bare <bdi> would become its own column. */}
    <ul>{features.map((f) => <li><Check /><span>{b(f)}</span></li>)}</ul>
    {/* With billing off, paid plans cannot be bought yet: do not promise an upgrade. */}
    <a class={"btn btn-lg cta " + (pop ? "btn-accent" : "")} href={`${PATHS[locale].home}#start`}>{isFree || !billing ? c.start : c.startUp}</a>
  </div>;
};
/** The pricing page, in the same three versions as the landing. `billing` is whether a provider is configured. */
export var Pricing = ({ locale = "en", billing = false }: { locale?: Locale; billing?: boolean }) => {
  const t = COPY[locale], c = t.pricing, b = (s: string) => bd(s, locale !== "en");
  return <Layout title={t.meta.pricingTitle} description={t.meta.pricingDescription} wide chrome={<MarketingNav home={PATHS[locale].home} locale={locale} page="pricing" />} canonical={PATHS[locale].pricing} lang={HTML_LANG[locale]} alternates={alternates("pricing")}>
  <div class="lp">
    <style dangerouslySetInnerHTML={{ __html: `
        /* Left-aligned on the 1120px wrap, like every other marketing band. */
        .lp-price-hero h1{max-width:19ch;margin:0}
        .lp-price-hero p{margin:16px 0 0}
        .lp-price-hero .lp-caveat{margin-top:10px;font-size:14px;font-weight:600;color:var(--ink-2)}
        .lp-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;margin-top:46px;align-items:stretch}
        /* The plan card. The popular one earns its emphasis from ELEVATION and a
           tinted ground, not a coloured outline — depth is the material's job. */
        .lp-plan{background:var(--glass-1);
            border-radius:var(--r-panel);padding:30px 26px;display:flex;flex-direction:column;
            box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);position:relative;
            transition:transform var(--dur) var(--ease),box-shadow var(--dur) var(--ease)}
        .lp-plan:hover{transform:translateY(-2px);box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
        /* The recommended plan: elevation and a cobalt hairline, no stripe. */
        .lp-plan.pop{box-shadow:inset 0 0 0 1.5px var(--accent),var(--shadow-2)}
        .lp-plan .pop-tag{position:absolute;top:14px;inset-inline-end:16px;background:var(--accent);color:var(--accent-on);
            font-weight:620;font-size:12px;
            padding:4px 9px;border-radius:var(--r-chip);white-space:nowrap;
            box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
        .lp-plan .pname{font-size:14px;font-weight:650;color:var(--ink-3);margin:0}
        .lp-plan .pprice{font-size:clamp(30px,3.4vw,38px);font-weight:700;letter-spacing:-.035em;
            margin:12px 0 22px;line-height:1;font-variant-numeric:tabular-nums}
        .lp-plan .pprice:lang(ar){font-size:clamp(26px,2.8vw,32px);line-height:1.25}
        .lp-plan .pnotes{min-height:calc(3 * 1.53em + 8px);font-size:13px;margin:0 0 18px}
        .lp-plan .pnote{margin:0 0 4px;font-size:13px;color:var(--ink-3)}
        .lp-plan ul{list-style:none;padding:0;margin:0 0 24px;display:grid;gap:10px;flex:1;align-content:start}
        .lp-plan li{display:flex;gap:10px;align-items:flex-start;color:var(--ink-2);font-size:14.5px}
        .lp-plan li svg{flex:none;width:17px;height:17px;color:var(--accent-ink);margin-top:3px}
        .lp-plan .cta{margin-top:auto;width:100%}
        .lp-incl{margin-top:40px;padding-top:28px;border-top:1px solid var(--hairline)}
        .lp-incl h2{margin:0;font-size:20px}
        .lp-incl ul{list-style:none;padding:0;margin:18px 0 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 24px}
        .lp-incl li{display:flex;gap:10px;align-items:flex-start;color:var(--ink-2);font-size:14.5px}
        .lp-incl li svg{flex:none;width:17px;height:17px;color:var(--accent-ink);margin-top:3px}
        .lp-incl p{margin:16px 0 0;max-width:72ch;font-size:13.5px;line-height:1.55;color:var(--ink-3)}
        @media (max-width:860px){ .lp-incl ul{grid-template-columns:repeat(2,minmax(0,1fr))} }
        @media (max-width:520px){ .lp-incl ul{grid-template-columns:1fr} }
        .lp-trust{text-align:center}
        .lp-trust p{margin:0 auto 10px;color:var(--ink-2);max-width:56ch}
        @media (max-width:1100px){ .lp-grid{grid-template-columns:repeat(2,1fr)} }
        @media (max-width:640px){ .lp-grid{grid-template-columns:1fr} }
      ` }} />
    <section class="mk-band tint lp-price-hero">
      <div class="pm-wrap">
        <h1 class="mk-h2">{c.h1}</h1>
        <p class="mk-lede" style="max-width:52ch">{c.lede}</p>
        {billing ? null : <p class="lp-caveat">{b(c.notOnSale)}</p>}
      </div>
    </section>
    <section class="mk-band" style="padding-top:0">
      <div class="pm-wrap">
        <div id="planGrid" class="lp-grid">
          {Object.values(PLANS).map((p) => <PlanCard p={p} locale={locale} billing={billing} />)}
        </div>
        {/* Every plan has these; only the limits on the cards differ. */}
        <div class="lp-incl">
          <h2>{c.includedH}</h2>
          <ul>{Object.values(c.included).map((f) => <li><Check /><span>{b(f)}</span></li>)}</ul>
          <p>{b(c.includedNote)}</p>
        </div>
      </div>
    </section>
    <section class="mk-band paper lp-trust">
      <div class="pm-wrap">
        <h2 class="mk-h2" style="max-width:24ch;margin-inline:auto">{c.trustH2}</h2>
        <p>{c.trust1}</p>
        <p>{c.trust2}</p>
      </div>
    </section>
    <Footer locale={locale} page="pricing" />
  </div>
  <ConsentBanner locale={locale} />
</Layout>;
};
export var AppShell = () => <Layout title={`Studio \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/app" />}>
  <style dangerouslySetInnerHTML={{ __html: `
      /* Setup, inside the "Brand and automation" disclosure: the brand work on the
         left, the brand context on a rail to the right. */
      .st-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(272px,.85fr);
        gap:clamp(14px,1.8vw,20px);align-items:start}
      .st-rail{display:grid;gap:clamp(14px,1.8vw,20px);position:sticky;top:16px}
      @media (max-width:960px){.st-grid{grid-template-columns:1fr}.st-rail{position:static}}
      /* First-run welcome: a solid raised feature surface, not a gradient. The accent
         top rule and the accent primary button are the only colour \u2014 a designed first
         moment, in the same instrument language as everything else. */
      .st-hero{position:relative;background:var(--glass-1);border-top:2px solid var(--accent);
        border-radius:var(--r-panel);padding:clamp(24px,3.2vw,36px);
        box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
      .st-hero h2{font-size:clamp(23px,3vw,30px);letter-spacing:-.028em;margin:0 0 8px}
      .st-hero p{color:var(--ink-2);margin:0 0 22px;max-width:46ch}
      .st-hero a{color:var(--accent-ink);font-weight:600;cursor:pointer;text-decoration:none;font-size:13.5px}
      .st-hero-alt{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:16px 0 0!important;font-size:13.5px;color:var(--ink-3)}
      .st-hero-alt a+span+a{color:var(--ink-2)}
      .st-chip{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:560;
        padding:6px 11px;border-radius:var(--r-chip);background:var(--glass-2);color:var(--ink-2);
        box-shadow:inset 0 0 0 1px var(--hairline-2)}
      /* Done is cobalt plus a check: green on this product means money. */
      .st-chip.done{color:var(--accent-ink);background:var(--accent-wash)}
      /* A step chip is a deep-link into the studio: it stays a chip, but reads as
         pressable and takes you to where that step gets done. */
      button.st-chip{border:0;cursor:pointer;font-family:inherit;
        transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
      button.st-chip:hover{color:var(--ink);background:var(--hover-bg)}
      button.st-chip.done:hover{color:var(--accent-ink);background:var(--accent-soft)}
      /* One post. The body is the hero of the row; everything else is quiet until
         it needs not to be. */
      .st-post{padding:16px 0;border-top:1px solid var(--hairline-2)}
      .st-post:first-child{border-top:0}
      .st-post textarea{min-height:74px;margin:8px 0}
      .st-post-hd{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
      .st-acts{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}
      .st-fail{border-radius:var(--r-inner);padding:10px 13px;margin:8px 0;
        background:var(--bad-wash);box-shadow:inset 0 0 0 1px rgba(179,38,30,.18)}
      .st-cmt{background:var(--glass-2);border-radius:8px;padding:6px 10px;margin:6px 0}
      .st-cmt.decision{background:var(--accent-wash)}
      .st-fact{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;
        border-top:1px solid var(--hairline-2)}
      .st-fact:first-child{border-top:0}
      .st-kind{min-width:74px;font-size:12.5px;font-weight:600;color:var(--ink-3)}
      .st-kind::first-letter{text-transform:uppercase}

      /* The next post that goes out, under the headline. */
      .st-next{display:inline-flex;align-items:center;gap:10px;margin:16px 0 0;padding:9px 14px;
        background:var(--glass-1);border-radius:10px;box-shadow:inset 0 0 0 1px var(--hairline);
        font-size:13px;color:var(--ink-2)}
      .st-next[hidden]{display:none}
      body.st-first .st-heads,body.st-first #genCard,body.st-first .st-over,body.st-first .st-ideas,body.st-first .st-week,
      body.st-first #allPosts,body.st-first #repurposeCard,body.st-first #recurringCard,body.st-first .st-rail{display:none}
      /* No brand yet: the paste panel is the one path. Setup appears only when the
         reader picks "set it up by hand", and then only the brand form. */
      body.st-first:not(.st-manual) .st-setup{display:none}
      body.st-first .st-setup .st-grid{grid-template-columns:minmax(0,1fr)}
      body.st-first #teachCard .pm-inset{display:none}
      .st-heads{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:16px}
      .st-heads .st-next{margin:0}
      .st-brandline{display:inline-flex;align-items:center;gap:8px;margin:0;font-size:13px;color:var(--ink-3)}
      .st-brandline b{color:var(--ink);font-weight:700}
      .st-next .dot{width:8px;height:8px;border-radius:50%;background:var(--ok);flex:none}
      .st-next b{color:var(--ink);font-weight:700}

      /* THE BRIEF. One big field, the controls in a row beneath it, Generate at
         the end. The m in the button builds itself while posts are written. */
      .st-composer{padding:0;box-shadow:inset 0 0 0 1px #CFE0F6,0 12px 32px -22px rgba(11,13,18,.28)}
      .st-composer:focus-within{box-shadow:inset 0 0 0 2px var(--accent),0 12px 32px -22px rgba(11,13,18,.28)}
      .st-brief{display:flex;gap:12px;padding:18px 20px 8px}
      .st-brief>.pm-sh{width:12px;height:14px;color:var(--accent);margin-top:9px}
      .st-brief textarea{flex:1;margin:0;padding:0;border:0;box-shadow:none;background:none;
        font-size:20px;font-weight:500;letter-spacing:-.015em;line-height:1.4;min-height:58px;
        resize:none;field-sizing:content}
      .st-brief textarea:focus-visible{outline:none;box-shadow:none}
      .st-cf{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px 12px 20px;
        border-top:1px solid var(--hairline-2)}
      .st-opt{display:inline-flex;align-items:center;gap:4px;height:36px;margin:0;padding:0 4px 0 10px;
        border-radius:8px;box-shadow:inset 0 0 0 1px var(--hairline);background:var(--glass-1);
        font-size:12.5px;font-weight:500;color:var(--ink-3)}
      .st-opt select,.st-opt input{margin:0;border:0;box-shadow:none;background:transparent;
        width:auto;height:32px;padding:0 6px;font-weight:600;color:var(--ink)}
      .st-opt input{width:54px}
      .st-opt:focus-within{box-shadow:inset 0 0 0 2px var(--accent)}
      button.st-opt{padding-right:12px;cursor:pointer}
      button.st-opt:hover{background:var(--glass-2)}
      .st-opt b{font-weight:600;color:var(--ink)}
      .st-gen{margin-left:auto;height:44px;padding:0 18px 0 16px;font-size:14.5px;border-radius:12px;min-width:196px}
      .st-gen.busy[disabled]{opacity:1;cursor:progress}
      .st-mb{width:20px;height:16px;flex:none;overflow:visible;fill:#fff}
      .st-gen:not(.busy) .st-mb path:nth-child(1),.st-gen:not(.busy) .st-mb path:nth-child(3){opacity:0}
      .st-gen.busy .st-mb path{animation:st-build 1.2s var(--ease) infinite both}
      .st-gen.busy .st-mb path:nth-child(2){animation-delay:.15s}
      .st-gen.busy .st-mb path:nth-child(3){animation-delay:.3s}
      @keyframes st-build{0%{opacity:0;transform:translateY(6%)}30%,70%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-3%)}}

      /* THE DESK. Needs you and what earned side by side, equal height; ideas run full width under them. */
      .st-over{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:clamp(14px,1.8vw,18px);align-items:stretch}
      @media (max-width:1100px){.st-over{grid-template-columns:minmax(0,1fr)}}
      .st-col{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(14px,1.8vw,18px);min-width:0}
      .st-card{padding:0}
      .st-ch{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--hairline-2)}
      .st-ch h2{font-size:15px;min-width:0}
      .st-ch .n{font-size:12.5px;font-weight:600;color:var(--ink-3)}
      .st-ch .end{margin-left:auto;display:flex;align-items:center;gap:14px}
      .st-list{list-style:none;margin:0;padding:0}
      .st-list>li:not([class]){padding:6px 18px}
      .st-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;
        padding:14px 18px;border-top:1px solid var(--hairline-2)}
      .st-row:first-child{border-top:0}
      .st-row p{margin:0;font-size:14px;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;
        -webkit-box-orient:vertical;overflow:hidden;max-width:70ch}
      .st-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-top:6px;font-size:12.5px;color:var(--ink-3)}
      .st-row-acts{display:flex;gap:8px;align-items:center}
      .st-list .st-more{padding:12px 18px;border-top:1px solid var(--hairline-2);font-size:13px}
      .st-empty{padding:28px 18px;text-align:center;color:var(--ink-3);font-size:13.5px}
      /* A row leaves on a wipe whose edge rises at the m's angle: --run is the
         row's height over tan(37.8deg), set per row by the script. */
      @keyframes st-wipe{from{clip-path:polygon(0 0,calc(100% + var(--run,120px)) 0,100% 100%,0 100%)}
        to{clip-path:polygon(0 0,0 0,calc(0px - var(--run,120px)) 100%,0 100%)}}
      .st-leave{animation:st-wipe .32s cubic-bezier(.7,0,.84,0) both}

      /* What each post earned. Bars end on the m's rising edge. */
      .st-led-list{list-style:none;margin:0;padding:4px 18px}
      .st-led-list>li+li{border-top:1px solid var(--hairline-2)}
      .st-led{display:block;padding:12px 0;text-decoration:none;color:inherit}
      .st-led:hover p{color:var(--accent-ink)}
      .st-led-t{display:flex;gap:12px;align-items:baseline}
      .st-led-t p{flex:1;min-width:0;margin:0;font-size:13.5px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .st-led-m{font-size:12px;color:var(--ink-3);margin:2px 0 8px}
      .st-led-m b{color:var(--ink-2);font-weight:600}
      .st-bar{display:block;height:8px;background:var(--accent-soft);
        clip-path:polygon(0 0,100% 0,calc(100% - 10.3px) 100%,0 100%);transform-origin:left;animation:st-grow .9s var(--ease) both}
      .st-bar.top{background:var(--accent)}
      @keyframes st-grow{from{transform:scaleX(0)}}
      .st-led-f{display:flex;justify-content:space-between;gap:10px;padding:12px 18px 14px;border-top:1px solid var(--hairline-2);
        font-size:12.5px;color:var(--ink-3)}
      .st-led-f[hidden]{display:none}
      .st-led-f b{color:var(--ink);font-weight:600}

      /* Ideas: the one navy block on the page, one large shard behind it. */
      .st-ideas{position:relative;overflow:hidden;background:var(--navy);color:#fff;border-radius:var(--r-panel);padding:20px 20px 8px}
      .st-ideas>.pm-sh{position:absolute;right:-30px;top:-46px;width:176px;height:202px;color:var(--accent);
        -webkit-mask-image:linear-gradient(205deg,#000 5%,transparent 72%);mask-image:linear-gradient(205deg,#000 5%,transparent 72%)}
      .st-ideas h2{position:relative;color:#fff;font-size:19px;font-weight:800;letter-spacing:-.025em;max-width:18ch;margin:0 0 10px}
      .st-idea{display:grid;grid-template-columns:16px minmax(0,1fr) auto;gap:2px 8px;align-items:start;position:relative;
        padding:13px 0;border-top:1px solid #1B2741}
      .st-idea>.pm-sh{color:#4C9BFF;width:8px;height:10px;margin-top:5px}
      .st-idea p{margin:0;font-size:14px;font-weight:500;color:#fff}
      .st-idea small{grid-column:2;font-size:12px;color:#9DA9C4}
      .st-idea button{grid-row:1/span 2;grid-column:3;background:var(--navy-soft);color:#fff;box-shadow:none;font-size:12.5px;padding:6px 11px}
      .st-idea button:hover{background:#1A2C52;box-shadow:none}
      .st-idea-none{position:relative;color:#C9D1E4;font-size:13.5px;margin:0 0 14px;max-width:34ch}
      .st-ideas .btn{position:relative;margin-bottom:14px}

      /* This week: each post as its four steps, live posts with what they earned. */
      .st-legend{gap:16px;font-size:12px;color:var(--ink-3)}
      .st-legend>span{display:inline-flex;align-items:center;gap:7px}
      .st-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
      .st-day{padding:12px 10px 14px;border-left:1px solid var(--hairline-2);min-height:112px;min-width:0}
      .st-day:first-child{border-left:0}
      .st-dh{display:flex;align-items:center;gap:6px;margin-bottom:10px;font-size:12px;color:var(--ink-3)}
      .st-dh b{font-size:18px;font-weight:800;color:var(--ink);letter-spacing:-.03em}
      .st-day.today{background:linear-gradient(var(--accent-wash),transparent 80%)}
      .st-day.today .st-dh{color:var(--accent-ink)}
      .st-day.today .st-dh b,.st-day.today .st-dh .pm-sh{color:var(--accent)}
      .st-wk{display:flex;align-items:center;gap:7px;padding:6px 7px;margin-bottom:6px;border-radius:8px;
        box-shadow:inset 0 0 0 1px var(--hairline);background:var(--glass-1);font-size:12px;color:var(--ink-2);text-decoration:none}
      .st-wk:hover{box-shadow:inset 0 0 0 1px var(--hairline-strong)}
      .st-wk.past{background:transparent}
      .st-wk .pm-steps svg{width:9px;height:11px}
      .st-wk .t{font-weight:500;font-variant-numeric:tabular-nums}
      .st-wk .p{margin-left:auto;font-size:11px;font-weight:600;color:var(--ink-3)}
      .st-wk .p.earned{color:var(--ok);font-weight:700}
      .st-wk.retry{box-shadow:inset 0 0 0 1px var(--warn)}
      .st-wk .p.retry{color:var(--warn);font-weight:700}
      .st-fill{display:flex;width:100%;height:28px;justify-content:center;font-size:12px;color:var(--ink-3);
        background:transparent;box-shadow:inset 0 0 0 1px var(--hairline-strong);border-radius:8px;opacity:.9}
      .st-fill:hover{color:var(--accent-ink);background:var(--accent-wash);box-shadow:inset 0 0 0 1px var(--accent)}

      /* The row's overflow menu. */
      .st-menu{position:relative}
      .st-menu>summary{list-style:none;cursor:pointer}
      .st-menu>summary::-webkit-details-marker{display:none}
      .st-menu[open]>summary{background:var(--glass-2)}
      .st-menu-list{position:absolute;right:0;top:calc(100% + 6px);z-index:20;min-width:210px;display:grid;padding:6px;
        background:var(--glass-1);border-radius:var(--r-inner);box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-2)}
      .st-menu-list button{justify-content:flex-start;width:100%;min-height:34px;padding:7px 10px;border-radius:8px;
        background:transparent;box-shadow:none;font-size:13px;font-weight:500;color:var(--ink)}
      .st-menu-list button:hover{background:var(--glass-2);box-shadow:none}
      @media (max-width:760px){.st-acts{position:relative}.st-menu{position:static}.st-menu-list{left:0;right:0;min-width:0}}
      .st-menu-list button.danger{color:var(--bad);margin-top:4px;border-top:1px solid var(--hairline-2);border-radius:0 0 8px 8px}
      /* Setup folds away under the desk. */
      .st-setup{border-radius:var(--r-panel);background:var(--glass-1);box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-1)}
      .st-setup>summary{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;padding:16px 20px;cursor:pointer;list-style:none}
      .st-setup>summary::-webkit-details-marker{display:none}
      .st-setup>summary::before{content:"";width:9px;height:9px;border-right:2px solid var(--ink-3);border-bottom:2px solid var(--ink-3);
        transform:rotate(-45deg);transition:transform var(--dur-fast) var(--ease);align-self:center}
      .st-setup[open]>summary::before{transform:rotate(45deg)}
      .st-setup>summary .t{font-size:15px;font-weight:700;color:var(--ink)}
      .st-setup>summary .d{font-size:13px;color:var(--ink-3)}
      .st-setup>.st-grid{padding:4px 16px 16px}
      @media (max-width:760px){
        .st-cf{padding:12px 14px}
        .st-gen{width:100%;margin-left:0}
        .st-row{grid-template-columns:minmax(0,1fr)}
        .st-ch .st-legend{display:none}
        .st-days{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}
        .st-day{flex:0 0 44%;scroll-snap-align:start}
        .st-brief textarea{font-size:17px}
      }
      @media (prefers-reduced-motion:reduce){
        .st-leave,.st-bar{animation:none}
        .st-gen.busy .st-mb path{animation:none;opacity:1}
      }
    ` }} />
  <PageHead title={<><span class="sr-only">Studio: </span><span id="needLine">Studio</span><span class="quiet" id="moneyLine" hidden>Posts earned <b id="moneyVal" /> in 30 days.</span></>}>
    {/* The page leads with what needs the reader and what the posts earned -- the
        queue and the money -- read from the same endpoints the rail and ROI use.
        Until they answer, the heading just says where you are. */}
    <script dangerouslySetInnerHTML={{ __html: `
      (async function(){
        try{
          var t=await fetch('/api/metrics/trend?days=30'); if(t.ok){ var s=((await t.json()).series)||[], c=0;
            s.forEach(function(p){ c+=Number(p.revenue_cents)||0; });
            if(c>0){ document.getElementById('moneyVal').textContent=pmMoney(c);
              document.getElementById('moneyLine').hidden=false; } }
        }catch(e){}
      })();
    ` }} />
    {/* Filled from the calendar by the overview script: the next post that will go out. */}
    <div class="st-heads">
      <p class="st-brandline">Brand <b id="deskBrand">{"\u2014"}</b><button type="button" class="btn btn-sm btn-quiet" id="deskBrandSwitch">Switch</button></p>
      <p id="nextPost" class="st-next" hidden><span class="dot" /><span id="nextPostText" /></p>
      <p id="nextOcc" class="st-next" hidden><a id="nextOccLink" /> <button type="button" class="btn btn-sm" id="nextOccPlan" hidden>Draft 3 posts</button> <span id="nextOccMsg" class="pm-meta" role="status" /></p>
    </div>
  </PageHead>
  <div class="pm-stack">
    <div id="firstRunHero" class="st-hero" style="display:none">
      <h2>Paste your website</h2>
      <p>{"About 30 seconds. You review the draft before anything is saved."}</p>
      <div class="pm-row" style="max-width:520px;gap:8px">
        <input id="heroImportUrl" placeholder="https://yourbrand.com" style="flex:1;min-width:210px;margin:0" />
        <button type="button" class="btn btn-accent" id="heroImportBtn" onclick="importSite(true)">Read my site</button>
      </div>
      <p id="heroImportNote" aria-live="polite" style="font-size:12.5px;color:var(--ink-3);margin:10px 0 0;min-height:1em" />
      <p class="st-hero-alt">
        <a href="#teachCard" onclick="event.preventDefault();scrollToTeach()">{"Or set it up by hand"}</a>
        <span aria-hidden="true">{"\u00B7"}</span>
        <a id="heroDemoBtn" href="#" onclick="event.preventDefault();pmOpenSample(null)">{"Look around a sample brand"}</a>
      </p>
    </div>
    <section id="activationChecklist" class="pm-panel pm-panel-tight" style="display:none">
      <div class="pm-row" style="margin-bottom:11px">
        <strong id="actTitle" style="font-size:13.5px;letter-spacing:-.01em">Getting started</strong>
        <span class="pm-spacer" />
        <span id="actCount" class="pm-meta">0 of 5 done</span>
        <a data-act-dismiss class="pm-meta" style="cursor:pointer;color:var(--ink-3);margin-left:12px">Dismiss</a>
      </div>
      <div id="actPips" class="pm-pips" style="margin-bottom:12px" />
      <div id="actSteps" class="pm-row" style="gap:7px" />
      <p id="actNext" class="pm-note" style="margin:12px 0 0" />
    </section>
    {/* THE BRIEF. Making posts is the job, so the composer leads. Same form, same
        names and ids as before (gen(), prefillGen() and the Research deep link all
        read them); only its shape changed. The output language is the brand's own
        setting, shown here and changed where it lives. */}
    <section id="genCard" class="pm-panel st-composer" aria-label="Generate posts">
      <form onsubmit="return gen(this)">
        <div class="st-brief">
          <Shard />
          <textarea name="goal" rows={2} aria-label="Brief" placeholder="What should we post about? For example: drive foot traffic this weekend" />
        </div>
        <div class="st-cf">
          <label class="st-opt"><span>Channel</span><select name="platform"><PlatformOptions /></select></label>
          <label class="st-opt"><span>Posts</span><input type="number" name="count" value="3" min="1" max="10" /></label>
          <button type="button" class="st-opt st-lang" id="genLangBtn" title="Change it under Brand"><span>Output</span><b id="genLang">Brand language</b></button>
          <button type="submit" class="btn btn-accent st-gen" id="genBtn">
            <svg class="st-mb" viewBox={MARK_VIEWBOX} aria-hidden="true">{raw(MARK_STROKES.map((d) => `<path d="${d}"/>`).join(""))}</svg>
            <span class="lbl">Generate posts</span>
          </button>
        </div>
      </form>
    </section>
    {/* THE DESK: what needs the reader, and what the posts earned. */}
    <div class="st-over">
      <div class="st-col">
        <section class="pm-panel st-card" aria-labelledby="needsH">
          <div class="st-ch"><h2 id="needsH" tabindex={-1}>Needs you</h2><span class="n" id="needsCount" />
            <div class="end"><a class="btn btn-sm" href="/queue">Open Review</a></div></div>
          <ul class="st-list" id="needsList"><li><Skeleton rows={2} /></li></ul>
        </section>
      </div>
      <div class="st-col">
        <section class="pm-panel st-card" aria-labelledby="earnedH">
          <div class="st-ch"><h2 id="earnedH">What earned</h2><span class="n">all time</span>
            <div class="end"><a class="btn btn-sm btn-quiet" href="/dashboard">ROI</a></div></div>
          <ol class="st-led-list" id="earnedList"><li><Skeleton rows={2} /></li></ol>
          <div class="st-led-f" id="earnedFoot" hidden />
        </section>
      </div>
    </div>
    <section class="st-ideas" aria-labelledby="ideasH">
      <Shard />
      <h2 id="ideasH">Ideas from your strategy</h2>
      <div id="ideasList"><p class="st-idea-none">Loading ideas</p></div>
    </section>
    <section class="pm-panel st-card st-week" aria-labelledby="weekH">
      <div class="st-ch"><h2 id="weekH">This week</h2><span class="n" id="weekCount" />
        <div class="end st-legend" aria-hidden="true">{raw(
          [[1, "Draft"], [2, "In review"], [3, "Scheduled"], [4, "Live"]].map(([n, l]) =>
            `<span><span class="pm-steps" data-at="${n}"><span><svg><use href="#pm-sh"/></svg><svg><use href="#pm-sh"/></svg><svg><use href="#pm-sh"/></svg><svg><use href="#pm-sh"/></svg></span></span>${l}</span>`).join("")
        )}</div></div>
      <div class="st-days" id="weekDays" />
    </section>
    {/* SETUP. Brand, voice, Brain, approvals, repurpose and recurring posts: set once,
        visited rarely, so they fold away under the desk. Open for a new account. */}
    <details id="setupBox" class="st-setup">
      <summary><span class="t">Brand and automation</span><span class="d">Brand, voice, Brain, brand kit (logo and colours), approvals, repurposing and recurring posts</span></summary>
    <div class="st-grid">
      <div class="pm-stack">
        <Panel id="teachCard" title="Teach your brand" sub="Import it from your site, or write it yourself. Everything the generator says starts here.">
          <div class="pm-inset" style="margin-bottom:16px">
            <label>Import from your website</label>
            <div class="pm-row" style="gap:8px">
              <input id="importUrl" placeholder="https://yourbrand.com" style="flex:1;min-width:190px;margin:0" />
              <button type="button" class="btn" id="importBtn" onclick="importSite()">Read my site</button>
            </div>
            <p id="importNote" class="pm-note" aria-live="polite" />
          </div>
          <form onsubmit="return saveBrand(this)">
            <label for="f_name">Brand name</label>
            <input id="f_name" name="name" required />
            <label for="f_voice">Voice</label>
            <input id="f_voice" name="voice" placeholder="warm, playful, no jargon" />
            <label for="f_audience">Audience</label>
            <input id="f_audience" name="audience" placeholder="Cairo cafe-goers 20-35" />
            <label for="f_dont">Never say or do</label>
            <input id="f_dont" name="dont" placeholder="never discount below 10%" />
            <div class="pm-row" style="margin-top:14px">
              <button type="submit" class="btn btn-accent">Save brand</button>
              <small id="brandLoaded" class="pill pill-ok" style="display:none">Brand loaded</small>
            </div>
          </form>
        </Panel>
        <Panel id="repurposeCard" title="Repurpose" sub="One idea, a tailored post for every channel.">
          <label>Paste an idea or post to repurpose</label>
          <textarea id="rpSource" placeholder="e.g. Weekend sale on all coffee beans" />
          <label style="display:block;margin-top:10px">Repurpose to</label>
          <div id="rpPlatforms" class="pm-row" style="gap:14px;margin:8px 0 14px">
            {/* Checked: the connected channels, or Instagram and Facebook when none are
                (where a new business mostly posts). loadChannels() sets it from the
                account's connections; this is the nothing-connected start. */}
            {byChannelOrder(GENERATABLE_PLATFORMS).map((p) => (
              <label class="pm-row" style="gap:6px">
                <input type="checkbox" value={p} checked={p === "instagram" || p === "facebook"} />
                <span data-ch={p}>{`${platformLabel(p)} (${channelNote(p)})`}</span>
              </label>
            ))}
          </div>
          <button type="button" class="btn" id="rpBtn" onclick="repurpose()">Repurpose to selected</button>
        </Panel>
        <Panel id="recurringCard" title="Recurring content" sub={"Set it once \u2014 it drafts on a schedule and the drafts wait in your review list."}>
          <div class="pm-row" style="align-items:flex-end;gap:10px;margin-bottom:14px">
            <div>
              <label>Platform</label>
              <select id="recPlatform" style="width:auto;margin:0">
                <PlatformOptions />
              </select>
            </div>
            <div style="flex:1;min-width:170px">
              <label>Goal</label>
              <input id="recGoal" placeholder="weekly promo" style="margin:0" />
            </div>
            <div>
              <label>How many</label>
              <input type="number" id="recCount" value="3" min="1" max="10" style="width:76px;margin:0" />
            </div>
            <div>
              <label>Cadence</label>
              <select id="recCadence" style="width:auto;margin:0">
                <option value="weekly">weekly</option>
                <option value="daily">daily</option>
              </select>
            </div>
            <button type="button" class="btn" id="recBtn" onclick="addRecurring()">Schedule</button>
          </div>
          <div id="recurringList"><Skeleton rows={2} /></div>
        </Panel>
      </div>
      <div class="st-rail">
        <Panel title="Brand" sub="Switch the brand everything on this page is about.">
          <h3 id="activeBrandName" style="font-size:20px;letter-spacing:-.024em;margin:2px 0 12px">{"\u2014"}</h3>
          <div class="pm-row">
            <select id="brandSwitcher" onchange="switchBrand(this)" style="flex:1;min-width:150px;margin:0" />
          <select id="brandLanguage" onchange="setLanguage(this)" title="The language this brand's posts are written in" style="width:auto;margin:0">
            <option value="en">English</option>
            <option value="ar-eg">{"Arabic \u2014 Egyptian"}</option>
            <option value="ar-sa">{"Arabic \u2014 Saudi / Gulf"}</option>
            <option value="ar-msa">{"Arabic \u2014 Modern Standard"}</option>
            <option value="bilingual">Arabic + English</option>
          </select>
            <button type="button" class="btn" onclick="newBrand()">{"\uFF0B New brand"}</button>
          </div>
        </Panel>
        <Panel title="Brand Brain" sub="Everything your marketing knows about this brand.">
          <div id="facts"><Skeleton rows={2} /></div>
          <hr class="pm-rule" />
          <div class="pm-row" style="align-items:flex-end;gap:8px">
            <div>
              <label>Kind</label>
              <select id="factKind" style="width:auto;margin:0">
                <option value="voice">voice</option>
                <option value="audience">audience</option>
                <option value="offer">offer</option>
                <option value="do">do</option>
                <option value="dont">dont</option>
                <option value="sample">sample</option>
              </select>
            </div>
            <div style="flex:1;min-width:140px">
              <label>Content</label>
              <input id="factContent" placeholder="add something to the brain" style="margin:0" />
            </div>
            <button type="button" class="btn" onclick="addFact()">Add</button>
          </div>
        </Panel>
        {/* The brand kit: used by branded images and the reel maker. */}
        <Panel id="kitCard" title="Brand kit" sub="Logo, colours and headline font for branded images, carousels and reels.">
          <div class="pm-row" style="gap:10px;align-items:center;margin-bottom:10px">
            <img id="kitLogo" alt="Brand logo" hidden style="height:44px;max-width:140px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:var(--r-inner);padding:4px" />
            <input type="file" id="kitLogoFile" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadLogo(this)" />
            <button type="button" class="btn btn-sm" onclick="document.getElementById('kitLogoFile').click()">Upload logo</button>
            <button type="button" class="btn btn-sm btn-quiet" id="kitLogoDel" hidden onclick="removeLogo()">Remove</button>
          </div>
          <p class="pm-meta" style="margin:0 0 10px">PNG, JPEG or WebP, up to 2 MB. A logo on a clear background looks best.</p>
          <div class="pm-row" style="gap:10px;align-items:flex-end;flex-wrap:wrap">
            <div><label for="kitPrimary">Primary</label><input type="color" id="kitPrimary" value="#0071E3" style="width:56px;height:36px;padding:2px;margin:0" /></div>
            <div><label for="kitAccent">Accent</label><input type="color" id="kitAccent" value="#FFFFFF" style="width:56px;height:36px;padding:2px;margin:0" /></div>
            <div style="flex:1;min-width:150px">
              <label for="kitFont">Headline font</label>
              <select id="kitFont" style="margin:0">
                <option value="onest">Onest (modern sans)</option>
                <option value="alexandria">Alexandria (Arabic first)</option>
                <option value="serif">Classic serif</option>
              </select>
            </div>
            <button type="button" class="btn btn-sm btn-accent" onclick="saveKit()">Save kit</button>
          </div>
        </Panel>
        <Panel title="Approvals" sub="Who signs off before a post goes out.">
          {/* The rules are set in one place, Settings. This only says what they are. */}
          <p id="approvalState" class="pm-note" style="margin:0 0 10px" />
          <a class="btn btn-sm" href="/settings#s-approvals">Approval rules in Settings</a>
        </Panel>
      </div>
    </div>
    </details>
    <Panel id="allPosts" title="All posts" sub="Everything this brand has made. Filter it, act on it, take it with you." actions={<>
      <input type="file" id="csvFile" accept=".csv,text/csv" style="display:none" onchange="importCsv(this)" />
      <button type="button" class="btn btn-sm" onclick="document.getElementById('csvFile').click()" title="Columns: platform, body, goal. Everything imports as a draft.">Import CSV</button>
      <a class="btn btn-sm" href="/api/studio/export">Export approved as CSV</a>
    </>}>
      <div class="pm-row" style="align-items:flex-end;gap:10px;margin-bottom:12px">
        <div>
          <label>Status</label>
          <select id="fltStatus" onchange="render()" style="width:auto;margin:0">
            <option value="all">All statuses</option>
            {["draft", "pending_review", "approved", "rejected", "ready", "scheduled", "published", "failed"].map((st) => <option value={st}>{statusLabel(st)}</option>)}
          </select>
        </div>
        <div>
          <label>Platform</label>
          <select id="fltPlatform" onchange="render()" style="width:auto;margin:0">
            <option value="all">All platforms</option>
            <PlatformOptions plain />
          </select>
        </div>
        <div style="flex:1;min-width:160px">
          <label>Search</label>
          <input id="fltSearch" placeholder="search post text" oninput="render()" style="margin:0" />
        </div>
      </div>
      <div id="bulkBar" class="pm-inset" style="display:none;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
        <label class="pm-row" style="gap:7px;color:var(--ink)">
          <input type="checkbox" id="selectAll" onchange="toggleAll(this)" />
          {"Select all (filtered)"}
        </label>
        <span id="selCount" class="pm-meta" />
        <span class="pm-spacer" />
        <button type="button" class="btn btn-sm" id="bulkApprove" onclick="bulk('approve')" style="display:none">Approve selected</button>
        <button type="button" class="btn btn-sm" id="bulkReject" onclick="bulk('reject')" style="display:none">Reject selected</button>
        <button type="button" class="btn btn-sm" onclick="openSpread()" title="Place the selected posts on your best posting times across a date range">Schedule across dates</button>
        <button type="button" class="btn btn-sm btn-danger" onclick="bulk('delete')">Delete selected</button>
        <div id="spreadBox" style="display:none;flex-basis:100%;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-top:6px">
          <label style="margin:0">From <input type="date" id="spFrom" style="width:auto;margin:0" /></label>
          <label style="margin:0">To <input type="date" id="spTo" style="width:auto;margin:0" /></label>
          <button type="button" class="btn btn-sm btn-accent" onclick="spreadSchedule(this)">Schedule</button>
          <span id="spHint" class="pm-meta" style="flex-basis:100%" />
        </div>
      </div>
      <div id="posts"><Skeleton rows={3} /></div>
    </Panel>
  </div>
  {/* Hand-posting: channels mrkd cannot post to (Instagram, TikTok, LinkedIn, ...). */}
  <dialog id="hoDlg" class="pm-dlg" aria-labelledby="hoTitle">
    <h2 id="hoTitle">Post it yourself</h2>
    <p class="pm-meta" id="hoLead" style="margin:0 0 12px">Copy the words, post them, then tell mrkd so the results count.</p>
    <label for="hoText">The post, ready to go</label>
    <textarea id="hoText" dir="auto" readonly />
    <div class="pm-row" style="gap:8px;margin:8px 0 4px;flex-wrap:wrap">
      <button type="button" class="btn btn-sm" id="hoCopy">Copy text</button>
      <button type="button" class="btn btn-sm btn-accent" id="hoShare" hidden>Share to the app</button>
      <a class="btn btn-sm" id="hoMedia" download hidden>Download image</a>
      <a class="btn btn-sm" id="hoOpen" target="_blank" rel="noopener noreferrer" hidden>Open</a>
      <span class="pm-meta" id="hoCopied" role="status" />
    </div>
    <div id="hoPreview" />
    <div id="hoSlides" hidden />
    <label for="hoUrl" style="margin-top:12px">Link to the live post (optional)</label>
    <input type="url" id="hoUrl" placeholder="https://" />
    <p class="pm-meta" id="hoErr" role="alert" style="color:var(--bad)" />
    <div class="pm-row" style="gap:8px;justify-content:flex-end;margin-top:8px">
      <button type="button" class="btn btn-sm btn-quiet" id="hoCancel">Not yet</button>
      <button type="button" class="btn btn-sm btn-accent" id="hoDone">I posted it</button>
    </div>
  </dialog>
  {/* The free reel maker (src/ui/reel.ts): drawn and encoded on this device. */}
  <dialog id="reelDlg" class="pm-dlg pm-reel" aria-labelledby="reelTitle">
    <h2 id="reelTitle">Make a reel</h2>
    <p class="pm-meta" style="margin:0 0 12px">A 9:16 video from this post&#39;s image and words, made on this device. Free.</p>
    <div class="pm-reel-grid">
      <canvas id="reelCanvas" width="1080" height="1920" role="img" aria-label="Reel preview" />
      <div>
        <fieldset class="pm-reel-styles">
          <legend>Style</legend>
          <label><input type="radio" name="reelStyle" value="clean" checked /> Clean <span class="pm-meta">slow zoom, captions rise in</span></label>
          <label><input type="radio" name="reelStyle" value="bold" /> Bold <span class="pm-meta">big words, one at a time</span></label>
          <label><input type="radio" name="reelStyle" value="brand" /> Brand <span class="pm-meta">whole image, brand-colour lower third</span></label>
        </fieldset>
        <label for="reelDur">Length <output id="reelDurOut" for="reelDur">10 s</output></label>
        <input type="range" id="reelDur" min="8" max="15" step="1" value="10" />
        <label for="reelLines">Captions, one per line (up to 4)</label>
        <textarea id="reelLines" dir="auto" rows={4} />
        <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="reelBrand" checked style="width:auto;margin:0" /> Show the brand (logo or name)</label>
        <label style="display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:8px"><input type="checkbox" id="reelVoice" style="width:auto;margin:0" /> <span style="white-space:nowrap">Voice-over</span> <span class="pm-meta">reads the captions aloud; 1 AI generation</span></label>
        <p class="pm-meta" id="reelVoiceNote" hidden style="margin:4px 0 0">Voice-over is English-only for now.</p>
        <p class="pm-meta" style="margin:6px 0 0">No music. Add it in Instagram or TikTok when you post. Text stays clear of the app&#39;s buttons.</p>
        <p class="pm-meta" id="reelFormat" style="margin:6px 0 0" />
      </div>
    </div>
    <div id="reelProg" hidden style="margin-top:10px"><progress id="reelBar" max="1" value="0" style="width:100%" /><span class="pm-meta" id="reelStatus" role="status" /></div>
    <p class="pm-meta" id="reelErr" role="alert" style="color:var(--bad)" />
    <div class="pm-row" style="gap:8px;justify-content:flex-end;margin-top:8px">
      <button type="button" class="btn btn-sm btn-quiet" id="reelCancel">Close</button>
      <button type="button" class="btn btn-sm btn-accent" id="reelGo">Make reel</button>
    </div>
  </dialog>
  {/* The free carousel maker (src/ui/carousel.ts): the model writes the slides, this device draws them. */}
  <dialog id="carDlg" class="pm-dlg pm-car" aria-labelledby="carTitle">
    <h2 id="carTitle">Make a carousel</h2>
    <p class="pm-meta" style="margin:0 0 12px">Slides for Instagram, and a PDF for a LinkedIn document post, drawn on this device. Writing the slides uses one AI generation.</p>
    <p class="pm-note" id="carStale" role="status" hidden style="margin:0 0 12px">The post changed after these slides were made — review them.</p>
    <div class="pm-car-grid">
      <div>
        <canvas id="carCanvas" width="1080" height="1350" role="img" aria-label="Slide preview" />
        <div class="pm-car-nav">
          <button type="button" class="btn btn-sm btn-quiet" id="carPrev" aria-label="Previous slide">&lsaquo;</button>
          <span class="pm-meta" id="carPos" aria-live="polite" />
          <button type="button" class="btn btn-sm btn-quiet" id="carNext" aria-label="Next slide">&rsaquo;</button>
        </div>
      </div>
      <div>
        <fieldset class="pm-reel-styles">
          <legend>Style</legend>
          <label><input type="radio" name="carStyle" value="cobalt" checked /> <span id="carStyle1">Cobalt</span> <span class="pm-meta" id="carStyle1Note">white on brand blue</span></label>
          <label><input type="radio" name="carStyle" value="light" /> Light <span class="pm-meta">dark words on paper white</span></label>
          <label><input type="radio" name="carStyle" value="dark" /> Dark <span class="pm-meta">white on near-black</span></label>
        </fieldset>
        <p class="pm-meta" style="margin:0 0 6px">The cover uses the post&#39;s image when it has one. Clear a heading to leave that slide out.</p>
        <div id="carSlides" class="pm-car-slides" />
        <button type="button" class="btn btn-sm btn-quiet" id="carPlan" title="Uses one AI generation">Write slides</button>
      </div>
    </div>
    <p class="pm-meta" id="carStatus" role="status" style="margin:8px 0 0" />
    <p class="pm-meta" id="carErr" role="alert" style="color:var(--bad)" />
    <div class="pm-row" style="gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap">
      <button type="button" class="btn btn-sm btn-quiet" id="carCancel">Close</button>
      <button type="button" class="btn btn-sm" id="carOne">Download this slide</button>
      <button type="button" class="btn btn-sm" id="carPdf">Download PDF</button>
      <button type="button" class="btn btn-sm btn-accent" id="carGo">Save to post</button>
    </div>
  </dialog>
  {/* Branded images (src/ui/branded.ts): the plain AI image, a headline, the brand kit. */}
  <dialog id="biDlg" class="pm-dlg pm-reel pm-bi" aria-labelledby="biTitle">
    <h2 id="biTitle">Branded image</h2>
    <p class="pm-meta" style="margin:0 0 12px">Your headline, logo and colours on this post&#39;s image, made on this device. The plain image is kept.</p>
    <p class="pm-meta" id="biNoKit" hidden style="margin:0 0 12px">No brand kit yet: house colours are used. <a href="#kitCard" onclick="return openKit()">Add your logo and colours</a>.</p>
    <div class="pm-reel-grid">
      <canvas id="biCanvas" width="1080" height="1350" role="img" aria-label="Branded image preview" />
      <div>
        <label for="biHeadline">Headline (3 to 8 words)</label>
        <div class="pm-row" style="gap:8px;align-items:center">
          <input id="biHeadline" dir="auto" maxlength={80} style="flex:1;margin:0" />
          <button type="button" class="btn btn-sm" id="biAi" title="Uses 1 AI generation">Write a headline</button>
        </div>
        <span class="pm-meta" id="biStatus" role="status" />
        <fieldset class="pm-reel-styles" style="margin-top:10px">
          <legend>Layout</legend>
          <label><input type="radio" name="biTpl" value="band" checked /> Bottom band <span class="pm-meta">brand colour under the words</span></label>
          <label><input type="radio" name="biTpl" value="tag" /> Corner tag <span class="pm-meta">small tag, thin frame</span></label>
          <label><input type="radio" name="biTpl" value="overlay" /> Full overlay <span class="pm-meta">big words on a dark fade</span></label>
        </fieldset>
        <fieldset class="pm-reel-styles">
          <legend>Size</legend>
          <label><input type="radio" name="biSize" value="1350" checked /> 1080 × 1350 <span class="pm-meta">feed, 4:5</span></label>
          <label><input type="radio" name="biSize" value="1080" /> 1080 × 1080 <span class="pm-meta">square</span></label>
        </fieldset>
      </div>
    </div>
    <p class="pm-meta" id="biErr" role="alert" style="color:var(--bad)" />
    <div class="pm-row" style="gap:8px;justify-content:flex-end;margin-top:8px">
      <button type="button" class="btn btn-sm btn-quiet" id="biCancel">Close</button>
      <button type="button" class="btn btn-sm btn-accent" id="biGo">Save to post</button>
    </div>
  </dialog>
  <Footer compact />
  <script dangerouslySetInnerHTML={{ __html: `
      // esc(): the shared FULL escaper (& < > " ') from src/ui/design.tsx, injected
      // once in <head>. Rows here are drawn client-side, so it is the whole defence.
      var activeBrandId=null;
      // keepPicks: after a logo change, keep colour/font picks the user has not saved yet.
      async function loadBrands(keepPicks){
        const [lr,ar]=await Promise.all([fetch('/api/brand/list'),fetch('/api/brand')]);
        if(!lr.ok||!ar.ok) return;
        const {brands}=await lr.json(); const {brand}=await ar.json();
        activeBrandId=brand?brand.id:null;
        __brandsById={}; (brands||[]).forEach(function(b){ __brandsById[b.id]=b; }); showKit(brand,keepPicks);
        var langSel=document.getElementById('brandLanguage');
        if(langSel){ langSel.value=(brand&&brand.language)||'en'; langSel.disabled=!brand; }
        document.getElementById('activeBrandName').textContent=brand?brand.name:'No brand yet';
        const sel=document.getElementById('brandSwitcher');
        sel.innerHTML=(brands||[]).map(b=>
          '<option value="'+esc(b.id)+'"'+(activeBrandId===b.id?' selected':'')+'>'+esc(b.name)+'</option>').join('');
      }
      // The brand kit, per brand: the posts list spans brands, so each post uses its own brand's kit.
      var __brandsById={};
      function kitFor(p){ var b=p&&__brandsById[p.brand_id]; return b?{primary:b.kit_primary,accent:b.kit_accent,font:b.kit_font,logo_key:b.kit_logo_key}:null; }
      function showKit(b,keepPicks){
        var img=document.getElementById('kitLogo'); if(!img) return;
        img.hidden=!(b&&b.kit_logo_key); if(!img.hidden) img.src='/media/'+encodeURIComponent(b.kit_logo_key);
        document.getElementById('kitLogoDel').hidden=img.hidden;
        if(keepPicks) return;
        document.getElementById('kitPrimary').value=(b&&b.kit_primary)||'#0071E3';
        document.getElementById('kitAccent').value=(b&&b.kit_accent)||'#FFFFFF';
        document.getElementById('kitFont').value=(b&&b.kit_font)||'onest';
      }
      async function saveKit(){
        if(!activeBrandId){ pmToast('Create a brand first'); return; }
        const kit={primary:document.getElementById('kitPrimary').value,accent:document.getElementById('kitAccent').value,font:document.getElementById('kitFont').value};
        const r=await fetch('/api/brand/'+encodeURIComponent(activeBrandId)+'/kit',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(kit)});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not save the brand kit'); return; }
        pmToast('Brand kit saved','ok'); loadBrands();
      }
      async function uploadLogo(input){
        var f=input.files&&input.files[0]; input.value=''; if(!f) return;
        if(!activeBrandId){ pmToast('Create a brand first'); return; }
        if(f.size>2*1024*1024){ pmToast('The logo is over 2 MB. Use a smaller file.'); return; }
        const r=await fetch('/api/brand/'+encodeURIComponent(activeBrandId)+'/logo',{method:'POST',headers:{'content-type':f.type||'application/octet-stream'},body:f});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not upload the logo'); return; }
        pmToast('Logo saved','ok'); loadBrands(true);
      }
      async function removeLogo(){
        if(!activeBrandId) return;
        const r=await fetch('/api/brand/'+encodeURIComponent(activeBrandId)+'/logo',{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not remove the logo'); return; }
        loadBrands(true);
      }
      async function setLanguage(el){
        if(!activeBrandId) return;
        const r=await fetch('/api/brand/'+encodeURIComponent(activeBrandId),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({language:el.value})});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not save the language'); }
      }
      async function switchBrand(el){
        const brandId=el.value; if(!brandId) return;
        const r=await fetch('/api/brand/active',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brandId})});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not switch brand'); el.value=activeBrandId||''; return; }
        location.reload();
      }
      async function newBrand(){
        const name=window.prompt('New brand name'); if(!name) return;
        const r=await fetch('/api/brand',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name})});
        if(!r.ok){pmToast((await r.json().catch(function(){return {};})).error||'Could not add the brand');return;}
        location.reload();
      }
      async function loadFacts(){
        // A placeholder that never resolves is its own kind of lie, so a failed read
        // replaces it with a sentence rather than leaving the skeleton breathing.
        const r=await fetch('/api/brand');
        if(!r.ok){ document.getElementById('facts').innerHTML='<p class="pm-note">Could not load the brain \u2014 refresh to try again.</p>'; return; }
        const {brand,facts}=await r.json(); activeBrandId=brand?brand.id:activeBrandId;
        // data-* + the delegated listener below, never an id spliced into an inline
        // onclick: there the value passes through TWO decoders (HTML attribute parser,
        // then JS parser), so an escaped quote decodes back into a real one.
        document.getElementById('facts').innerHTML=(facts||[]).map(f=>
          '<div class="st-fact">'
          +'<span class="st-kind">'+esc(f.kind)+'</span>'
          +'<input id="fc_'+esc(f.id)+'" style="flex:1;min-width:140px;margin:0" value="'+esc(f.content)+'">'
          +'<button type="button" class="btn btn-sm" data-fact-act="save" data-fact-id="'+esc(f.id)+'">Save</button>'
          +'<button type="button" class="btn btn-sm btn-danger" data-fact-act="del" data-fact-id="'+esc(f.id)+'">Delete</button>'
          +'</div>').join('') || '<p class="pm-note">No facts yet \u2014 add one below.</p>';
      }
      document.getElementById('facts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-fact-act]'):null;
        if(!b) return;
        if(b.dataset.factAct==='save') saveFact(b.dataset.factId);
        else deleteFact(b.dataset.factId);
      });
      async function saveFact(id){
        const content=document.getElementById('fc_'+id).value;
        const r=await fetch('/api/brand/facts/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({content})});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not save'); return; }
        await loadFacts();
      }
      async function deleteFact(id){
        const r=await fetch('/api/brand/facts/'+id,{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not delete'); return; }
        await loadFacts();
      }
      async function addFact(){
        if(!activeBrandId){pmToast('Create a brand first');return;}
        const kind=document.getElementById('factKind').value;
        const content=document.getElementById('factContent').value;
        if(!content) return;
        const r=await fetch('/api/brand/'+activeBrandId+'/facts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,content})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        document.getElementById('factContent').value='';
        await loadFacts();
      }
      async function saveBrand(f){ event.preventDefault();
        const d=Object.fromEntries(new FormData(f).entries());
        // A loaded brand is edited in place; only a first brand is created.
        var r;
        if(activeBrandId){
          r=await fetch('/api/brand/'+encodeURIComponent(activeBrandId),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        } else {
          d.donts=d.dont?[d.dont]:[]; delete d.dont;
          r=await fetch('/api/brand',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
        }
        // The first brand ends first-run: reload into the working studio.
        if(r.ok&&document.body.classList.contains('st-first')){ location.reload(); return false; }
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not save the brand'); return false; }
        pmToast('Brand saved','ok'); loadBrands(); loadFacts(); return false; }
      function openSetup(el){ var d=el&&el.closest&&el.closest('details.st-setup'); if(d) d.open=true; }
      function openKit(){ var d=document.getElementById('biDlg'); if(d&&d.open&&d.close) d.close(); var el=document.getElementById('kitCard'); if(el){ openSetup(el); el.scrollIntoView({behavior:'smooth'}); } return false; }
      function scrollToTeach(){ document.body.classList.add('st-manual'); var el=document.getElementById('teachCard'); if(el){ openSetup(el); el.scrollIntoView({behavior:'smooth'}); } }
      async function importSite(fromHero){
        var urlEl=fromHero?document.getElementById('heroImportUrl'):document.getElementById('importUrl');
        var btn=fromHero?document.getElementById('heroImportBtn'):document.getElementById('importBtn');
        var note=fromHero?document.getElementById('heroImportNote'):document.getElementById('importNote');
        const url=urlEl.value.trim();
        if(!url){pmToast('Paste your website URL first');return;}
        const label=btn.textContent;
        btn.disabled=true; btn.textContent='Reading\u2026'; note.textContent='Reading your site \u2014 this can take 10-20s\u2026';
        try{
          const r=await fetch('/api/brand/import',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});
          const j=await r.json();
          if(!r.ok){note.textContent=''; pmToast(j.error||'Could not read that site'); return;}
          const p=j.proposal||{};
          if(p.name) document.getElementById('f_name').value=p.name;
          if(p.voice) document.getElementById('f_voice').value=p.voice;
          if(p.audience) document.getElementById('f_audience').value=p.audience;
          if(p.donts&&p.donts.length){ const dont=document.querySelector('[name="dont"]'); if(dont) dont.value=p.donts.join('; '); }
          note.textContent='Draft from your site \u2014 review & edit, then Save brand.';
          if(fromHero){ scrollToTeach(); document.getElementById('importNote').textContent='Draft from your site \u2014 review & edit, then Save brand.'; }
        }catch(e){ note.textContent=''; pmToast('Could not read that site'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      // Each activation step deep-links to where it actually gets done. The map is a
      // CLIENT constant keyed by the step's stable key \u2014 never a value spliced from the
      // API \u2014 so a target can never carry injected markup.
      var ACT_TARGET={brand:'#teachCard',facts:'#teachCard',generate:'#genCard',publish:'/queue',results:'/settings#s-attribution'};
      // Guided once, not nagged forever: a dismissal is remembered per browser so a
      // power user who closed the checklist doesn't see it every visit.
      function actDismissed(){ try{ return localStorage.getItem('pushOnboardDone')==='1'; }catch(e){ return false; } }
      async function loadActivation(){
        try{
          const r=await fetch('/api/studio/activation'); if(!r.ok) return;
          const {steps,complete,total}=await r.json();
          // FIRST-RUN vs RETURNING. The big import hero exists to do one thing \u2014 learn a
          // brand from a URL \u2014 so it yields the moment a brand exists; a returning user
          // with a brand lands straight in the working studio.
          var brandDone=(steps.find(function(s){return s.key==='brand';})||{}).done;
          document.getElementById('firstRunHero').style.display=brandDone?'none':'block';
          // A brand-new account has nothing to review, nothing earned and no brand to
          // write for: the page says what to do first and shows only that.
          document.body.classList.toggle('st-first', !brandDone);
          if(!brandDone){
            document.getElementById('needLine').textContent='Start with your brand.';
            var ml=document.getElementById('moneyLine'); ml.hidden=false;
            ml.textContent='mrkd reads your website and drafts your voice and audience.';
          }
          // The checklist retires once the account is activated (every step done) OR the
          // user dismissed it \u2014 otherwise it keeps carrying them to the next step.
          var wrap=document.getElementById('activationChecklist');
          var allDone=(complete>=total);
          wrap.style.display=(!brandDone||allDone||actDismissed())?'none':'block';
          document.getElementById('actCount').textContent=complete+' of '+total+' done';
          document.getElementById('actPips').innerHTML=steps.map(function(s){
            return '<span class="pm-pip'+(s.done?' on':'')+'"></span>';
          }).join('');
          // State in FORM as well as colour: the glyph changes, not just the hue, so
          // "done" survives greyscale and colour-blindness. Each chip is a button that
          // deep-links via data-act-go (delegated below), never an inline handler with a
          // spliced value.
          document.getElementById('actSteps').innerHTML=steps.map(function(s){
            var tgt=ACT_TARGET[s.key]||'#teachCard';
            return '<button type="button" class="st-chip'+(s.done?' done':'')+'" data-act-go="'+esc(tgt)+'">'
              +(s.done?'<span aria-hidden="true">\u2713</span>':'')+esc(s.label)+(s.done?'<span class="sr-only"> (done)</span>':'')+'</button>';
          }).join('');
          // The single next thing to do, foregrounded and deep-linked. This is what keeps
          // a taught-but-not-yet-generated account pointed at "Generate posts".
          var next=steps.find(function(s){return !s.done;});
          var nudge=document.getElementById('actNext');
          if(next){
            var ntgt=ACT_TARGET[next.key]||'#teachCard';
            nudge.innerHTML='<strong style="color:var(--ink-2);font-weight:600">Next:</strong> '
              +'<a data-act-go="'+esc(ntgt)+'" style="color:var(--accent-ink);font-weight:600;cursor:pointer">'
              +esc(next.label)+'</a>';
          } else { nudge.textContent=''; }
        }catch(e){}
      }
      // One delegated listener for the whole checklist: dismiss, or follow a step's
      // deep-link (in-page scroll for a #target, navigation otherwise).
      document.getElementById('activationChecklist').addEventListener('click',function(ev){
        var t=ev.target&&ev.target.closest?ev.target.closest('[data-act-go],[data-act-dismiss]'):null;
        if(!t) return;
        if(t.hasAttribute('data-act-dismiss')){
          try{ localStorage.setItem('pushOnboardDone','1'); }catch(e){}
          document.getElementById('activationChecklist').style.display='none';
          return;
        }
        var go=t.getAttribute('data-act-go'); if(!go) return;
        if(go.charAt(0)==='#'){ var el=document.querySelector(go); if(el){ openSetup(el); el.scrollIntoView({behavior:'smooth'}); } }
        else location.href=go;
      });
      async function prefillBrand(){ const r=await fetch('/api/brand'); if(!r.ok) return;
        const {brand,facts}=await r.json(); if(!brand) return;
        document.getElementById('f_name').value=brand.name||'';
        const first=(k)=>{const m=(facts||[]).find(x=>x.kind===k);return m?m.content:'';};
        document.getElementById('f_voice').value=first('voice');
        document.getElementById('f_audience').value=first('audience');
        document.getElementById('f_dont').value=first('dont');
        document.getElementById('brandLoaded').style.display='inline'; }
      async function loadApproval(){ const r=await fetch('/api/settings'); if(!r.ok) return;
        const s=await r.json(); var n=s.approvals_required||1;
        document.getElementById('approvalState').textContent=s.social_requires_approval
          ? 'Posts need '+(n===2?'two approvals':'one approval')+' before they go out.'
          : 'Posts can go out without approval.'; }
      async function gen(f){ event.preventDefault();
        // The label lives in its own span so the m in the button survives; while
        // posts are written the m builds itself (the .busy animation in the page CSS).
        const btn=document.getElementById('genBtn'); const lbl=btn.querySelector('.lbl')||btn; const label=lbl.textContent;
        btn.disabled=true; btn.classList.add('busy'); lbl.textContent='Writing posts\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries()); d.count=Number(d.count);
          const r=await fetch('/api/studio/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          if(!r.ok){pmToast((await r.json()).error);return false;} await load();
          // New drafts land in the list below, not here: take the reader to them.
          var pl=document.getElementById('posts'); if(pl) pl.scrollIntoView({block:'start'});
          if(typeof loadStudioWeek==='function') loadStudioWeek();
          return false;
        } finally { btn.disabled=false; btn.classList.remove('busy'); lbl.textContent=label; } }
      var __posts=[];
      // Has the posts fetch actually ANSWERED? An empty list and an unanswered fetch
      // look identical in __posts, and they mean opposite things to the reader.
      var __postsLoaded=false;
      // Review decisions (approve/reject, single and bulk) need approver+. Default to
      // false so the controls are never flashed to someone who cannot use them; the
      // API is the real gate either way \u2014 this only stops offering a guaranteed 403.
      // Whether a person posts it comes with each post (needs_hand, from needsHand in
      // src/publish/connector.ts): LinkedIn is by hand only while it is not signed in.
      // Where a published post lives, read off the id its platform gave back:
      // a web link (Mastodon, or one pasted after posting by hand), a Bluesky
      // at:// record, or a LinkedIn share URN. Only http(s) ever becomes a link.
      function liveUrl(p){
        var id=String(p.external_id||'');
        var m=/^at:\\/\\/([^/]+)\\/app\\.bsky\\.feed\\.post\\/([^/]+)$/.exec(id);
        if(m) return 'https://bsky.app/profile/'+encodeURIComponent(m[1])+'/post/'+encodeURIComponent(m[2]);
        if(/^urn:li:(share|ugcPost|activity):\\d+$/.test(id)) return 'https://www.linkedin.com/feed/update/'+id+'/';
        // A Page post mrkd published: "<page>_<post>", whose permalink is facebook.com/<id>.
        if(p.platform==='facebook'&&/^\\d+_\\d+$/.test(id)) return 'https://www.facebook.com/'+id;
        try{ var u=new URL(id); return u.protocol==='https:'||u.protocol==='http:'?u.href:null; }catch(e){ return null; }
      }
      // "Who posts it", on posts a person publishes by hand. Approvers choose.
      function assignHtml(p){
        if(!__canReview||!p.needs_hand||p.status==='published'||!__posters.length) return '';
        var opts='<option value="">Any approver</option>'+__posters.map(function(m){
          return '<option value="'+esc(m.id)+'"'+(m.id===p.assignee_id?' selected':'')+'>'+esc(String(m.email).split('@')[0])+'</option>'; }).join('');
        return '<label class="pm-meta" style="margin:0;display:inline-flex;gap:6px;align-items:center">Who posts it'
          +'<select data-assign="'+esc(p.id)+'" style="width:auto;margin:0;padding:4px 8px;font-size:13px">'+opts+'</select></label>';
      }
      document.getElementById('posts').addEventListener('change',async function(ev){
        var s=ev.target; if(!s||!s.dataset||!s.dataset.assign) return;
        var id=s.dataset.assign;
        var r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/assignee',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({userId:s.value||null})});
        if(!r.ok){ var j=await r.json().catch(function(){return {};}); pmToast(j.error||'Could not change who posts it'); await load(); return; }
        var p=__posts.find(function(x){ return x.id===id; }); if(p) p.assignee_id=s.value||null;
        render();
      });
      function liveLink(p){
        if(p.status!=='published') return '';
        var u=liveUrl(p); if(!u) return '';
        return ' <a class="pm-meta" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">View post</a>';
      }
      // Channels mrkd posts to itself. MUST MATCH IMPLEMENTED_PLATFORMS (same test).
      var __autoPost=['telegram','discord','slack','bluesky','mastodon','linkedin','facebook','instagram'];
      var __canReview=false;
      // Submitting for review is an authoring action the API gates at editor+.
      var __canEdit=false;
      // Who I am, for "is this comment mine?". Compared by EMAIL because that is what
      // the comments API returns as the author (resolved server-side from this
      // tenant's own member list). Offering a Delete the API would 403 is the only
      // thing this affects \u2014 the route re-checks authorship on every call.
      var __meEmail='';
      var __isAdmin=false;
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __canReview=['approver','admin','owner'].indexOf(a.role)>=0;
          __canEdit=['editor','approver','admin','owner'].indexOf(a.role)>=0;
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          __meEmail=a.email||''; __meIdKnown=a.userId||'';
          document.getElementById('bulkApprove').style.display=__canReview?'':'none';
          document.getElementById('bulkReject').style.display=__canReview?'':'none';
          // The Audit tab lives in the shared toolbar now, so its admin+ reveal lives
          // with it (loadNavRole in src/ui/design.tsx) \u2014 one owner, and it behaves the
          // same on every page that renders the toolbar rather than only on this one.
          // A viewer (and everyone in the sample workspace) reads; the composer says so
          // instead of offering a Generate that the API would refuse.
          if(!__canEdit){
            var gb=document.getElementById('genBtn'); if(gb){ gb.disabled=true; gb.title='Viewers can read, not create'; }
            var gt=document.querySelector('#genCard textarea[name=goal]'); if(gt){ gt.disabled=true; gt.placeholder=a.sample?'This is a sample. Open your own account to create posts.':'Your role can read posts, not create them.'; }
            var sw=document.getElementById('deskBrandSwitch'); if(sw) sw.style.display='none';
          }
          render();
        }catch(e){}
      }
      // reviewer/submitter ids -> emails, so provenance reads "Approved by ameer@\u2026"
      // rather than a raw uuid. Viewer+ can read the member list, and a 403/absent
      // member simply leaves the id unresolved rather than breaking the row.
      // Prototype-free: a lookup keyed by an id must never resolve to Object.prototype
      // members ("constructor", "toString") for an id that simply is not in the map.
      var __emailById=Object.create(null);
      // Who can be handed a post to publish by hand: editors and above.
      var __posters=[];
      var __meIdKnown='';
      function meId(){ if(__meIdKnown) return __meIdKnown; for(var k in __emailById){ if(__emailById[k]===__meEmail) return k; } return ''; }
      window.__meId=meId;
      async function loadMemberEmails(){
        try{
          const r=await fetch('/api/team'); if(!r.ok) return;
          const {members}=await r.json();
          (members||[]).forEach(function(m){ __emailById[m.id]=m.email; });
          __posters=(members||[]).filter(function(m){ return ['editor','approver','admin','owner'].indexOf(m.role)>=0; });
          render();
        }catch(e){}
      }
      function whenLabel(ms){
        if(!ms) return '';
        try{ return new Date(ms).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // One compact line, only when the post actually carries a RECORDED VERDICT.
      //
      // The verb comes from review_decision (migration 0021), NEVER from the current
      // status. Inferring it from status was wrong the moment the post moved on: a
      // resubmitted post rendered its REJECTION note as approval commentary
      // ("Approved by alice@\u2026 \xB7 off brand, too salesy") to the very person deciding
      // whether to re-review it, and a rejected\u2192ready post showed no provenance at
      // all despite carrying a reviewer, a timestamp and a note.
      //
      // NULL renders NOTHING. It is a legitimate value on every never-reviewed post
      // and on every row written before 0021, and it means exactly "no recorded
      // decision" \u2014 guessing a verdict for it would reintroduce the bug the column
      // exists to kill. Note the guard is on the DECISION, not on reviewed_at.
      function provenance(p){
        if(p.review_decision!=='approved'&&p.review_decision!=='rejected') return '';
        var who=__emailById[p.reviewed_by]||'a reviewer';
        var verb=(p.review_decision==='rejected')?'Rejected by ':'Approved by ';
        return '<div class="pm-meta" style="margin-top:5px">'
          +verb+esc(who)+' \xB7 '+esc(whenLabel(p.reviewed_at))
          +(p.review_note?' \xB7 '+esc(p.review_note):'')+'</div>';
      }
      // A client's latest answer on a review link. Information only: it never moves
      // the post or counts as an approval, so it reads as a remark, not a verdict.
      function clientLine(p){
        var f=p.client_feedback; if(!f) return '';
        var t=f.decision==='approved' ? 'Client: Looks good' : 'Client asked for changes: '+esc(f.note||'');
        return '<div class="pm-meta" dir="auto" style="margin-top:5px">'+t+(f.name?' \xB7 '+esc(f.name):'')+' \xB7 '+esc(relTime(f.created_at))+'</div>';
      }
      // --- Publish failure ---------------------------------------------------
      // The cron half of this already works: a failing post backs off and, after five
      // consecutive failures, moves to the terminal \`failed\` status instead of squatting
      // on one of the cron's 200 slots forever. That fix is only worth anything if a
      // HUMAN finds out \u2014 the causes (revoked bot token, deleted channel, disconnected
      // connector) are permanent by construction and only a person repairs them.
      //
      // MUST MATCH MAX_PUBLISH_ATTEMPTS (src/publish/failure.ts). Written as a literal
      // rather than interpolated, because this <script> is author-written with no server
      // data spliced into it and that is the property that makes it safe. A UI test
      // asserts the two agree, so raising the budget without touching the UI fails there.
      var __maxAttempts=5;
      // A post the publisher GAVE UP on.
      //
      // The error text is the point: "Forbidden: bot was kicked from the channel chat"
      // tells the reader exactly what to go and fix, so it is shown in full rather than
      // hidden behind a detail toggle. Calm treatment on purpose \u2014 an accent rule and a
      // label, not a red alarm. This is a page a marketing manager reads daily, and a
      // problem state that shouts is one they learn to scroll past.
      //
      // ESCAPED, INCLUDING INTO THE title ATTRIBUTE. \`publish_last_error\` originates in a
      // THIRD-PARTY API response, so it is attacker-influenceable text: a compromised or
      // hostile channel can answer with markup. sanitizeError() redacts CREDENTIALS at
      // the write choke point \u2014 it is not an HTML sanitiser, and these rows are drawn
      // client-side where Hono's JSX auto-escaping never runs. esc() is the whole
      // defence, and in an attribute it is a bare QUOTE, not a tag, that breaks out.
      function failureHtml(p){
        if(p.status!=='failed') return '';
        // A failed post with no recorded reason (a pre-0027 row, or a connector that
        // returned nothing) must still say something \u2014 a blank reads as missing data.
        var err=p.publish_last_error||'no error detail was recorded';
        var n=Number(p.publish_attempts)||0;
        // Calm treatment on purpose \u2014 a tinted inset and a weighted label, not a red
        // alarm. A quiet tint of the error colour and a hairline all the way round:
        // a one-sided accent stripe is the most recognisable tell of generated UI.
        return '<div class="st-fail" style="border:1px solid color-mix(in srgb,var(--bad) 28%,transparent);background:color-mix(in srgb,var(--bad) 5%,transparent)">'
          +'<div style="font-size:11.5px;font-weight:660;letter-spacing:.02em;color:var(--bad)">PUBLISHING FAILED'
            +(n?' \xB7 gave up after '+n+' of '+__maxAttempts+' attempts':'')
            +(p.publish_failed_at?' \xB7 '+esc(whenLabel(p.publish_failed_at)):'')
          +'</div>'
          +'<div title="'+esc(err)+'" style="font-size:13px;margin-top:4px;word-break:break-word">'
            +esc(err)+'</div>'
          +'</div>';
      }
      // A post PART-WAY through the backoff ladder is still \`scheduled\`, so without this
      // it renders identically to one publishing normally \u2014 which is exactly the
      // invisibility that let the original outage run. It has already failed at least
      // once; say so, and say when it will try again.
      function backoffHtml(p){
        if(p.status!=='scheduled') return '';
        var n=Number(p.publish_attempts)||0;
        if(n<1) return '';
        return '<div style="font-size:12px;color:var(--warn);margin-top:5px">'
          +'Retrying \u2014 attempt '+(n+1)+' of '+__maxAttempts
          +(p.publish_next_attempt_at?' \xB7 next try '+esc(whenLabel(p.publish_next_attempt_at)):'')
          +(p.publish_last_error?' \xB7 '+esc(p.publish_last_error):'')
          +'</div>';
      }
      // Status as the post's four steps (see pmSteps in design.tsx): the shards carry
      // the state in form as well as colour, and a plain word names it. Failed stays
      // a loud pill because it is the one status here that needs the reader to act.
      function statusLabel(p){ return pmSteps(p.status); }
      // Retry is approver+ \u2014 the SAME gate /schedule and /publish use, because the effect
      // is the same: it re-arms autonomous publication to a real channel. Revealed by the
      // shared __canReview read, so there is exactly one role mechanism on this page. The
      // server is the real control; this only avoids offering a guaranteed 403.
      //
      // data-* + the delegated listener below, never an id spliced into an inline
      // onclick: an escaped id there passes through TWO decoders (HTML attribute parser,
      // then JS parser), so &#39; decodes back into a real quote and breaks out.
      function retryButton(p){
        if(!__canReview||p.status!=='failed') return '';
        return '<button type="button" class="btn btn-sm retryPub" data-post-id="'+esc(p.id)+'">Retry publish</button>';
      }
      // Success puts the post back in \`scheduled\` (retryFailedPublish resets the attempt
      // budget and re-stamps scheduled_at), so a reload is what repaints the row honestly
      // \u2014 including its now-cleared error.
      //
      // 403 and 409 both carry the ACTUAL reason ("only a failed post can be retried \u2014
      // this one is published", "insufficient role"); showing a generic failure instead
      // would throw away the one sentence that tells the user what happened.
      // The try/catch deliberately wraps ONLY the request. Putting load() inside it too
      // would report "could not retry" for a retry that actually landed and merely hit a
      // hiccup refreshing the list \u2014 telling someone their fix failed when it worked is
      // worse than telling them nothing.
      async function retryPublish(id,btn){
        if(btn) btn.disabled=true;
        try{
          try{
            const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/retry-publish',{method:'POST'});
            const j=await r.json().catch(function(){return {};});
            if(!r.ok) pmToast(j.error||('could not retry this post ('+r.status+')'));
          }catch(e){ pmToast('could not reach the server to retry this post'); }
          await load();
        } finally { if(btn) btn.disabled=false; }
      }
      // --- Review rounds (comment thread) ------------------------------------
      // Threads are loaded LAZILY, on first open. Fetching one per post on every
      // studio load would be an N+1 against a list that is usually skimmed, not read.
      // Prototype-free maps: an unknown post id must resolve to nothing, not to
      // Object.prototype.constructor.
      var __threads=Object.create(null);
      var __threadOpen=Object.create(null);
      function threadHtml(postId){
        var rows=__threads[postId];
        // Same placeholder shape as every other list on the product, so 'still
        // loading' looks like one thing wherever the reader meets it.
        if(!rows) return skelHtml(2);
        var body=rows.map(function(c){
          var decision=(c.kind==='decision');
          // A decision is a different KIND of event from a remark, so it reads
          // differently: accented rule, the verdict in the label. Everything else
          // stays plain \u2014 this is a page a marketing manager reads daily.
          var who=c.author_email?esc(c.author_email):(c.author_name?esc(c.author_name):'the system');
          var mine=(!!c.author_email&&c.author_email===__meEmail);
          return '<div class="st-cmt'+(decision?' decision':'')+'">'
            +'<div class="pm-meta">'
              +(decision?'<b style="color:var(--accent-ink)">decision</b> \xB7 ':'')
              +who+' \xB7 '+esc(relTime(c.created_at))
              +((mine||__isAdmin)?' \xB7 <button type="button" class="btn btn-sm btn-quiet cmtDel" data-comment-id="'+esc(c.id)+'" data-post-id="'+esc(c.post_id)+'" style="color:var(--bad);padding:0 2px">delete</button>':'')
            +'</div>'
            +'<div style="white-space:pre-wrap;margin-top:3px;font-size:14px">'+esc(c.body)+'</div>'
            +'</div>';
        }).join('') || '<div class="pm-note">No comments yet \u2014 start the conversation.</div>';
        return body+(__canEdit
          ? '<div style="display:flex;gap:6px;margin-top:8px">'
            +'<input class="cmtInput" data-post-id="'+esc(postId)+'" placeholder="Add a comment\u2026" style="flex:1;margin:0">'
            +'<button type="button" class="btn btn-sm cmtSend" data-post-id="'+esc(postId)+'">Comment</button>'
            +'</div>'
          : '');
      }
      // Coarse on purpose: "2h ago" is what a reader of a thread needs, not a clock.
      function relTime(ms){
        var diff=Date.now()-(Number(ms)||0);
        if(diff<60000) return 'just now';
        var mins=Math.floor(diff/60000); if(mins<60) return mins+'m ago';
        var hrs=Math.floor(mins/60); if(hrs<24) return hrs+'h ago';
        return Math.floor(hrs/24)+'d ago';
      }
      function paintThread(postId){
        var box=document.getElementById('cmt_'+postId);
        if(box) box.innerHTML=threadHtml(postId);
      }
      async function loadThread(postId){
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments');
          if(!r.ok) return;
          const {comments}=await r.json();
          __threads[postId]=comments||[];
        }catch(e){ __threads[postId]=[]; }
        paintThread(postId);
      }
      async function sendComment(postId,input){
        var body=(input.value||'').trim();
        if(!body) return;
        input.disabled=true;
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:body})});
          if(!r.ok){pmToast((await r.json().catch(function(){return {};})).error||'error');return;}
          input.value='';
          await loadThread(postId);
        } finally { input.disabled=false; }
      }
      async function removeComment(commentId,postId){
        if(!confirm('Delete this comment?')) return;
        const r=await fetch('/api/studio/comments/'+encodeURIComponent(commentId),{method:'DELETE'});
        if(!r.ok){pmToast((await r.json().catch(function(){return {};})).error||'error');return;}
        await loadThread(postId);
      }
      // ONE delegated listener for the whole list, not inline onclick handlers with
      // ids spliced in. An inline handler puts the id through TWO decoders \u2014 the HTML
      // attribute parser runs before the JS parser, so an esc()'d quote (&#39;)
      // decodes back into a real quote and breaks out of the JS string literal. A
      // data-* attribute is a single context and dataset returns it already decoded.
      // (Same reasoning as the notifications bell.)
      document.getElementById('posts').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var toggle=t.closest('.cmtToggle');
        if(toggle&&toggle.dataset.postId){
          var pid=toggle.dataset.postId;
          __threadOpen[pid]=!__threadOpen[pid];
          var box=document.getElementById('cmt_'+pid);
          if(box) box.style.display=__threadOpen[pid]?'block':'none';
          toggle.setAttribute('aria-expanded',String(!!__threadOpen[pid]));
          if(__threadOpen[pid]&&!__threads[pid]){ paintThread(pid); loadThread(pid); }
          return;
        }
        var send=t.closest('.cmtSend');
        if(send&&send.dataset.postId){
          var box2=document.getElementById('cmt_'+send.dataset.postId);
          var input=box2?box2.querySelector('.cmtInput'):null;
          if(input) sendComment(send.dataset.postId,input);
          return;
        }
        var del=t.closest('.cmtDel');
        if(del&&del.dataset.commentId){ removeComment(del.dataset.commentId,del.dataset.postId||''); return; }
        // Retry publish rides the SAME delegated listener, for the same reason: the id
        // travels in a data-* attribute and dataset hands it back already decoded.
        var rp=t.closest('.retryPub');
        if(rp&&rp.dataset.postId) retryPublish(rp.dataset.postId,rp);
      });
      // Enter sends, so a reply does not need a mouse.
      document.getElementById('posts').addEventListener('keydown',function(ev){
        if(ev.key!=='Enter') return;
        var t=ev.target; if(!t||!t.classList||!t.classList.contains('cmtInput')) return;
        ev.preventDefault();
        if(t.dataset.postId) sendComment(t.dataset.postId,t);
      });
      async function submitForReview(id){
        const r=await fetch('/api/studio/posts/'+id+'/submit',{method:'POST'});
        if(!r.ok){pmToast((await r.json().catch(function(){return {};})).error||'error');return;}
        await load(); }
      function filtered(){
        var st=document.getElementById('fltStatus').value;
        var pf=document.getElementById('fltPlatform').value;
        var q=(document.getElementById('fltSearch').value||'').toLowerCase();
        return __posts.filter(function(p){
          if(st!=='all' && p.status!==st) return false;
          if(pf!=='all' && p.platform!==pf) return false;
          if(q && String(p.body||'').toLowerCase().indexOf(q)===-1) return false;
          return true;
        });
      }
      var __limits=null;
      async function loadPlatformLimits(){
        if(__limits) return __limits;
        try{ var r=await fetch('/api/platform-limits'); var j=await r.json(); __limits=j.limits||{}; }
        catch(e){ __limits={}; }
        return __limits;
      }
      // Count the way the platform counts. Bluesky counts graphemes, so a flag
      // emoji is one character to them and two to String.length -- counting the
      // wrong way would warn about a post that is perfectly fine.
      function countFor(text,unit){
        if(unit!=='graphemes') return text.length;
        try{
          var seg=new Intl.Segmenter(undefined,{granularity:'grapheme'});
          var n=0; for(var _ of seg.segment(text)) n++; return n;
        } catch(e){ return Array.from(text).length; }
      }
      function paintCount(ta){
        var out=document.getElementById('c_'+ta.id.slice(2)); if(!out) return;
        var lim=(__limits||{})[ta.dataset.platform];
        if(!lim){ out.textContent=''; return; }
        var max=(ta.dataset.hasImage&&lim.withImage)?lim.withImage:lim.max;
        var n=countFor(ta.value,lim.unit);
        var over=n>max;
        out.textContent=n+' / '+max+(over?' \u2014 too long to publish':'');
        out.style.color=over?'var(--bad)':(n>max*0.9?'var(--warn)':'var(--ink-3)');
      }
      async function paintAllCounts(){
        await loadPlatformLimits();
        Array.prototype.forEach.call(document.querySelectorAll('textarea[data-platform]'),paintCount);
      }
      document.addEventListener('input',function(ev){
        var t=ev.target;
        if(t&&t.tagName==='TEXTAREA'&&t.dataset&&t.dataset.platform) paintCount(t);
      });
      function render(){
        var list=filtered();
        document.getElementById('bulkBar').style.display=__posts.length?'flex':'none';
        document.getElementById('selectAll').checked=false;
        // EVERY control on this row now carries its id in a data-* attribute read by
        // the one delegated listener below. An id spliced into an inline onclick passes
        // through TWO decoders (HTML attribute parser, then JS parser), so an escaped
        // quote decodes back into a real one \u2014 the trap that kept two pages on a
        // deliberately weaker escaper until this refactor.
        document.getElementById('posts').innerHTML=list.map(p=>
          // id= is what makes a notification's /app#post-<id> deep link land on the
          // right post. Escaped: it goes into a quoted attribute.
          '<article id="post-'+esc(p.id)+'" class="st-post">'
          +'<div class="st-post-hd">'
            +'<input type="checkbox" class="selbox" value="'+esc(p.id)+'" onchange="updateSel()" aria-label="select post">'
            +'<span class="pill">'+esc(pmPlat(p.platform))+'</span>'+statusLabel(p)+liveLink(p)
          +'</div>'+provenance(p)+clientLine(p)
          // The editor is clipped to ~3 lines too, and a writer editing a long post
          // was scrolling inside a 74px box. Same disclosure, same button, same
          // listener \u2014 but a textarea keeps its own scrollbar and its drag handle, so
          // the toggle moves its HEIGHT rather than masking the overflow away.
          +'<div class="pm-clamp">'
            +'<textarea dir="auto" data-clamp-body id="b_'+esc(p.id)+'" data-platform="'+esc(p.platform)+'" data-has-image="'+(p.image_key?'1':'')+'"'+(p.status==='published'?' readonly title="Live posts can\\'t be edited. Duplicate it to change the words."':'')+'>'+esc(p.body)+'</textarea>'
            +clampToggle('b_'+p.id,'Expand the editor','Collapse the editor')
          +'</div>'
          // The count the PLATFORM uses, next to the box where the copy is
          // written. Finding out at publish time that Bluesky caps at 300 is
          // finding out too late.
          +'<div class="pm-note st-count" id="c_'+esc(p.id)+'" style="margin:2px 0 0;font-size:12px;text-align:right"></div>'
          // Why it failed, or that it is mid-backoff. Exactly one of these can render
          // (they key off different statuses), and both are silent for a healthy post.
          +failureHtml(p)+backoffHtml(p)+clicksHtml(p)
          // Jev content check (POST /api/jev/content-check): filled by qaCheck() on demand, empty until then.
          +'<div class="pm-note st-qa" id="qa_'+esc(p.id)+'" style="margin:4px 0 0;display:flex;flex-wrap:wrap;gap:4px"></div>'
          // Use the generated description when there is one. "Generated image
          // for this post" tells a screen-reader user nothing about the image.
          +(p.image_key?'<img onerror="this.hidden=true" src="/media/'+encodeURIComponent(p.image_key)+'" alt="'+esc(p.image_alt||'Generated image for this post')+'" style="max-width:100%;border-radius:var(--r-inner);margin:8px 0">':'')
          +(p.video_key?'<video src="/media/'+encodeURIComponent(p.video_key)+'" controls muted playsinline preload="metadata" style="max-width:100%;max-height:520px;border-radius:var(--r-inner);margin:8px 0;display:block"></video>':'')
          // The words or image changed after the slides were saved (the server compares a fingerprint).
          +(p.carousel_stale&&p.status!=='published'?'<p class="pm-note" style="color:var(--warn)">The post changed after its carousel was made — review the slides (More, Edit carousel).</p>':'')
          +'<div class="st-acts">'
          // Approve AND Reject are both review decisions the API gates at approver+.
          // Showing either to an editor would only hand them a 403.
          // Approve while a decision is open; Reject also pulls back an approved or
          // ready post (the API allows it). Neither is offered on a live post.
          +(__canReview && (p.status==='draft'||p.status==='pending_review'||p.status==='rejected')
            ? '<button type="button" class="btn btn-sm btn-accent" data-act="approve" data-id="'+esc(p.id)+'">Approve</button>' : '')
          +(__canReview && (p.status==='draft'||p.status==='pending_review'||p.status==='approved'||p.status==='ready')
            ? '<button type="button" class="btn btn-sm btn-danger" data-act="reject" data-id="'+esc(p.id)+'">Reject</button>' : '')
          // Edits to the text are saved on their own, whatever the post's step.
          +(__canEdit && p.status!=='published'
            ? '<button type="button" class="btn btn-sm" data-act="saveedit" data-id="'+esc(p.id)+'">Save edits</button>' : '')
          // Only a draft or a rejected post can legally be submitted (the API
          // 409s on anything else), so the control appears only where it works.
          +(__canEdit && (p.status==='draft'||p.status==='rejected')
            ? '<button type="button" class="btn btn-sm" data-act="submit" data-id="'+esc(p.id)+'">Submit for review</button>'
            : '')
          // The way back out of the terminal state, for the person who just read the
          // error above and fixed its cause. Approver+, failed posts only.
          +retryButton(p)
          // Review rounds. Collapsed by default so the list stays skimmable.
          +'<button type="button" class="btn btn-sm btn-quiet cmtToggle" data-post-id="'+esc(p.id)+'" aria-controls="cmt_'+esc(p.id)+'" aria-expanded="'+(__threadOpen[p.id]?'true':'false')+'">Comments</button>'
          +((__canReview||(p.assignee_id&&p.assignee_id===meId())) && p.needs_hand && (p.status==='approved'||p.status==='ready'||p.status==='scheduled')
            ? '<button type="button" class="btn btn-sm'+(p.status==='scheduled'&&p.scheduled_at&&p.scheduled_at<=Date.now()?' btn-accent':'')+'" data-act="handoff" data-id="'+esc(p.id)+'">'
              +(p.status==='scheduled'&&p.scheduled_at&&p.scheduled_at<=Date.now()?'Due now: post it':'Post it yourself')+'</button>' : '')
          +assignHtml(p)
          +'<span class="pm-spacer"></span>'
          +(p.status==='published'?''
            :'<input type="datetime-local" id="sch_'+esc(p.id)+'" aria-label="When to publish" style="width:auto;margin:0">'
            +'<button type="button" class="btn btn-sm" data-act="schedule" data-id="'+esc(p.id)+'">Schedule</button>')
          // Everything else, one tap away rather than eleven buttons wide. A native
          // <details>: keyboard and screen-reader behaviour come with it, and the
          // list's one delegated [data-act] listener still handles every item.
          +'<details class="st-menu"><summary class="btn btn-sm" aria-label="More actions for this '+esc(pmPlat(p.platform))+' post">More</summary><div class="st-menu-list">'
          +'<button type="button" data-act="vary3" data-id="'+esc(p.id)+'">3 variations</button>'
          +'<button type="button" data-act="vary1" data-id="'+esc(p.id)+'">Regenerate</button>'
          +(p.status==='published'?'':'<button type="button" data-act="qa" data-id="'+esc(p.id)+'">QA check</button>')
          +'<button type="button" data-act="repurpose" data-id="'+esc(p.id)+'">Repurpose</button>'
          +(p.status==='published'||p.needs_hand||__autoPost.indexOf(p.platform)<0?'':'<button type="button" data-act="publish" data-id="'+esc(p.id)+'">Publish now</button>')
          +'<button type="button" data-act="image" data-id="'+esc(p.id)+'">Make image</button>'
          +(p.image_key?'<button type="button" data-act="video" data-id="'+esc(p.id)+'" title="Animate this post&#39;s image into a short clip">'+(p.video_key?'Remake video':'Make video')+'</button>':'')
          // Free: drawn and encoded in this browser. Without an image it says so instead of hiding.
          // Not on a live post: the API refuses it, as with an edit to the words.
          +(p.status==='published'?'':'<button type="button" data-act="reel" data-id="'+esc(p.id)+'" title="A 9:16 video from this post&#39;s image and words, made in your browser">Make reel</button>')
          // Hand-post channels only: no connector sends a carousel, so an auto-posted one would go out as one image.
          +(p.status==='published'||CH_HAND.indexOf(p.platform)<0?'':'<button type="button" data-act="carousel" data-id="'+esc(p.id)+'" title="Slides for Instagram and a PDF for LinkedIn, from this post&#39;s words, drawn in your browser">'+(p.carousel?'Edit carousel':'Make carousel')+'</button>')
          // Branded image: drawn in the browser on the plain AI image. The plain one is kept to go back to.
          +(p.image_key&&p.status!=='published'?'<button type="button" data-act="branded" data-id="'+esc(p.id)+'" title="Your headline, logo and brand colours on this post&#39;s image">Branded image</button>':'')
          +(p.image_plain_key&&p.status!=='published'?'<button type="button" data-act="plainimg" data-id="'+esc(p.id)+'" title="Go back to the image without headline and logo">Use plain image</button>':'')
          +'<button type="button" data-act="scroll" data-id="'+esc(p.id)+'" title="Turns this post into a short video and sends it to your Scroll shopping feed, where it waits for review. Connect Scroll in Settings first.">Send to Scroll</button>'
          +'<button type="button" data-act="syncscroll" data-id="'+esc(p.id)+'" title="Brings the views, taps and sales this post got on Scroll into ROI.">Sync Scroll sales</button>'
          +'<button type="button" data-act="duplicate" data-id="'+esc(p.id)+'" title="Copy this post, with its image and video, as a new draft">Duplicate</button>'
          +'<button type="button" class="danger" data-act="delete" data-id="'+esc(p.id)+'">Delete</button>'
          +'</div></details>'
          +'</div>'
          // Re-render keeps an already-open thread open (and its loaded rows), so a
          // reply does not collapse the conversation you are having.
          +'<div id="cmt_'+esc(p.id)+'" style="'+(__threadOpen[p.id]?'':'display:none')+'">'
            +(__threadOpen[p.id]?threadHtml(p.id):'')+'</div>'
          +'</article>').join('') || (!__postsLoaded
            // render() runs BEFORE load() answers (loadRole and loadMemberEmails both
            // call it), so without this gate the page claimed "Nothing made yet" to an
            // account full of posts, for as long as the fetch took. A skeleton says
            // "still loading"; only the gate can say "there is nothing".
            ? skelHtml(3)
            : (__posts.length
              ? '<div class="pm-empty"><strong>No posts match your filters</strong>Widen the status or platform filter, or clear the search.</div>'
              : '<div class="pm-empty"><strong>Nothing made yet</strong>Fill in a goal above and hit Generate \u2014 you will have a batch of on-brand drafts in seconds.</div>'));
        clampSync(document.getElementById('posts'));
        updateSel();
        focusHash();
        paintAllCounts();
      }
      // ONE delegated listener for every row action, so no id ever travels through an
      // inline handler. dataset hands the value back already decoded \u2014 a single context.
      var __ACTS={
        approve:function(id){ save(id,'approved'); },
        saveedit:function(id){ save(id); },
        reject:function(id){ save(id,'rejected'); },
        submit:submitForReview,
        vary3:function(id){ variations(id,3); },
        vary1:function(id){ variations(id,1); },
        qa:qaCheck,
        repurpose:repurposePost,
        publish:publishNow,
        handoff:openHandoff,
        image:makeImage,
        duplicate:dupPost,
        video:makeVideo,
        reel:function(id){ var n=document.getElementById('activeBrandName'), p=__posts.filter(function(x){ return x.id===id; })[0], b=p&&__brandsById[p.brand_id]; reelOpenFor(p,b?b.name:(n&&activeBrandId?n.textContent:''),load,kitFor(p)); },
        carousel:function(id){ var n=document.getElementById('activeBrandName'), p=__posts.filter(function(x){ return x.id===id; })[0], b=p&&__brandsById[p.brand_id]; carOpenFor(p,b?b.name:(n&&activeBrandId?n.textContent:''),load,kitFor(p)); },
        branded:function(id){ var p=__posts.filter(function(x){ return x.id===id; })[0]; brandOpenFor(p,kitFor(p),load); },
        plainimg:function(id){ var p=__posts.filter(function(x){ return x.id===id; })[0]; brandRevert(id,load,p&&p.status); },
        scroll:toScroll,
        syncscroll:syncScroll,
        schedule:scheduleAt,
        'delete':delPost
      };
      document.getElementById('posts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-act]'):null;
        if(!b||!b.dataset.id) return;
        // Prototype-free lookup: an unknown action must resolve to nothing, never to
        // Object.prototype.constructor.
        var fn=Object.prototype.hasOwnProperty.call(__ACTS,b.dataset.act)?__ACTS[b.dataset.act]:null;
        if(fn) fn(b.dataset.id);
      });
      // Posts render AFTER the page loads, so the browser's native #hash scroll has
      // already given up by the time the target exists. Re-run it once rows are in.
      // Uses getElementById, not a CSS selector, so an id containing selector
      // metacharacters can never be interpreted as a query.
      var __hashDone=false;
      function focusHash(){
        if(__hashDone) return;
        var h=(location.hash||'').replace(/^#/,'');
        if(!h||h.indexOf('post-')!==0) return;
        var el=document.getElementById(h);
        if(!el) return;
        __hashDone=true;
        el.scrollIntoView({behavior:'smooth',block:'center'});
        el.style.outline='2px solid var(--accent)';
        el.style.borderRadius='var(--r-inner)';
      }
      function updateSel(){
        var boxes=Array.prototype.slice.call(document.querySelectorAll('.selbox'));
        var n=boxes.filter(function(b){return b.checked;}).length;
        document.getElementById('selCount').textContent=n?(n+' selected'):'';
      }
      function toggleAll(el){
        document.querySelectorAll('.selbox').forEach(function(b){ b.checked=el.checked; });
        updateSel();
      }
      function selectedIds(){
        return Array.prototype.slice.call(document.querySelectorAll('.selbox'))
          .filter(function(b){return b.checked;}).map(function(b){return b.value;});
      }
      async function bulk(action){
        var ids=selectedIds();
        if(!ids.length){pmToast('Select at least one post');return;}
        if(action==='delete' && !confirm('Delete '+ids.length+' post(s)? This cannot be undone.')) return;
        var r=await fetch('/api/studio/posts/bulk',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids,action})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        await load();
      }
      var __DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      async function openSpread(){
        var box=document.getElementById('spreadBox');
        if(box.style.display!=='none'){ box.style.display='none'; return; }
        box.style.display='flex';
        var d=new Date(), iso=function(x){ return x.toISOString().slice(0,10); };
        document.getElementById('spFrom').value=iso(d);
        document.getElementById('spTo').value=iso(new Date(d.getTime()+13*864e5));
        var hint=document.getElementById('spHint'); hint.textContent='Finding your best times\u2026';
        try{
          const r=await fetch('/api/studio/best-times?tz='+new Date().getTimezoneOffset());
          const j=await r.json();
          var list=(j.slots||[]).slice(0,3).map(function(s){ return __DAYS[s.weekday]+' '+String(s.hour).padStart(2,'0')+':00'; }).join(', ');
          hint.textContent=j.source==='your-data'
            ? 'Your best times, from '+j.measured+' measured posts: '+list+'. Each platform uses its own.'
            : 'Not enough results yet ('+j.measured+' measured posts) \u2014 using common starting times: '+list+'.';
        }catch(e){ hint.textContent=''; }
      }
      async function spreadSchedule(btn){
        var ids=selectedIds();
        if(!ids.length){ pmToast('Select at least one post'); return; }
        var f=document.getElementById('spFrom').value, t=document.getElementById('spTo').value;
        if(!f||!t){ pmToast('Pick a start and an end date'); return; }
        var from=new Date(f+'T00:00').getTime(), to=new Date(t+'T23:59').getTime();
        btn.disabled=true;
        try{
          const r=await fetch('/api/studio/schedule-batch',{method:'POST',headers:{'content-type':'application/json'},
            body:JSON.stringify({ids:ids,from:from,to:to,tz:new Date().getTimezoneOffset()})});
          const j=await r.json().catch(function(){return {};});
          if(!r.ok){ pmToast(j.error||'Could not schedule'); return; }
          var msg='Scheduled '+j.scheduled.length+' post'+(j.scheduled.length===1?'':'s')+'.';
          var warned=j.scheduled.filter(function(s){return s.warnings&&s.warnings.length;});
          if(warned.length) msg+='\\n\\n'+warned.length+' with warnings \u2014 check them in the post list.';
          if(j.skipped.length) msg+='\\n\\nSkipped '+j.skipped.length+':\\n'+j.skipped.slice(0,8).map(function(s){return '\u2022 '+s.reason;}).join('\\n');
          pmToast(msg,'ok');
          document.getElementById('spreadBox').style.display='none';
          await load();
        } finally { btn.disabled=false; }
      }
      async function dupPost(id){
        const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/duplicate',{method:'POST'});
        const j=await r.json().catch(function(){return {};});
        if(!r.ok){ pmToast(j.error||'Could not duplicate'); return; }
        await load();
      }
      async function delPost(id){
        if(!confirm('Delete this post? This cannot be undone.')) return;
        var r=await fetch('/api/studio/posts/'+id,{method:'DELETE'});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        await load();
      }
      // Tracked clicks, fetched alongside the posts and joined here. Quiet
      // until tracking is on and someone has clicked.
      var __clicks={};
      function clicksHtml(p){
        var c=__clicks[p.id]; if(!c||!c.total) return '';
        var host=function(u){ try{ var x=new URL(u); return x.host+x.pathname.replace(/\\/$/,''); }catch(e){ return u; } };
        var detail=c.links.map(function(l){ return l.clicks+' \u00B7 '+host(l.url); }).join('\\n');
        return '<div class="pm-note" style="margin:4px 0 0;font-size:12px" title="'+esc(detail)+'">'
          +'<strong>'+c.total+'</strong> tracked click'+(c.total===1?'':'s')
          +(c.links.length>1?' across '+c.links.length+' links':' \u00B7 '+esc(host(c.links[0].url)))+'</div>';
      }
      async function loadClicks(){
        try{ var r=await fetch('/api/studio/link-clicks'); if(r.ok) __clicks=(await r.json()).byPost||{}; }catch(e){}
      }
      async function load(){ await loadClicks(); const r=await fetch('/api/studio/posts'); const {posts}=await r.json();
        __posts=posts||[]; __postsLoaded=true; render();
        if(typeof deskLine==='function') deskLine();
        loadActivation(); if(typeof window.__refreshNeeds==='function') window.__refreshNeeds(); }
      async function save(id,status){ const body=document.getElementById('b_'+id).value;
        const r=await fetch('/api/studio/posts/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({body,status})});
        // A refusal (the post went live, a 403 on approve) must be said, and must not
        // reload the list over the words the writer still has in the box.
        if(!r.ok){ pmToast((await r.json().catch(function(){ return {}; })).error||'Could not save'); return; }
        // An approve/reject writes a decision entry INTO the thread, so the cached
        // copy is now one entry stale. Drop it (and refetch if the reader has the
        // thread open) rather than showing a decision that silently isn't there.
        delete __threads[id];
        await load();
        if(__threadOpen[id]) await loadThread(id); }
      // Typed judgments from Jev over the copy as it stands in the editor. Badges only:
      // nothing is written, and a 503 (key not set) reads as one quiet note.
      async function qaCheck(id){
        var box=document.getElementById('qa_'+id); var ta=document.getElementById('b_'+id); if(!box||!ta) return;
        box.textContent='Checking…';
        try{
          var r=await fetch('/api/jev/content-check',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({post_id:id,copy:ta.value,platform:ta.dataset.platform})});
          var j=await r.json();
          if(!r.ok){ box.innerHTML='<span class="pill">'+esc(j.error||('check failed ('+r.status+')'))+'</span>'; return; }
          var f=j.flags, pct=function(n){ return Math.round(n*100)+'%'; };
          var pills=[
            ['on brand '+pct(f.on_brand), f.on_brand>=0.5?'pill-ok':'pill-bad'],
            ['AI-sounding '+pct(f.ai_sounding), f.ai_sounding>=0.5?'pill-bad':'pill-ok'],
            ['clarity '+f.clarity.toFixed(1)+'/4', f.clarity>=3?'pill-ok':(f.clarity>=2?'pill-warn':'pill-bad')],
            ['CTA '+pct(f.cta_present), f.cta_present>=0.5?'pill-ok':'pill-warn'],
            ['fits '+f.platform_fit, (!ta.dataset.platform||f.platform_fit===ta.dataset.platform||f.platform_fit==='other')?'':'pill-warn']
          ];
          if(f.arabic){ var a=f.arabic; pills.push(['dialect '+pct(a.dialect_matches_market), a.dialect_matches_market>=0.5?'pill-ok':'pill-bad'],
            [a.register.replace(/_/g,' '), ''], ['translated '+pct(a.sounds_translated), a.sounds_translated>=0.5?'pill-bad':'pill-ok'],
            ['digits '+a.digit_convention, a.digit_convention==='mixed'?'pill-warn':'']); }
          box.innerHTML=pills.map(function(x){ return '<span class="pill '+x[1]+'">'+esc(x[0])+'</span>'; }).join('');
        }catch(e){ box.innerHTML='<span class="pill">check failed</span>'; }
      }
      async function variations(id,count){
        const r=await fetch('/api/studio/posts/'+id+'/variations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;} await load(); }
      async function repurpose(){
        var source=(document.getElementById('rpSource').value||'').trim();
        if(!source){pmToast('Paste an idea or post to repurpose first');return;}
        var platforms=Array.prototype.slice.call(document.querySelectorAll('#rpPlatforms input:checked')).map(function(b){return b.value;});
        if(!platforms.length){pmToast('Pick at least one platform');return;}
        var btn=document.getElementById('rpBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Repurposing\u2026 (10-20s)';
        try{
          var r=await fetch('/api/studio/repurpose',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({source,platforms})});
          if(!r.ok){pmToast((await r.json()).error||'error');return;}
          document.getElementById('rpSource').value=''; await load();
        } finally { btn.disabled=false; btn.textContent=label; } }
      async function repurposePost(id){
        var input=window.prompt('Repurpose this post to which channels? (comma-separated)',__rpDefault.join(','));
        if(!input) return;
        var platforms=input.split(',').map(function(s){return s.trim().toLowerCase();}).filter(Boolean);
        if(!platforms.length) return;
        var r=await fetch('/api/studio/repurpose',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:id,platforms})});
        var j=await r.json().catch(function(){return {};});
        if(!r.ok){pmToast(j.error||'error');return;}
        if(j.partial){ pmToast(j.error); }
        await load(); }
      async function makeVideo(id, btn){
        var b=btn||document.querySelector('[data-act="video"][data-id="'+id+'"]');
        if(b){ b.disabled=true; b.textContent='Making video\u2026 (can take a few minutes)'; }
        try{
          const r=await fetch('/api/studio/posts/'+id+'/video',{method:'POST',headers:{'content-type':'application/json'}});
          const j=await r.json().catch(function(){return {};});
          if(!r.ok){ pmToast(j.error||'Could not make a video'); return; }
          await load();
        } finally { if(b){ b.disabled=false; } }
      }
      async function makeImage(id){
        const r=await fetch('/api/studio/posts/'+id+'/image',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){pmToast((await r.json()).error||'error');return;} await load(); }
      async function importCsv(input){
        var f=input.files&&input.files[0]; if(!f) return;
        var text=await f.text(); input.value='';
        const r=await fetch('/api/studio/import',{method:'POST',headers:{'content-type':'text/csv'},body:text});
        const j=await r.json().catch(function(){return {};});
        if(!r.ok){ pmToast(j.error||'Import failed'); return; }
        var msg='Imported '+j.imported+' post'+(j.imported===1?'':'s')+' as drafts.';
        if(j.skipped&&j.skipped.length){ msg+='\\n\\nSkipped '+j.skipped.length+':\\n'+j.skipped.slice(0,8).map(function(s){return 'row '+s.row+': '+s.reason;}).join('\\n')+(j.skipped.length>8?'\\n\u2026':''); }
        pmToast(msg,'ok'); await load(); }
      var __hoId=null, __hoMedia=null, __hoFile=null, __hoSlides=null, __hoFiles=null;
      async function openHandoff(id){
        var dlg=document.getElementById('hoDlg'); if(!dlg) return;
        const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/handoff',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(!r.ok){ pmToast(j.error||'Could not prepare the post'); return; }
        __hoId=id;
        document.getElementById('hoTitle').textContent='Post it on '+j.name;
        document.getElementById('hoLead').textContent=j.linkNote||'Copy the words, post them, then tell mrkd so the results count.';
        var ht=document.getElementById('hoText'); ht.value=j.body||''; ht.lang=/[\u0600-\u06FF]/.test(ht.value)?'ar':'';
        document.getElementById('hoUrl').value='';
        document.getElementById('hoErr').textContent='';
        document.getElementById('hoCopied').textContent='';
        var open=document.getElementById('hoOpen');
        if(j.openUrl){ open.href=j.openUrl; open.textContent='Open '+j.name; open.hidden=false; } else { open.hidden=true; }
        var dl=document.getElementById('hoMedia'), pv=document.getElementById('hoPreview');
        pv.innerHTML='';
        if(j.media&&j.media.url){
          dl.href=j.media.url; dl.textContent=j.media.kind==='video'?'Download video':'Download image'; dl.hidden=false;
          pv.innerHTML=j.media.kind==='video'
            ?'<video src="'+esc(j.media.url)+'" controls muted playsinline preload="metadata"></video>'
            :'<img src="'+esc(j.media.url)+'" alt="'+esc(j.media.alt||'The image for this post')+'">';
        } else { dl.hidden=true; }
        // A carousel: its slides replace the single image, and LinkedIn takes them as a PDF.
        var hs=document.getElementById('hoSlides'); __hoSlides=j.carousel&&j.carousel.length?j.carousel:null; __hoFiles=null;
        hs.hidden=!__hoSlides; hs.innerHTML='';
        if(__hoSlides){
          if(j.media&&j.media.kind==='image'){ dl.hidden=true; pv.innerHTML=''; }
          // A reel too: say which file goes where.
          hs.innerHTML=(j.media&&j.media.kind==='video'?'<p class="pm-meta" style="margin:8px 0 0">Two ways to post this: the video as a Reel or TikTok, or the slides below as a carousel (Instagram, or LinkedIn as a PDF document post).</p>':'')
            +'<p class="pm-meta" style="margin:8px 0 0">Carousel, '+__hoSlides.length+' slides. On Instagram, pick them all in this order. On LinkedIn, add the PDF as a document.</p>'
            +'<div class="pm-car-thumbs">'+__hoSlides.map(function(s,i){ return '<a href="'+esc(s.url)+'" download="slide-'+(i+1)+'.jpg"><img src="'+esc(s.url)+'" alt="'+esc(s.alt||'')+'" loading="lazy">Slide '+(i+1)+'</a>'; }).join('')+'</div>'
            +'<button type="button" class="btn btn-sm" id="hoPdf">Download PDF for LinkedIn</button>';
        }
        // Phones: the share sheet sends the image straight into Instagram or TikTok.
        __hoMedia=j.media||null; __hoFile=null;
        if(navigator.share&&__hoSlides){
          Promise.all(__hoSlides.map(function(s,i){ return fetch(s.url).then(function(r){ return r.blob(); }).then(function(b){ return new File([b],'slide-'+(i+1)+'.jpg',{type:'image/jpeg'}); }); }))
            .then(function(files){ if(navigator.canShare&&navigator.canShare({files:files})) __hoFiles=files; }).catch(function(){});
        }
        document.getElementById('hoShare').hidden=!(navigator.share&&(!__hoMedia||navigator.canShare));
        // The file is fetched now: a phone only shares inside the tap itself,
        // and a download between tap and share loses it.
        if(navigator.share&&__hoMedia&&__hoMedia.url){
          fetch(__hoMedia.url).then(function(r){ return r.blob(); }).then(function(blob){
            var ext=(blob.type.split('/')[1]||'jpg').replace('jpeg','jpg');
            var file=new File([blob],'post.'+ext,{type:blob.type});
            if(navigator.canShare&&navigator.canShare({files:[file]})) __hoFile=file;
          }).catch(function(){});
        }
        if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
      }
      (function(){
        var dlg=document.getElementById('hoDlg'); if(!dlg) return;
        document.getElementById('hoCopy').addEventListener('click',async function(){
          var t=document.getElementById('hoText');
          try{ await navigator.clipboard.writeText(t.value); }catch(e){ t.select(); document.execCommand&&document.execCommand('copy'); }
          var hc=document.getElementById('hoCopied'); hc.textContent=''; setTimeout(function(){ hc.textContent='Copied.'; },50);
        });
        document.getElementById('hoShare').addEventListener('click',async function(){
          var t=document.getElementById('hoText').value, note=document.getElementById('hoCopied');
          // Instagram drops shared text: put the caption on the clipboard to paste.
          // Not awaited: share() must run inside the tap.
          try{ navigator.clipboard.writeText(t).catch(function(){}); }catch(e){}
          var data=__hoFiles?{files:__hoFiles,text:t}:__hoFile?{files:[__hoFile],text:t}:{text:t};
          try{
            await navigator.share(data);
            note.textContent=''; setTimeout(function(){ note.textContent='Caption copied. Paste it in the app, then come back and press I posted it.'; },50);
          }catch(e){ if(e&&e.name!=='AbortError'){ note.textContent='Sharing did not work here. Use Copy text and Download instead.'; } }
        });
        document.getElementById('hoSlides').addEventListener('click',async function(ev){
          var b=ev.target; if(!b||b.id!=='hoPdf'||!__hoSlides) return;
          b.disabled=true;
          try{ carDownload(await carPdfFromUrls(__hoSlides.map(function(s){ return s.url; })),'carousel.pdf'); }
          catch(e){ document.getElementById('hoErr').textContent=(e&&e.message)||'Could not make the PDF'; }
          b.disabled=false;
        });
        document.getElementById('hoCancel').addEventListener('click',function(){ dlg.close?dlg.close():dlg.removeAttribute('open'); });
        document.getElementById('hoDone').addEventListener('click',async function(){
          if(!__hoId) return;
          var b=this; b.disabled=true;
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(__hoId)+'/posted',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:document.getElementById('hoUrl').value})});
          const j=await r.json().catch(function(){return {};});
          b.disabled=false;
          if(!r.ok){ document.getElementById('hoErr').textContent=j.error||'Could not mark it posted'; return; }
          dlg.close?dlg.close():dlg.removeAttribute('open');
          __hoId=null; await load();
          // The button that opened the dialog is gone; land on the headline, which now says what is left.
          if(typeof window.__refreshNeeds==='function') await window.__refreshNeeds();
          var hl=document.getElementById('needLine'); if(hl){ hl.tabIndex=-1; hl.focus(); }
        });
      })();
      async function publishNow(id){
        const r=await fetch('/api/studio/posts/'+id+'/publish',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(!r.ok){pmToast(j.error||'error');return;}
        if(j.imageNote){ pmToast('Published, but without the image: '+j.imageNote,'info'); }
        await load(); }
      async function toScroll(id){
        const r=await fetch('/api/studio/posts/'+id+'/to-scroll',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(r.ok){ pmToast('Sent to Scroll (pending review)','ok'); await load(); return; }
        pmToast(j.error||'Could not send to Scroll'); }
      async function syncScroll(id){
        const r=await fetch('/api/studio/posts/'+id+'/sync-scroll',{method:'POST',headers:{'content-type':'application/json'}});
        const j=await r.json().catch(function(){return {};});
        if(r.ok){ pmToast('Synced '+pmMoney(Number(j.synced&&j.synced.revenue_cents)||0)+' of revenue from Scroll. See ROI.','ok'); await load(); return; }
        pmToast(j.error||'Could not sync Scroll sales'); }
      async function scheduleAt(id){
        const val=document.getElementById('sch_'+id).value;
        if(!val){pmToast('pick a date & time');return;}
        const when=new Date(val).getTime();
        const r=await fetch('/api/studio/posts/'+id+'/schedule',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({when})});
        const j=await r.json().catch(function(){return {};});
        if(!r.ok){pmToast(j.error||'error');return;}
        if(j.warnings&&j.warnings.length){ pmToast('Scheduled. Heads up: '+j.warnings.join(' '),'info'); }
        await load(); }
      async function loadRecurring(){
        try{
          const r=await fetch('/api/recurring');
          if(!r.ok){ document.getElementById('recurringList').innerHTML='<p class="pm-note">Could not load your schedules \u2014 refresh to try again.</p>'; return; }
          const {jobs}=await r.json();
          document.getElementById('recurringList').innerHTML=(jobs||[]).map(function(j){
            var when=j.next_run_at?new Date(j.next_run_at).toLocaleString():'\u2014';
            var paused=!j.active;
            return '<div class="pm-item" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
              +'<span style="flex:1;min-width:200px">'
              +'<strong>'+esc(pmPlat(j.platform))+'</strong> \xB7 '+esc(j.goal)
              +' \xB7 <span class="muted">'+esc(String(j.count))+' every '+esc(j.cadence)+'</span>'
              +'<br><span class="pm-meta">'+(paused?'Paused':'Next run: '+esc(when))+'</span>'
              +'</span>'
              +'<button type="button" class="btn btn-sm" data-rec-act="'+(paused?'resume':'pause')+'" data-rec-id="'+esc(j.id)+'">'+(paused?'Resume':'Pause')+'</button>'
              +'<button type="button" class="btn btn-sm btn-danger" data-rec-act="del" data-rec-id="'+esc(j.id)+'">Delete</button>'
              +'</div>';
          }).join('') || '<div class="pm-empty"><strong>No recurring content yet</strong>Schedule one above and it will draft on its own.</div>';
        }catch(e){}
      }
      document.getElementById('recurringList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-rec-act]'):null;
        if(!b) return;
        if(b.dataset.recAct==='del') deleteRecurring(b.dataset.recId);
        else toggleRecurring(b.dataset.recId,b.dataset.recAct==='resume');
      });
      async function addRecurring(){
        var platform=document.getElementById('recPlatform').value;
        var goal=(document.getElementById('recGoal').value||'').trim();
        var count=Number(document.getElementById('recCount').value)||3;
        var cadence=document.getElementById('recCadence').value;
        if(!goal){pmToast('Add a goal first');return;}
        var r=await fetch('/api/recurring',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform,goal,count,cadence})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        document.getElementById('recGoal').value='';
        await loadRecurring();
      }
      async function toggleRecurring(id,active){
        var r=await fetch('/api/recurring/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({active:active})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        await loadRecurring();
      }
      async function deleteRecurring(id){
        if(!confirm('Delete this recurring schedule?')) return;
        var r=await fetch('/api/recurring/'+id,{method:'DELETE'});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        await loadRecurring();
      }
      // Deep link from the Content Strategy calendar: /app?goal=...&platform=...
      // Prefill (never auto-submit) so the user reviews then clicks Generate.
      function prefillGen(){
        try{
          var q=new URLSearchParams(location.search);
          var goal=q.get('goal'); var platform=q.get('platform');
          if(goal){ var gi=document.querySelector('#genCard [name=goal]'); if(gi) gi.value=goal; }
          var ps=document.querySelector('#genCard [name=platform]');
          // A link's ?platform= wins; otherwise the channel this person used last.
          var last=''; try{ last=localStorage.getItem('mrkd.genPlatform')||''; }catch(e){}
          var want=platform||last;
          if(ps&&want){ var opts=Array.prototype.slice.call(ps.options);
            if(opts.some(function(o){return o.value===want;})) ps.value=want; }
          if(ps) ps.addEventListener('change',function(){ try{ localStorage.setItem('mrkd.genPlatform',ps.value); }catch(e){} });
          if(goal||platform){ var gc=document.getElementById('genCard'); if(gc) gc.scrollIntoView({behavior:'smooth'}); }
        }catch(e){}
      }
      // The toolbar's pending/unread badges are painted by the shared design module
      // (loadQueueCount / loadNotifCount), so they work on every page that renders the
      // toolbar rather than only here.
      // --- Who posts on each channel, from this account's connections ---------------
      // Mirrors needsHand() in src/publish/connector.ts: mrkd posts only where it has a
      // live connection (a LinkedIn sign-in expires); the review-only apps go to a
      // person until then; the rest need connecting first.
      var CH_LIVE=${JSON.stringify(IMPLEMENTED_PLATFORMS).replace(/</g, "\\u003c")};
      var CH_HAND=${JSON.stringify(HANDOFF_PLATFORMS).replace(/</g, "\\u003c")};
      function channelMode(p,conns,now){
        var c=(conns||[]).filter(function(x){ return x&&x.platform===p; })[0];
        var exp=Number(c&&c.expires_at);
        if(c&&CH_LIVE.indexOf(p)>=0&&!(exp>0&&exp<=now)) return 'auto';
        if(CH_HAND.indexOf(p)>=0) return 'hand';
        return CH_LIVE.indexOf(p)>=0?'connect':'draft';
      }
      function channelNote(mode){ return {hand:'you post it',connect:'connect it first',draft:'draft only'}[mode]||''; }
      // Repurpose starts on the connected channels; with none, Instagram and Facebook.
      function repurposeDefaults(all,conns,now){
        var on=all.filter(function(p){ return channelMode(p,conns,now)==='auto'; });
        return on.length?on:all.filter(function(p){ return p==='instagram'||p==='facebook'; });
      }
      var __rpTouched=false, __rpDefault=['instagram','facebook'];
      async function loadChannels(){
        var box=document.getElementById('rpPlatforms');
        if(box) box.addEventListener('change',function(){ __rpTouched=true; });
        var conns=[];
        try{ var r=await fetch('/api/connections'); if(!r.ok) return; conns=(await r.json()).connections||[]; }catch(e){ return; }
        var now=Date.now();
        __rpDefault=repurposeDefaults(CH_LIVE.concat(CH_HAND).filter(function(p,i,a){ return a.indexOf(p)===i; }),conns,now);
        document.querySelectorAll('option[data-ch]').forEach(function(o){
          var n=channelNote(channelMode(o.value,conns,now)); o.textContent=pmPlat(o.value)+(n?' \u2014 '+n:''); });
        document.querySelectorAll('#rpPlatforms [data-ch]').forEach(function(el){
          var p=el.getAttribute('data-ch'), n=channelNote(channelMode(p,conns,now)); el.textContent=pmPlat(p)+(n?' ('+n+')':''); });
        if(box&&!__rpTouched){
          var boxes=[].slice.call(box.querySelectorAll('input[type=checkbox]'));
          var on=repurposeDefaults(boxes.map(function(b){ return b.value; }),conns,now);
          boxes.forEach(function(b){ b.checked=on.indexOf(b.value)>=0; });
        }
      }
      loadBrands(); loadFacts(); prefillBrand(); loadApproval(); loadRole(); loadMemberEmails(); load(); loadActivation(); prefillGen(); loadRecurring(); loadChannels();
    ` }} />
  {/* THE DESK: Needs you, What earned, Ideas, This week, and the next post under the
      headline. Its own script, so it adds to the page without touching the main one;
      it only calls into it through load() (to refresh the list after an approval). */}
  <script dangerouslySetInnerHTML={{ __html: `
    (function(){
      var RISE=0.776; /* tan(37.8deg), the m's rising edge */
      var LANG=${JSON.stringify(Object.fromEntries(Object.entries(CONTENT_LANGUAGES).map(([k, v]) => [k, v.label]))).replace(/</g, "\\u003c")};
      var ABBR={telegram:'TG',bluesky:'BS',mastodon:'MA',discord:'DC'};
      var BLOCKED={self_approval:'Needs another approver',already_approved:'You approved; waiting on another',role:'Needs an approver'};
      function plat(p){ return pmPlat(p); }
      function abbr(p){ return ABBR[p]||plat(p).slice(0,2).toUpperCase(); }
      function money(c){ return pmMoney(c); }
      function isAr(s){ s=String(s||''); for(var i=0;i<s.length;i++){ var c=s.charCodeAt(i); if(c>=1536&&c<=1791) return true; } return false; }
      function clip(s,n){ s=String(s==null?'':s); return s.length>n?s.slice(0,n-1)+'…':s; }
      function waited(ms){ var m=Math.round((Number(ms)||0)/60000); if(m<2) return 'just in'; if(m<60) return m+' min waiting';
        var h=Math.round(m/60); return h<48?h+'h waiting':Math.round(h/24)+' days waiting'; }
      var earnedBy={}, weekItems=null, needTotal=0;
      var reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

      // The headline names the next job: the reviews waiting, or, on a brand with
      // no posts yet, writing them. "Nothing needs you" is only true after that.
      function deskLine(){
        var el=document.getElementById('needLine'); if(!el||document.body.classList.contains('st-first')) return;
        var none=typeof __postsLoaded!=='undefined'&&__postsLoaded&&!__posts.length;
        el.textContent=needTotal?(needTotal+(needTotal===1?' post needs you.':' posts need you.')):none?'Write your first posts.':'Nothing needs you.';
      }
      function setNeed(n){
        needTotal=n;
        deskLine();
        var c=document.getElementById('needsCount'); if(c) c.textContent=n?String(n):'';
        if(typeof loadQueueCount==='function') loadQueueCount();
      }

      // --- Needs you: posts waiting on a review ---------------------------------
      async function loadNeeds(){
        var box=document.getElementById('needsList');
        try{
          var r=await fetch('/api/studio/queue'); if(!r.ok) throw new Error('queue');
          var d=await r.json(), items=d.items||[], budgets=(d.budgets||[]).length;
          // Beside reviews: posts to post by hand, posts that failed, results to add.
          var t={hand:[],failed:[],results:0};
          try{ var tr=await fetch('/api/studio/today'); if(tr.ok) t=await tr.json(); }catch(e){}
          var hand=t.hand||[], failed=t.failed||[], nres=Number(t.results)||0, nhand=Number(t.hand_count)||hand.length;
          setNeed(items.length+nhand+failed.length+nres);
          var bud=budgets?'<li class="st-more"><a href="/queue">'+budgets+(budgets===1?' budget request is':' budget requests are')+' waiting in Review</a></li>':'';
          var now=Date.now();
          var top=hand.slice(0,4).map(function(p){
            return '<li class="st-row"><div><p id="nh_'+esc(p.id)+'"'+(isAr(p.snippet)?' dir="rtl" lang="ar"':'')+'>'+esc(p.snippet)+'</p>'
              +'<div class="st-meta"><span>Post it yourself</span><span>'+esc(plat(p.platform))+'</span><span>'+esc(waited(now-Number(p.due_at)))+'</span></div></div>'
              +'<div class="st-row-acts"><a class="btn btn-sm" href="#post-'+esc(p.id)+'">Open</a>'
              +((window.__canReview||(p.assignee_id&&typeof window.__meId==='function'&&p.assignee_id===window.__meId()))?'<button type="button" class="btn btn-sm btn-accent" data-hand="'+esc(p.id)+'" aria-describedby="nh_'+esc(p.id)+'">Post it</button>':'')+'</div></li>';
          }).join('')+(nhand>4?'<li class="st-more">'+(nhand-4)+' more to post by hand</li>':'')
          +failed.slice(0,3).map(function(p){
            return '<li class="st-row"><div><p'+(isAr(p.snippet)?' dir="rtl" lang="ar"':'')+'>'+esc(p.snippet)+'</p>'
              +'<div class="st-meta"><span>Did not publish</span><span>'+esc(plat(p.platform))+'</span></div></div>'
              +'<div class="st-row-acts"><a class="btn btn-sm" href="#post-'+esc(p.id)+'">See why</a></div></li>';
          }).join('');
          var res=nres?'<li class="st-more"><a href="/dashboard">'+nres+(nres===1?' post needs its results':' posts need their results')+'</a></li>':'';
          if(!items.length){ box.innerHTML=(top||res||budgets?'':'<li class="st-empty">Nothing waiting. Posts you send to review appear here.</li>')+top+res+bud; return; }
          var shown=items.slice(0,6);
          box.innerHTML=top+shown.map(function(p){
            var a=p.approvals||{}, of=(a.need>1)?(' · '+a.have+' of '+a.need+' approvals'):'';
            // Approve is offered only where the server said it would succeed; the
            // API is the real gate either way.
            var act=p.can_approve
              ? '<button type="button" class="btn btn-sm btn-accent" data-approve="'+esc(p.id)+'">Approve</button>'
              : '<span class="pm-note" style="margin:0">'+esc(BLOCKED[p.approve_blocked_reason]||'Waiting for an approver')+'</span>';
            return '<li class="st-row"><div><p'+(isAr(p.body)?' dir="rtl" lang="ar"':'')+'>'+esc(clip(p.body,240))+'</p>'
              +'<div class="st-meta">'+pmSteps(p.status)+'<span>'+esc(plat(p.platform))+'</span><span>'+esc(waited(p.waiting_ms)+of)+'</span></div></div>'
              +'<div class="st-row-acts"><a class="btn btn-sm" href="#post-'+esc(p.id)+'">Open</a>'+act+'</div></li>';
          }).join('')+(items.length>shown.length?'<li class="st-more"><a href="/queue">'+(items.length-shown.length)+' more in Review</a></li>':'')+res+bud;
        }catch(e){ box.innerHTML='<li class="st-empty">Could not load what needs you. Refresh to try again.</li>'; }
      }
      window.__refreshNeeds=loadNeeds;
      document.getElementById('needsList').addEventListener('click',async function(ev){
        var hb=ev.target.closest('[data-hand]'); if(hb){ if(typeof openHandoff==='function') openHandoff(hb.getAttribute('data-hand')); return; }
        var b=ev.target.closest('[data-approve]'); if(!b||b.disabled) return;
        var row=b.closest('.st-row'); b.disabled=true;
        try{
          var r=await fetch('/api/studio/posts/'+encodeURIComponent(b.getAttribute('data-approve'))+'/review',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({decision:'approved'})});
          var j={}; try{ j=await r.json(); }catch(e){}
          if(!r.ok){ b.disabled=false; pmToast(BLOCKED[j.reason]||j.error||'Could not approve this post.'); return; }
          // Still pending means your sign-off counted but another is required.
          if(j.status==='pending_review'){ b.textContent='You approved'; return; }
          var st=row.querySelector('.pm-steps'); if(st) st.outerHTML=pmSteps(j.status||'approved');
          leave(row);
        }catch(e){ b.disabled=false; pmToast('Could not reach the server. Try again.'); }
      });
      function leave(row){
        function done(){
          // Keep keyboard focus on the list: the next Approve, else the heading.
          var nx=row.nextElementSibling&&row.nextElementSibling.querySelector('[data-approve]');
          var had=row.contains(document.activeElement)||document.activeElement===document.body;
          row.remove();
          if(had){ if(nx) nx.focus(); else { var hd=document.getElementById('needsH'); if(hd) hd.focus(); } }
          if(typeof load==='function') load(); else loadNeeds(); loadWeek(); }
        if(reduce||!row.animate){ done(); return; }
        // Hold a beat so the struck shard is seen, then leave on the m's angle.
        setTimeout(function(){
          var h=row.offsetHeight; row.style.setProperty('--run',(h/RISE).toFixed(1)+'px'); row.classList.add('st-leave');
          row.animate([{height:h+'px'},{height:'0px',paddingTop:'0px',paddingBottom:'0px'}],
            {duration:280,delay:220,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'}).onfinish=done;
        },350);
      }

      // --- What earned: best posts by recorded revenue ---------------------------
      async function loadEarned(){
        var box=document.getElementById('earnedList'), foot=document.getElementById('earnedFoot');
        try{
          var r=await fetch('/api/metrics/by-post'); if(!r.ok) throw new Error('metrics');
          var rows=((await r.json()).posts)||[], rev=0, spend=0;
          rows.forEach(function(x){ var v=Number(x.revenue_cents)||0; earnedBy[x.post_id]=v; rev+=v; spend+=Number(x.spend_cents)||0; });
          var top=rows.filter(function(x){ return (Number(x.revenue_cents)||0)>0; }).slice(0,5);
          if(!top.length){ box.innerHTML='<li class="st-empty">Record results on published posts and what each one earned shows here, best first.</li>'; foot.hidden=true; renderWeek(); return; }
          var max=Number(top[0].revenue_cents)||1;
          box.innerHTML=top.map(function(x,i){
            var bits=[plat(x.platform)];
            if((Number(x.spend_cents)||0)>0) bits.push(money(x.spend_cents)+' spent');
            var roi=(x.roi_pct==null||!isFinite(Number(x.roi_pct)))?'':' · ROI <b>'+Math.round(Number(x.roi_pct)).toLocaleString('en-US')+'%</b>';
            var w=Math.max(6,Math.round((Number(x.revenue_cents)||0)/max*100));
            return '<li><a class="st-led" href="#post-'+esc(x.post_id)+'">'
              +'<div class="st-led-t"><p'+(isAr(x.snippet)?' dir="rtl" lang="ar"':'')+'>'+esc(x.snippet||'Untitled post')+'</p><span class="num">'+esc(money(x.revenue_cents))+'</span></div>'
              +'<div class="st-led-m">'+esc(bits.join(' · '))+roi+'</div>'
              +'<i class="st-bar'+(i===0?' top':'')+'" style="width:'+w+'%;animation-delay:'+(i*60)+'ms"></i></a></li>';
          }).join('');
          var roiAll=spend>0?Math.round((rev-spend)/spend*100):null;
          foot.innerHTML='<span>'+rows.length+(rows.length===1?' post':' posts')+(roiAll==null?'':' · ROI <b>'+roiAll.toLocaleString('en-US')+'%</b>')+'</span>'
            +'<span><b>'+esc(money(rev))+'</b> earned in all</span>';
          foot.hidden=false;
        }catch(e){ box.innerHTML='<li class="st-empty">Could not load earnings. Refresh to try again.</li>'; foot.hidden=true; }
        renderWeek();
      }

      // --- Ideas: the starter calendar of the latest strategy report -------------
      // Only ideas the account's own strategy produced; with none, it says where
      // they come from rather than inventing any.
      async function loadIdeas(){
        var box=document.getElementById('ideasList');
        var none='<p class="st-idea-none">Run a content strategy in Research and its starter ideas land here, one click from a draft.</p><a class="btn btn-sm" href="/research">Open Research</a>';
        try{
          var r=await fetch('/api/research'); if(!r.ok) throw new Error('research');
          var s=(((await r.json()).reports)||[]).filter(function(x){ return x.kind==='strategy'; })[0];
          if(!s){ box.innerHTML=none; return; }
          var r2=await fetch('/api/research/'+encodeURIComponent(s.id)); if(!r2.ok) throw new Error('report');
          var c=(await r2.json()).content||{};
          var ideas=(c.starter_calendar||[]).filter(function(x){ return x&&x.idea; }).slice(0,3);
          if(!ideas.length){ box.innerHTML=none; return; }
          // Who posts it, off the real connections (channelMode, in the main script).
          var conns=[]; try{ var cr=await fetch('/api/connections'); if(cr.ok) conns=(await cr.json()).connections||[]; }catch(e){}
          var now=Date.now();
          box.innerHTML=ideas.map(function(x){
            var pl=String(x.platform||'').toLowerCase(); var note=pl?channelNote(channelMode(pl,conns,now)):''; var sub=[x.pillar,pl?(plat(pl)+(note?' ('+note+')':'')):''].filter(Boolean).join(' · ');
            return '<div class="st-idea"><svg class="pm-sh" aria-hidden="true"><use href="#pm-sh"/></svg><p>'+esc(x.idea)+'</p>'
              +(sub?'<small>'+esc(sub)+'</small>':'')
              +'<button type="button" data-idea="'+esc(x.goal||x.idea)+'" data-platform="'+esc(String(x.platform||'').toLowerCase())+'">Draft it</button></div>';
          }).join('');
        }catch(e){ box.innerHTML=none; }
      }
      function toComposer(goal,platform){
        var g=document.querySelector('#genCard [name=goal]'), ps=document.querySelector('#genCard [name=platform]');
        if(g&&goal) g.value=goal;
        if(ps&&platform&&Array.prototype.some.call(ps.options,function(o){ return o.value===platform; })) ps.value=platform;
        var gc=document.getElementById('genCard'); if(gc) gc.scrollIntoView({block:'center'}); if(g) g.focus();
      }
      document.getElementById('ideasList').addEventListener('click',function(ev){
        var b=ev.target.closest('[data-idea]'); if(b) toComposer(b.getAttribute('data-idea'),b.getAttribute('data-platform'));
      });

      // --- This week, and the next post under the headline -----------------------
      async function loadWeek(){
        try{ var r=await fetch('/api/studio/calendar'); weekItems=r.ok?(((await r.json()).items)||[]):[]; }catch(e){ weekItems=[]; }
        renderWeek(); renderNext();
      }
      window.loadStudioWeek=loadWeek;
      function dayStart(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
      function renderWeek(){
        var box=document.getElementById('weekDays'); if(!box||!weekItems) return;
        var today=dayStart(new Date()), start=new Date(today); start.setDate(today.getDate()-((today.getDay()+6)%7));
        var total=0, html='';
        for(var i=0;i<7;i++){
          var d=new Date(start); d.setDate(start.getDate()+i);
          var key=d.toDateString(), isToday=key===today.toDateString(), past=d<today;
          var list=weekItems.filter(function(it){ return new Date(Number(it.when)).toDateString()===key; })
            .sort(function(a,b){ return Number(a.when)-Number(b.when); });
          total+=list.length;
          var chips=list.map(function(it){
            var t=new Date(Number(it.when)).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
            var e=earnedBy[it.id]||0, retry=it.status==='scheduled'&&Number(it.publish_attempts)>0;
            var right=(it.status==='published'&&e>0)?'<span class="p earned">'+esc(money(e))+'</span>':'<span class="p">'+esc(abbr(it.platform))+'</span>';
            if(retry) right='<span class="p retry">Retrying</span>';
            return '<a class="st-wk'+(past?' past':'')+(retry?' retry':'')+'" href="#post-'+esc(it.id)+'" title="'+esc(plat(it.platform)+': '+(it.snippet||''))+'">'
              +pmSteps(it.status,true)+'<span class="t">'+esc(t)+'</span>'+right+'</a>';
          }).join('');
          if(!list.length&&!past) chips='<button type="button" class="st-fill" data-fill>Fill the gap</button>';
          html+='<div class="st-day'+(isToday?' today':'')+'"><div class="st-dh">'
            +(isToday?'<svg class="pm-sh" aria-hidden="true"><use href="#pm-sh"/></svg>':'')
            +'<b>'+d.getDate()+'</b>'+(isToday?'Today':d.toLocaleDateString('en-US',{weekday:'short'}))+'</div>'+chips+'</div>';
        }
        box.innerHTML=html;
        var wc=document.getElementById('weekCount'); if(wc) wc.textContent=total+(total===1?' post':' posts');
      }
      function renderNext(){
        var el=document.getElementById('nextPost'), tx=document.getElementById('nextPostText'); if(!el||!tx||!weekItems) return;
        var now=Date.now(), up=weekItems.filter(function(it){ return it.status==='scheduled'&&Number(it.when)>now&&!(Number(it.publish_attempts)>0); })
          .sort(function(a,b){ return Number(a.when)-Number(b.when); })[0];
        if(!up){ el.hidden=true; return; }
        var mins=Math.max(1,Math.round((Number(up.when)-now)/60000)), h=Math.floor(mins/60), m=mins%60;
        var inTxt=h>=48?Math.round(h/24)+' days':(h?h+'h '+m+'m':m+'m');
        tx.innerHTML='Next post goes out in <b>'+esc(inTxt)+'</b> on '+esc(plat(up.platform));
        el.hidden=false;
      }
      document.getElementById('weekDays').addEventListener('click',function(ev){
        if(ev.target.closest('[data-fill]')) toComposer('','');
      });

      // --- Output language: the brand's own setting, shown in the composer --------
      function showLang(l){ var g=document.getElementById('genLang'); if(g) g.textContent=LANG[l]||l||'English'; }
      async function loadLang(){
        try{ var r=await fetch('/api/brand'); if(!r.ok) return; var b=(await r.json()).brand; showLang((b&&b.language)||'en');
          var db=document.getElementById('deskBrand'); if(db) db.textContent=b?b.name:'No brand yet'; }catch(e){}
      }
      document.getElementById('deskBrandSwitch').addEventListener('click',function(){
        var s=document.getElementById('brandSwitcher'); if(!s) return;
        if(typeof openSetup==='function') openSetup(s); s.scrollIntoView({block:'center'}); s.focus();
      });
      document.getElementById('genLangBtn').addEventListener('click',function(){
        var s=document.getElementById('brandLanguage'); if(s){ if(typeof openSetup==='function') openSetup(s); s.scrollIntoView({block:'center'}); if(!s.disabled) s.focus(); }
      });
      // Re-read after the Brand panel's own save, so the label shows what was stored.
      var bl=document.getElementById('brandLanguage'); if(bl) bl.addEventListener('change',function(){ setTimeout(loadLang,800); });

      document.addEventListener('click',function(ev){
        document.querySelectorAll('details.st-menu[open]').forEach(function(d){
          var act=d.contains(ev.target)&&ev.target.closest('[data-act]');
          if(!d.contains(ev.target)||act){ d.open=false; if(act){ var s=d.querySelector('summary'); if(s) s.focus(); } }
        });
      });
      document.addEventListener('focusin',function(ev){
        document.querySelectorAll('details.st-menu[open]').forEach(function(d){ if(!d.contains(ev.target)) d.open=false; });
      });
      // A More button that wrapped to the left of its row opens its menu rightwards, so it never spills under the sidebar.
      document.addEventListener('toggle',function(ev){
        var d=ev.target; if(!d.open||!d.classList||!d.classList.contains('st-menu')) return;
        var l=d.querySelector('.st-menu-list'), row=d.closest('.st-acts')||d.parentElement; if(!l||!row) return;
        l.style.left=''; l.style.right='';
        if(l.getBoundingClientRect().left<row.getBoundingClientRect().left){ l.style.left='0'; l.style.right='auto'; }
      },true);
      // Escape closes an open menu and hands focus back to its More button.
      document.addEventListener('keydown',function(ev){
        if(ev.key!=='Escape') return;
        var d=document.querySelector('details.st-menu[open]'); if(!d) return;
        d.open=false; var s=d.querySelector('summary'); if(s) s.focus();
      });
      var goal=document.querySelector('#genCard [name=goal]');
      if(goal) goal.addEventListener('keydown',function(ev){
        if(ev.key==='Enter'&&(ev.metaKey||ev.ctrlKey)){ ev.preventDefault(); var f=goal.form; if(f&&f.requestSubmit) f.requestSubmit(); }
      });
      // The next occasion within the lookahead (OCCASION_LOOKAHEAD_DAYS), as a nudge to plan for it now.
      async function loadNextOccasion(){
        try{
          var r=await fetch('/api/studio/occasions'); if(!r.ok) return;
          var n=new Date(), today=n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');
          var d=await r.json();
          var o=(d.occasions||[]).find(function(x){ return x.date>=today; }); if(!o) return;
          var days=Math.round((Date.parse(o.date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/864e5); if(days>${OCCASION_LOOKAHEAD_DAYS}) return;
          var a=document.getElementById('nextOccLink');
          a.textContent=o.name+(days===0?' is today':days===1?' is tomorrow':' in '+days+' days')+(o.expected?' (expected)':'')+'. Plan posts for it';
          a.href='/app?goal='+encodeURIComponent(o.idea+' ('+o.name+', '+o.date+')')+'#genCard';
          document.getElementById('nextOcc').hidden=false;
          // One click: a campaign for it and three drafts (run-up, the day, last call).
          var pb=document.getElementById('nextOccPlan'), msg=document.getElementById('nextOccMsg');
          pb.hidden=!window.__canEdit;
          // The role may still be loading on the first paint.
          setTimeout(function(){ if(msg.textContent==='') pb.hidden=!window.__canEdit; },1500);
          pb.onclick=async function(){
            pb.disabled=true; msg.textContent='Drafting\u2026';
            var ps=document.querySelector('#genCard [name=platform]');
            try{
              var r=await fetch('/api/studio/occasions/plan',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({date:o.date,name:o.name,platform:ps?ps.value:'instagram'})});
              var j=await r.json().catch(function(){return {};});
              if(!r.ok){ msg.textContent=j.error||'Could not draft them'; pb.disabled=false; return; }
              var days=(j.suggested||[]).map(function(t){ return new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'}); }).join(', ');
              msg.textContent='Drafted '+(j.posts||[]).length+' posts in the campaign "'+j.campaign.name+'". Suggested days: '+days+'.';
              pb.hidden=true;
              if(typeof load==='function') await load();
              var first=j.posts&&j.posts[0]; if(first){ var el=document.getElementById('post-'+first.id); if(el) el.scrollIntoView({block:'center'}); }
            }catch(e){ msg.textContent='Could not reach the server'; pb.disabled=false; }
          };
        }catch(e){}
      }
      loadNeeds(); loadEarned(); loadWeek(); loadIdeas(); loadLang(); loadNextOccasion();
    })();
  ` }} />
  <script dangerouslySetInnerHTML={{ __html: REEL_JS }} />
  <script dangerouslySetInnerHTML={{ __html: CAROUSEL_JS }} />
  <script dangerouslySetInnerHTML={{ __html: BRANDED_JS }} />
</Layout>;
export var Dashboard = () => <Layout title={`ROI \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/dashboard" />}>
  <style dangerouslySetInnerHTML={{ __html: `
      /* The bottom line is said as a sentence in the heading; this panel proves it: the
         spend/revenue bar (cut on the m's angle) and one quiet row of the figures. */
      .db-sum .pm-bar{height:10px;border-radius:0;clip-path:polygon(0 0,100% 0,calc(100% - 12.9px) 100%,0 100%)}
      .db-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:0;margin:20px 0 0;
        border-top:1px solid var(--hairline-2)}
      .db-strip>div{padding:14px 16px 4px 0}
      .db-strip dt{font-size:12.5px;font-weight:600;color:var(--ink-3)}
      .db-strip dd{margin:4px 0 0;font-size:22px;font-weight:800;letter-spacing:-.02em;color:var(--ink)}
      .db-strip>div:first-child dd{color:var(--ok)}
      /* No results yet: one empty state, none of the figures or tables it would fill. */
      body.db-empty .db-data{display:none}
      .db-empty-acts{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin-top:14px}
      .db-sum .k-total{color:var(--ink-3)}
      @media (max-width:640px){
        .db-strip{grid-template-columns:1fr;margin-top:14px}
        .db-strip>div{display:flex;justify-content:space-between;align-items:baseline;padding:10px 0;border-bottom:1px solid var(--hairline-2)}
        .db-strip dd{margin:0;font-size:15px;font-weight:700}
      }
      .rrow{padding:14px 0;border-top:1px solid var(--hairline-2)}
      .rrow:first-child{border-top:0}
      .rrow .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;align-items:end;margin-top:8px}
      .rrow input{margin:2px 0}
    ` }} />
  {/* The money, said as a sentence first; the figures sit in one quiet row under it.
      Filled by loadSummary(); until then the heading just names the page. */}
  <PageHead title={<><span id="dbLine">What the marketing made</span><span class="quiet" id="dbQuiet" hidden /></>} lede={"Every number here was recorded by you or reported by a channel. Nothing is modelled."} />
  <div class="pm-stack">
    <div id="roiNudge" class="pm-panel" style="display:none">
      <h2 style="margin:0 0 6px">No results yet</h2>
      <p style="margin:0;max-width:62ch">
        {"Once a post has results, this page shows what it earned: revenue, spend and return, per post, per platform and per campaign. Type a post's totals below to start."}
      </p>
      <div class="db-empty-acts">
        <a class="btn btn-accent" href="#results">Record a post's results</a>
        <a href="/settings#s-attribution">Or connect your store, so each sale lands on its post</a>
      </div>
    </div>
    <section class="pm-panel db-sum db-data" aria-label="Summary">
      <div class="pm-bar" aria-hidden="true">
        <i class="base" id="barSpend" style="width:0" />
        <i class="gain" id="barGain" style="width:0" />
      </div>
      <div class="pm-bar-key">
        <span class="k-spend"><span class="dot base" />{"Spend "}<b id="k_spend">{"\u2014"}</b></span>
        <span class="k-gain"><span class="dot gain" />{"Profit "}<b id="k_gain">{"\u2014"}</b></span>
        <span class="k-total"><span id="k_totalLbl">{"Whole bar: revenue "}</span><b id="k_revenue">{"\u2014"}</b></span>
      </div>
      <dl class="db-strip">
        <div><dt>Revenue</dt><dd id="k_rev2">{"\u2014"}</dd></div>
        <div><dt>Profit</dt><dd id="k_profit">{"\u2014"}</dd></div>
        <div><dt>ROI</dt><dd id="k_roi">{"\u2014"}</dd></div>
        <div><dt>Return on spend (ROAS)</dt><dd id="k_roas">{"\u2014"}</dd></div>
        <div><dt>Interactions</dt><dd id="k_interactions">{"\u2014"}</dd></div>
        <div><dt>Engagement</dt><dd id="k_engagement">{"\u2014"}</dd></div>
        <div><dt>Published</dt><dd id="k_published">{"\u2014"}</dd></div>
      </dl>
      <p class="pm-note" id="roiSub" />
    </section>
    <Panel class="db-data" title="Revenue vs spend over time" sub={"Every day in the last 30, money in against money out. The solid line is revenue; the dotted line is spend. A widening gap is widening profit \u2014 and it is drawn only from what you recorded."}><div id="trendBox" class="pm-spark"><Skeleton rows={2} /></div></Panel>
    <Panel class="db-data" title="Per-post performance" sub={"Which posts actually made money. Sorted by revenue \u2014 the best is marked, and anything that lost money is called out."}>
      <div class="pm-scroll">
        <table class="pm-tbl cards">
          <thead>
            <tr>
              <th>Post</th>
              <th>Platform</th>
              <th class="num">Spend</th>
              <th class="num">Revenue</th>
              <th class="num">ROI %</th>
              <th class="num">ROAS</th>
              <th />
            </tr>
          </thead>
          <tbody id="byPostBody"><SkeletonRows cols={7} rows={3} /></tbody>
        </table>
      </div>
    </Panel>
    <Panel class="db-data" title="By platform" sub="Which channels return the most, in money.">
      <div class="pm-scroll">
        <table class="pm-tbl cards">
          <thead>
            <tr>
              <th>Platform</th>
              <th class="num">Spend</th>
              <th class="num">Revenue</th>
              <th class="num">ROI %</th>
              <th class="num">ROAS</th>
            </tr>
          </thead>
          <tbody id="byPlatformBody"><SkeletonRows cols={5} rows={3} /></tbody>
        </table>
      </div>
    </Panel>
    <Panel class="db-data" title="By campaign" sub="How each campaign is doing against what you recorded for its posts — spend, revenue, and ROI. Campaigns with no recorded posts yet sit at the bottom.">
      <div class="pm-scroll">
        <table class="pm-tbl cards">
          <thead>
            <tr>
              <th>Campaign</th>
              <th class="num">Posts</th>
              <th class="num">Spend</th>
              <th class="num">Revenue</th>
              <th class="num">ROI %</th>
              <th />
            </tr>
          </thead>
          <tbody id="byCampaignBody"><SkeletonRows cols={6} rows={3} /></tbody>
        </table>
      </div>
    </Panel>
    <section class="pm-panel">
      <div class="pm-hd">
        <div style="flex:1;min-width:180px">
          <h2 id="audienceTitle">Audience</h2>
          <p class="pm-sub">
            Enter your follower counts by hand to track growth. mrkd does not read them from your channels.
          </p>
        </div>
        <div class="pm-stat" style="min-width:150px">
          <span class="k">Total followers</span>
          <strong class="v" id="audTotal">{"\u2014"}</strong>
        </div>
      </div>
      <div id="audienceList"><Skeleton rows={2} /></div>
      <hr class="pm-rule" />
      <div class="pm-row" style="align-items:flex-end;gap:8px">
        <div>
          <label>Platform</label>
          <select id="audPlatform" style="width:auto;margin:0">
            <PlatformOptions plain />
          </select>
        </div>
        <div>
          <label>Followers</label>
          <input type="number" min="0" id="audFollowers" style="margin:0" />
        </div>
        <button type="button" class="btn" onclick="recordFollowers()">Save</button>
      </div>
    </section>
    <Panel id="results" title="Results per post" actions={<a class="btn btn-sm db-data" href="/api/metrics/export.csv" download>Download results (CSV)</a>} sub="Type each post's totals so far, as the platform shows them. Saving again replaces them, so nothing is counted twice. Store sales and link clicks are added on their own."><p id="shotHint" hidden>{"Upload a screenshot of the post's insights; mrkd fills the numbers for you to check, then you save."}</p><div id="postList"><Skeleton rows={3} /></div></Panel>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      const money = c => pmMoney(c);
      const numOr0 = v => { const n=Number(v); return Number.isFinite(n)?n:0; };
      async function loadSummary(){
        const r=await fetch('/api/metrics/summary'); if(!r.ok) return; const s=await r.json();
        document.getElementById('k_revenue').textContent=money(s.revenue_cents);
        document.getElementById('k_rev2').textContent=money(s.revenue_cents);
        document.getElementById('k_spend').textContent=money(s.spend_cents);
        document.getElementById('k_profit').textContent=money(s.profit_cents);
        document.getElementById('k_roi').textContent=s.roi_pct==null?'\u2014':Math.round(s.roi_pct).toLocaleString('en-US')+'%';
        document.getElementById('k_roas').textContent=s.roas==null?'\u2014':s.roas.toFixed(2)+'x';
        document.getElementById('k_interactions').textContent=((s.likes||0)+(s.comments||0)+(s.shares||0)).toLocaleString();
        document.getElementById('k_engagement').textContent=s.engagement_rate_pct==null?'\u2014':s.engagement_rate_pct.toFixed(2)+'%';
        // The proof, in form: how much of the revenue bar is spend (quiet ink) vs the
        // gain above it (the one accent). denom is the longer of the two, so an
        // over-spend shows the bar filled with spend and no gain \u2014 honest, not flattering.
        var rev=numOr0(s.revenue_cents), spd=numOr0(s.spend_cents);
        var denom=Math.max(rev,spd,1);
        var spendW=Math.max(0,Math.min(100,spd/denom*100));
        var gainW=rev>spd?Math.max(0,Math.min(100,(rev-spd)/denom*100)):0;
        document.getElementById('barSpend').style.width=spendW+'%';
        document.getElementById('barGain').style.width=gainW+'%';
        // The key names what the bar shows: the cobalt part is profit, and the
        // whole bar is revenue -- unless spend beat revenue, when it is spend.
        var kg=document.getElementById('k_gain'); kg.textContent=money(rev-spd); kg.style.color=rev<spd?'var(--bad)':'';
        document.getElementById('k_totalLbl').textContent=rev>=spd?'Whole bar: revenue ':'Revenue ';
        var sub=document.getElementById('roiSub');
        if(sub) sub.textContent=spd>0
          ? 'Measured on '+money(s.spend_cents)+' of tracked spend.'
          : 'What every '+pmCurrencyName()+' of spend brought back.';
        // The sentence: what the posts made, then what each dollar returned.
        if(rev>0){
          document.getElementById('dbLine').textContent='Your posts made '+money(rev)+'.';
          var q=document.getElementById('dbQuiet');
          // Said in the account's currency: "every $1 brought back $3.27".
          q.textContent=spd>0?('On '+money(spd)+' of spend, every '+money(100)+' brought back '+money(Math.round(rev/spd*100))+'.'):'With no spend recorded.';
          q.hidden=false;
        } else {
          document.getElementById('dbLine').textContent='What the marketing made';
          document.getElementById('dbQuiet').hidden=true;
        }
      }
      async function loadPosts(){
        // A placeholder that never resolves is its own kind of lie: replace it.
        const r=await fetch('/api/studio/posts');
        if(!r.ok){ document.getElementById('postList').innerHTML='<p class="pm-note">Could not load your posts \u2014 refresh to try again.</p>'; return; }
        const {posts}=await r.json();
        const published=posts.filter(p=>p.status==='published').length;
        // Nothing written yet: the way to results starts in the Studio, not below.
        if(!posts.length){ var na=document.querySelector('#roiNudge .btn-accent'); if(na){ na.href='/app'; na.textContent='Write posts in Studio'; } }
        document.getElementById('k_published').textContent=String(published);
        // Ids travel in data-*, read by the one delegated listener below \u2014 never
        // spliced into an inline onclick, where a value is decoded twice.
        // What the team entered before, so the boxes show today's totals to
        // correct, and what arrived on its own, so nobody types it in twice. If
        // this does not load, Save stays off: saving empty boxes would wipe totals.
        var entered={}, auto={}, loaded=false;
        try{ var er=await fetch('/api/metrics/entered'); if(er.ok){ var ej=await er.json(); entered=ej.results||{}; auto=ej.auto||{}; loaded=true; } }catch(e){}
        var val=function(p,f,money){ var e=entered[p.id]; if(!e||!e[f]) return ''; return ' value="'+esc(String(money?e[f]/100:e[f]))+'"'; };
        var box=function(p,key,f,label,money){ var id=key+'_'+esc(p.id);
          return '<div><label for="'+id+'">'+label+'</label><input type="number" min="0"'+(money?' step="0.01"':'')+' id="'+id+'"'+val(p,f,money)+'></div>'; };
        var autoLine=function(p){ var a=auto[p.id]; if(!a) return ''; var bits=[];
          if(a.clicks) bits.push(a.clicks+' link click'+(a.clicks===1?'':'s'));
          if(a.revenue_cents) bits.push(pmMoney(a.revenue_cents)+' in sales');
          var eng=(a.likes||0)+(a.comments||0)+(a.shares||0); if(eng) bits.push(eng+' synced interactions');
          return bits.length?'<p class="pm-meta" style="margin:4px 0 0">Already counted on its own: '+esc(bits.join(', '))+'. Type only what the platform shows beyond these.</p>':''; };
        document.getElementById('postList').innerHTML=(loaded?'':'<p class="pm-note" role="alert">Could not load the results already entered, so saving is off to protect them. Refresh to try again.</p>')+posts.map(p=>
          '<div class="rrow" id="res-'+esc(p.id)+'">'
          +'<div class="pm-row" style="gap:8px"><span class="pill">'+esc(pmPlat(p.platform))+'</span>'
            +'<span class="pill">'+esc(pmStatus(p.status))+'</span></div>'
          +'<div style="margin-top:6px" id="resT_'+esc(p.id)+'" dir="auto">'+esc((p.body||'').slice(0,120))+'</div>'
          +autoLine(p)
          +'<div class="grid" role="group" aria-labelledby="resT_'+esc(p.id)+'">'
          +box(p,'imp','impressions','Impressions',false)
          +box(p,'clk','clicks','Clicks',false)
          +box(p,'spd','spend_cents','Spend ('+esc(pmCurrency)+')',true)
          +box(p,'rev','revenue_cents','Revenue ('+esc(pmCurrency)+')',true)
          +box(p,'lik','likes','Likes',false)
          +box(p,'cmt','comments','Comments',false)
          +box(p,'shr','shares','Shares',false)
          +'<div><button type="button" class="btn" data-record-id="'+esc(p.id)+'" aria-describedby="resT_'+esc(p.id)+'"'+(loaded?'':' disabled')+'>Save</button>'
          +' <button type="button" class="btn btn-sm btn-quiet" data-shot-for="'+esc(p.id)+'" aria-describedby="resT_'+esc(p.id)+' shotHint">Read from screenshot</button>'
          +'<input type="file" accept="image/png,image/jpeg,image/webp" id="shot_'+esc(p.id)+'" data-shot-id="'+esc(p.id)+'" hidden>'
          +' <span class="pm-meta" id="resMsg_'+esc(p.id)+'" role="status"></span></div>'
          +'</div></div>').join('')
          || '<div class="pm-empty"><strong>Nothing to measure yet</strong>Generate and publish something in the Studio, then record how it did.</div>';
        jumpToResult();
      }
      // Arriving from "How did it do?": the rows render after load, so jump to
      // the post and put the cursor in its first box by hand.
      function jumpToResult(){
        var m=/^#res-(.+)$/.exec(location.hash); if(!m) return;
        var id; try{ id=decodeURIComponent(m[1]); }catch(e){ return; }
        var row=document.getElementById('res-'+id); if(!row) return;
        row.scrollIntoView({block:'center'}); var i=row.querySelector('input'); if(i) i.focus({preventScroll:true});
      }
      // A screenshot of the post's insights fills the boxes; a person checks, then saves.
      document.getElementById('postList').addEventListener('change',async function(ev){
        var inp=ev.target; if(!inp||!inp.dataset||!inp.dataset.shotId) return;
        var id=inp.dataset.shotId, f=inp.files&&inp.files[0], msg=document.getElementById('resMsg_'+id); if(!f) return;
        if(msg){ msg.textContent='Reading the screenshot\u2026'; msg.style.color='var(--ink-3)'; }
        var fd=new FormData(); fd.append('image',f); inp.value='';
        try{
          var r=await fetch('/api/metrics/'+encodeURIComponent(id)+'/read-screenshot',{method:'POST',body:fd});
          var j=await r.json().catch(function(){return {};});
          if(!r.ok){ if(msg){ msg.textContent=j.error||'Could not read it'; msg.style.color='var(--bad)'; } return; }
          var map={impressions:'imp_',clicks:'clk_',likes:'lik_',comments:'cmt_',shares:'shr_'};
          Object.keys(map).forEach(function(k){ var v=j.read&&j.read[k]; if(v!=null){ var el=document.getElementById(map[k]+id); if(el) el.value=String(v); } });
          if(msg){ msg.textContent=j.found?'Filled '+j.found+' number'+(j.found===1?'':'s')+' from the screenshot. Check them, then Save.':'No numbers found in that image. Type them instead.'; msg.style.color=j.found?'var(--ink-2)':'var(--bad)'; }
        }catch(e){ if(msg){ msg.textContent='Could not reach the server'; msg.style.color='var(--bad)'; } }
      });
      document.getElementById('postList').addEventListener('click',function(ev){
        var s=ev.target&&ev.target.closest?ev.target.closest('[data-shot-for]'):null;
        if(s){ var fi=document.getElementById('shot_'+s.dataset.shotFor); if(fi) fi.click(); return; }
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-record-id]'):null;
        if(b) record(b.dataset.recordId);
      });
      async function record(id){
        const body={
          impressions:numOr0(document.getElementById('imp_'+id).value),
          clicks:numOr0(document.getElementById('clk_'+id).value),
          spend_cents:Math.round(numOr0(document.getElementById('spd_'+id).value)*100),
          revenue_cents:Math.round(numOr0(document.getElementById('rev_'+id).value)*100),
          likes:numOr0(document.getElementById('lik_'+id).value),
          comments:numOr0(document.getElementById('cmt_'+id).value),
          shares:numOr0(document.getElementById('shr_'+id).value),
        };
        const r=await fetch('/api/metrics/'+encodeURIComponent(id)+'/entered',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        var msg=document.getElementById('resMsg_'+id);
        if(!r.ok){ var j=await r.json().catch(function(){return {};}); if(msg){ msg.textContent=j.error||'Could not save'; msg.style.color='var(--bad)'; } return; }
        if(msg){ msg.textContent='Saved.'; msg.style.color='var(--ok)'; }
        await loadSummary();
      }
      // esc(): the shared FULL escaper. This page used to carry a '<'-only copy;
      // nothing here feeds it into an inline handler, so the upgrade is safe.
      var pct = v => v==null?'\u2014':Math.round(v).toLocaleString('en-US')+'%';
      var roasFmt = v => v==null?'\u2014':v.toFixed(2)+'x';
      async function loadByPost(){
        const body=document.getElementById('byPostBody');
        const r=await fetch('/api/metrics/by-post');
        if(!r.ok){ body.innerHTML='<tr><td colspan="7" class="muted">Could not load per-post results.</td></tr>'; return; }
        const {posts}=await r.json();
        var nudge=document.getElementById('roiNudge'); if(nudge) nudge.style.display=posts.length?'none':'block';
        document.body.classList.toggle('db-empty',!posts.length);
        if(!posts.length){ body.innerHTML='<tr><td colspan="7" class="muted">No results recorded yet \u2014 publish a post, then record how it did. That\\'s how the system proves ROI.</td></tr>'; return; }
        body.innerHTML=posts.map((p,i)=>{
          const loss=p.revenue_cents<p.spend_cents;
          const cls=(i===0?'best':'')+(loss?' loss':'');
          return '<tr class="'+cls.trim()+'">'
            +'<td>'+esc(p.snippet)+(i===0?' <span class="pill pill-accent">best</span>':'')
              +(loss?' <span class="pill pill-bad">lost money</span>':'')
              // Where the revenue figure came from, so no number is unexplained.
              +((p.revenue_sources||[]).length?'<div class="pm-meta" style="margin-top:3px">Revenue: '+(p.revenue_sources||[]).map(function(s){ return s==='store'?'from your store':s==='scroll'?'from Scroll':'entered by your team'; }).join(', ')+'</div>':'')
            +'</td>'
            +'<td><span class="pill">'+esc(pmPlat(p.platform))+'</span></td>'
            +'<td class="num">'+money(p.spend_cents)+'</td>'
            +'<td class="num">'+money(p.revenue_cents)+'</td>'
            +'<td class="num">'+pct(p.roi_pct)+'</td>'
            +'<td class="num">'+roasFmt(p.roas)+'</td>'
            +'<td>'+(loss?'':'<button type="button" class="btn btn-sm" data-more-id="'+esc(p.post_id)+'">Make more like this</button>')+'</td>'
          +'</tr>';
        }).join('');
      }
      document.getElementById('byPostBody').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-more-id]'):null;
        if(b) makeMore(b.dataset.moreId);
      });
      async function makeMore(id){
        const r=await fetch('/api/studio/posts/'+id+'/variations',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({count:3})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        if(confirm('3 new drafts created from your winner. Open Studio to review them?')) location.href='/app';
      }
      async function loadByPlatform(){
        const body=document.getElementById('byPlatformBody');
        const r=await fetch('/api/metrics/by-platform');
        if(!r.ok){ body.innerHTML='<tr><td colspan="5" class="muted">Could not load per-platform results.</td></tr>'; return; }
        const {platforms}=await r.json();
        if(!platforms.length){ body.innerHTML='<tr><td colspan="5" class="muted">No results recorded yet.</td></tr>'; return; }
        body.innerHTML=platforms.map(p=>
          '<tr><td><span class="pill">'+esc(pmPlat(p.key))+'</span></td>'
          +'<td class="num">'+money(p.spend_cents)+'</td>'
          +'<td class="num">'+money(p.revenue_cents)+'</td>'
          +'<td class="num">'+pct(p.roi_pct)+'</td>'
          +'<td class="num">'+roasFmt(p.roas)+'</td></tr>'
        ).join('');
      }
      async function loadByCampaign(){
        const body=document.getElementById('byCampaignBody');
        const r=await fetch('/api/metrics/by-campaign');
        if(!r.ok){ body.innerHTML='<tr><td colspan="6" class="muted">Could not load campaign results.</td></tr>'; return; }
        const {campaigns}=await r.json();
        if(!campaigns.length){ body.innerHTML='<tr><td colspan="6" class="muted">No campaigns yet \\u2014 create one in the Studio.</td></tr>'; return; }
        body.innerHTML=campaigns.map(c=>
          '<tr><td>'+esc(c.name)+(c.goal?' <span class="pill">'+esc(c.goal)+'</span>':'')+'</td>'
          +'<td class="num">'+c.posts+'</td>'
          +'<td class="num">'+money(c.spend_cents)+'</td>'
          +'<td class="num">'+money(c.revenue_cents)+'</td>'
          +'<td class="num">'+pct(c.roi_pct)+'</td>'
          +'<td><button type="button" class="btn btn-sm" data-cid="'+esc(c.id)+'">View</button></td>'
        ).join('');
      }
      // The trend, hand-drawn from the same series roi.ts buckets. sparkPath/sparkArea
      // and esc() are the shared helpers from src/ui/design.tsx. The SVG is built from
      // COMPUTED NUMBERS (path coordinates, the endpoint rect) \u2014 nothing user-controlled
      // reaches the markup through a path \u2014 and the only text nodes (money + day labels)
      // go through esc(). I plot revenue vs spend, not ROI, on purpose: revenue and spend
      // are always-defined raw money, whereas ROI is undefined on a no-spend day, so this
      // line never has to lie about a gap (the null a no-spend day carries).
      function dayShort(s){ return String(s==null?'':s).slice(5); }
      async function loadTrend(){
        var box=document.getElementById('trendBox');
        var r=await fetch('/api/metrics/trend?days=30');
        if(!r.ok){ box.innerHTML='<p class="pm-note">Could not load the trend \u2014 refresh to try again.</p>'; return; }
        var d=await r.json(); var series=(d&&d.series)||[];
        // A new account has a full window of empty days \u2014 a designed empty state, not a
        // flat line pinned to the axis (which would read as "we made nothing", a claim
        // the account never made).
        var hasData=series.some(function(p){ return numOr0(p.revenue_cents)>0||numOr0(p.spend_cents)>0; });
        if(!hasData){
          box.innerHTML='<div class="pm-empty"><strong>No trend yet</strong>Record results on your published posts and your revenue against spend draws here, day by day.</div>';
          return;
        }
        var n=series.length, last=series[n-1], i;
        var rev=series.map(function(p){ return numOr0(p.revenue_cents)/100; });
        var spd=series.map(function(p){ return numOr0(p.spend_cents)/100; });
        var max=0; for(i=0;i<n;i++){ if(rev[i]>max)max=rev[i]; if(spd[i]>max)max=spd[i]; } if(max<=0)max=1;
        var W=720, H=160, padTop=14, plotH=H-padTop-28;
        var opts={min:0,max:max};
        var revLine=sparkPath(rev,W,plotH,opts), revArea=sparkArea(rev,W,plotH,opts), spendLine=sparkPath(spd,W,plotH,opts);
        var grid=''; [0,0.5,1].forEach(function(f){ var y=(plotH*f).toFixed(2);
          grid+='<line class="'+(f===1?'axis':'grid')+'" x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'"/>'; });
        // the ONE emphasised point \u2014 the latest revenue \u2014 a small gold rounded-rect
        // (a squircle; the house rule bans circles), sitting at the right edge.
        var ex=W, ey=padTop+plotH-(rev[n-1]/max)*plotH;
        var g='<g transform="translate(0,'+padTop+')">'+grid
          +'<path class="rev-area" d="'+revArea+'"></path>'
          +'<path class="spend-line" d="'+spendLine+'"></path>'
          +'<path class="rev-line" d="'+revLine+'"></path></g>';
        var svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Revenue against spend over the last '+n+' days">'
          +g
          +'<rect class="tip" x="'+(ex-3.5).toFixed(2)+'" y="'+(ey-3.5).toFixed(2)+'" width="7" height="7" rx="2.5"></rect>'
          +'<text class="tick" x="2" y="'+(padTop-4)+'">'+esc(money(max*100))+'</text>'
          +'<text class="tick" x="0" y="'+(H-8)+'">'+esc(dayShort(series[0].day))+'</text>'
          +'<text class="tick" x="'+W+'" y="'+(H-8)+'" text-anchor="end">'+esc(dayShort(last.day))+'</text>'
          +'</svg>';
        // Totals for the window drawn, not the last day's (usually zero) values.
        var sum=function(k){ return series.reduce(function(a,d){ return a+numOr0(d[k]); },0); };
        var key='<div class="pm-spark-key">'
          +'<span class="k-rev"><span class="dot rev"></span>Revenue <b>'+money(sum('revenue_cents'))+'</b></span>'
          +'<span class="k-spend"><span class="dot spend"></span>Spend <b>'+money(sum('spend_cents'))+'</b></span>'
          +'<span class="pm-spacer"></span>'
          +'<span>'+esc(series[0].day)+' \u2192 '+esc(last.day)+'</span></div>';
        box.innerHTML=svg+key;
      }
      const _record=record;
      record=async function(id){ await _record(id); await loadByPost(); await loadByPlatform(); await loadByCampaign(); await loadTrend(); };
      var fmtN = n => Number(n||0).toLocaleString('en-US');
      async function loadAudienceBrand(){
        try{ const r=await fetch('/api/brand'); if(!r.ok) return; const {brand}=await r.json();
          if(brand&&brand.name) document.getElementById('audienceTitle').textContent='Audience \u2014 '+brand.name; }catch(e){}
      }
      async function loadAudience(){
        const list=document.getElementById('audienceList');
        const r=await fetch('/api/metrics/audience');
        if(!r.ok){ list.innerHTML='<p class="pm-note">Could not load audience numbers \u2014 refresh to try again.</p>'; return; }
        const {platforms,total}=await r.json();
        document.getElementById('audTotal').textContent=fmtN(total);
        if(!platforms||!platforms.length){
          list.innerHTML='<div class="pm-empty"><strong>No audience data yet</strong>Record your follower counts to start tracking growth.</div>';
          return;
        }
        // Direction is carried by the ARROW as well as the colour, so the trend still
        // reads in greyscale.
        list.innerHTML=platforms.map(function(p){
          var chg;
          if(p.change==null){ chg='<span class="muted">\u2014</span>'; }
          else if(p.change>0){ chg='<span style="color:var(--ok)">\u25B2 +'+fmtN(p.change)+' since last</span>'; }
          else if(p.change<0){ chg='<span style="color:var(--bad)">\u25BC '+fmtN(p.change)+' since last</span>'; }
          else { chg='<span class="muted">no change since last</span>'; }
          return '<div class="pm-item" style="display:flex;gap:12px;align-items:baseline;flex-wrap:wrap">'
            +'<span class="pill" style="min-width:86px">'+esc(pmPlat(p.platform))+'</span>'
            +'<strong style="min-width:78px;font-variant-numeric:tabular-nums">'+fmtN(p.followers)+'</strong>'
            +'<small>'+chg+'</small></div>';
        }).join('');
      }
      async function recordFollowers(){
        var platform=document.getElementById('audPlatform').value;
        var followers=numOr0(document.getElementById('audFollowers').value);
        var r=await fetch('/api/metrics/audience',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform,followers})});
        if(!r.ok){pmToast((await r.json()).error||'error');return;}
        document.getElementById('audFollowers').value='';
        await loadAudience();
      }
      loadSummary(); loadPosts(); loadByPost(); loadByPlatform(); loadByCampaign(); loadTrend(); loadAudienceBrand(); loadAudience();
    ` }} />
</Layout>;
export var Calendar = () => <Layout title={`Content Calendar \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/calendar" />}>
  <style dangerouslySetInnerHTML={{ __html: `
      .cal-legend{display:flex;gap:16px;align-items:center;font-size:12.5px;color:var(--ink-3);flex-wrap:wrap}
      .cal-legend span{display:inline-flex;align-items:center;gap:6px}
      /* One status vocabulary: the shard, coloured as pmSteps colours the current
         step. Queued is cobalt, live is ink, a person must act is amber, failed is red. */
      svg.cal-dot{width:8px;height:10px;flex:none;fill:currentColor;overflow:visible;color:var(--accent)}
      .published .cal-dot,.cal-dot.published{color:var(--ink)}
      .failed .cal-dot,.cal-dot.failed{color:var(--bad)}
      .hand .cal-dot,.cal-dot.hand{color:var(--warn)}
      .cal-occ{display:block;font-size:11.5px;font-weight:600;line-height:1.25;color:var(--accent-ink);text-decoration:none;padding:1px 2px;overflow-wrap:anywhere}
      .cal-occ:hover{text-decoration:underline}
      .cal-plan{font:inherit;font-size:11.5px;font-weight:500;color:var(--ink-3);background:none;border:0;padding:0 2px 3px;cursor:pointer;text-align:left}
      .cal-plan:hover{color:var(--accent-ink);text-decoration:underline}
      .cal-chip.due{background:var(--warn-wash)}
      .cal-chip.due .s{color:var(--warn)}
      .cal-dow{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;margin-bottom:6px}
      .cal-dow div{font-size:12.5px;font-weight:600;color:var(--ink-3);padding-left:8px}
      /* One hairline grid, not 35 cards: the 1px gap shows the grid colour between cells. */
      .cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--hairline);
        border:1px solid var(--hairline);border-radius:var(--r-panel);overflow:hidden}
      .cal-cell{background:var(--glass-1);padding:7px;min-height:104px;min-width:0;
        display:flex;flex-direction:column;gap:4px}
      .cal-cell.blank{background:var(--glass-2)}
      .cal-cell.past .cal-daynum{color:var(--ink-3);font-weight:500}
      .cal-cell.today{background:var(--accent-wash)}
      .cal-daynum{font-size:12.5px;font-weight:700;color:var(--ink-3);font-variant-numeric:tabular-nums;padding:1px 2px}
      .cal-daynum b{display:none;font-weight:600}
      .cal-cell.today .cal-daynum{color:var(--accent-ink)}
      .cal-chip{display:block;min-width:0;border-radius:7px;padding:5px 7px;background:var(--glass-2);
        text-decoration:none;color:var(--ink)}
      a.cal-chip:hover{background:var(--hover-bg)}
      .cal-chip .top{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:650;line-height:1.2;min-width:0}
      .cal-chip .top .p{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .cal-chip .top .t{margin-left:auto;flex:none;font-weight:500;color:var(--ink-3);font-variant-numeric:tabular-nums}
      .cal-chip .s{display:block;margin-top:2px;font-size:11.5px;line-height:1.3;color:var(--ink-3);
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .cal-chip.failed{background:var(--bad-wash)}
      .cal-chip.failed .s{color:var(--bad)}
      .cal-more{font:inherit;font-size:12px;font-weight:600;color:var(--accent-ink);background:none;border:0;
        padding:5px 6px;min-height:26px;text-align:left;cursor:pointer}
      .cal-cell:not(.open) .cal-x{display:none}
      .cal-month{margin:0;min-width:186px;text-align:center;font-variant-numeric:tabular-nums}
      /* Month switcher: two arrow buttons around the month, one line at any width. */
      .cal-nav{display:grid;grid-template-columns:40px auto 40px;align-items:center;gap:8px}
      .cal-nav .btn{width:40px;padding:0;font-size:18px;line-height:1}
      @media (pointer:coarse){.cal-nav{grid-template-columns:44px auto 44px}.cal-nav .btn{width:44px}}
      .cal-chip.movable{cursor:grab}
      .cal-chip.dragging{opacity:.45}
      .cal-cell.drop{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-wash)}
      /* Phones: a seven-column month cannot hold a post. Show the days that have
         posts as a list, in date order, and drop the rest. */
      @media (max-width:640px){
        .cal-dow{display:none}
        .cal-hd>.cal-nav{width:100%;grid-template-columns:44px minmax(0,1fr) 44px}
        .cal-month{min-width:0}
        .cal-grid:not(:has(.cal-cell:not(.blank):not(.none))){border:0}
        .cal-grid{grid-template-columns:1fr}
        .cal-cell.blank,.cal-cell.none{display:none}
        .cal-cell{min-height:0}
        .cal-daynum b{display:inline}
        .cal-cell:not(.open) .cal-x{display:block}
        .cal-more{display:none}
      }
    ` }} />
  <PageHead title={<><span id="calLine">What goes out, and when</span><span class="quiet" id="calQuiet" hidden /></>} lede="Every scheduled and published post for the month. Failed posts show in red. Click one to fix it in Studio." />
  <section class="pm-panel">
    <div class="pm-hd cal-hd" style="align-items:center">
      <div class="cal-nav">
        <button type="button" class="btn" id="prevMonth" aria-label="Previous month">{"\u2039"}</button>
        <h2 id="monthLabel" class="cal-month" aria-live="polite">{"\u2014"}</h2>
        <button type="button" class="btn" id="nextMonth" aria-label="Next month">{"\u203A"}</button>
      </div>
      <div class="cal-legend">
        {raw([["", "Scheduled"], ["published", "Live"], ["hand", "You post it"], ["failed", "Failed"]].map(([c, l]) =>
          `<span><svg class="cal-dot${c ? " " + c : ""}" aria-hidden="true"><use href="#pm-sh"/></svg>${l}</span>`).join(""))}
        <span style="color:var(--accent-ink)">{"Occasions \u00B7 dates marked \u2248 are expected"}</span>
      </div>
    </div>
    <div class="cal-dow">
      <div>Sun</div>
      <div>Mon</div>
      <div>Tue</div>
      <div>Wed</div>
      <div>Thu</div>
      <div>Fri</div>
      <div>Sat</div>
    </div>
    <div id="calGrid" class="cal-grid" />
    <p id="calEmpty" class="pm-note" style="display:none">
      {"Nothing scheduled this month. "}
      <a href="/app">Go to Studio</a>
    </p>
  </section>
  <script dangerouslySetInnerHTML={{ __html: `
      // esc() is the shared FULL escaper (& < > " ') from the design module, injected
      // once in <head>. It has to be the full one here: \`it.snippet\` goes into a
      // title="" ATTRIBUTE below, and in an attribute it is a bare QUOTE, not a tag,
      // that breaks out. Post bodies are user-written AND model-generated, so quotes
      // are the norm.
      //
      // A post the publisher GAVE UP on keeps its scheduled_at, so it still lands on
      // this grid. It used to look like a healthy scheduled post \u2014 the same
      // invisibility that let the original publish outage run \u2014 so \`failed\` gets
      // red and a link to the Studio row, where the error and Retry live.
      function chipHtml(it, i){
        var st = it.status==='published' ? 'published'
               : (it.status==='failed' ? 'failed' : 'scheduled');
        var n = Number(it.publish_attempts)||0;
        // Still \`scheduled\`, but it has already failed at least once: mid-backoff.
        // Said in words, not a glyph, so it cannot pass for a post publishing normally.
        var retrying = st==='scheduled' && n>0;
        // Instagram, TikTok and the like: a person posts it. Once due it is a
        // to-do, and opens the post in Studio where Post it lives.
        var hand = st==='scheduled' && !!it.hand, due = hand && Number(it.when)<=Date.now();
        var t = new Date(it.when).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', hourCycle:'h23'});
        var sub = st==='failed' ? 'Failed. Open to retry'
                : due ? 'Due: post it now'
                : (retrying ? 'Retrying, '+n+(n===1?' attempt':' attempts')+' failed' : (st==='published'?'Live \u00b7 ':hand?'You post it \u00b7 ':'')+it.snippet);
        var inner = '<span class="top"><svg class="cal-dot" aria-hidden="true"><use href="#pm-sh"/></svg><span class="p">'+esc(pmPlat(it.platform))+'</span><span class="t">'+esc(t)+'</span></span>'
          +'<span class="s">'+esc(sub)+'</span>';
        var cls = 'cal-chip '+st+(retrying?' retrying':'')+(hand?' hand':'')+(due?' due':'')+(i>=3?' cal-x':'');
        // A scheduled post can be dragged to another day; it keeps its time of day.
        var movable=st==='scheduled'&&!due;
        if(due) return '<a class="'+cls+'" href="/app#post-'+esc(it.id)+'" title="'+esc('Due now. Open in Studio to post it: '+it.snippet)+'">'+inner+'</a>';
        return st==='failed'
          ? '<a class="'+cls+'" href="/app#post-'+esc(it.id)+'" title="'+esc('Publishing failed. Open in Studio to see why and retry: '+it.snippet)+'">'+inner+'</a>'
          : '<div class="'+cls+(movable?' movable':'')+'"'+(movable?' draggable="true" tabindex="0" data-id="'+esc(it.id)+'" data-when="'+esc(String(it.when))+'" aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight"':'')
            +' title="'+esc(it.snippet+(movable?' (drag to another day, or Alt+Left/Right, to reschedule)':''))+'">'+inner+'</div>';
      }
      var DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
      var view=new Date(); view.setDate(1);
      var itemsByDay={}, occByDay={};
      // Drafts go to the channel this person last wrote for in Studio, else the first one.
      function calPlat(){ var p=''; try{ p=localStorage.getItem('mrkd.genPlatform')||''; }catch(e){}
        return Object.prototype.hasOwnProperty.call(PM_PLAT,p)?p:${JSON.stringify(CHANNEL_ORDER[0])}; }
      // An occasion links to Studio with a brief already written for it.
      function occHtml(o){
        var goal=o.idea+' ('+o.name+(o.expected?', expected '+o.date:', '+o.date)+')';
        return '<a class="cal-occ" href="/app?goal='+encodeURIComponent(goal)+'#genCard" title="'+esc((o.expected?'Expected date. ':'')+'Plan a post: '+o.idea)+'">'+esc(o.name)+(o.expected?' \u2248':'')+'</a>'
          +'<button type="button" class="cal-plan" data-plan-date="'+esc(o.date)+'" data-plan-name="'+esc(o.name)+'" title="'+esc('Three '+pmPlat(calPlat())+' drafts, the channel you used last in Studio')+'">Draft 3 posts</button>';
      }
      // A campaign and three drafts for the occasion, then off to Studio to review them.
      document.getElementById('calGrid').addEventListener('click',async function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-plan-date]'):null; if(!b) return;
        b.disabled=true; b.textContent='Drafting\u2026';
        try{
          var r=await fetch('/api/studio/occasions/plan',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({date:b.dataset.planDate,name:b.dataset.planName,platform:calPlat()})});
          var j=await r.json().catch(function(){return {};});
          if(!r.ok){ pmToast(j.error||'Could not draft them'); b.disabled=false; b.textContent='Draft 3 posts'; return; }
          location.href='/app#post-'+encodeURIComponent(j.posts[0].id);
        }catch(e){ pmToast('Could not reach the server'); b.disabled=false; b.textContent='Draft 3 posts'; }
      });
      function render(){
        var y=view.getFullYear(), m=view.getMonth();
        document.getElementById('monthLabel').textContent=MONTHS[m]+' '+y;
        var firstDow=new Date(y,m,1).getDay();
        var daysIn=new Date(y,m+1,0).getDate();
        var today=new Date();
        var grid=document.getElementById('calGrid');
        var html='';
        for(var b=0;b<firstDow;b++) html+='<div class="cal-cell blank"></div>';
        var monthCount=0;
        for(var d=1;d<=daysIn;d++){
          var key=new Date(y,m,d).toDateString();
          var dayItems=itemsByDay[key]||[];
          var occ=occByDay[y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0')]||[];
          monthCount+=dayItems.length;
          var isToday=(today.getFullYear()===y&&today.getMonth()===m&&today.getDate()===d);
          var isPast=new Date(y,m,d+1)<=today;
          var extra=dayItems.length>3 ? '<button type="button" class="cal-more" aria-expanded="false" aria-controls="day_'+d+'">'+(dayItems.length-3)+' more</button>' : '';
          html+='<div id="day_'+d+'" data-day="'+y+'-'+m+'-'+d+'" class="cal-cell'+(isToday?' today':'')+(isPast&&!isToday?' past':'')+(dayItems.length||occ.length?'':' none')+'">'
            +'<span class="cal-daynum"><b>'+DOW[new Date(y,m,d).getDay()]+' </b>'+d+'</span>'
            +occ.map(occHtml).join('')
            +dayItems.map(chipHtml).join('')+extra
            +'</div>';
        }
        grid.innerHTML=html;
        document.getElementById('calEmpty').style.display=monthCount?'none':'block';
      }
      async function loadOccasions(){
        try{
          var r=await fetch('/api/studio/occasions'); if(!r.ok) return;
          var d=await r.json(); occByDay={};
          (d.occasions||[]).forEach(function(o){ (occByDay[o.date]=occByDay[o.date]||[]).push(o); });
          render();
        }catch(e){}
      }
      loadOccasions();
      async function loadItems(){
        try{
          var r=await fetch('/api/studio/calendar');
          if(!r.ok) return;
          var data=await r.json();
          itemsByDay={};
          var now=Date.now(), week=now+7*864e5, month=new Date().getMonth(), year=new Date().getFullYear();
          var soon=0, out=0;
          (data.items||[]).forEach(function(it){
            if(it.when==null) return;
            var w=new Date(it.when), key=w.toDateString();
            (itemsByDay[key]=itemsByDay[key]||[]).push(it);
            if(it.status==='published'){ if(w.getMonth()===month&&w.getFullYear()===year) out++; }
            else if(it.status!=='failed'&&it.when>=now&&it.when<week) soon++;
          });
          Object.keys(itemsByDay).forEach(function(k){ itemsByDay[k].sort(function(a,b){ return a.when-b.when; }); });
          // The headline says what the grid means: what is about to go out, then what did.
          document.getElementById('calLine').textContent = soon
            ? soon+(soon===1?' post goes':' posts go')+' out in the next 7 days.'
            : 'Nothing goes out in the next 7 days.';
          var q=document.getElementById('calQuiet');
          q.textContent=out+(out===1?' post':' posts')+' went live in '+MONTHS[month]+'.';
          q.hidden=false;
        }catch(e){}
        render();
      }
      // --- Drag a scheduled post to another day --------------------------------
      // The server does the checks (role, approval, not in the past) through the
      // same schedule endpoint Studio uses; this only picks the new date.
      var grid=document.getElementById('calGrid'), dragged=null;
      grid.addEventListener('dragstart',function(e){
        var c=e.target.closest&&e.target.closest('.cal-chip.movable'); if(!c) return;
        dragged={id:c.dataset.id, when:Number(c.dataset.when), el:c}; c.classList.add('dragging');
        try{ e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',c.dataset.id); }catch(x){}
      });
      grid.addEventListener('dragend',function(){ if(dragged) dragged.el.classList.remove('dragging'); dragged=null;
        grid.querySelectorAll('.cal-cell.drop').forEach(function(x){ x.classList.remove('drop'); }); });
      grid.addEventListener('dragover',function(e){
        var cell=dragged&&e.target.closest&&e.target.closest('.cal-cell[data-day]'); if(!cell) return;
        e.preventDefault(); grid.querySelectorAll('.cal-cell.drop').forEach(function(x){ if(x!==cell) x.classList.remove('drop'); }); cell.classList.add('drop');
      });
      grid.addEventListener('drop',async function(e){
        var cell=dragged&&e.target.closest&&e.target.closest('.cal-cell[data-day]'); if(!cell) return;
        e.preventDefault(); cell.classList.remove('drop');
        var parts=cell.dataset.day.split('-').map(Number), old=new Date(dragged.when);
        var id=dragged.id; dragged.el.classList.remove('dragging'); dragged=null;
        await moveTo(id, old, new Date(parts[0],parts[1],parts[2],old.getHours(),old.getMinutes()));
      });
      // Keyboard path: Alt+Left/Right moves a focused scheduled post one day.
      grid.addEventListener('keydown',async function(e){
        if(!e.altKey||(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')) return;
        var c=e.target.closest&&e.target.closest('.cal-chip.movable'); if(!c) return;
        e.preventDefault();
        var old=new Date(Number(c.dataset.when)), next=new Date(old); next.setDate(old.getDate()+(e.key==='ArrowRight'?1:-1));
        var id=c.dataset.id;
        if(await moveTo(id, old, next)){ var again=grid.querySelector('.cal-chip.movable[data-id="'+CSS.escape(id)+'"]'); if(again) again.focus(); }
      });
      async function moveTo(id, old, next){
        var when=next.getTime();
        if(next.toDateString()===old.toDateString()) return false;
        if(when<Date.now()){ pmToast('That day has passed. Pick today or later.'); return false; }
        var r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/schedule',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({when:when})});
        if(!r.ok){ var j=await r.json().catch(function(){return {};}); pmToast(r.status===403?'Only approvers can reschedule posts.':(j.error||'Could not move this post. Try again in a moment.')); return false; }
        if(next.getMonth()!==view.getMonth()){ view=new Date(next.getFullYear(),next.getMonth(),1); }
        await loadItems();
        return true;
      }
      document.getElementById('calGrid').addEventListener('click',function(e){
        var b=e.target.closest('.cal-more'); if(!b) return;
        var c=b.closest('.cal-cell'); var open=c.classList.toggle('open');
        b.setAttribute('aria-expanded',String(open));
        b.textContent=open?'Show less':c.querySelectorAll('.cal-x').length+' more';
      });
      document.getElementById('prevMonth').onclick=function(){ view.setMonth(view.getMonth()-1); render(); };
      document.getElementById('nextMonth').onclick=function(){ view.setMonth(view.getMonth()+1); render(); };
      render(); loadItems();
    ` }} />
</Layout>;
export var Team = () => <Layout title={`Team \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/team" />}>
  <PageHead eyebrow="Team" title="Who can do what" lede="Everyone with access to this account, and what each person can do." />
  <div class="pm-stack">
    <Panel title="Members" sub="Viewers can look. Editors write and edit posts. Approvers also approve and publish. Admins also manage the team."><div id="members"><Skeleton rows={3} /></div></Panel>
    <Panel title="Invite a teammate" sub="We make a link for them. It works once.">
      <form onsubmit="return invite(this)">
        <div class="pm-row" style="align-items:flex-end;gap:10px">
          <div style="flex:2;min-width:200px">
            <label>Email</label>
            <input type="email" name="email" required style="margin:2px 0" />
          </div>
          <div style="min-width:140px">
            <label>Role</label>
            <select name="role" style="margin:2px 0">
              <option value="viewer">Viewer: can look</option>
              <option value="editor">Editor: writes posts</option>
              <option value="approver">Approver: approves posts</option>
              <option value="admin">Admin: manages the team</option>
            </select>
          </div>
          <button type="submit" class="btn btn-accent" id="inviteBtn">Create invite</button>
        </div>
      </form>
      <div id="inviteResult" style="display:none">
        <hr class="pm-rule" />
        <label>Invite link</label>
        <div class="pm-row" style="gap:8px">
          <input id="inviteLink" readonly class="mono" style="flex:1;min-width:200px;margin:0" />
          <button type="button" class="btn" onclick="copyInvite()">Copy</button>
        </div>
        <p class="pm-note" id="inviteNote" role="status">{"Send this link to your teammate. It works once and ends in 7 days."}</p>
      </div>
    </Panel>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      // esc(): the shared FULL escaper. No value is spliced into an inline handler
      // any more (see the delegated listener below), so the upgrade is safe.
      var ROLES=['viewer','editor','approver','admin'];
      async function loadMembers(){
        const r=await fetch('/api/team');
        if(!r.ok){ document.getElementById('members').innerHTML='<p class="pm-note">Could not load the team \u2014 refresh to try again.</p>'; return; }
        const {members}=await r.json();
        document.getElementById('members').innerHTML=(members||[]).map(function(m){
          var isOwner=m.role==='owner';
          var roleCell=isOwner
            ? '<span class="pill pill-accent">owner</span>'
            : '<select class="mRole" data-member-id="'+esc(m.id)+'" style="width:auto;margin:0">'
              + ROLES.map(function(rl){return '<option value="'+rl+'"'+(m.role===rl?' selected':'')+'>'+rl+'</option>';}).join('')
              + '</select>';
          var removeBtn=isOwner?'':'<button type="button" class="btn btn-sm btn-danger mRemove" data-member-id="'+esc(m.id)+'">Remove</button>';
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(m.email)+'</span>'
            +roleCell+removeBtn+'</div>';
        }).join('') || '<div class="pm-empty"><strong>No members yet</strong>Invite someone below.</div>';
      }
      // data-* + delegation rather than ids inside inline handlers \u2014 one decoding
      // context, and the same pattern every other page here uses.
      var __memberBox=document.getElementById('members');
      __memberBox.addEventListener('change',function(ev){
        var s=ev.target&&ev.target.closest?ev.target.closest('.mRole'):null;
        if(s) changeRole(s.dataset.memberId,s.value);
      });
      __memberBox.addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.mRemove'):null;
        if(b) removeMember(b.dataset.memberId);
      });
      async function changeRole(id,role){
        const r=await fetch('/api/team/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({role})});
        if(!r.ok){pmToast((await r.json()).error||'error');}
        await loadMembers();
      }
      async function removeMember(id){
        if(!confirm('Remove this member?')) return;
        const r=await fetch('/api/team/'+id,{method:'DELETE'});
        if(!r.ok){pmToast((await r.json()).error||'error');}
        await loadMembers();
      }
      async function invite(f){ event.preventDefault();
        const btn=document.getElementById('inviteBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Creating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/team/invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(!r.ok){pmToast(j.error||'error');return false;}
          // The server already returns the absolute link; prefixing the origin
          // again produced http://sitehttp://site/join and every invite was dead.
          const full=j.inviteUrl;
          document.getElementById('inviteLink').value=full;
          // Say what really happened to the email, so nobody waits for one that never left.
          document.getElementById('inviteNote').textContent=(j.emailed
            ? 'We emailed the invite to '+d.email+'. You can also copy the link and send it yourself.'
            : j.email_set_up
            ? 'We could not email the invite. Copy the link and send it to '+d.email+' yourself.'
            : 'Email is not set up on this server, so copy the link and send it to '+d.email+' yourself.')
            +' It works once and ends in 7 days.';
          document.getElementById('inviteResult').style.display='block';
          f.reset();
          await loadMembers();
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      function copyInvite(){
        const el=document.getElementById('inviteLink'); el.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(el.value); } else { document.execCommand('copy'); }
      }
      loadMembers();
    ` }} />
</Layout>;
export var Settings = () => <Layout title={`Settings \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/settings" />}>
  <style dangerouslySetInnerHTML={{ __html: `
      /* A long page gets a table of contents that stays put, in page order. */
      .set-wrap{display:grid;grid-template-columns:176px minmax(0,1fr);gap:clamp(24px,3vw,40px);align-items:start}
      .set-wrap>.pm-secnav{position:sticky;top:24px;flex-direction:column;gap:2px;margin:4px 0 0}
      .set-wrap>.pm-secnav a{border-radius:8px;padding:7px 10px;font-size:13.5px}
      .set-wrap>.pm-secnav a:not([aria-current]){background:none;box-shadow:none}
      /* Account facts as a plain list: label left, value right; a long email ends in an ellipsis. */
      .pm-kv{display:grid;grid-template-columns:110px minmax(0,1fr);gap:10px 16px;margin:0;font-size:15px;line-height:1.4}
      .pm-kv dt{color:var(--ink-3);font-size:13.5px;font-weight:500}
      .pm-kv dd{margin:0;color:var(--ink);font-weight:600;min-width:0}
      .pm-kv dd.trunc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .set-body .pm-sec-hd h2{font-size:clamp(18px,1.8vw,20px);letter-spacing:-.02em}
      .set-body .card>h3{margin:0 0 6px;font-size:16px;letter-spacing:-.01em}
      /* Admin-only controls stay hidden until the role is known to be admin or owner. */
      body:not(.pm-admin) .set-body .adm{display:none !important}
      .set-body .nonadm{display:none}
      body.pm-role:not(.pm-admin) .set-body .nonadm{display:block}
      @media (max-width:1100px){
        .set-wrap{grid-template-columns:minmax(0,1fr)}
        .set-wrap>.pm-secnav{position:static;flex-direction:row;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 0 4px}
        .set-wrap>.pm-secnav a{white-space:nowrap}
        .set-wrap>.pm-secnav .pm-place[aria-current]{background:none;border-radius:0;box-shadow:inset 0 -2px 0 var(--accent)}
        .set-wrap>.pm-secnav .pm-place[aria-current]>.pm-sh{display:none}
      }
    ` }} />
  <PageHead title={<><span id="setLine">Settings</span><span class="quiet" id="setQuiet" hidden /></>} lede="Your account, approvals, channels, brands and billing. You only see what your role can change." />
  <div class="set-wrap">
    <SecNav items={[
        { href: "#s-account", label: "Account" },
        { href: "#s-approvals", label: "Approvals" },
        { href: "#s-notifications", label: "Notifications" },
        { href: "#s-clients", label: "Client-facing" },
        { href: "#s-attribution", label: "Link attribution" },
        { href: "#s-channels", label: "Channels" },
        { href: "#s-brands", label: "Brands" },
        { href: "#s-billing", label: "Plan & billing" },
        { href: "#s-danger", label: "Danger zone", danger: true }
      ]} />
    <div class="set-body">
  <Section id="s-account" title="Account" sub="Who you are on this account, and the password you get in with.">
    <div class="card">
      <dl id="acctInfo" class="pm-kv">
        <dt>Account</dt><dd id="a_name">{"\u2014"}</dd>
        <dt>Email</dt><dd id="a_email" class="trunc">{"\u2014"}</dd>
        <dt>Your role</dt><dd id="a_role">{"\u2014"}</dd>
      </dl>
    </div>
    <div id="curCard" class="card" style="display:none">
      <h3>Reporting currency</h3>
      <p style="margin-top:0;color:var(--ink-3);max-width:62ch">
        {"Every figure in this account is shown in this currency, and your store's sales must arrive in it. Changing it relabels the figures you already have; it does not convert them."}
      </p>
      <div class="pm-row" style="gap:8px;align-items:center">
        <select id="s_currency" aria-label="Reporting currency" style="width:auto;margin:0">
          {CURRENCIES.map((c) => <option value={c}>{CURRENCY_NAME[c]}</option>)}
        </select>
        <button type="button" class="btn" onclick="saveCurrency()">Save</button>
      </div>
      <p id="curMsg" class="pm-note" aria-live="polite" style="margin:8px 0 0" />
    </div>
    <div id="marketCard" class="card" style="display:none">
      <h3>Market</h3>
      <p style="margin-top:0;color:var(--ink-3);max-width:62ch">
        {"Which holidays and occasions mrkd shows on your calendar and in Studio, like Ramadan, the Eids or national days. It starts from your currency; pick your market if that is wrong, for example a Cairo business that reports in US dollars."}
        {" "}<a href="/help/occasions" target="_blank" rel="noopener">How this works</a>
      </p>
      <div class="pm-row" style="gap:8px;align-items:center">
        <select id="s_market" aria-label="Market" style="width:auto;margin:0">
          <option value="" id="s_market_auto">Follow my currency</option>
          {Object.entries(MARKETS).map(([k, v]) => <option value={k}>{v}</option>)}
        </select>
        <button type="button" class="btn" onclick="saveMarket()">Save</button>
      </div>
      <p id="marketMsg" class="pm-note" aria-live="polite" style="margin:8px 0 0" />
    </div>
    <div class="card">
      <h3>Change password</h3>
      <p style="margin-top:0;color:var(--ink-3)">Enter your current password, then a new one (at least 8 characters).</p>
      <form onsubmit="return changePw(this)">
        <label>Current password</label>
        <input type="password" name="oldPassword" required />
        <label>New password</label>
        <input type="password" name="newPassword" required minlength={8} />
        <button type="submit" id="pwBtn">Update password</button>
      </form>
    </div>
  </Section>
  <Section id="s-approvals" title="Approvals" sub="What has to be signed off before it goes out, and how much money can move without a second pair of eyes. Admins and owners only.">
    <div id="approvalCard" class="card" style="display:none">
      <h3>Approval policy</h3>
      <p style="margin-top:0;color:var(--ink-3)">Who has to sign off before a post can go out.</p>
      <label style="display:flex;align-items:center;gap:10px;font-weight:600;margin:0 0 12px">
        <input type="checkbox" id="s_requireApproval" onchange="saveRequireApproval(this)" style="width:auto;margin:0" />
        {"Posts need approval before they go out"}
      </label>
      <label style="font-size:13px;color:var(--ink-3)">Approvals required</label>
      <select id="s_approvalsRequired" onchange="saveApprovalPolicy()" style="width:auto;margin:0 0 12px">
        <option value="1">{"1 \u2014 one approver signs off"}</option>
        <option value="2">{"2 \u2014 two different people must sign off"}</option>
      </select>
      <label style="display:flex;align-items:center;gap:10px;font-weight:600;margin:0">
        <input type="checkbox" id="s_allowSelfApprove" onchange="saveApprovalPolicy()" style="width:auto;margin:0" />
        {"Let people approve their own posts"}
      </label>
      <p style="font-size:12px;color:var(--ink-3);margin:6px 0 0">
        Turn this off and whoever submitted a post cannot be the one who approves it. Rejecting your own post is always allowed.
      </p>
      <p id="s_policyMsg" style="font-size:12px;color:var(--accent-ink);margin:8px 0 0" />
    </div>
    <div id="budgetCard" class="card" style="display:none">
      <h3>Budget approval</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {"Campaign budgets above this amount need sign-off before they take effect. Until then the campaign keeps its current budget \u2014 the requested amount is never spent against."}
      </p>
      <label style="font-size:13px;color:var(--ink-3)">Require approval above</label>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <span style="font-size:15px;color:var(--ink-3)" data-cur>USD</span>
        <input id="s_budgetThreshold" aria-label="Budget change that needs approval" type="number" min="0" step="0.01" placeholder="0.00" onchange="saveBudgetThreshold()" style="max-width:180px;margin:0" />
      </div>
      <p style="font-size:12px;color:var(--ink-3);margin:6px 0 0">
        {"Leave at "}
        <strong>0</strong>
        {" to let anyone who can edit set any budget. Lowering a budget never needs approval."}
      </p>
      <p id="s_budgetMsg" style="font-size:12px;color:var(--accent-ink);margin:8px 0 0" />
    </div>
  </Section>
  <Section id="s-notifications" title="Notifications" sub="Yours alone. Nobody else on the account can change these for you.">
    <div class="card">
      {/* Each email goes to certain roles only; loadAccount shows the ones this person gets. */}
      <label id="n_approvalRow" style="display:none;align-items:center;gap:10px;font-weight:600;margin:0 0 10px">
        <input type="checkbox" id="n_approvalDigest" onchange="saveNotifyPrefs()" style="width:auto;margin:0" />
        {"Email me the review summary on working days when posts are waiting for my review"}
      </label>
      <label id="n_weeklyRow" style="display:none;align-items:center;gap:10px;font-weight:600;margin:0 0 10px">
        <input type="checkbox" id="n_weeklyDigest" onchange="saveNotifyPrefs()" style="width:auto;margin:0" />
        {"Email me the weekly digest \u2014 revenue, ROI and your top post"}
      </label>
      <label style="display:flex;align-items:center;gap:10px;font-weight:600;margin:0">
        <input type="checkbox" id="n_postReminders" onchange="saveNotifyPrefs()" style="width:auto;margin:0" />
        {"Email me when a post is due to be posted by hand (Instagram, TikTok and the like)"}
      </label>
      <label style="display:flex;align-items:center;gap:10px;font-weight:600;margin:10px 0 0">
        <input type="checkbox" id="n_decisionEmails" onchange="saveNotifyPrefs()" style="width:auto;margin:0" />
        {"Email me when my post is approved or rejected"}
      </label>
      <p id="n_prefMsg" role="status" style="font-size:12px;color:var(--accent-ink);margin:8px 0 0" />
    </div>
  </Section>
  <Section id="s-clients" title="Client-facing" sub="What your clients see: the links you hand them, and the brand they wear.">
    <div id="dashShareCard" class="card" style="display:none">
      <h3>Client dashboard</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {"Share a live, read-only link to your results \u2014 ROI, followers, per-platform, and top posts. Anyone with this link sees your live numbers, read-only. No login needed."}
      </p>
      <div id="dashNoLink">
        <button type="button" id="dashShareBtn" onclick="createDashLink(this)">Share a live link</button>
      </div>
      <div id="dashHasLink" style="display:none">
        <label style="font-size:13px;color:var(--ink-3)">Live link</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input id="dashUrl" readonly onclick="this.select()" style="flex:1;min-width:240px;font-family:monospace;font-size:13px" />
          <button type="button" onclick="copyDashLink()">Copy</button>
          <a id="dashOpen" href="#" target="_blank" rel="noopener"><button type="button">Open</button></a>
          <a id="dashWa" class="btn" href="#" target="_blank" rel="noopener">Send on WhatsApp</a>
          <button type="button" class="btn btn-danger" onclick="revokeDashLink()">Revoke</button>
        </div>
        <p style="font-size:12px;color:var(--ink-3);margin:8px 0 0">Revoking disables the link immediately.</p>
      </div>
    </div>
    <div id="calFeedCard" class="card" style="display:none">
      <h3>Calendar feed</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {"Subscribe to your posting schedule in Google, Apple or Outlook Calendar. Every scheduled and published post shows up as an event, and the calendar keeps itself up to date. Anyone with the link can read your posts \u2014 treat it like a password."}
      </p>
      <div id="calNoLink">
        <button type="button" id="calFeedBtn" onclick="createCalFeed(this)">Create feed link</button>
      </div>
      <div id="calHasLink" style="display:none">
        <label style="font-size:13px;color:var(--ink-3)">Feed URL</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input id="calUrl" readonly onclick="this.select()" style="flex:1;min-width:240px;font-family:monospace;font-size:13px" />
          <button type="button" onclick="copyCalFeed()">Copy</button>
          <button type="button" class="btn btn-danger" onclick="revokeCalFeed()">Revoke</button>
        </div>
        <p style="font-size:12px;color:var(--ink-3);margin:8px 0 0">{"Google Calendar: Other calendars \u2192 + \u2192 From URL. Apple Calendar: File \u2192 New Calendar Subscription. Revoking disables the link immediately."}</p>
      </div>
    </div>
    <div id="crCard" class="card" style="display:none">
      <h3>Client review link</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {"Send a client the posts waiting for sign-off. They can say \u201cLooks good\u201d or ask for changes, and you get a notification. Their answer never approves, changes or publishes a post: your team still approves here. Anyone with the link can read those posts, so send it only to the client."}
        {" "}<a href="/help/client-review-link" target="_blank" rel="noopener">How this works</a>
      </p>
      <form onsubmit="return createClientLink(this)">
        <label>Name the link</label>
        <input id="crLabel" maxlength={80} required placeholder="e.g. Nimbus Coffee, Sara" />
        <label>Posts from</label>
        <select id="crBrand"><option value="">All brands</option></select>
        <button type="submit" id="crBtn" style="margin-top:12px">Create link</button>
      </form>
      <div id="crNew" hidden style="margin-top:12px">
        <label style="font-size:13px;color:var(--ink-3)">New link</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input id="crUrl" readonly onclick="this.select()" style="flex:1;min-width:240px;font-family:monospace;font-size:13px" />
          <button type="button" onclick="copyClientLink()">Copy</button>
          <a id="crWa" class="btn" href="#" target="_blank" rel="noopener">Send on WhatsApp</a>
        </div>
        <p style="font-size:12px;color:var(--ink-3);margin:8px 0 0">{"Copy it now. It is shown only once: mrkd keeps a fingerprint of it, not the link."}</p>
      </div>
      <ul id="crList" style="list-style:none;padding:0;margin:14px 0 0" />
    </div>
    <div id="wlCard" class="card" style="display:none">
      <h3>White-label (your brand)</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {`Your clients will see this brand on shared dashboards & reports instead of ${PRODUCT_NAME}. Leave the name blank to keep the default ${PRODUCT_NAME} branding.`}
      </p>
      <form onsubmit="return saveWhiteLabel(this)">
        <label>Brand name</label>
        <input name="brand_name" id="wl_name" maxlength={60} placeholder="e.g. Acme Agency" />
        <label>Accent color</label>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input type="color" id="wl_accent_picker" aria-label="Pick the accent colour" value="#0071E3" onchange="document.getElementById('wl_accent').value=this.value" style="width:52px;height:38px;padding:2px" />
          <input name="accent" id="wl_accent" aria-label="Accent colour, as a hex code" placeholder="#0071E3" style="max-width:140px;font-family:monospace" oninput="if(/^#[0-9a-fA-F]{6}$/.test(this.value)) document.getElementById('wl_accent_picker').value=this.value" />
        </div>
        <button type="submit" id="wlBtn" style="margin-top:12px">Save branding</button>
      </form>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h4 style="margin:0 0 4px">Logo</h4>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">Shown on your clients' shared pages. Image up to 1MB.</p>
        <div id="wl_logo_current" style="display:none;margin-bottom:10px">
          <img id="wl_logo_img" alt="Current logo" style="max-height:44px;max-width:200px;background:#f4f2ee;border-radius:8px;padding:4px" />
          {" "}
          <button type="button" onclick="removeWlLogo()" style="background:var(--bad);vertical-align:middle">Remove</button>
        </div>
        <form onsubmit="return uploadWlLogo(this)">
          <input type="file" name="logo" accept="image/*" required aria-label="Logo image" />
          <button type="submit" id="wlLogoBtn">Upload logo</button>
        </form>
      </div>
    </div>
  </Section>
  <Section id="s-attribution" title="Link attribution" sub="Tag the links in your posts so your analytics can tell you which post brought someone in.">
    <p class="pm-note nonadm">Only admins and owners can change link tags, click tracking and the link-in-bio page.</p>
    <div id="utmCard" class="card adm">
      <h3>Campaign tags (UTM)</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {"When this is on, each link in a post is tagged with its channel and campaign when the post goes out, so you can see where sales came from. Tags you wrote yourself are kept. Your draft is not changed."}
      </p>
      <label class="pm-row" style="gap:8px;margin-top:12px">
        <input type="checkbox" id="utmEnabled" onchange="saveUtm()" />
        <span>Tag links on publish</span>
      </label>
      <label style="font-size:13px;color:var(--ink-3);margin-top:12px;display:block">utm_medium</label>
      <input id="utmMedium" placeholder="social" maxlength={30} style="max-width:220px" onchange="saveUtm()" />
      <p class="pm-note" id="utmExample" style="margin:10px 0 0;font-family:var(--font-mono);font-size:12px;word-break:break-all"></p>
      <p class="pm-note" id="utmMsg" aria-live="polite" style="margin:8px 0 0"></p>
    </div>
    <div id="trackCard" class="card adm">
      <h3>Click tracking</h3>
      <p style="margin-top:0;color:var(--ink-3)">
        {"When this is on, each link in a published post goes out as a short link through mrkd. A click takes your audience straight to your page and is counted against the post, so clicks show up in your ROI without entering them by hand. Link previews fetched by the platforms themselves are not counted."}
      </p>
      <label class="pm-row" style="gap:8px;margin-top:12px">
        <input type="checkbox" id="trackEnabled" onchange="saveTracking()" />
        <span>Track clicks with short links</span>
      </label>
      <p class="pm-note" id="trackMsg" aria-live="polite" style="margin:8px 0 0"></p>
    </div>
    <div id="salesCard" class="card" style="display:none">
      <h3>Sales from your store</h3>
      <p style="margin-top:0;color:var(--ink-3);max-width:62ch">
        {"Your store tells mrkd about each paid order, and the revenue lands on the post whose short link brought the buyer. No typing sales in by hand. The amount is the order total, tax and shipping included; refunds and cancellations bring it down. Needs click tracking on, and orders in this account's reporting currency."}
      </p>
      <p id="salesState" class="pm-note" aria-live="polite" style="margin:10px 0 0" />
      <div id="salesNew" hidden style="margin-top:12px">
        <label for="salesUrl">Webhook URL. Copy it now: it is shown once, and it works like a password.</label>
        <div class="pm-row" style="gap:8px;align-items:center">
          <input id="salesUrl" readonly class="mono" style="flex:1;min-width:240px;margin:0" onclick="this.select()" />
          <button type="button" class="btn btn-sm" onclick="copySalesUrl()">Copy</button>
        </div>
        <details style="margin-top:12px">
          <summary style="cursor:pointer;font-weight:600">Set it up in Shopify</summary>
          <ol style="margin:8px 0 0;padding-left:20px;color:var(--ink-2);line-height:1.6">
            <li>Settings, then Notifications, then Webhooks.</li>
            <li>Create webhook. Event: Order payment. Format: JSON.</li>
            <li>Paste the URL above and save.</li>
          </ol>
        </details>
        <details style="margin-top:8px">
          <summary style="cursor:pointer;font-weight:600">Set it up in WooCommerce</summary>
          <ol style="margin:8px 0 0;padding-left:20px;color:var(--ink-2);line-height:1.6">
            <li>WooCommerce, then Settings, then Advanced, then Webhooks, then Add webhook.</li>
            <li>Status: Active. Topic: Order updated. API version: WP REST API v3. Delivery URL: the URL above.</li>
            <li>Order attribution must be on (WooCommerce, Settings, Advanced, Features).</li>
          </ol>
        </details>
        <p class="pm-note" style="margin:10px 0 0">{"Any other system can send JSON with order_id, amount (in your reporting currency) and the landing URL or code."}</p>
      </div>
      <div id="salesSign" hidden style="margin-top:14px;padding-top:12px;border-top:1px solid var(--hairline-2)">
        <label for="salesSecret">Signing secret (recommended). With it, only orders your store signed are counted, even if the URL leaks.</label>
        <p class="pm-note" style="margin:0 0 6px">{"Shopify shows it under the webhook list (\u201cYour webhooks will be signed with\u2026\u201d). In WooCommerce, type any long secret into the webhook's Secret field and paste the same one here."}</p>
        <div class="pm-row" style="gap:8px;align-items:center">
          <input id="salesSecret" type="password" autocomplete="off" style="flex:1;min-width:220px;margin:0" />
          <button type="button" class="btn btn-sm" onclick="saveSalesSecret()">Save secret</button>
          <button type="button" class="btn btn-sm btn-quiet" id="salesSecretOff" style="display:none" onclick="removeSalesSecret()">Remove</button>
        </div>
      </div>
      <div class="pm-row" style="gap:8px;margin-top:12px">
        <button type="button" class="btn btn-accent" id="salesMake" onclick="makeSalesHook(this)">Create webhook URL</button>
        <button type="button" class="btn" id="salesOff" style="display:none" onclick="salesHookOff()">Turn off</button>
      </div>
    </div>
    <div class="card adm" id="bioCard" style="margin-top:14px">
      <h3 style="margin:0 0 4px">Link-in-bio page</h3>
      <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
        {"Instagram and TikTok do not make links in captions clickable. Put this page in your profile's bio: it lists your latest posts' links, and every visit through it counts on the post it came from, sales included."}
        {" "}<a href="/help/link-in-bio" target="_blank" rel="noopener">How this works</a>
      </p>
      <label for="bioSlug">Address for <b id="bioBrand">{"your brand"}</b></label>
      <div class="pm-row" style="gap:8px;align-items:center">
        <span class="pm-meta" id="bioPrefix" style="margin:0">/b/</span>
        <input id="bioSlug" placeholder="nimbus-coffee" autocomplete="off" spellcheck={false} aria-describedby="bioPrefix bioWarn bioMsg" style="flex:1;min-width:180px;margin:0" />
        <button type="button" class="btn btn-sm btn-accent" id="bioSave">Save</button>
        <button type="button" class="btn btn-sm btn-quiet" id="bioOff" hidden>Turn off</button>
      </div>
      <p class="pm-meta" id="bioWarn" hidden style="margin:8px 0 0;color:var(--warn)">{"Click tracking is off, so this page would stay empty. Turn it on above first."}</p>
      <p class="pm-meta" id="bioMsg" role="status" style="margin:8px 0 0" />
      <p id="bioTaps" class="pm-meta" hidden style="margin:8px 0 0" />
      <p id="bioLive" hidden style="margin:8px 0 0"><a id="bioUrl" target="_blank" rel="noopener" /> <button type="button" class="btn btn-sm" id="bioCopy">Copy</button></p>
    </div>
  </Section>
  <Section id="s-channels" title="Channels" sub="Where mrkd can publish for you. Channels it cannot post to yet, you post by hand, with mrkd reminding you and handing over the words.">
    <div class="card">
      <p id="chIntro" style="margin-top:0;color:var(--ink-3)">
        {"Telegram, Discord, Slack, Bluesky, Mastodon and your LinkedIn profile publish straight from mrkd. Instagram, TikTok, Facebook, X, Threads, WhatsApp and LinkedIn company pages need each platform's approval first, so you post those yourself: schedule them as usual, and when one is due mrkd reminds you and gives you the final text, links and image."}
      </p>
      <p id="chIntroMeta" style="margin-top:0;color:var(--ink-3)" hidden>
        {"Telegram, Discord, Slack, Bluesky, Mastodon, your LinkedIn profile, and a Facebook Page with its Instagram account (once connected below) publish straight from mrkd. TikTok, X, Threads, WhatsApp and LinkedIn company pages need each platform's approval first, so you post those yourself: schedule them as usual, and when one is due mrkd reminds you and gives you the final text, links and image."}
      </p>
      <p id="liMsg" class="pm-note" role="status" hidden />
      <div id="connList"><Skeleton rows={2} /></div>
      <p class="pm-note nonadm" style="margin-top:12px">Only admins and owners can connect, check or remove channels.</p>
      <div class="adm">
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect LinkedIn</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Sign in with LinkedIn and mrkd posts to your own profile. LinkedIn asks you to sign in again every 60 days or so. Company pages are posted by hand for now."}
          {" "}<a href="/help/connect-linkedin" target="_blank" rel="noopener">How this works</a>
        </p>
        <a class="btn" id="liConnect" href="/api/connections/linkedin/start">Connect LinkedIn</a>
        <p id="liOff" class="pm-note" hidden>{"LinkedIn sign-in is not set up yet. You can still post to LinkedIn by hand."}</p>
      </div>
      {/* Shown only when the operator set up a reviewed Meta app (meta_ready). */}
      <div id="metaCard" hidden style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Facebook &amp; Instagram</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Sign in with Facebook and pick your Page. mrkd posts to the Page, and to the Instagram professional account linked to it. Instagram posts need one JPEG image; video and Reels are posted by hand for now."}
          {" "}<a href="/help/channels" target="_blank" rel="noopener">How this works</a>
        </p>
        <a class="btn" href="/api/connections/meta/start">Connect Facebook &amp; Instagram</a>
        <form id="metaPick" hidden onsubmit="return pickMetaPage(this)" style="margin-top:12px">
          <label for="metaPage">Which Page should mrkd post to?</label>
          <select id="metaPage" name="pageId" />
          <button class="btn" type="submit">Use this Page</button>
        </form>
      </div>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Telegram</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Create a bot with @BotFather, add it to your channel as admin, and use the channel @username or numeric chat id."}
        </p>
        <form onsubmit="return connectTelegram(this)">
          <label>Bot token</label>
          <input name="botToken" required placeholder="123456:ABC-DEF..." />
          <label>Channel / chat id</label>
          <input name="chatId" required placeholder="@mychannel or -1001234567890" />
          <button type="submit" id="tgBtn">Connect</button>
        </form>
      </div>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Discord</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Server Settings \u2192 Integrations \u2192 Webhooks \u2192 New Webhook, pick a channel, then Copy Webhook URL."}
        </p>
        <form onsubmit="return connectWebhookChannel(this,'discord','dcBtn')">
          <label>Webhook URL</label>
          <input name="webhookUrl" required placeholder="https://discord.com/api/webhooks/..." />
          <button type="submit" id="dcBtn">Connect</button>
        </form>
      </div>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Slack</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Create a Slack app, turn on Incoming Webhooks, add one to a channel, then copy its URL."}
        </p>
        <form onsubmit="return connectWebhookChannel(this,'slack','skBtn')">
          <label>Webhook URL</label>
          <input name="webhookUrl" required placeholder="https://hooks.slack.com/services/..." />
          <button type="submit" id="skBtn">Connect</button>
        </form>
      </div>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Bluesky</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Bluesky \u2192 Settings \u2192 Privacy and security \u2192 App passwords. Use an app password, never your account password. Posts are capped at 300 characters."}
        </p>
        <form onsubmit="return connectBluesky(this)">
          <label>Handle</label>
          <input name="identifier" required placeholder="yourbrand.bsky.social" />
          <label>App password</label>
          <input name="appPassword" type="password" required placeholder="xxxx-xxxx-xxxx-xxxx" />
          <button type="submit" id="bsBtn">Connect</button>
        </form>
      </div>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Mastodon</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"On your instance: Preferences \u2192 Development \u2192 New application, with the write:statuses and write:media scopes. Paste the access token here."}
        </p>
        <form onsubmit="return connectMastodon(this)">
          <label>Instance URL</label>
          <input name="instanceUrl" required placeholder="https://mastodon.social" />
          <label>Access token</label>
          <input name="accessToken" type="password" required placeholder="your application access token" />
          <button type="submit" id="mdBtn">Connect</button>
        </form>
      </div>
      <div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">
        <h3 style="margin:0 0 4px">Connect Scroll</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">
          {"Scroll is a shopping feed of short videos. Once connected, Send to Scroll (under More on a post) turns the post into a short video and sends it to your Scroll feed, where it waits for review. Sync Scroll sales then brings its views, taps and sales into ROI. Making the video needs a video generator set up on this server."}
        </p>
        <form onsubmit="return connectScroll(this)">
          <label>Ingest URL</label>
          <input name="ingestUrl" required placeholder="https://scroll-feed.example.com/api/ingest" />
          <label>Ingest key</label>
          <input name="ingestKey" required placeholder="your Scroll ingest key" />
          <label>Merchant handle (optional)</label>
          <input name="merchantHandle" placeholder="@yourbrand" />
          <button type="submit" id="scrBtn">Connect</button>
        </form>
      </div>
      </div>
    </div>
  </Section>
  <Section id="s-brands" title="Brands" sub="Every brand this account runs. The sample brand lives in its own workspace, under Help.">
    <div class="card">
      <p style="margin-top:0;color:var(--ink-3)">Deleting a brand also removes its posts and their recorded results. This cannot be undone.</p>
      <div id="brandList"><Skeleton rows={2} /></div>
    </div>
  </Section>
  <Section id="s-billing" title="Plan & billing" sub="What you are on, what you have used this month, and what the next tier lifts.">
    <div class="card">
      <p style="margin-top:0;color:var(--ink-3)">Your subscription and monthly usage.</p>
      <div id="billingBanner" />
      <div id="billingBox" style="display:grid;gap:14px">
        <div>
          <span style="color:var(--ink-3)">Current plan:</span>
          {" "}
          <strong id="b_plan">{"\u2014"}</strong>
          {" "}
          <span id="b_status" class="pill" style="display:none" />
        </div>
        <div id="usageMeters" class="pm-usage"><Skeleton rows={2} /></div>
      </div>
      <div id="billingActions" class="pm-row" style="margin-top:14px">
        <button type="button" id="manageBtn" onclick="openPortal()" style="display:none">Manage subscription</button>
        <span id="billingNote" class="pm-note" style="display:none">Billing isn't enabled on this workspace yet.</span>
      </div>
      <div id="upgradeWrap" style="display:none;margin-top:4px">
        <hr class="pm-rule" />
        <h3 style="margin:0 0 4px">Change plan</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--ink-3)">{"Prices exclude VAT. New subscriptions go to secure checkout; an existing one switches in place."}</p>
        <div id="planCards" style="display:grid;gap:10px"><Skeleton rows={2} /></div>
      </div>
    </div>
  </Section>
  <Section id="s-danger" title="Danger zone" sub="Permanent, immediate, and not undoable. Owners only." danger>
    <div id="dangerZone" class="card" style="display:none;box-shadow:var(--spec),inset 0 0 0 1px var(--bad);background:var(--bad-wash)">
      <h3 style="color:var(--bad)">Delete this account</h3>
      <p style="margin-top:6px;color:var(--ink-2)">
        Deleting your account permanently removes every brand, post, result, and teammate. This cannot be undone.
      </p>
      <p style="font-size:14px;color:var(--ink-2)">
        {"To confirm, type your account name "}
        <strong id="dz_name">{"\u2014"}</strong>
        {" below."}
      </p>
      <input id="dzConfirm" aria-label="Type the account name to confirm" placeholder="account name" style="max-width:320px" oninput="dzGate()" />
      <div>
        <button type="button" class="btn btn-danger" id="dzBtn" onclick="deleteAccount()" disabled>Delete account permanently</button>
      </div>
    </div>
  </Section>
    </div>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      // The headline names the account and says where this person stands in it.
      var __head={name:'',role:'',plan:''};
      function setHead(){
        if(__head.name) document.getElementById('setLine').textContent=__head.name;
        var bits=[];
        if(__head.plan) bits.push(__head.plan+' plan.');
        if(__head.role) bits.push('You are '+(/^[aeiou]/.test(__head.role)?'an ':'a ')+__head.role+'.');
        var q=document.getElementById('setQuiet'); q.textContent=bits.join(' '); q.hidden=!bits.length;
      }
      // The table of contents marks the section in view.
      (function(){
        var links=[].slice.call(document.querySelectorAll('.set-wrap>.pm-secnav a'));
        if(!('IntersectionObserver' in window)||!links.length) return;
        var io=new IntersectionObserver(function(es){
          es.forEach(function(en){ if(!en.isIntersecting) return;
            links.forEach(function(a){ if(a.getAttribute('href')==='#'+en.target.id) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); }); });
        },{rootMargin:'-20% 0px -70% 0px'});
        links.forEach(function(a){ var t=document.querySelector(a.getAttribute('href')); if(t) io.observe(t); });
      })();
      // THE ESCAPER TRAP, AND HOW IT WAS CLOSED.
      //
      // This page deliberately shipped a '<'-only escaper, because its output was
      // spliced into inline onclick JS strings \u2014 deleteBrand('\u2026'), disconnect('\u2026'),
      // startCheckout('\u2026'). There a value passes through TWO decoders: the HTML
      // attribute parser turns &#39; back into a real ' BEFORE the JS parser sees it,
      // so a "stronger" escaper would have re-opened the hole it looked like it closed.
      //
      // Every one of those handlers is now a data-* attribute read by a delegated
      // listener \u2014 a single decoding context, and dataset hands the value back already
      // decoded. That is what makes it safe for this page to use the shared FULL
      // escaper (& < > " ') from the design module, which it now does.
      var accountName=''; var accountId='';
      async function loadAccount(){
        const r=await fetch('/api/account'); if(!r.ok){ location.href='/'; return; }
        const a=await r.json();
        accountName=(a.account&&a.account.name)||'';
        accountId=a.accountId||'';
        document.getElementById('a_name').textContent=accountName||'\u2014';
        var __em=document.getElementById('a_email'); __em.textContent=a.email||'\u2014'; __em.title=a.email||'';
        document.getElementById('a_role').textContent=a.role||'\u2014';
        __head.name=accountName; __head.role=a.role; setHead();
        document.body.classList.add('pm-role');
        // The weekly digest goes to the owner only; the review summary to approvers and up.
        if(a.role==='owner') document.getElementById('n_weeklyRow').style.display='flex';
        if(a.role==='approver'||a.role==='admin'||a.role==='owner') document.getElementById('n_approvalRow').style.display='flex';
        document.body.classList.toggle('pm-admin',a.role==='admin'||a.role==='owner');
        // The billing section's Upgrade/Manage controls reveal off this same role read \u2014
        // the ONE /api/account mechanism, not a second one. applyBillingGate is idempotent
        // and also called by loadBilling, so whichever lands second does the reveal.
        __billingRole=a.role||'';
        applyBillingGate();
        if(a.role==='owner'){
          document.getElementById('dangerZone').style.display='block';
          document.getElementById('dz_name').textContent=accountName;
          // The account name is known now, so re-evaluate the delete gate (it stays
          // disabled \u2014 this only makes the comparison possible at all).
          dzGate();
        }
        if((a.role==='approver'||a.role==='admin'||a.role==='owner')&&!a.sample){
          document.getElementById('crCard').style.display='block';
          loadClientLinks();
        }
        if(a.role==='admin'||a.role==='owner'){
          document.getElementById('dashShareCard').style.display='block';
          document.getElementById('calFeedCard').style.display='block';
          document.getElementById('salesCard').style.display='block';
          document.getElementById('curCard').style.display='block';
          document.getElementById('s_currency').value=pmCurrency;
          document.getElementById('marketCard').style.display='block';
          loadMarket();
          loadSalesHook();
          loadCalFeed();
          document.getElementById('wlCard').style.display='block';
          document.getElementById('approvalCard').style.display='block';
          document.getElementById('budgetCard').style.display='block';
          loadWhiteLabel();
          loadApprovalPolicy();
          loadBudgetThreshold();
        }
      }
      // Approval policy: read the account's current values, then write only these two
      // fields. The PATCH deliberately omits social_requires_approval \u2014 the route only
      // writes the keys it is sent, so saving the policy cannot disturb the dial.
      async function loadApprovalPolicy(){
        try{
          const r=await fetch('/api/settings'); if(!r.ok) return;
          const s=await r.json();
          document.getElementById('s_requireApproval').checked=!!s.social_requires_approval;
          document.getElementById('s_approvalsRequired').value=String(s.approvals_required||1);
          document.getElementById('s_allowSelfApprove').checked=s.allow_self_approve!==false;
        }catch(e){}
      }
      async function saveRequireApproval(el){
        var msg=document.getElementById('s_policyMsg');
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({social_requires_approval:el.checked})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the approval setting';
          await loadApprovalPolicy();
          return;
        }
        msg.textContent=el.checked?'Saved. Posts need approval before they go out.':'Saved. Posts can go out without approval.';
      }
      async function saveApprovalPolicy(){
        var msg=document.getElementById('s_policyMsg');
        var payload={
          approvals_required:Number(document.getElementById('s_approvalsRequired').value),
          allow_self_approve:document.getElementById('s_allowSelfApprove').checked
        };
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the approval policy';
          await loadApprovalPolicy();
          return;
        }
        msg.textContent='Saved.';
      }
      // BUDGET APPROVAL THRESHOLD. Dollars in the box, CENTS on the wire \u2014 the
      // conversion happens here and only here, and it rounds rather than truncates so
      // typing 10.005 cannot silently become a cent less than the admin meant.
      async function loadBudgetThreshold(){
        try{
          const r=await fetch('/api/settings'); if(!r.ok) return;
          const s=await r.json();
          var cents=Number(s.budget_approval_cents)||0;
          document.getElementById('s_budgetThreshold').value=cents?(cents/100).toFixed(2):'0';
        }catch(e){}
      }
      async function saveBudgetThreshold(){
        var msg=document.getElementById('s_budgetMsg');
        var raw=document.getElementById('s_budgetThreshold').value;
        var dollars=Number(raw);
        // Refuse locally what the API would refuse anyway, so the admin gets the reason
        // next to the field rather than a generic failure. The API is the real gate.
        if(raw===''||!isFinite(dollars)||dollars<0){
          msg.textContent='Enter a whole amount of 0 or more.';
          await loadBudgetThreshold();
          return;
        }
        var cents=Math.round(dollars*100);
        const r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({budget_approval_cents:cents})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save the budget threshold';
          await loadBudgetThreshold();
          return;
        }
        msg.textContent=cents>0?'Saved. Budgets above '+pmMoney(cents)+' now need approval.':'Saved. Budget approval is off.';
        await loadBudgetThreshold();
      }
      // NOTIFICATION PREFERENCES. Every role, always visible: this is about one person's
      // inbox, and the endpoint only ever reads the SESSION user, so there is no id here
      // to tamper with.
      async function loadNotifyPrefs(){
        try{
          const r=await fetch('/api/notifications/prefs'); if(!r.ok) return;
          const p=await r.json();
          // Absent means opted IN \u2014 the same default the server applies.
          document.getElementById('n_approvalDigest').checked=p.approval_digest!==false;
          document.getElementById('n_weeklyDigest').checked=p.weekly_digest!==false;
          document.getElementById('n_postReminders').checked=p.post_reminders!==false;
          document.getElementById('n_decisionEmails').checked=p.decision_emails!==false;
        }catch(e){}
      }
      async function saveNotifyPrefs(){
        var msg=document.getElementById('n_prefMsg');
        var on=document.getElementById('n_approvalDigest').checked;
        var weekly=document.getElementById('n_weeklyDigest').checked;
        var rem=document.getElementById('n_postReminders').checked;
        var dec=document.getElementById('n_decisionEmails').checked;
        const r=await fetch('/api/notifications/prefs',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({approval_digest:on,weekly_digest:weekly,post_reminders:rem,decision_emails:dec})});
        if(!r.ok){
          msg.textContent=(await r.json().catch(function(){return {};})).error||'could not save your notification preference';
          await loadNotifyPrefs();
          return;
        }
        var parts=[];
        if(document.getElementById('n_approvalRow').style.display!=='none') parts.push('review summary '+(on?'on':'off'));
        if(document.getElementById('n_weeklyRow').style.display!=='none') parts.push('weekly digest '+(weekly?'on':'off'));
        parts.push('post reminders '+(rem?'on':'off'));
        parts.push('approve and reject emails '+(dec?'on':'off'));
        msg.textContent='Saved: '+parts.join(', ')+'.';
      }
      async function loadWhiteLabel(){
        const r=await fetch('/api/whitelabel'); if(!r.ok) return;
        const d=await r.json();
        document.getElementById('wl_name').value=d.brand_name||'';
        if(d.accent){ document.getElementById('wl_accent').value=d.accent; if(/^#[0-9a-fA-F]{6}$/.test(d.accent)) document.getElementById('wl_accent_picker').value=d.accent; }
        var cur=document.getElementById('wl_logo_current');
        if(d.has_logo){ document.getElementById('wl_logo_img').src='/wl-logo/'+d.account_id+'?t='+Date.now(); }
        cur.style.display=d.has_logo?'block':'none';
      }
      async function saveWhiteLabel(f){ event.preventDefault();
        const btn=document.getElementById('wlBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Saving\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/whitelabel',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({brand_name:d.brand_name||'',accent:d.accent||''})});
          const j=await r.json().catch(function(){return {};});
          if(r.ok){ pmToast('Branding saved. Your clients will see it on shared dashboards & reports.','ok'); } else { pmToast(j.error||'Could not save branding'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function uploadWlLogo(f){ event.preventDefault();
        const btn=document.getElementById('wlLogoBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Uploading\u2026';
        try{
          const r=await fetch('/api/whitelabel/logo',{method:'POST',body:new FormData(f)});
          const j=await r.json().catch(function(){return {};});
          if(r.ok){ f.reset(); await loadWhiteLabel(); } else { pmToast(j.error||'Could not upload logo'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function removeWlLogo(){
        if(!confirm('Remove your logo?')) return;
        const r=await fetch('/api/whitelabel/logo',{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json().catch(()=>({}))).error||'Could not remove logo'); return; }
        await loadWhiteLabel();
      }
      // --- Client review links: the URL shows once; the list never has it. ---
      async function loadClientLinks(){
        try{
          const [lr,br]=await Promise.all([fetch('/api/client-review/links'),fetch('/api/brand')]);
          if(br.ok){ const b=(await br.json()).brand; var sel=document.getElementById('crBrand');
            if(b&&sel.options.length<2){ var o=document.createElement('option'); o.value=b.id; o.textContent='Only '+b.name; sel.appendChild(o); } }
          if(!lr.ok) return;
          const links=((await lr.json()).links||[]).filter(function(l){ return !l.revoked_at; });
          document.getElementById('crList').innerHTML=links.map(function(l){
            return '<li style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--hairline-2)">'
              +'<span dir="auto" style="overflow-wrap:anywhere">'+esc(l.label)+' <span style="color:var(--ink-3);font-size:12.5px">\xB7 '+esc(l.brand_name||'All brands')+'</span></span>'
              +'<button type="button" class="btn btn-sm btn-danger" data-cr-revoke="'+esc(l.id)+'">Revoke</button></li>';
          }).join('');
        }catch(e){}
      }
      async function createClientLink(f){ event.preventDefault();
        var btn=document.getElementById('crBtn'); btn.disabled=true;
        try{
          const r=await fetch('/api/client-review/links',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({label:document.getElementById('crLabel').value,brandId:document.getElementById('crBrand').value||null})});
          const j=await r.json().catch(function(){return {};});
          if(!r.ok){ pmToast(j.error||'Could not create the link'); return false; }
          document.getElementById('crUrl').value=j.url;
          document.getElementById('crWa').href=pmWhatsApp('Posts for your review. Tell us what you think: '+j.url);
          document.getElementById('crNew').hidden=false;
          document.getElementById('crLabel').value='';
          document.getElementById('crUrl').focus(); document.getElementById('crUrl').select();
          loadClientLinks();
        } finally { btn.disabled=false; }
        return false; }
      function copyClientLink(){ var i=document.getElementById('crUrl'); i.select(); try{ navigator.clipboard.writeText(i.value); }catch(e){ document.execCommand('copy'); } }
      document.addEventListener('click',async function(e){
        var b=e.target&&e.target.closest?e.target.closest('[data-cr-revoke]'):null; if(!b) return;
        if(!confirm('Revoke this link? The client loses access immediately.')) return;
        const r=await fetch('/api/client-review/links/'+encodeURIComponent(b.dataset.crRevoke),{method:'DELETE'});
        if(!r.ok){ pmToast('Could not revoke'); return; }
        loadClientLinks();
      });
      function showDashLink(url){
        document.getElementById('dashNoLink').style.display='none';
        document.getElementById('dashHasLink').style.display='block';
        document.getElementById('dashUrl').value=url;
        document.getElementById('dashOpen').href=url;
        document.getElementById('dashWa').href=pmWhatsApp('Your live marketing results, updated as they come in: '+url);
      }
      async function createDashLink(btn){
        if(btn){ btn.disabled=true; btn.textContent='Creating\u2026'; }
        try{
          const r=await fetch('/api/account/dashboard-share',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); pmToast(j.error||'Could not create link'); return; }
          const j=await r.json();
          showDashLink(j.url);
        } finally { if(btn){ btn.disabled=false; btn.textContent='Share a live link'; } }
      }
      function copyDashLink(){
        var inp=document.getElementById('dashUrl'); inp.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(inp.value); } else { document.execCommand('copy'); }
      }
      function showCalFeed(url){
        document.getElementById('calUrl').value=url;
        document.getElementById('calNoLink').style.display='none';
        document.getElementById('calHasLink').style.display='block';
      }
      async function saveCurrency(){
        var sel=document.getElementById('s_currency'), msg=document.getElementById('curMsg');
        if(sel.value===pmCurrency){ msg.textContent='No change.'; return; }
        if(!confirm('Show every figure in '+sel.value+'? Existing numbers are relabelled, not converted.')){ sel.value=pmCurrency; return; }
        var r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({currency:sel.value})});
        if(!r.ok){ msg.textContent=(await r.json().catch(function(){return {};})).error||'Could not save.'; sel.value=pmCurrency; return; }
        location.reload();
      }
      async function loadMarket(){
        try{ var r=await fetch('/api/settings'); if(!r.ok) return; var s=await r.json();
          document.getElementById('s_market_auto').textContent='Follow my currency (now '+(s.market_effective?document.querySelector('#s_market option[value="'+s.market_effective+'"]').textContent:'Global')+')';
          document.getElementById('s_market').value=s.market||''; }catch(e){}
      }
      async function saveMarket(){
        var sel=document.getElementById('s_market'), msg=document.getElementById('marketMsg');
        var r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({market:sel.value})});
        if(!r.ok){ msg.textContent=(await r.json().catch(function(){return {};})).error||'Could not save.'; await loadMarket(); return; }
        msg.textContent=sel.value?'Saved. Occasions now follow '+sel.options[sel.selectedIndex].text+'.':'Saved. Occasions follow your currency.';
        await loadMarket();
      }
      // --- Sales webhook: only its existence is readable; the URL shows once. ---
      var __salesSigned=false;
      function paintSalesHook(on){
        document.getElementById('salesState').textContent=on
          ? 'On'+(__salesSigned?', signed':'. Not signed yet: anyone who gets hold of the URL could post orders. Add the signing secret below')+'. Orders your store sends are matched to posts. The URL was shown when it was made; replace it to see a new one.'
          : 'Off.';
        document.getElementById('salesSign').hidden=!on;
        document.getElementById('salesSecretOff').style.display=__salesSigned?'':'none';
        document.getElementById('salesMake').textContent=on?'Replace URL':'Create webhook URL';
        document.getElementById('salesOff').style.display=on?'':'none';
      }
      async function loadSalesHook(){
        try{ const r=await fetch('/api/account/sales-webhook'); if(r.ok){ const j=await r.json(); __salesSigned=!!j.signed; paintSalesHook(j.enabled); } }catch(e){}
      }
      async function makeSalesHook(btn){
        var replacing=btn.textContent==='Replace URL';
        if(replacing&&!confirm('Replace the webhook URL? The old one stops working, so update your store with the new one.')) return;
        btn.disabled=true;
        try{
          const r=await fetch('/api/account/sales-webhook',{method:'POST'});
          if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not create the URL'); return; }
          document.getElementById('salesUrl').value=(await r.json()).url;
          document.getElementById('salesNew').hidden=false;
          paintSalesHook(true);
          document.getElementById('salesUrl').focus(); document.getElementById('salesUrl').select();
        } finally { btn.disabled=false; }
      }
      async function salesHookOff(){
        if(!confirm('Turn off the sales webhook? Orders your store sends will stop counting.')) return;
        const r=await fetch('/api/account/sales-webhook',{method:'DELETE'});
        if(!r.ok){ pmToast('Could not turn it off'); return; }
        document.getElementById('salesNew').hidden=true; document.getElementById('salesUrl').value='';
        __salesSigned=false; paintSalesHook(false);
      }
      async function saveSalesSecret(){
        var i=document.getElementById('salesSecret');
        const r=await fetch('/api/account/sales-webhook/secret',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({secret:i.value})});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'Could not save the secret'); return; }
        i.value=''; __salesSigned=true; paintSalesHook(true);
      }
      async function removeSalesSecret(){
        if(!confirm('Remove the signing secret? The URL alone will be accepted again.')) return;
        const r=await fetch('/api/account/sales-webhook/secret',{method:'DELETE'});
        if(!r.ok){ pmToast('Could not remove it'); return; }
        __salesSigned=false; paintSalesHook(true);
      }
      function copySalesUrl(){ var i=document.getElementById('salesUrl'); i.select(); try{ navigator.clipboard.writeText(i.value); }catch(e){} }
      async function loadCalFeed(){
        try{ const r=await fetch('/api/account/calendar-feed'); if(!r.ok) return; const j=await r.json(); if(j.url) showCalFeed(j.url); }catch(e){}
      }
      async function createCalFeed(btn){
        if(btn){ btn.disabled=true; btn.textContent='Creating\u2026'; }
        try{
          const r=await fetch('/api/account/calendar-feed',{method:'POST'});
          if(!r.ok){ const j=await r.json().catch(function(){return {};}); pmToast(j.error||'Could not create feed'); return; }
          showCalFeed((await r.json()).url);
        } finally { if(btn){ btn.disabled=false; btn.textContent='Create feed link'; } }
      }
      function copyCalFeed(){
        var inp=document.getElementById('calUrl'); inp.select();
        if(navigator.clipboard){ navigator.clipboard.writeText(inp.value); } else { document.execCommand('copy'); }
      }
      async function revokeCalFeed(){
        if(!confirm('Revoke the calendar feed? Every calendar subscribed to it stops updating immediately.')) return;
        const r=await fetch('/api/account/calendar-feed',{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json().catch(()=>({}))).error||'Could not revoke'); return; }
        document.getElementById('calHasLink').style.display='none';
        document.getElementById('calNoLink').style.display='block';
        document.getElementById('calUrl').value='';
      }
      async function revokeDashLink(){
        if(!confirm('Revoke this live link? Anyone using it will lose access immediately.')) return;
        const r=await fetch('/api/account/dashboard-share',{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json().catch(()=>({}))).error||'Could not revoke'); return; }
        document.getElementById('dashHasLink').style.display='none';
        document.getElementById('dashNoLink').style.display='block';
        document.getElementById('dashUrl').value='';
      }
      // -1 means unlimited on every limit. A named declaration (not an arrow) so the UI
      // test can extract and execute the SHIPPED renderer.
      function fmtLimit(n){ return n===-1?'unlimited':String(n); }
      // ONE usage meter: used against a cap. -1 draws no bar (there is no wall to show),
      // just "\u221E unlimited". A bounded limit draws a proportional bar that turns warn at
      // \u226580% and bad once spent, and the state is doubled in FORM (a "near limit" / "at
      // limit" word) so it survives greyscale. used/cap/pct are COMPUTED NUMBERS and the
      // label is an author constant \u2014 nothing user-controlled reaches this markup, but the
      // label is escaped anyway on principle.
      function meterRow(label,used,limit){
        used=Number(used)||0;
        if(limit===-1){
          return '<div class="pm-usage-row"><div class="lbl">'
            +'<span class="name">'+esc(label)+'</span>'
            +'<b>'+used+' <span class="inf">/ \u221E unlimited</span></b></div></div>';
        }
        var cap=Math.max(Number(limit)||0,0);
        var pct=cap<=0?100:Math.min(100,Math.round((used/cap)*100));
        var state=pct>=100?'full':(pct>=80?'near':'');
        var tag=pct>=100?' <span class="pill pill-bad">at limit</span>'
             :(pct>=80?' <span class="pill pill-warn">near limit</span>':'');
        return '<div class="pm-usage-row"><div class="lbl">'
          +'<span class="name">'+esc(label)+tag+'</span>'
          +'<b>'+used+' / '+cap+'</b></div>'
          +'<div class="pm-meter'+(state?' '+state:'')+'"><i style="width:'+pct+'%"></i></div></div>';
      }
      // One plan card. Named + returns a string so the UI test can run it against a
      // hostile plan name; every dynamic value is esc()'d and the plan key rides a
      // data-* attribute read by the delegated listener below \u2014 never an inline onclick,
      // where an escaped quote decodes back to a real one (the escaper trap up top).
      function planCardHtml(p,currentKey,opts){
        opts=opts||{};
        var current=p.key===currentKey;
        var lim=p.limits||{};
        var meta=fmtLimit(lim.brands)+' brands \xB7 '+fmtLimit(lim.generationsPerMonth)+' AI drafts/mo \xB7 '+fmtLimit(lim.members)+' members \xB7 '+fmtLimit(lim.connections)+' channels';
        var price=p.priceLabel+(p.annualLabel?' \xB7 or '+p.annualLabel:'');
        // One button per interval the owner has priced. Subscribers switch their
        // existing subscription; everyone else goes to checkout. Plan and interval
        // ride data-* attributes; the server looks up the price itself.
        var avail=(opts.prices||{})[p.key]||{};
        var verb=opts.subscribed?'Switch to ':'Upgrade to ';
        var btns='';
        if(!current&&p.key!=='free'){
          if(avail.monthly) btns+='<button type="button" class="btn btn-accent planUp" data-plan="'+esc(p.key)+'" data-interval="monthly">'+esc(verb+p.name)+' monthly</button>';
          if(avail.annual) btns+='<button type="button" class="btn planUp" data-plan="'+esc(p.key)+'" data-interval="annual">'+esc(verb+p.name)+' yearly</button>';
        }
        var btn=current?'<span class="pill pill-ok">Current plan</span>':btns;
        return '<div class="pm-inset'+(current?' current':'')+'" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap'
          +(current?';box-shadow:var(--spec),inset 0 0 0 1px var(--accent)':'')+'">'
          +'<div style="flex:1;min-width:200px"><strong>'+esc(p.name)+'</strong> <span class="muted">'+esc(price)+'</span>'
          +'<div class="pm-meta" style="margin-top:3px">'+esc(meta)+'</div></div>'
          +btn+'</div>';
      }
      // Status treatment: a small pill by the plan name always, plus a full banner for
      // the two states that need action. Copy is author-written; state is a known enum
      // from the server, escaped anyway. Access is a function of PLAN not status, so both
      // past_due and canceling still show the paid plan \u2014 the banner just names the risk.
      function renderBillingStatus(d){
        var st=(d&&d.status)||'active';
        var pill=document.getElementById('b_status');
        if(st==='active'){ pill.style.display='none'; pill.textContent=''; pill.className='pill'; }
        else { pill.style.display=''; pill.textContent=st.replace('_',' ');
          pill.className='pill '+(st==='past_due'?'pill-bad':(st==='canceling'?'pill-warn':'')); }
        var el=document.getElementById('billingBanner');
        if(st==='past_due'){
          el.innerHTML='<div class="pm-banner bad" style="margin-bottom:14px"><div>'
            +'<b>Your last payment failed.</b> Update your card to avoid losing your plan.</div></div>';
        } else if(st==='canceling'){
          el.innerHTML='<div class="pm-banner warn" style="margin-bottom:14px"><div>'
            +'<b>Your plan ends on the next billing date.</b> You will move to Free unless you resume it.</div></div>';
        } else { el.innerHTML=''; }
      }
      // Upgrade/Manage are admin-only and mirror the API's own gate. Billing state and the
      // role each arrive from their own fetch, in either order, so this is idempotent and
      // called by BOTH \u2014 it only acts once __billing is in hand.
      var __billing=null, __billingRole=null;
      function applyBillingGate(){
        if(!__billing) return;
        var d=__billing;
        var isAdmin=(__billingRole==='admin'||__billingRole==='owner');
        var manage=document.getElementById('manageBtn');
        var note=document.getElementById('billingNote');
        var upWrap=document.getElementById('upgradeWrap');
        if(!d.configured){
          // Plan + usage still work; the buttons would not, so replace them with a note.
          upWrap.style.display='none';
          manage.style.display='none';
          note.style.display=isAdmin?'':'none';
          return;
        }
        note.style.display='none';
        upWrap.style.display=isAdmin?'':'none';
        if(isAdmin) document.getElementById('planCards').innerHTML=(d.plans||[]).map(function(p){ return planCardHtml(p,d.plan,{prices:d.prices,subscribed:d.subscribed}); }).join('');
        // Manage needs an existing subscription \u2014 otherwise the portal 400s with subscribe:true.
        manage.style.display=(isAdmin&&d.hasSubscription)?'':'none';
      }
      async function loadBilling(){
        const r=await fetch('/api/billing/status');
        if(!r.ok){ document.getElementById('usageMeters').innerHTML='<p class="pm-note">Could not load your plan \u2014 refresh to try again.</p>'; return; }
        const d=await r.json();
        __billing=d;
        document.getElementById('b_plan').textContent=d.planName||d.plan||'Free';
        __head.plan=d.planName||d.plan||'Free'; setHead();
        renderBillingStatus(d);
        var lim=d.limits||{}, use=d.usage||{};
        document.getElementById('usageMeters').innerHTML=[
          meterRow('Generations this month',use.generations,lim.generationsPerMonth),
          meterRow('Brands',use.brands,lim.brands),
          meterRow('Team members',use.members,lim.members),
          meterRow('Connected channels',use.connections,lim.connections)
        ].join('');
        applyBillingGate();
      }
      // data-* + delegation. See the escaper note at the top of this script: an id inside
      // an inline onclick is decoded twice, which is exactly what kept this page on a
      // weaker escaper before.
      document.getElementById('planCards').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.planUp'):null;
        if(!b) return;
        if(__billing&&__billing.subscribed) changePlan(b.dataset.plan,b.dataset.interval);
        else startCheckout(b.dataset.plan,b.dataset.interval);
      });
      async function startCheckout(plan,interval){
        const r=await fetch('/api/billing/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plan:plan,interval:interval})});
        if(r.ok){ const j=await r.json(); if(j.url){ location.href=j.url; return; } }
        if(r.status===503){ pmToast("Billing isn't turned on yet."); return; }
        pmToast((await r.json().catch(()=>({}))).error||'Could not start checkout');
      }
      // An existing subscription moves to the new price; the provider charges the
      // difference now and its webhook updates the plan shown here.
      async function changePlan(plan,interval){
        if(!confirm('Switch your subscription to '+plan+' ('+(interval==='annual'?'yearly':'monthly')+')? The price difference is charged now.')) return;
        const r=await fetch('/api/billing/change',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plan:plan,interval:interval})});
        if(r.ok){ pmToast('Done. Your new plan shows here in a few seconds.','ok'); setTimeout(loadBilling,4000); return; }
        if(r.status===503){ pmToast("Billing isn't turned on yet."); return; }
        pmToast((await r.json().catch(()=>({}))).error||'Could not change your plan');
      }
      // Manage subscription -> Stripe's own portal. A 400 { subscribe:true } means the
      // account never checked out, so there is nothing to manage yet \u2014 point them at
      // Upgrade instead of dead-ending on an error.
      async function openPortal(){
        const r=await fetch('/api/billing/portal',{method:'POST'});
        if(r.ok){ const j=await r.json(); if(j.url){ location.href=j.url; return; } }
        if(r.status===503){ pmToast("Billing isn't turned on yet."); return; }
        if(r.status===400){
          const j=await r.json().catch(()=>({}));
          if(j.subscribe){
            pmToast('You are not subscribed yet \u2014 pick a plan below to upgrade.','info');
            var up=document.getElementById('upgradeWrap');
            if(up&&up.style.display!=='none') up.scrollIntoView({behavior:'smooth'});
            return;
          }
        }
        pmToast((await r.json().catch(()=>({}))).error||'Could not open the billing portal');
      }
      async function loadBrands(){
        const r=await fetch('/api/brand/list');
        if(!r.ok){ document.getElementById('brandList').innerHTML='<p class="pm-note">Could not load your brands \u2014 refresh to try again.</p>'; return; }
        const {brands}=await r.json();
        // The NAME travels in a data-* attribute too, rather than being escaped for
        // HTML and then re-escaped for a JS string literal \u2014 the double-escaping dance
        // that used to live here and was one typo away from being an XSS.
        document.getElementById('brandList').innerHTML=(brands||[]).map(function(b){
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(b.name)+'</span>'
            +'<button type="button" class="btn btn-sm btn-danger brandDel" data-brand-id="'+esc(b.id)+'" data-brand-name="'+esc(b.name)+'">Delete</button>'
            +'</div>';
        }).join('') || '<div class="pm-empty"><strong>No brands yet</strong>Create one in the Studio.</div>';
      }
      document.getElementById('brandList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.brandDel'):null;
        if(b) deleteBrand(b.dataset.brandId,b.dataset.brandName||'');
      });
      async function changePw(f){ event.preventDefault();
        const btn=document.getElementById('pwBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Updating\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/account/password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ pmToast('Password updated','ok'); f.reset(); } else { pmToast(j.error||'Could not update password'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function deleteBrand(id,name){
        if(!confirm('Delete "'+name+'"? This removes its posts and results. This cannot be undone.')) return;
        const r=await fetch('/api/brand/'+id,{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json()).error||'Could not delete brand'); return; }
        await loadBrands();
      }
      function renderUtmExample(){
        var on=document.getElementById('utmEnabled').checked;
        var med=(document.getElementById('utmMedium').value||'social').trim();
        var out=document.getElementById('utmExample');
        // Show the actual result rather than describing it -- the shape of a
        // tagged link is the whole question someone has here.
        out.textContent=on
          ? 'https://yourbrand.com/sale?utm_source=bluesky&utm_medium='+med+'&utm_campaign=summer-sale'
          : 'https://yourbrand.com/sale  (untagged)';
        out.style.color=on?'var(--ink-2)':'var(--ink-3)';
      }
      async function saveUtm(){
        var msg=document.getElementById('utmMsg');
        var body={utm_enabled:document.getElementById('utmEnabled').checked};
        var med=document.getElementById('utmMedium').value.trim();
        if(med) body.utm_medium=med;
        renderUtmExample();
        try{
          var r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
          var j=await r.json().catch(function(){return {};});
          if(r.ok){ msg.textContent='Saved.'; msg.style.color='var(--ok)'; }
          else { msg.textContent=j.error||'Could not save'; msg.style.color='var(--bad)'; }
        } catch(e){ msg.textContent='Could not reach the server'; msg.style.color='var(--bad)'; }
      }
      async function loadUtm(){
        try{
          var r=await fetch('/api/settings'); var j=await r.json();
          var st=j.settings||j||{};
          document.getElementById('utmEnabled').checked=!!st.utm_enabled;
          document.getElementById('utmMedium').value=st.utm_medium||'social';
          document.getElementById('trackEnabled').checked=!!st.link_tracking;
        } catch(e){}
        renderUtmExample();
      }
      async function saveTracking(){
        var msg=document.getElementById('trackMsg');
        var on=document.getElementById('trackEnabled').checked;
        try{
          var r=await fetch('/api/settings',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({link_tracking:on})});
          var j=await r.json().catch(function(){return {};});
          if(r.ok){ msg.textContent=on?'Saved. Links in posts published from now on are tracked.':'Saved. Click tracking is off.'; msg.style.color='var(--ok)'; }
          else { msg.textContent=j.error||'Could not save'; msg.style.color='var(--bad)'; document.getElementById('trackEnabled').checked=!on; }
        } catch(e){ msg.textContent='Could not reach the server'; msg.style.color='var(--bad)'; }
      }
      loadUtm();
      // Link-in-bio page for the active brand.
      (function(){
        var input=document.getElementById('bioSlug'); if(!input) return;
        var msg=document.getElementById('bioMsg');
        function show(d){
          if(d.brand) document.getElementById('bioBrand').textContent=d.brand.name;
          input.value=d.slug||'';
          var live=document.getElementById('bioLive'), a=document.getElementById('bioUrl');
          if(d.url){ a.href=d.url; a.textContent=d.url; live.hidden=false; document.getElementById('bioOff').hidden=false; }
          else { live.hidden=true; document.getElementById('bioOff').hidden=true; }
          var warn=document.getElementById('bioWarn');
          if(warn) warn.hidden=d.tracking!==false;
          var tp=document.getElementById('bioTaps');
          if(tp){ tp.hidden=!d.url; tp.textContent=d.taps?d.taps.toLocaleString()+' tap'+(d.taps===1?'':'s')+' on your Instagram and TikTok links since you started. Each one counts on its post.':'No taps yet. They show here, and on each post, once people use the page.'; }
        }
        async function save(slug){
          msg.textContent='';
          var r=await fetch('/api/brand/bio',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({slug:slug})});
          var j=await r.json().catch(function(){return {};});
          if(!r.ok){ msg.textContent=j.error||'Could not save'; msg.style.color='var(--bad)'; input.setAttribute('aria-invalid','true'); return; }
          input.removeAttribute('aria-invalid');
          show(j); msg.textContent=j.url?'Saved. Put the address in your Instagram and TikTok bio.':'Turned off. The address stays yours; save it again to turn the page back on.'; msg.style.color='var(--ok)';
        }
        fetch('/api/brand/bio').then(function(r){ return r.ok?r.json():null; }).then(function(d){ if(d) show(d); }).catch(function(){});
        document.getElementById('bioSave').addEventListener('click',function(){ save(input.value.trim().toLowerCase()); });
        document.getElementById('bioOff').addEventListener('click',function(){ save(null); });
        document.getElementById('bioCopy').addEventListener('click',async function(){
          msg.textContent='';
          try{ await navigator.clipboard.writeText(document.getElementById('bioUrl').href); setTimeout(function(){ msg.textContent='Copied.'; msg.style.color='var(--ok)'; },50); }
          catch(e){ msg.textContent='Could not copy. Select the address and copy it.'; msg.style.color='var(--bad)'; }
        });
      })();
      (function(){
        var mo=new URLSearchParams(location.search).get('meta');
        if(mo){
          var mw={connected:'Facebook is connected. Posts to Facebook (and Instagram, if your Page has it linked) now publish from mrkd.',cancelled:'Facebook was not connected: the sign-in was cancelled.',
            expired:'That Facebook sign-in took too long or was started by someone else. Try again.',failed:'Facebook did not complete the sign-in. Try again.',
            nopages:'Facebook did not share any Page with mrkd. Sign in again and tick your Page.',pick:'Pick the Page mrkd should post to, below.',
            limit:'Your plan has no channel left for Facebook and Instagram. Upgrade, or disconnect another channel.',unavailable:'Facebook sign-in is not set up on this server.'};
          var mm=document.getElementById('liMsg');
          if(mm&&Object.prototype.hasOwnProperty.call(mw,mo)){ mm.textContent=mw[mo]; mm.hidden=false; mm.style.color=mo==='connected'?'var(--ok)':'var(--ink-2)'; mm.tabIndex=-1; mm.focus(); }
          if(mo==='pick') loadMetaPages();
          return;
        }
        var o=new URLSearchParams(location.search).get('linkedin'); if(!o) return;
        var words={connected:'LinkedIn is connected. Posts to LinkedIn now publish to your profile.',cancelled:'LinkedIn was not connected: the sign-in was cancelled.',
          expired:'That LinkedIn sign-in took too long or was started by someone else. Try again.',failed:'LinkedIn did not complete the sign-in. Try again.',
          limit:'Your plan has no channel left for LinkedIn. Upgrade, or disconnect another channel.',unavailable:'LinkedIn sign-in is not set up on this server yet.'};
        var m=document.getElementById('liMsg'); if(!m||!Object.prototype.hasOwnProperty.call(words,o)) return;
        m.textContent=words[o]; m.hidden=false; m.style.color=o==='connected'?'var(--ok)':'var(--ink-2)';
        m.tabIndex=-1; m.focus();
      })();
      async function loadMetaPages(){
        var r=await fetch('/api/connections/meta/pages'); var j=await r.json().catch(function(){ return {}; });
        if(!r.ok){ pmToast(j.error||'Could not load your Pages'); return; }
        document.getElementById('metaPage').innerHTML=(j.pages||[]).map(function(p){
          return '<option value="'+esc(p.id)+'">'+esc(p.name)+(p.instagram?' (Instagram @'+esc(p.instagram)+')':' (no Instagram linked)')+'</option>'; }).join('');
        document.getElementById('metaPick').hidden=false;
      }
      async function pickMetaPage(f){
        var btn=f.querySelector('button'); btn.disabled=true;
        try{
          var r=await fetch('/api/connections/meta/pages',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pageId:f.pageId.value})});
          var j=await r.json().catch(function(){ return {}; });
          if(!r.ok){ pmToast(j.error||'Could not connect that Page'); return false; }
          pmToast('Connected '+j.page+(j.instagram?' and Instagram @'+j.instagram:''),'ok');
          f.hidden=true; await loadConnections();
        } finally { btn.disabled=false; }
        return false;
      }
      async function loadConnections(){
        const r=await fetch('/api/connections');
        if(!r.ok){ document.getElementById('connList').innerHTML='<p class="pm-note">Could not load your channels \u2014 refresh to try again.</p>'; return; }
        const d=await r.json();
        const conns=d.connections||[];
        if(!d.linkedin_ready){ document.getElementById('liConnect').hidden=true; document.getElementById('liOff').hidden=false; }
        if(d.meta_ready){ document.getElementById('metaCard').hidden=false; document.getElementById('chIntro').hidden=true; document.getElementById('chIntroMeta').hidden=false; }
        document.getElementById('connList').innerHTML=conns.length? conns.map(function(x){
          var li=x.platform==='linkedin', meta=x.platform==='facebook'||x.platform==='instagram';
          var expired=(li||meta)&&x.expires_at&&x.expires_at<=Date.now();
          return '<div class="pm-item" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px;font-weight:560">'+esc(pmPlat(x.platform))
              +((li||meta)&&x.name?' <span class="muted" style="font-weight:400">'+esc(x.name)+'</span>':'')
              +(expired?' <span class="pill pill-warn">'+(meta?'needs reconnecting':'sign-in expired')+'</span>':' <span class="pill pill-ok">connected</span>')
              +(li&&x.expires_at&&!expired?' <span class="pm-meta">until '+esc(new Date(x.expires_at).toLocaleDateString())+'</span>':'')
              +'</span>'
            +(li?'<a class="btn btn-sm adm" href="/api/connections/linkedin/start">'+(expired?'Reconnect':'Sign in again')+'</a>':'')
            +(meta&&expired?'<a class="btn btn-sm adm" href="/api/connections/meta/start">Reconnect</a>':'')
            +'<span class="pm-note connState" id="connState-'+esc(x.platform)+'" style="flex-basis:100%;margin:0;font-size:12.5px"></span>'
            +'<button type="button" class="btn btn-sm connCheck adm" data-platform="'+esc(x.platform)+'">Check</button>'
            +'<button type="button" class="btn btn-sm btn-danger connDel adm" data-platform="'+esc(x.platform)+'">Disconnect</button>'
            +'</div>';
        }).join('') : '<div class="pm-empty"><strong>No channels connected yet</strong>Connect one below to publish for real.</div>';
      }
      document.getElementById('connList').addEventListener('click',function(ev){
        var t=ev.target&&ev.target.closest?ev.target:null; if(!t) return;
        var del=t.closest('.connDel'); if(del){ disconnect(del.dataset.platform); return; }
        var chk=t.closest('.connCheck'); if(chk) checkConnection(chk);
      });
      async function checkConnection(btn){
        var platform=btn.dataset.platform;
        var out=document.getElementById('connState-'+platform);
        var label=btn.textContent;
        btn.disabled=true; btn.textContent='Checking\u2026';
        if(out){ out.textContent=''; out.style.color='var(--ink-3)'; }
        try{
          var r=await fetch('/api/connections/'+platform+'/verify',{method:'POST'});
          var j=await r.json().catch(function(){return {};});
          if(out){
            if(j.ok){
              // An unverified pass is not a pass: say so rather than showing a
              // tick for something that was never actually exercised.
              out.textContent=(j.unverified?'\u2014 ':'\u2713 ')+(j.detail||'working');
              out.style.color=j.unverified?'var(--warn)':'var(--ok)';
            } else {
              out.textContent='\u2717 '+(j.error||'could not verify');
              out.style.color='var(--bad)';
            }
          }
        } catch(e){ if(out){ out.textContent='\u2717 could not reach the server'; out.style.color='var(--bad)'; } }
        finally { btn.disabled=false; btn.textContent=label; }
      }
      async function connectTelegram(f){ event.preventDefault();
        const btn=document.getElementById('tgBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/connections/telegram',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ pmToast('Telegram connected','ok'); f.reset(); await loadConnections(); } else { pmToast(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function connectWebhookChannel(f,platform,btnId){ event.preventDefault();
        const btn=document.getElementById(btnId); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/connections/'+platform,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ pmToast(pmPlat(platform)+' connected','ok'); f.reset(); await loadConnections(); } else { pmToast(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function connectMastodon(f){ event.preventDefault();
        const btn=document.getElementById('mdBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/connections/mastodon',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ pmToast('Mastodon connected','ok'); f.reset(); await loadConnections(); } else { pmToast(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function connectBluesky(f){ event.preventDefault();
        const btn=document.getElementById('bsBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          const r=await fetch('/api/connections/bluesky',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ pmToast('Bluesky connected','ok'); f.reset(); await loadConnections(); } else { pmToast(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function connectScroll(f){ event.preventDefault();
        const btn=document.getElementById('scrBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Connecting\u2026';
        try{
          const d=Object.fromEntries(new FormData(f).entries());
          if(!d.merchantHandle) delete d.merchantHandle;
          const r=await fetch('/api/connections/scroll',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          const j=await r.json();
          if(r.ok){ pmToast('Scroll connected','ok'); f.reset(); await loadConnections(); } else { pmToast(j.error||'Could not connect'); }
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
      async function disconnect(platform){
        var name=pmPlat(platform);
        if(!confirm('Disconnect '+name+'? '+(platform==='linkedin'||platform==='facebook'||platform==='instagram'
          ? name+' posts will then be posted by hand, with a reminder when each one is due.'
          : 'mrkd stops posting to it. Posts scheduled for it will not go out until you connect it again.'))) return;
        const r=await fetch('/api/connections/'+encodeURIComponent(platform),{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json()).error||'Could not disconnect'); return; }
        await loadConnections();
      }
      // THE DANGER GATE. The button is born disabled and only arms once the typed name
      // matches the account's exactly \u2014 one more thing that has to be true before an
      // unrecoverable action is even clickable. It does not replace the confirm() or
      // the server's check below; all three still run.
      function dzGate(){
        var btn=document.getElementById('dzBtn'); if(!btn) return;
        var typed=(document.getElementById('dzConfirm').value||'').trim();
        btn.disabled=!(accountName&&typed===accountName);
      }
      async function deleteAccount(){
        const typed=document.getElementById('dzConfirm').value.trim();
        if(typed!==accountName){ pmToast('Type your account name exactly to confirm.'); return; }
        if(!confirm('Permanently delete this account and ALL its data? This cannot be undone.')) return;
        const btn=document.getElementById('dzBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Deleting\u2026';
        // Names the account being deleted. The server refuses unless it is the one
        // this session is in, so a tab left open on another account cannot delete this one.
        const r=await fetch('/api/account',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({accountId:accountId})});
        if(r.ok){ location.href='/'; return; }
        btn.textContent=label; dzGate();
        pmToast((await r.json()).error||'Could not delete account');
      }
      loadAccount(); loadBilling(); loadBrands(); loadConnections(); loadNotifyPrefs();
    ` }} />
</Layout>;
export var Join = () => <Layout title={`Join your team \u2014 ${PRODUCT_NAME}`}>
  <div class="pm-panel" style="max-width:420px;margin:clamp(40px,9vh,96px) auto">
    <span class="pm-eyebrow">Invitation</span>
    <h1 id="joinTitle" class="pm-auth-h">Set your password to join</h1>
    <div id="joinExisting" style="display:none">
      <p class="pm-sub" style="margin-bottom:16px">
        {"You're invited to "}<b id="joinAccount" />{". You already have a login with this email: log in as that address, and your password stays the same."}
      </p>
      <button type="button" class="btn btn-lg btn-accent" id="joinExistingBtn" onclick="acceptExisting()" style="width:100%">Join</button>
    </div>
    <div id="joinForm">
      <p class="pm-sub" style="margin-bottom:16px">Choose a password to accept your invite.</p>
      <form onsubmit="return accept(this)">
        <label for="join-password">Password</label>
        <input id="join-password" type="password" name="password" required minlength={8} placeholder="at least 8 characters" />
        <button type="submit" class="btn btn-lg btn-accent" id="joinBtn" style="width:100%;margin-top:12px">Join</button>
      </form>
    </div>
    <div id="joinInvalid" class="pm-note" style="display:none">Invalid or missing invite link.</div>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      var token=new URLSearchParams(location.search).get('token');
      function invalid(){
        document.getElementById('joinForm').style.display='none';
        document.getElementById('joinExisting').style.display='none';
        document.getElementById('joinInvalid').style.display='block';
      }
      // Ask first which kind of invite this is. Someone who already has a login is
      // never shown a password box: joining adds a seat, it does not set a password.
      // Joining is a click, never automatic on load -- otherwise a link alone could
      // drop a logged-in person into someone else's workspace.
      (async function(){
        if(!token){ invalid(); return; }
        try{
          var r=await fetch('/auth/invite?token='+encodeURIComponent(token));
          if(!r.ok){ invalid(); return; }
          var j=await r.json();
          if(j.kind==='join'){
            document.getElementById('joinTitle').textContent='Join '+j.accountName;
            document.getElementById('joinAccount').textContent=j.accountName;
            document.getElementById('joinForm').style.display='none';
            document.getElementById('joinExisting').style.display='block';
          }
        }catch(e){}
      })();
      async function acceptExisting(){
        var btn=document.getElementById('joinExistingBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Joining…';
        try{
          var r=await fetch('/auth/accept-invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token})});
          if(r.ok){ location.href='/app'; return; }
          var j={}; try{ j=await r.json(); }catch(e){}
          if(r.status===401 && j.error==='login_required'){
            location.href='/login?next='+encodeURIComponent('/join?token='+token); return;
          }
          pmToast(j.error||'Could not accept invite');
        } finally { btn.disabled=false; btn.textContent=label; }
      }
      async function accept(f){ event.preventDefault();
        const btn=document.getElementById('joinBtn'); const label=btn.textContent;
        btn.disabled=true; btn.textContent='Joining\u2026';
        try{
          const password=new FormData(f).get('password');
          const r=await fetch('/auth/accept-invite',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,password})});
          if(r.ok){ location.href='/app'; return false; }
          pmToast((await r.json()).error||'Could not accept invite');
        } finally { btn.disabled=false; btn.textContent=label; }
        return false; }
    ` }} />
</Layout>;
/** Landing for an unsubscribe link. Plain on purpose: nothing to do here but read it. */
export var UnsubscribePage = ({ ok, kind, confirm }: { ok: any; kind?: any; confirm?: any }) => <Layout title={`${!ok ? "Link not valid" : confirm ? "Unsubscribe" : "Unsubscribed"} \u2014 ${PRODUCT_NAME}`}>
  <div class="pm-wrap" style="max-width:520px;margin:80px auto;text-align:center">
    <div class="card">
      {ok && confirm ? <>
        <h1 style="margin-top:0">Unsubscribe?</h1>
        <p style="color:var(--ink-3)">
          {kind === "weekly"
            ? "Stop the weekly digest to this address. Everything else about your account stays the same."
            : kind === "reminders"
            ? "Stop the emails that say a post is due to be posted. You will still see them under Notifications in the app."
            : kind === "decisions"
            ? "Stop the emails that say your post was approved or rejected. You will still see them under Notifications in the app."
            : "Stop the review summary emails to this address. You will still see waiting posts in Review."}
        </p>
        <form method="post" style="margin:0">
          <button type="submit" class="btn btn-accent">Unsubscribe</button>
        </form>
      </> : ok ? <>
        <h1 style="margin-top:0">You're unsubscribed</h1>
        <p style="color:var(--ink-3)">
          {kind === "weekly"
            ? "No more weekly digests to this address. Everything else about your account is unchanged."
            : kind === "reminders"
            ? "No more post reminders to this address. You will still see them under Notifications in the app."
            : kind === "decisions"
            ? "No more approve and reject emails to this address. You will still see them under Notifications in the app."
            : "No more review summary emails to this address. You will still see waiting posts in Review."}
        </p>
        <p style="color:var(--ink-3);font-size:13px">{"Changed your mind? Turn it back on in Settings \u2192 Notifications."}</p>
      </> : <>
        <h1 style="margin-top:0">That link isn't valid</h1>
        <p style="color:var(--ink-3)">{"It may have been cut short by your mail client. You can turn digests off from Settings \u2192 Notifications instead."}</p>
      </>}
      <p style="margin-bottom:0"><a class="btn" href="/settings#s-notifications">Open notification settings</a></p>
    </div>
  </div>
</Layout>;

// The page behind a confirm-your-email link. GET shows "confirm" (a button that
// POSTs); a dead link says why and, for someone logged in, offers a new one.
export var VerifyPage = ({ state, loggedIn }: { state: "confirm" | "invalid" | "already"; loggedIn?: boolean }) => <Layout title={`${state === "confirm" ? "Confirm your email" : state === "already" ? "Email confirmed" : "Link not valid"} \u2014 ${PRODUCT_NAME}`}>
  <div class="pm-wrap" style="max-width:520px;margin:80px auto;text-align:center">
    <div class="card">
      {state === "confirm" ? <>
        <h1 style="margin-top:0">Confirm your email</h1>
        <p style="color:var(--ink-3)">One click and your address is confirmed.</p>
        <form method="post" style="margin:0">
          <button type="submit" class="btn btn-accent">Confirm my email</button>
        </form>
      </> : state === "already" ? <>
        <h1 style="margin-top:0">Your email is confirmed</h1>
        <p style="margin-bottom:0"><a class="btn btn-accent" href="/app">Open {PRODUCT_NAME}</a></p>
      </> : <>
        <h1 style="margin-top:0">That link isn't valid</h1>
        <p style="color:var(--ink-3)">It may have expired (links last 24 hours), been used already, or been cut short by your mail client.</p>
        {loggedIn ? <>
          <p style="margin-bottom:0"><button type="button" class="btn btn-accent" onclick="vfResend(this)">Send a new link</button></p>
          <p id="vfMsg" class="pm-note" aria-live="polite" style="margin-bottom:0" />
        </> : <p style="margin-bottom:0"><a class="btn btn-accent" href="/login">Log in to get a new link</a></p>}
      </>}
    </div>
  </div>
  {loggedIn ? <script dangerouslySetInnerHTML={{ __html: `
      async function vfResend(b){
        b.disabled=true; var m=document.getElementById('vfMsg');
        try{
          var r=await fetch('/auth/verify/resend',{method:'POST'});
          var j=await r.json().catch(function(){ return {}; });
          if(r.ok){ m.textContent=j.verified?'Your email is already confirmed.':'Sent. Check your inbox for the new link.'; return; }
          m.textContent=r.status===429?'Too many tries. Try again in an hour.':'Could not send a new link.';
        }catch(e){ m.textContent='Could not send a new link.'; }
        b.disabled=false;
      }
    ` }} /> : null}
</Layout>;

export var Login = () => <Layout title={`Log in \u2014 ${PRODUCT_NAME}`}>
  <div class="pm-panel" style="max-width:420px;margin:clamp(40px,9vh,96px) auto">
    <span class="pm-eyebrow">Welcome back</span>
    <h1 class="pm-auth-h">Log in to your workspace</h1>
    <form method="post" action="/auth/login" onsubmit="return doLogin(this)">
      <label for="login-email">Email</label>
      <input id="login-email" type="email" name="email" required placeholder="you@company.com" />
      <label for="login-password">Password</label>
      <input id="login-password" type="password" name="password" required />
      <p style="margin:8px 0 0">
        <a href="/forgot" style="color:var(--accent-ink);font-weight:600;font-size:13px">Forgot your password?</a>
      </p>
      <button type="submit" class="btn btn-lg btn-accent" id="loginBtn" style="width:100%;margin-top:14px">Log in</button>
    </form>
    <p id="loginErr" class="pm-note" aria-live="polite" style="color:var(--bad);display:none;margin-top:10px" />
    <p style="margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)">
      {"New here? "}
      <a href="/#start" style="color:var(--accent-ink);font-weight:600">Create an account</a>
    </p>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      // Where to go after logging in (the Join page sends people here to accept an
      // invite). Resolved against this origin and kept only if it stays here, so
      // ?next=//evil.example or a backslash trick cannot turn login into an open redirect.
      function nextUrl(){
        var n=new URLSearchParams(location.search).get('next');
        // A link to a post in Studio (/app#post-...) arrives here as a bare #hash.
        if(!n || n.charAt(0)!=='/') return '/app'+(/^#[\\w-]+$/.test(location.hash)?location.hash:'');
        // pathname is checked too: "/.//evil.example" normalises to "//evil.example",
        // which a browser would read as another host.
        try{ var u=new URL(n, location.origin); if(u.origin===location.origin && u.pathname.charAt(1)!=='/') return u.pathname+u.search+(u.hash||location.hash); }catch(e){}
        return '/app';
      }
      async function doLogin(f){ event.preventDefault();
        var err=document.getElementById('loginErr'); err.style.display='none'; err.textContent='';
        var btn=document.getElementById('loginBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Logging in\u2026';
        try{
          var d=Object.fromEntries(new FormData(f).entries());
          var r=await fetch('/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});
          if(r.ok){ location.href=nextUrl(); return false; }
          var j={}; try{ j=await r.json(); }catch(e){}
          // The error message lands via textContent, never innerHTML \u2014 the server-supplied
          // string is data, and this page draws it as text.
          err.textContent=(j&&j.error)?j.error:'Could not log in.'; err.style.display='block';
        }catch(e){ err.textContent='Could not reach the server. Try again.'; err.style.display='block'; }
        finally{ btn.disabled=false; btn.textContent=label; }
        return false; }
    ` }} />
</Layout>;
export var Forgot = () => <Layout title={`Reset your password \u2014 ${PRODUCT_NAME}`}>
  <div class="pm-panel" style="max-width:420px;margin:clamp(40px,9vh,96px) auto">
    <span class="pm-eyebrow">Password reset</span>
    <h1 class="pm-auth-h">Forgot your password?</h1>
    <div id="fpForm">
      <p class="pm-sub" style="margin-bottom:16px">Enter your email and we'll send you a link to set a new one.</p>
      <form onsubmit="return requestReset(this)">
        <label for="fp-email">Email</label>
        <input id="fp-email" type="email" name="email" required placeholder="you@company.com" />
        <button type="submit" class="btn btn-lg btn-accent" id="fpBtn" style="width:100%;margin-top:12px">Send reset link</button>
      </form>
      <p style="margin:16px 0 0;text-align:center;font-size:13.5px;color:var(--ink-3)">
        {"Remembered it? "}
        <a href="/login" style="color:var(--accent-ink);font-weight:600">Log in</a>
      </p>
    </div>
    <div id="fpDone" style="display:none">
      <p class="pm-sub" style="margin-bottom:16px">
        {"If that email has an account, we've sent a reset link \u2014 check your inbox. The link expires shortly, so use it soon."}
      </p>
      <a class="btn btn-lg" href="/login" style="width:100%">Back to log in</a>
    </div>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      async function requestReset(f){ event.preventDefault();
        var btn=document.getElementById('fpBtn'); btn.disabled=true; btn.textContent='Sending\u2026';
        var email=new FormData(f).get('email');
        try{
          await fetch('/auth/forgot-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email})});
        }catch(e){}
        // ALWAYS the same confirmation, shown once the request completes. We NEVER read the
        // response to learn whether the address has an account here \u2014 the API answers the
        // same either way on purpose, and branching the message would rebuild the exact
        // enumeration oracle the endpoint was built to deny.
        document.getElementById('fpForm').style.display='none';
        document.getElementById('fpDone').style.display='block';
        return false; }
    ` }} />
</Layout>;
export var Reset = () => <Layout title={`Set a new password \u2014 ${PRODUCT_NAME}`}>
  <div class="pm-panel" style="max-width:420px;margin:clamp(40px,9vh,96px) auto">
    <span class="pm-eyebrow">Password reset</span>
    <h1 class="pm-auth-h">Set a new password</h1>
    <div id="rsForm">
      <p class="pm-sub" style="margin-bottom:16px">Choose a new password for your account.</p>
      <form onsubmit="return submitReset(this)">
        <label for="rs-password">New password</label>
        <input id="rs-password" type="password" name="password" required minlength={8} placeholder="at least 8 characters" />
        <label for="rs-confirm">Confirm password</label>
        <input id="rs-confirm" type="password" name="confirm" required minlength={8} placeholder="re-enter it" />
        <p id="rsErr" class="pm-note" aria-live="polite" style="color:var(--bad);display:none;margin-top:8px" />
        <button type="submit" class="btn btn-lg btn-accent" id="rsBtn" style="width:100%;margin-top:12px">Set new password</button>
      </form>
    </div>
    <div id="rsDone" style="display:none">
      <p class="pm-sub" style="margin-bottom:16px">
        Your password is changed, and every other session was signed out. Log in with your new password.
      </p>
      <a class="btn btn-lg btn-accent" href="/login" style="width:100%">Go to log in</a>
    </div>
    <div id="rsInvalid" class="pm-note" style="display:none">
      {"This reset link is invalid or missing. "}
      <a href="/forgot" style="color:var(--accent-ink);font-weight:600">Request a new one</a>
      {"."}
    </div>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      // The token is read from the URL and kept in a closure variable \u2014 it never touches
      // the markup. A missing token is a dead page, so say so instead of posting nothing.
      var token=new URLSearchParams(location.search).get('token');
      if(!token){
        document.getElementById('rsForm').style.display='none';
        document.getElementById('rsInvalid').style.display='block';
      }
      async function submitReset(f){ event.preventDefault();
        var err=document.getElementById('rsErr'); err.style.display='none'; err.textContent='';
        var fd=new FormData(f); var password=fd.get('password'), confirm=fd.get('confirm');
        // Client-side courtesy checks that mirror signup's rule (MIN_PASSWORD_LENGTH=6);
        // the server is the real gate and re-checks both.
        if(String(password).length<6){ err.textContent='Password must be at least 8 characters.'; err.style.display='block'; return false; }
        if(password!==confirm){ err.textContent='Those passwords do not match.'; err.style.display='block'; return false; }
        var btn=document.getElementById('rsBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Saving\u2026';
        try{
          var r=await fetch('/auth/reset-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token,password:password})});
          if(r.ok){
            document.getElementById('rsForm').style.display='none';
            document.getElementById('rsDone').style.display='block';
            return false;
          }
          var j={}; try{ j=await r.json(); }catch(e){}
          // Show the API's ACTUAL reason via textContent \u2014 an expired link tells them to
          // request a new one; a password-rule message tells them to pick a stronger one.
          err.textContent=(j&&j.error)?j.error:'Could not reset your password. Request a new link.';
          err.style.display='block';
        }catch(e){ err.textContent='Could not reach the server. Try again.'; err.style.display='block'; }
        finally{ btn.disabled=false; btn.textContent=label; }
        return false; }
    ` }} />
</Layout>;
export var Research = () => <Layout title={`Research \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/research" />}>
  <style dangerouslySetInnerHTML={{ __html: `
      .rs-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:18px}
      .rs-tab{display:block;width:100%;min-height:0;font:inherit;text-align:left;background:var(--glass-2);border:0;border-radius:var(--r-inner);
        padding:12px 13px;cursor:pointer;color:var(--ink);box-shadow:inset 0 0 0 1px transparent}
      .rs-tab:hover{background:var(--hover-bg)}
      .rs-tab b{display:block;font-size:14px;font-weight:700;letter-spacing:-.01em}
      .rs-tab span{display:block;margin-top:3px;font-size:12.5px;line-height:1.35;color:var(--ink-3)}
      .rs-tab[aria-selected="true"]{background:var(--accent-wash);box-shadow:inset 0 0 0 1.5px var(--accent)}
      .rs-tab[aria-selected="true"] b{color:var(--accent-ink)}
      .rs-tool h2{margin:0 0 4px}
      .rs-tool > p.rs-what{margin:0 0 14px;color:var(--ink-3);max-width:62ch}
      .rs-tool input:not([type=checkbox]),.rs-tool textarea{width:100%;margin:0 0 8px}
      .rs-go{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:4px}
      .rs-note{font-size:12.5px;color:var(--ink-3);margin:0}
      .rs-fine{font-size:12.5px;color:var(--ink-3);margin:12px 0 0}
      @media (max-width:900px){.rs-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media (max-width:640px){
        .rs-tabs{display:flex;overflow-x:auto;gap:6px;margin:0 -4px 16px;padding:2px 4px;scrollbar-width:none}
        .rs-tab{width:auto;flex:none;padding:9px 13px}
        .rs-tab span{display:none}
      }
    ` }} />
  <PageHead title={<><span id="rsLine">Know before you write</span><span class="quiet" id="rsQuiet" hidden /></>} lede={"Market, competitors, benchmarks, buyers and a plan. Every figure comes from a source you gave it or from your own numbers."} />
  <div class="pm-stack">
    <section class="pm-panel">
      <div class="rs-tabs" role="tablist" aria-label="Research tools">
        <button type="button" class="rs-tab" role="tab" id="tab-market" data-tool="market" aria-controls="tool-market"><b>Market</b><span>Size, trends and segments, cited</span></button>
        <button type="button" class="rs-tab" role="tab" id="tab-competitor" data-tool="competitor" aria-controls="tool-competitor"><b>Competitor</b><span>A teardown of their live site</span></button>
        <button type="button" class="rs-tab" role="tab" id="tab-benchmark" data-tool="benchmark" aria-controls="tool-benchmark"><b>Benchmarks</b><span>Your numbers against the industry</span></button>
        <button type="button" class="rs-tab" role="tab" id="tab-personas" data-tool="personas" aria-controls="tool-personas"><b>Buyers</b><span>Personas from your brand brain</span></button>
        <button type="button" class="rs-tab" role="tab" id="tab-strategy" data-tool="strategy" aria-controls="tool-strategy"><b>Strategy</b><span>Pillars, cadence and a calendar</span></button>
      </div>
      <div class="rs-tool" id="tool-market" role="tabpanel" aria-labelledby="tab-market" hidden>
        <h2>Market report</h2>
        <p class="rs-what">Give it a topic and the sources to read. Every figure in the report links to the page it came from.</p>
        <input id="mktTopic" aria-label="Topic" placeholder={"Topic, e.g. cooking sprays in Saudi Arabia"} />
        <textarea id="mktUrls" aria-label="Source URLs" placeholder={"Source URLs, one per line"} rows={4} />
        <label style="display:flex;gap:8px;align-items:center;font-size:14px;color:var(--ink-2);margin:0 0 10px">
          <input type="checkbox" id="mktSearch" style="margin:0;width:auto" />
          {" No links? Search the web instead"}
        </label>
        <div class="rs-go"><button type="button" class="btn btn-accent" id="mktBtn" onclick="buildMarket()">Build market report</button><p id="mktNote" class="rs-note" aria-live="polite" /></div>
        <div id="marketReport" />
      </div>
      <div class="rs-tool" id="tool-competitor" role="tabpanel" aria-labelledby="tab-competitor" hidden>
        <h2>Competitor teardown</h2>
        <p class="rs-what">Point it at a competitor's website. It reads the public page and says what they offer, where they are strong, and where you can win.</p>
        <div class="rs-go">
          <input id="compUrl" aria-label="Competitor URL" placeholder="https://competitor.com" style="flex:1;min-width:220px;margin:0" />
          <button type="button" class="btn btn-accent" id="compBtn" onclick="analyze()">Read their site</button>
        </div>
        <p id="compNote" class="rs-note" aria-live="polite" style="margin-top:8px" />
        <div id="compReport" />
      </div>
      <div class="rs-tool" id="tool-benchmark" role="tabpanel" aria-labelledby="tab-benchmark" hidden>
        <h2>Benchmarks</h2>
        <p class="rs-what">Your recorded numbers (followers, return, click rate) next to industry figures. Add sources to ground them; without sources, industry figures are marked as estimates.</p>
        <input id="bmTopic" aria-label="Industry" placeholder={"Industry, e.g. specialty coffee in Riyadh"} />
        <textarea id="bmUrls" aria-label="Industry source URLs" placeholder={"Industry source URLs, one per line"} rows={3} />
        <div class="rs-go"><button type="button" class="btn btn-accent" id="bmBtn" onclick="buildBenchmark()">Compare my numbers</button><p id="bmNote" class="rs-note" aria-live="polite" /></div>
        <div id="benchmarkReport" />
      </div>
      <div class="rs-tool" id="tool-personas" role="tabpanel" aria-labelledby="tab-personas" hidden>
        <h2>Buyer personas</h2>
        <p class="rs-what">Two to four buyers, built from what this brand's brain knows about its audience, voice and offers.</p>
        <textarea id="perNotes" aria-label="Notes" placeholder={"Optional: anything to steer them, e.g. focus on B2B caf\xE9 owners"} rows={3} />
        <div class="rs-go"><button type="button" class="btn btn-accent" id="perBtn" onclick="buildPersonas()">Build personas</button><p id="perNote" class="rs-note" aria-live="polite" /></div>
        <div id="personasReport" />
      </div>
      <div class="rs-tool" id="tool-strategy" role="tabpanel" aria-labelledby="tab-strategy" hidden>
        <h2>Content strategy</h2>
        <p class="rs-what">Positioning, content pillars, cadence and a starter calendar, from the brand brain and the posts that earned the most. Each calendar idea opens in Studio.</p>
        <textarea id="stratNotes" aria-label="Goals" placeholder={"Optional: goals to steer it, e.g. push weekend brunch"} rows={3} />
        <div class="rs-go"><button type="button" class="btn btn-accent" id="stratBtn" onclick="buildStrategy()">Build strategy</button><p id="stratNote" class="rs-note" aria-live="polite" /></div>
        <div id="strategyReport" />
      </div>
    </section>
    <Panel title="Saved reports" sub="Open one, share it as a read-only link, or delete it.">
      <div id="reportList"><Skeleton rows={3} /></div>
    </Panel>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      // THE ESCAPER TRAP, AND HOW IT WAS CLOSED \u2014 the same story as Settings.
      //
      // This page shipped a '<'-only escaper because esc(d.url) and report ids were
      // spliced into inline onclick JS strings (copyShare('\u2026'), viewReport('\u2026')),
      // where a value is decoded TWICE \u2014 the HTML attribute parser turns &#39; back
      // into a real quote before the JS parser ever sees it. Every one of those is now
      // a data-* attribute read by a delegated listener, so this page can and does use
      // the shared FULL escaper (& < > " ') from the design module.
      var TOOLS=['market','competitor','benchmark','personas','strategy'];
      function showTool(t, focus){
        if(TOOLS.indexOf(t)<0) t='market';
        TOOLS.forEach(function(x){
          document.getElementById('tool-'+x).hidden = x!==t;
          var tab=document.getElementById('tab-'+x);
          tab.setAttribute('aria-selected', String(x===t)); tab.tabIndex = x===t?0:-1;
        });
        if(focus) document.getElementById('tab-'+t).focus();
        try{ history.replaceState(null,'','#'+t); }catch(e){}
      }
      document.querySelector('.rs-tabs').addEventListener('click',function(e){
        var b=e.target.closest('.rs-tab'); if(b) showTool(b.dataset.tool);
      });
      document.querySelector('.rs-tabs').addEventListener('keydown',function(e){
        if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft') return;
        var cur=TOOLS.indexOf(document.activeElement&&document.activeElement.dataset.tool); if(cur<0) return;
        e.preventDefault(); showTool(TOOLS[(cur+(e.key==='ArrowRight'?1:TOOLS.length-1))%TOOLS.length], true);
      });
      showTool((location.hash||'').slice(1));
      // Model-cited links: only http(s) becomes a link. A javascript: "source" planted
      // by a fetched page would otherwise run on click, on this origin.
      function safeHref(u){ try{ var x=new URL(String(u)); return (x.protocol==='http:'||x.protocol==='https:')?x.href:''; }catch(e){ return ''; } }
      function list(title,items){
        if(!items||!items.length) return '';
        return '<div style="flex:1;min-width:200px"><h3 style="margin:0 0 7px;font-size:14px">'+esc(title)+'</h3>'
          +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:14px;line-height:1.55">'
          +items.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>';
      }
      function renderReport(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +'<h3 style="margin:0 0 4px;font-size:18px">'+esc(rep.name||'Competitor')+'</h3>'
          +(rep.positioning?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.positioning)+'</p>':'')
          +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
          +list('Offerings',rep.offerings)
          +list('Strengths',rep.strengths)
          +list('Weaknesses',rep.weaknesses)
          +list('Opportunities for us',rep.opportunities_for_us)
          +'</div></div>';
      }
      function renderMarket(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var cites='';
        if(rep.citations&&rep.citations.length){
          cites='<div style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Sources &amp; citations</h3>'
            +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:13px;line-height:1.6">'
            +rep.citations.map(function(c){
                var host=c.source; try{host=new URL(c.source).hostname;}catch(e){}
                var href=safeHref(c.source);
                return '<li>'+esc(c.claim)+' \u2014 '+(href?'<a href="'+esc(href)+'" target="_blank" rel="noopener" style="color:var(--accent-ink)">'+esc(host)+'</a>':esc(host))+'</li>';
              }).join('')+'</ul></div>';
        } else if(rep.sources&&rep.sources.length){
          cites='<div style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:15px">Sources</h3>'
            +'<ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:13px;line-height:1.6">'
            +rep.sources.filter(safeHref).map(function(s){ var host=s; try{host=new URL(s).hostname;}catch(e){} return '<li><a href="'+esc(safeHref(s))+'" target="_blank" rel="noopener" style="color:var(--accent-ink)">'+esc(host)+'</a></li>'; }).join('')+'</ul></div>';
        }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +'<h3 style="margin:0 0 4px;font-size:18px">'+esc(rep.topic||'Market report')+'</h3>'
          +(rep.overview?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.overview)+'</p>':'')
          +'<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:12px 14px;margin:0 0 14px">'
          +'<div style="font-size:12.5px;font-weight:600;color:var(--ink-3)">Size and growth</div>'
          +'<div style="font-size:16px;color:var(--ink);font-weight:600;margin-top:2px">'+esc(rep.size_and_growth||'not stated in sources')+'</div></div>'
          +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
          +list('Trends',rep.trends)
          +list('Segments',rep.segments)
          +list('Opportunities',rep.opportunities)
          +'</div>'+cites+'</div>';
      }
      function renderPersonas(rep){
        if(!rep||!rep.personas||!rep.personas.length){ return '<p style="color:var(--ink-3)">No personas to show.</p>'; }
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +rep.personas.map(function(p){
            return '<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:14px 16px;margin:0 0 12px">'
              +'<h3 style="margin:0 0 4px;font-size:17px">'+esc(p.name||'Persona')+'</h3>'
              +(p.snapshot?'<p style="margin:0 0 10px;color:var(--ink-2);font-size:14px">'+esc(p.snapshot)+'</p>':'')
              +'<div style="display:flex;gap:18px;flex-wrap:wrap">'
              +list('Goals',p.goals)+list('Pains',p.pains)+list('Channels',p.channels)+list('Hooks',p.hooks)
              +'</div></div>';
          }).join('')+'</div>';
      }
      function renderBenchmark(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var rows=(rep.rows||[]).map(function(r){
          var typ;
          if(r.grounded&&safeHref(r.source)){
            var host=r.source; try{host=new URL(r.source).hostname;}catch(e){}
            typ=esc(r.typical)+' <a href="'+esc(safeHref(r.source))+'" target="_blank" rel="noopener" style="color:var(--accent-ink);font-size:12px">('+esc(host)+')</a>';
          } else {
            typ=esc(r.typical)+' <span style="font-size:11px;font-weight:600;color:var(--warn);background:var(--warn-wash);border-radius:8px;padding:1px 7px;margin-left:4px">estimate \u2014 no source</span>';
          }
          return '<tr style="border-top:1px solid var(--hairline-2)">'
            +'<td style="padding:8px 10px;color:var(--ink);font-weight:600">'+esc(r.metric)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(r.yours)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+typ+(r.note?'<div style="font-size:11px;color:var(--ink-3);margin-top:2px">'+esc(r.note)+'</div>':'')+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(r.verdict)+'</td></tr>';
        }).join('');
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +(rep.summary?'<p style="margin:0 0 12px;color:var(--ink-2)">'+esc(rep.summary)+'</p>':'')
          +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">'
          +'<thead><tr style="text-align:left;color:var(--ink-3);font-size:12.5px;font-weight:600">'
          +'<th style="padding:6px 10px">Metric</th><th style="padding:6px 10px">You</th><th style="padding:6px 10px">Typical</th><th style="padding:6px 10px">Verdict</th></tr></thead>'
          +'<tbody>'+(rows||'<tr><td colspan="4" style="padding:8px 10px;color:var(--ink-3)">No rows.</td></tr>')+'</tbody></table></div>'
          +'<p style="font-size:12px;color:var(--ink-3);margin:10px 0 0">"Typical" figures are only marked grounded when they come from a source you provided; everything else is flagged as an estimate.</p></div>';
      }
      function renderStrategy(rep){
        if(!rep){ return '<p style="color:var(--ink-3)">Nothing to show.</p>'; }
        var pillars=(rep.pillars||[]).map(function(p){
          return '<div style="background:var(--glass-2);border-radius:var(--r-inner);padding:12px 14px;margin:0 0 8px">'
            +'<div style="color:var(--ink);font-weight:600;font-size:15px">'+esc(p.theme)+'</div>'
            +(p.why?'<div style="color:var(--ink-2);font-size:13px;margin-top:2px">'+esc(p.why)+'</div>':'')+'</div>';
        }).join('');
        var cadence=(rep.cadence||[]).map(function(c){
          return '<div style="border-top:1px solid var(--hairline-2);padding:8px 0">'
            +'<strong style="color:var(--ink)">'+esc(pmPlat(c.platform))+'</strong> \xB7 '+esc(c.frequency)
            +((c.formats&&c.formats.length)?'<div style="color:var(--ink-3);font-size:13px;margin-top:2px">'+c.formats.map(esc).join(' \xB7 ')+'</div>':'')+'</div>';
        }).join('');
        var angles=(rep.angles_by_persona||[]).map(function(a){
          return '<div style="flex:1;min-width:200px">'+list(a.persona||'Persona',a.angles)+'</div>';
        }).join('');
        var calRows=(rep.starter_calendar||[]).map(function(it){
          var href='/app?goal='+encodeURIComponent(it.goal||it.idea||'')+'&platform='+encodeURIComponent(it.platform||'');
          return '<tr style="border-top:1px solid var(--hairline-2)">'
            +'<td style="padding:8px 10px;color:var(--ink);font-weight:600">'+esc(it.week)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(pmPlat(it.platform))+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.pillar)+'</td>'
            +'<td style="padding:8px 10px;color:var(--ink-2)">'+esc(it.idea)+'</td>'
            +'<td style="padding:8px 10px"><a href="'+esc(href)+'" style="font-weight:600;white-space:nowrap">Draft it</a></td></tr>';
        }).join('');
        return '<div style="border-top:1px solid var(--hairline-2);margin-top:14px;padding-top:14px">'
          +(rep.positioning_summary?'<div style="background:var(--navy);color:#fff;border-radius:var(--r-panel);padding:16px 18px;margin:0 0 14px"><div style="font-size:12.5px;font-weight:600;color:#9DA9C4">Positioning</div><div style="font-size:15px;margin-top:4px">'+esc(rep.positioning_summary)+'</div></div>':'')
          +(pillars?'<h3 style="margin:0 0 8px;font-size:15px">Content pillars</h3>'+pillars:'')
          +(cadence?'<h3 style="margin:14px 0 4px;font-size:15px">Cadence</h3>'+cadence:'')
          +(angles?'<h3 style="margin:14px 0 8px;font-size:15px">Angles by persona</h3><div style="display:flex;gap:18px;flex-wrap:wrap">'+angles+'</div>':'')
          +(calRows?'<h3 style="margin:16px 0 8px;font-size:15px">Starter calendar</h3>'
            +'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px">'
            +'<thead><tr style="text-align:left;color:var(--ink-3);font-size:12.5px;font-weight:600">'
            +'<th style="padding:6px 10px">Week</th><th style="padding:6px 10px">Channel</th><th style="padding:6px 10px">Pillar</th><th style="padding:6px 10px">Idea</th><th style="padding:6px 10px"></th></tr></thead>'
            +'<tbody>'+calRows+'</tbody></table></div>'
            +'<p style="font-size:12px;color:var(--ink-3);margin:8px 0 0">Draft it opens Studio with the goal and channel filled in.</p>':'')
          +'</div>';
      }
      async function buildStrategy(){
        var notes=(document.getElementById('stratNotes').value||'').trim();
        var btn=document.getElementById('stratBtn'); var note=document.getElementById('stratNote');
        var label=btn.textContent; btn.disabled=true; btn.textContent='Building\u2026'; note.textContent='Building your strategy\u2026 (20-40s)';
        try{
          var r=await fetch('/api/research/strategy',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notes:notes})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; pmToast(j.error||'Could not build the strategy'); return; }
          note.textContent='Strategy grounded in your brand Brain and its ROI winners.';
          document.getElementById('strategyReport').innerHTML=renderStrategy(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; pmToast('Could not build the strategy'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildPersonas(){
        var notes=(document.getElementById('perNotes').value||'').trim();
        var btn=document.getElementById('perBtn'); var note=document.getElementById('perNote');
        var label=btn.textContent; btn.disabled=true; btn.textContent='Building\u2026'; note.textContent='Building personas\u2026 (15-30s)';
        try{
          var r=await fetch('/api/research/personas',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({notes:notes})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; pmToast(j.error||'Could not build personas'); return; }
          note.textContent='Personas grounded in your brand Brain.';
          document.getElementById('personasReport').innerHTML=renderPersonas(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; pmToast('Could not build personas'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildBenchmark(){
        var topic=(document.getElementById('bmTopic').value||'').trim();
        var urls=(document.getElementById('bmUrls').value||'').split('\\n').map(function(s){return s.trim();}).filter(Boolean);
        var btn=document.getElementById('bmBtn'); var note=document.getElementById('bmNote');
        if(!topic){ pmToast('Enter an industry/topic first'); return; }
        var label=btn.textContent; btn.disabled=true; btn.textContent='Benchmarking\u2026'; note.textContent='Benchmarking\u2026 (15-30s)';
        try{
          var r=await fetch('/api/research/benchmark',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({topic:topic,sourceUrls:urls})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; pmToast(j.error||'Could not build the benchmark'); return; }
          note.textContent=urls.length?'Your numbers vs sourced industry figures.':'Your numbers vs industry estimates \u2014 add source URLs to ground them.';
          document.getElementById('benchmarkReport').innerHTML=renderBenchmark(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; pmToast('Could not build the benchmark'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function buildMarket(){
        var topic=(document.getElementById('mktTopic').value||'').trim();
        var urls=(document.getElementById('mktUrls').value||'').split('\\n').map(function(s){return s.trim();}).filter(Boolean);
        var useSearch=document.getElementById('mktSearch').checked;
        var btn=document.getElementById('mktBtn'); var note=document.getElementById('mktNote');
        if(!topic){ pmToast('Enter a topic first'); return; }
        if(!urls.length&&!useSearch){ pmToast('Paste at least one source URL, or tick "Search the web instead".'); return; }
        var body=urls.length?{topic:topic,sourceUrls:urls}:{topic:topic,search:true};
        var label=btn.textContent; btn.disabled=true; btn.textContent='Researching\u2026'; note.textContent='Researching\u2026 (20-40s)';
        try{
          var r=await fetch('/api/research/market',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
          var j=await r.json();
          if(!r.ok){
            note.textContent='';
            if(r.status===503&&j.configured===false){ pmToast("Web search isn't turned on yet \u2014 paste source URLs, or add a search key."); }
            else{ pmToast(j.error||'Could not build the market report'); }
            return;
          }
          note.textContent='Cited market report \u2014 every figure links to its source.';
          document.getElementById('marketReport').innerHTML=renderMarket(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; pmToast('Could not build the market report'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function analyze(){
        var urlEl=document.getElementById('compUrl');
        var btn=document.getElementById('compBtn');
        var note=document.getElementById('compNote');
        var url=urlEl.value.trim();
        if(!url){ pmToast('Paste a competitor URL first'); return; }
        var label=btn.textContent;
        btn.disabled=true; btn.textContent='Reading\u2026'; note.textContent='Reading their site\u2026 (10-20s)';
        try{
          var r=await fetch('/api/research/competitor',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:url})});
          var j=await r.json();
          if(!r.ok){ note.textContent=''; pmToast(j.error||'Could not analyze that URL'); return; }
          note.textContent='Grounded teardown from their live site.';
          document.getElementById('compReport').innerHTML=renderReport(j.report);
          await loadReports();
        }catch(e){ note.textContent=''; pmToast('Could not analyze that URL'); }
        finally{ btn.disabled=false; btn.textContent=label; }
      }
      async function loadReports(){
        var r=await fetch('/api/research');
        if(!r.ok){ document.getElementById('reportList').innerHTML='<p class="pm-note">Could not load your reports \u2014 refresh to try again.</p>'; return; }
        var d=await r.json(); var reports=d.reports||[];
        var line=document.getElementById('rsLine'), q=document.getElementById('rsQuiet');
        if(reports.length){
          line.textContent=reports.length+(reports.length===1?' report on file.':' reports on file.');
          q.textContent='Latest: '+reports[0].title+'.'; q.hidden=false;
        } else { line.textContent='Know before you write'; q.hidden=true; }
        document.getElementById('reportList').innerHTML=reports.length? reports.map(function(x){
          var when=new Date(x.created_at).toLocaleDateString();
          var KINDS={market:'Market',personas:'Personas',benchmark:'Benchmark',strategy:'Strategy',competitor:'Competitor'};
          // Prototype-free: an unknown kind must fall back to a label, never resolve to
          // Object.prototype.constructor.
          var label=Object.prototype.hasOwnProperty.call(KINDS,x.kind)?KINDS[x.kind]:'Competitor';
          return '<div class="pm-item">'
            +'<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
            +'<span style="flex:1;min-width:180px"><span class="pill pill-accent">'+esc(label)+'</span> '
            +'<strong>'+esc(x.title)+'</strong>'
            +'<span class="pm-meta"> \xB7 '+esc(when)+'</span></span>'
            +'<button type="button" class="btn btn-sm" data-rep-act="view" data-rep-id="'+esc(x.id)+'">View</button>'
            +'<button type="button" class="btn btn-sm" data-rep-act="share" data-rep-id="'+esc(x.id)+'">Share</button>'
            +'<button type="button" class="btn btn-sm btn-danger" data-rep-act="del" data-rep-id="'+esc(x.id)+'">Delete</button>'
            +'</div>'
            +'<div id="share_'+esc(x.id)+'" class="pm-inset" style="display:none;margin-top:10px"></div>'
            +'</div>';
        }).join('') : '<div class="pm-empty"><strong>No reports yet</strong>Run one above and it is kept here.</div>';
      }
      // ONE delegated listener for the whole list. See the escaper note at the top:
      // an id inside an inline onclick is decoded twice, which is what kept this page
      // on a weaker escaper until the handlers moved to data-*.
      document.getElementById('reportList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-rep-act]'):null;
        if(!b) return;
        var id=b.dataset.repId;
        if(b.dataset.repAct==='view') viewReport(id);
        else if(b.dataset.repAct==='share') shareReport(id);
        else delReport(id);
        return;
      });
      async function shareReport(id){
        var box=document.getElementById('share_'+id);
        var r=await fetch('/api/research/'+id+'/share',{method:'POST',headers:{'content-type':'application/json'}});
        if(!r.ok){ pmToast((await r.json()).error||'Could not create a share link'); return; }
        var d=await r.json();
        box.style.display='block';
        // The URL goes into value="" (escaped) and into the anchor's href (encodeURI).
        // It is NOT re-escaped into a JS string for the Copy button \u2014 that button reads
        // it back out of the input next to it, which is a single context.
        box.innerHTML='<div class="pm-meta" style="margin-bottom:7px">Anyone with this link can view this report.</div>'
          +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
          +'<input readonly class="mono shareUrl" value="'+esc(d.url)+'" onclick="this.select()" style="flex:1;min-width:220px;margin:0" />'
          +'<button type="button" class="btn btn-sm" data-share-act="copy" data-rep-id="'+esc(id)+'">Copy</button>'
          +'<a class="btn btn-sm" href="'+encodeURI(d.url)+'" target="_blank" rel="noopener">Open</a>'
          +'<a class="btn btn-sm" href="'+esc(pmWhatsApp('The report: '+d.url))+'" target="_blank" rel="noopener">Send on WhatsApp</a>'
          +'<button type="button" class="btn btn-sm btn-danger" data-share-act="revoke" data-rep-id="'+esc(id)+'">Revoke</button>'
          +'</div>';
        var b=box.querySelector('[data-share-act="copy"]');
        if(b) b.addEventListener('click',function(){ copyShare(id); });
        var rv=box.querySelector('[data-share-act="revoke"]');
        if(rv) rv.addEventListener('click',function(){ revokeShare(id); });
      }
      function copyShare(id){
        var box=document.getElementById('share_'+id);
        var inp=box&&box.querySelector('.shareUrl'); if(!inp) return;
        inp.select();
        try{ navigator.clipboard.writeText(inp.value); }catch(e){}
      }
      async function revokeShare(id){
        var r=await fetch('/api/research/'+id+'/share',{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json()).error||'Could not revoke'); return; }
        var box=document.getElementById('share_'+id); if(box){ box.style.display='none'; box.innerHTML=''; }
      }
      async function viewReport(id){
        var r=await fetch('/api/research/'+id); if(!r.ok){ pmToast('Could not load report'); return; }
        var d=await r.json();
        showTool(Object.prototype.hasOwnProperty.call({market:1,personas:1,benchmark:1,strategy:1},d.kind)?d.kind:'competitor');
        if(d.kind==='market'){
          var m=document.getElementById('marketReport');
          m.innerHTML=renderMarket(d.content); m.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='personas'){
          var pe=document.getElementById('personasReport');
          pe.innerHTML=renderPersonas(d.content); pe.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='benchmark'){
          var be=document.getElementById('benchmarkReport');
          be.innerHTML=renderBenchmark(d.content); be.scrollIntoView({behavior:'smooth'});
        } else if(d.kind==='strategy'){
          var se=document.getElementById('strategyReport');
          se.innerHTML=renderStrategy(d.content); se.scrollIntoView({behavior:'smooth'});
        } else {
          var cel=document.getElementById('compReport');
          cel.innerHTML=renderReport(d.content); cel.scrollIntoView({behavior:'smooth'});
        }
      }
      async function delReport(id){
        if(!confirm('Delete this report? This cannot be undone.')) return;
        var r=await fetch('/api/research/'+id,{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json()).error||'Could not delete'); return; }
        await loadReports();
      }
      loadReports();
    ` }} />
</Layout>;
export var Campaigns = () => <Layout title={`Campaigns \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/campaigns" />}>
  <PageHead title={<><span id="cpLine">Money, grouped by campaign</span><span class="quiet" id="cpQuiet" hidden /></>} lede={"Group posts into a campaign and see its budget, goal and return in one place, including any budget change still waiting for sign-off."} />
  <div class="pm-stack">
    <Panel title="Your campaigns" actions={<button type="button" class="btn btn-sm btn-accent" id="newCampBtn" aria-expanded="false" aria-controls="newCamp">New campaign</button>}>
      <div id="newCamp" class="cmp-new" hidden>
        <form onsubmit="return createCampaign(this)">
        <div class="pm-row" style="align-items:flex-end;gap:10px">
          <div style="flex:2;min-width:200px">
            <label>Name</label>
            <input name="name" required placeholder="e.g. Ramadan Launch" style="margin:2px 0" />
          </div>
          <div style="flex:2;min-width:180px">
            <label>Goal</label>
            <input name="goal" placeholder="e.g. awareness, sales" style="margin:2px 0" />
          </div>
          <div style="flex:1;min-width:120px">
            <label>Budget (<span data-cur>USD</span>)</label>
            <input name="budget" type="number" min="0" step="0.01" placeholder="0.00" style="margin:2px 0" />
          </div>
        </div>
        <div class="pm-row" style="align-items:flex-end;gap:10px;margin-top:10px">
          <div style="flex:1;min-width:150px">
            <label>Starts</label>
            <input name="starts" type="date" style="margin:2px 0" />
          </div>
          <div style="flex:1;min-width:150px">
            <label>Ends</label>
            <input name="ends" type="date" style="margin:2px 0" />
          </div>
          <button type="submit" class="btn btn-accent" id="createBtn">Create campaign</button>
        </div>
      </form>
      </div>
      <div id="campList"><Skeleton rows={3} /></div>
    </Panel>
    <Panel id="detailCard" style="display:none">
      <div class="pm-hd" style="align-items:center">
        <h2 id="d_name" style="flex:1;min-width:180px">{"\u2014"}</h2>
        <button type="button" class="btn btn-sm btn-danger" id="d_del">Delete campaign</button>
        <button type="button" class="btn btn-sm btn-quiet" onclick="closeDetail()">Close</button>
      </div>
      <p id="d_meta" class="pm-meta" style="margin:0 0 14px" />
      <div id="d_kpis" class="pm-stats" style="margin-bottom:14px" />
      <div id="d_budgetwrap" style="margin-bottom:16px" />
      <hr class="pm-rule" />
      <div class="pm-row" style="align-items:flex-end;gap:8px">
        <div style="flex:1;min-width:200px">
          <label>Assign a post</label>
          <select id="assignSelect" style="margin:2px 0" />
        </div>
        <button type="button" class="btn" onclick="assignPost()">Assign</button>
      </div>
      <h3 style="margin:18px 0 6px">Posts in this campaign</h3>
      <div id="d_posts" />
    </Panel>
  </div>
  <style dangerouslySetInnerHTML={{ __html: `
      .cmp-card{border-top:1px solid var(--hairline-2);padding:16px 0;display:flex;gap:14px;
        justify-content:space-between;align-items:center;flex-wrap:wrap}
      .cmp-card:first-child{border-top:none}
      .cmp-name{font-weight:640;font-size:16px;letter-spacing:-.018em}
      .cmp-sub{font-size:12px;color:var(--ink-3);margin-top:3px}
      .cmp-stats{display:flex;gap:18px;flex-wrap:wrap;align-items:center}
      .cmp-stat small{display:block;font-size:12.5px;color:var(--ink-3);font-weight:600}
      .cmp-new{padding:4px 0 18px;margin-bottom:4px;border-bottom:1px solid var(--hairline-2)}
      .cmp-pending{font-size:12.5px;color:var(--warn);font-weight:600;margin-top:6px}
      .cmp-stat strong{font-size:16px;font-variant-numeric:tabular-nums}
      .cmp-stat strong.loss{color:var(--bad)}
      /* Budget bar. Rounded ends, never a capsule \u2014 the house rule is no circles. */
      .bbar{background:var(--glass-2);border-radius:var(--r-chip);height:10px;overflow:hidden;
        min-width:140px;box-shadow:inset 0 0 0 1px var(--hairline-2)}
      .bbar > i{display:block;height:100%;background:var(--accent);border-radius:var(--r-chip)}
      .bbar > i.over{background:var(--bad)}
      .prow{border-top:1px solid var(--hairline-2);padding:11px 0;display:flex;gap:10px;
        justify-content:space-between;align-items:flex-start}
    ` }} />
  <script dangerouslySetInnerHTML={{ __html: `
      // esc(): the shared FULL escaper. Campaign names land in a quoted ATTRIBUTE
      // (the budget bar's title) as well as in text, where '<'-only is not escaping.
      var money=c=>pmMoney(c);
      var toCents=v=>{var n=Number(v);return Number.isFinite(n)?Math.max(0,Math.round(n*100)):0;};
      var toMs=v=>{if(!v)return null;var t=Date.parse(v);return Number.isFinite(t)?t:null;};
      var openId=null;

      async function createCampaign(f){ event.preventDefault();
        var btn=document.getElementById('createBtn'); var label=btn.textContent;
        btn.disabled=true; btn.textContent='Creating\u2026';
        try{
          var fd=new FormData(f);
          var payload={ name:(fd.get('name')||'').trim(), goal:(fd.get('goal')||'')||null,
            budget_cents:toCents(fd.get('budget')), starts_at:toMs(fd.get('starts')), ends_at:toMs(fd.get('ends')) };
          var r=await fetch('/api/campaigns',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
          var jd=await r.json();
          if(!r.ok){ pmToast(jd.error||'Could not create'); return false; }
          if(jd.budget_pending) pmToast('Campaign created. The budget you entered needs approval before it takes effect \u2014 it is waiting in Review.','info');
          f.reset(); toggleNew(false); await loadCampaigns();
        } finally { btn.disabled=false; btn.textContent=label; }
        return false;
      }

      // WHAT THE REQUESTER NEEDS TO KNOW: the number they typed is NOT the number being
      // spent against yet. Without this the campaign simply shows its old budget and the
      // edit looks like it silently failed.
      function pendingBudgetHtml(cp){
        if(cp.budget_status!=='pending_review'||cp.pending_budget_cents==null) return '';
        // Amber: this is waiting on a person.
        return '<div class="cmp-pending">'
          +esc(money(cp.pending_budget_cents)+' waiting for approval. The budget is still '+money(cp.budget_cents)+'.')
          +'</div>';
      }
      function budgetBar(roi){
        var pct=roi.budget_used_pct;
        var w=pct==null?0:Math.min(100,pct);
        var over=pct!=null&&pct>100;
        var lbl=pct==null?'No budget set':(money(roi.spend_cents)+' of '+money(roi.budget_cents)+' ('+pct.toFixed(0)+'%)');
        return '<div class="bbar" title="'+esc(lbl)+'"><i class="'+(over?'over':'')+'" style="width:'+w+'%"></i></div>'
          +'<div class="cmp-sub">'+esc(lbl)+'</div>';
      }

      async function loadCampaigns(){
        var r=await fetch('/api/campaigns'); if(!r.ok){ document.getElementById('campList').innerHTML='<p style="color:var(--accent-ink)">Could not load.</p>'; return; }
        var d=await r.json();
        var list=d.campaigns||[];
        summarise(list);
        if(!list.length){ document.getElementById('campList').innerHTML='<div class="pm-empty"><strong>No campaigns yet</strong>Group a launch or a season, give it a budget, and its return shows here.</div>'; toggleNew(true); return; }
        document.getElementById('campList').innerHTML=list.map(function(cp){
          var roi=cp.roi;
          var roiTxt=roi.roi_pct==null?'\u2014':Math.round(roi.roi_pct).toLocaleString('en-US')+'%';
          var roiCls=(roi.profit_cents<0)?' loss':'';
          return '<div class="cmp-card">'
            +'<div style="flex:1;min-width:200px"><div class="cmp-name">'+esc(cp.name)+'</div>'
              +'<div class="cmp-sub">'+(cp.goal?esc(cp.goal)+' \xB7 ':'')+roi.postCount+' post'+(roi.postCount===1?'':'s')+'</div>'
              +pendingBudgetHtml(cp)
              +'<div style="margin-top:8px;max-width:280px">'+budgetBar(roi)+'</div></div>'
            +'<div class="cmp-stats">'
              +'<div class="cmp-stat"><small>Revenue</small><strong>'+money(roi.revenue_cents)+'</strong></div>'
              +'<div class="cmp-stat"><small>Spend</small><strong>'+money(roi.spend_cents)+'</strong></div>'
              +'<div class="cmp-stat"><small>ROI</small><strong class="'+(roiCls.trim())+'">'+roiTxt+'</strong></div>'
              +'<button type="button" class="btn btn-sm" data-cmp-act="open" data-cmp-id="'+esc(cp.id)+'">View</button>'
            +'</div></div>';
        }).join('');
        if(openId) openDetail(openId);
      }
      // data-* + delegation, never an id spliced into an inline handler.
      document.getElementById('campList').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-cmp-act]'):null;
        if(!b) return;
        if(b.dataset.cmpAct==='open') openDetail(b.dataset.cmpId); else delCampaign(b.dataset.cmpId);
      });
      document.getElementById('d_posts').addEventListener('click',function(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('[data-unassign-id]'):null;
        if(b) unassignPost(b.dataset.unassignId);
      });

      function toggleNew(open, focus){
        var box=document.getElementById('newCamp'), btn=document.getElementById('newCampBtn');
        if(open==null) open=box.hidden;
        box.hidden=!open; btn.setAttribute('aria-expanded',String(open));
        if(open&&focus){ var n=box.querySelector('input[name=name]'); if(n) n.focus(); }
      }
      document.getElementById('newCampBtn').addEventListener('click',function(){ toggleNew(null,true); });
      document.getElementById('d_del').addEventListener('click',function(){ if(openId) delCampaign(openId); });
      // The headline says what the campaigns are doing, from the same numbers as the rows.
      function summarise(list){
        var line=document.getElementById('cpLine'), q=document.getElementById('cpQuiet');
        if(!list.length){ line.textContent='Money, grouped by campaign'; q.hidden=true; return; }
        var rev=0, spend=0, over=0, pending=0;
        list.forEach(function(cp){
          rev+=Number(cp.roi.revenue_cents)||0; spend+=Number(cp.roi.spend_cents)||0;
          if(cp.roi.budget_used_pct!=null&&cp.roi.budget_used_pct>100) over++;
          if(cp.budget_status==='pending_review') pending++;
        });
        line.textContent=rev ? 'Campaigns made '+money(rev)+(spend?' on '+money(spend)+' of spend.':'.') : 'Nothing earned by a campaign yet.';
        var parts=[];
        if(over) parts.push(over+(over===1?' campaign is':' campaigns are')+' over budget.');
        if(pending) parts.push(pending+(pending===1?' budget change waits':' budget changes wait')+' for sign-off.');
        q.textContent=parts.join(' '); q.hidden=!parts.length;
      }
      async function delCampaign(id){
        if(!confirm('Delete this campaign? Its posts are kept and simply unassigned.')) return;
        var r=await fetch('/api/campaigns/'+id,{method:'DELETE'});
        if(!r.ok){ pmToast((await r.json()).error||'Could not delete'); return; }
        if(openId===id) closeDetail();
        await loadCampaigns();
      }

      function closeDetail(){ openId=null; document.getElementById('detailCard').style.display='none'; }

      async function openDetail(id){
        openId=id;
        var r=await fetch('/api/campaigns/'+id);
        if(!r.ok){ closeDetail(); return; }
        var d=await r.json();
        var cp=d.campaign, roi=d.roi;
        document.getElementById('detailCard').style.display='block';
        document.getElementById('d_name').textContent=cp.name;
        var meta=[];
        if(cp.goal) meta.push('Goal: '+cp.goal);
        if(cp.starts_at) meta.push('From '+new Date(cp.starts_at).toLocaleDateString());
        if(cp.ends_at) meta.push('to '+new Date(cp.ends_at).toLocaleDateString());
        document.getElementById('d_meta').textContent=meta.join(' \xB7 ');
        var roiTxt=roi.roi_pct==null?'\u2014':Math.round(roi.roi_pct).toLocaleString('en-US')+'%';
        document.getElementById('d_kpis').innerHTML=
           '<div class="pm-stat lead"><span class="k">ROI</span><strong class="v">'+roiTxt+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Revenue</span><strong class="v">'+money(roi.revenue_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Spend</span><strong class="v">'+money(roi.spend_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Profit</span><strong class="v"'+(roi.profit_cents<0?' style="color:var(--bad)"':'')+'>'+money(roi.profit_cents)+'</strong></div>'
          +'<div class="pm-stat"><span class="k">Posts</span><strong class="v">'+esc(String(roi.postCount))+'</strong></div>';
        document.getElementById('d_budgetwrap').innerHTML='<label style="font-size:12.5px">Budget used</label>'+budgetBar(roi)+pendingBudgetHtml(cp);
        // posts in campaign
        var posts=d.posts||[];
        // The body used to be chopped at 80 characters with nothing to say it had been
        // \u2014 the same defect as the queue's fade, just silent. Full body, collapsed, with
        // the shared disclosure under it.
        document.getElementById('d_posts').innerHTML=posts.length?posts.map(function(p){
          return '<div class="prow"><div style="flex:1;min-width:180px">'
            +'<span class="pill">'+esc(pmPlat(p.platform))+'</span>'
            +'<div class="pm-clamp" style="margin-top:6px">'
              +'<div class="pm-clamp-body" data-clamp-body id="cpb_'+esc(p.id)+'">'+esc(p.body||'')+'</div>'
              +clampToggle('cpb_'+p.id)
            +'</div></div>'
            +'<button type="button" class="btn btn-sm" data-unassign-id="'+esc(p.id)+'">Remove</button></div>';
        }).join(''):'<div class="pm-empty"><strong>No posts yet</strong>Assign one above.</div>';
        clampSync(document.getElementById('d_posts'));
        // unassigned posts for the dropdown
        var pr=await fetch('/api/studio/posts'); var all=(pr.ok?(await pr.json()).posts:[])||[];
        var free=all.filter(function(p){ return p.campaign_id==null; });
        var sel=document.getElementById('assignSelect');
        sel.innerHTML=free.length?free.map(function(p){
          return '<option value="'+esc(p.id)+'">['+esc(pmPlat(p.platform))+'] '+esc((p.body||'').slice(0,60))+'</option>';
        }).join(''):'<option value="">No unassigned posts</option>';
        document.getElementById('detailCard').scrollIntoView({behavior:'smooth'});
      }

      async function assignPost(){
        if(!openId) return;
        var postId=document.getElementById('assignSelect').value;
        if(!postId){ pmToast('No post to assign.'); return; }
        var r=await fetch('/api/campaigns/'+openId+'/assign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:postId})});
        if(!r.ok){ pmToast((await r.json()).error||'Could not assign'); return; }
        await loadCampaigns();
      }
      async function unassignPost(postId){
        if(!openId) return;
        var r=await fetch('/api/campaigns/'+openId+'/unassign',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({postId:postId})});
        if(!r.ok){ pmToast((await r.json()).error||'Could not remove'); return; }
        await loadCampaigns();
      }
      loadCampaigns();
    ` }} />
</Layout>;
export var Queue = () => <Layout title={`Review \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/queue" />}>
  <style dangerouslySetInnerHTML={{ __html: `
      /* THE FLAGSHIP: a review inbox a professional lives in. One decision per row.
         The post body is the hero \u2014 it gets the reading size and the room; the metadata
         that helps you decide sits in one quiet line above it, and the verdict lands
         last, where the eye finishes. A hairline separates rows; a whisper of hover tells
         you which one you are on. */
      .q-row{padding:20px 4px 22px;border-top:1px solid var(--hairline-2);
        margin:0 -4px;border-radius:var(--r-inner);
        transition:background var(--dur-fast) var(--ease)}
      .q-row:first-child{border-top:0}
      .q-row:hover{background:var(--hover-bg)}
      .q-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:11px}
      /* Amber: the one colour for "waiting on a person", which is what this is. */
      .q-meta .who{margin-left:auto;font-size:12.5px;font-weight:600;color:var(--warn)}
      /* The body reads like something you are meant to READ before you judge it \u2014 a notch
         larger than the base clamp, with the disclosure button as a real affordance. See
         CSS_DISCLOSURE in src/ui/design.tsx. */
      .q-row .pm-clamp-body{font-size:15.5px;line-height:1.58;color:var(--ink)}
      .q-verdict{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:14px}
      .q-verdict input{flex:1;min-width:190px;margin:0}
      /* Approve is the one primary action of a row, so it carries the accent \u2014 the
         reviewer's eye goes straight to the thing to click. Class stays "qDecide" (a test
         pins it verbatim); the look is applied here by the data-decision attribute so the
         accent lands only on approve, never on the danger Reject beside it. */
      .q-verdict .qDecide[data-decision="approved"],
      .q-verdict .bDecide[data-decision="approved"]{
        background:var(--accent);color:var(--accent-on);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 2px rgba(0,0,0,.12)}
      .q-verdict .qDecide[data-decision="approved"]:hover:not([disabled]),
      .q-verdict .bDecide[data-decision="approved"]:hover:not([disabled]){
        background:var(--accent-hover);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 4px 14px -4px var(--accent-wash)}
      /* A budget request is money, not a post \u2014 same inbox, its own reading. The struck
         old figure and the accent new figure read the DIRECTION of the change without
         arithmetic, and a left rule marks the row as a different KIND of thing. */
      .q-money{display:flex;align-items:baseline;gap:11px;margin:10px 0;font-variant-numeric:tabular-nums}
      .q-money .was{font-size:15px;color:var(--ink-3);text-decoration:line-through}
      .q-money .arw{color:var(--ink-3);font-size:15px}
      .q-money .now{font-size:26px;font-weight:680;color:var(--accent-ink);letter-spacing:-.025em}
      .st-cmt{background:var(--glass-2);border-radius:8px;padding:6px 10px;margin:6px 0}
      .st-cmt.decision{background:var(--accent-wash)}
    ` }} />
  <PageHead title={<><span id="qLine">What is waiting on you</span><span class="quiet" id="qQuiet" hidden /></>} lede={"Longest-waiting first. Posts and budgets, in one inbox. Nothing here is live until it is approved."} />
  <div class="pm-stack">
    <Panel title="Posts" sub="Approve and it moves on to be scheduled. Reject and the writer gets your note." actions={<>
        <select id="qBrand" onchange="loadQueue()" style="width:auto;margin:0" aria-label="Filter by brand"><option value="">All brands</option></select>
      </>}>
      <div id="queueList"><Skeleton rows={3} /></div>
      <p id="qStatus" class="pm-sr" role="status" aria-live="polite" />
      <p id="qReadOnly" class="pm-note" style="display:none">{"You have read-only access \u2014 an approver decides on these."}</p>
    </Panel>
    <Panel id="budgetCard" style="display:none" title="Budgets" sub="The new amount is not spent against until it is approved." actions={<span id="bCount" class="pm-meta" />}><div id="budgetList" /></Panel>
  </div>
  <script dangerouslySetInnerHTML={{ __html: `
      // esc(): the shared FULL escaper from src/ui/design.tsx. Every id here travels
      // in a data-* attribute, never an inline handler \u2014 that is what makes it safe.
      var __canReview=false;
      var __canEdit=false;
      // Prototype-free (see the studio's map): an unknown brand id must resolve to
      // nothing, not to Object.prototype.constructor.
      var __brands=Object.create(null);
      var __threads=Object.create(null);
      var __threadOpen=Object.create(null);
      var __items=[];
      // The empty state is a real statement ("nothing is waiting"), so it must not
      // be shown before the first fetch has actually answered.
      var __loaded=false;
      // Humanised wait, coarse on purpose: the useful signal is "hours" vs "days",
      // not the exact minute.
      function waitingLabel(ms){
        var mins=Math.floor((Number(ms)||0)/60000);
        if(mins<1) return 'waiting under a minute';
        if(mins<60) return 'waiting '+mins+'m';
        var hrs=Math.floor(mins/60);
        if(hrs<24) return 'waiting '+hrs+'h';
        return 'waiting '+Math.floor(hrs/24)+'d';
      }
      function brandName(id){ return __brands[id]||'this brand'; }
      // WHO PUT THIS HERE. Cron/recurring posts land in pending_review with
      // submitted_by NULL \u2014 nobody submitted them, the system did \u2014 and the API
      // correctly returns submitted_by_email: null for them. Rendering that as a
      // blank ("Submitted by  \xB7 waiting 3h") reads like missing data; claiming
      // "someone on your team" is worse, because it is false and it sends a reviewer
      // looking for a person who does not exist. Say what actually happened.
      function submitterLabel(it){
        if(it.submitted_by_email) return 'Submitted by '+it.submitted_by_email;
        return 'Generated automatically';
      }
      // --- Multi-step approval progress --------------------------------------
      // The SERVER decides all of this (/api/studio/queue returns approvals,
      // can_approve and approve_blocked_reason, computed by the same pure policy module
      // the decision funnel uses). Nothing here is a control \u2014 a disabled button is a
      // courtesy, and the API 403s regardless of what this page draws.
      function blockedTitle(reason){
        if(reason==='self_approval') return 'You submitted this post \u2014 someone else must approve it';
        if(reason==='already_approved') return 'You have already approved this \u2014 it needs a different approver';
        if(reason==='role') return 'Approving needs the approver role';
        return 'You cannot approve this post';
      }
      // The disabled attribute + its explanation, as one attribute string. A function
      // because it lands INSIDE a tag, where esc() on the title is the only thing
      // between a policy reason and an attribute-escape break.
      function blockAttr(it){
        if(it.can_approve!==false) return '';
        return ' disabled title="'+esc(blockedTitle(it.approve_blocked_reason))+'"';
      }
      function approvalHtml(it){
        var a=it.approvals;
        // A single-approval account is the default and says nothing extra: this line
        // would just be "0 of 1" noise on every row in the product.
        if(!a||!(a.need>1)) return '';
        var who=(a.approvers||[]).length
          ? ' \xB7 signed off by '+(a.approvers||[]).map(function(e){ return esc(e); }).join(', ')
          : '';
        var need=a.remaining>0 ? ' \xB7 needs '+a.remaining+' more' : ' \xB7 ready';
        // The signal in FORM, not just words: one pip per required sign-off, filled gold
        // as they land. The mono text stays for greyscale and for a screen reader.
        var pips='';
        for(var i=0;i<a.need;i++){ pips+='<span class="pm-pip'+(i<a.have?' on':'')+'"></span>'; }
        return '<div class="pm-prog"><span class="pm-pips">'+pips+'</span>'
          +'<span class="pm-prog-txt">'+esc(a.have+' of '+a.need+' approvals')+esc(need)
          +'<span class="who">'+who+'</span></span></div>';
      }
      var __meEmail='';
      var __isAdmin=false;
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __canReview=['approver','admin','owner'].indexOf(a.role)>=0;
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          // editor+ may comment \u2014 a writer must be able to answer feedback on their
          // own work. Viewers stay read-only, exactly as the API enforces.
          __canEdit=['editor','approver','admin','owner'].indexOf(a.role)>=0;
          __meEmail=a.email||'';
          document.getElementById('qReadOnly').style.display=__canReview?'none':'block';
          renderQueue();
          renderBudgets();
        }catch(e){}
      }
      async function loadBrandList(){
        try{
          const r=await fetch('/api/brand/list'); if(!r.ok) return;
          const {brands}=await r.json();
          (brands||[]).forEach(function(b){ __brands[b.id]=b.name; });
          document.getElementById('qBrand').innerHTML='<option value="">All brands</option>'
            +(brands||[]).map(function(b){ return '<option value="'+esc(b.id)+'">'+esc(b.name)+'</option>'; }).join('');
          renderQueue();
        }catch(e){}
      }
      async function loadQueue(){
        try{
          var brandId=document.getElementById('qBrand').value;
          var url='/api/studio/queue'+(brandId?('?brandId='+encodeURIComponent(brandId)):'');
          const r=await fetch(url); if(!r.ok) return;
          const d=await r.json();
          __items=d.items||[];
          // An older server that does not send a budgets array must render an empty
          // money section, never a crash \u2014 the || [] is what makes this page survive a
          // rollback of the API. (No backticks in here: this whole script is a JS
          // template literal, and one would end it.)
          __budgets=d.budgets||[];
          __loaded=true;
          renderQueue();
          renderBudgets();
        }catch(e){}
      }
      // --- Budget approvals ---------------------------------------------------
      // Same rules as the post rows above: every value esc()'d (campaign names and
      // submitter emails are user-controlled and land in text AND quoted-attribute
      // positions), and the verdict buttons use data-* + delegation rather than an id
      // inside an inline onclick, which would be decoded twice.
      var __budgets=[];
      // Cents \u2192 money, formatted CLIENT-side so the page never has to trust a
      // pre-formatted string from the API. Integer cents in, "$1,234.56" out.
      function bmoney(c){ return pmMoney(c); }
      function budgetApprovalHtml(b){
        var a=b.approvals;
        if(!a||!(a.need>1)) return '';
        var who=(a.approvers||[]).length
          ? ' \xB7 signed off by '+(a.approvers||[]).map(function(e){ return esc(e); }).join(', ')
          : '';
        var need=a.remaining>0?(' \xB7 needs '+a.remaining+' more'):' \xB7 ready';
        var pips='';
        for(var i=0;i<a.need;i++){ pips+='<span class="pm-pip'+(i<a.have?' on':'')+'"></span>'; }
        return '<div class="pm-prog"><span class="pm-pips">'+pips+'</span>'
          +'<span class="pm-prog-txt">'+esc(a.have+' of '+a.need+' approvals')+esc(need)
          +'<span class="who">'+who+'</span></span></div>';
      }
      function renderBudgets(){
        var card=document.getElementById('budgetCard');
        card.style.display=__budgets.length?'block':'none';
        document.getElementById('bCount').textContent=__budgets.length?(__budgets.length+' waiting'):'';
        headline();
        document.getElementById('budgetList').innerHTML=__budgets.map(function(b){
          // BOTH NUMBERS, ALWAYS. "approve $50,000" is not a decision anybody should
          // make without seeing what it replaces. The old figure is struck through so
          // the DIRECTION of the change reads without doing arithmetic.
          var from=bmoney(b.budget_cents), to=bmoney(b.pending_budget_cents);
          var who=b.submitted_by_email?('Requested by '+b.submitted_by_email):'Requested automatically';
          return '<div class="q-row q-budget">'
            +'<div class="q-meta"><span class="pill pill-accent">budget</span>'
              +'<strong>'+esc(b.name)+'</strong>'
              +'<span class="who">'+esc(waitingLabel(b.waiting_ms))+'</span></div>'
            +'<div class="q-money"><span class="was">'+esc(from)+'</span>'
              +'<span class="arw">to</span><span class="now">'+esc(to)+'</span></div>'
            +'<div class="pm-meta">'+esc(who)+'</div>'
            +budgetApprovalHtml(b)
            +(__canReview
              ? '<div class="q-verdict">'
                +'<input class="bnote" data-campaign-id="'+esc(b.id)+'" placeholder="Note (optional). The requester sees it.">'
                +'<button type="button" class="bDecide" data-campaign-id="'+esc(b.id)+'" data-decision="approved"'+budgetBlockAttr(b)+'>Approve budget</button>'
                +'<button type="button" class="bDecide" data-campaign-id="'+esc(b.id)+'" data-decision="rejected">Reject</button>'
                +'</div>'
              : '')
            +'</div>';
        }).join('');
      }
      function budgetBlockAttr(b){
        if(b.can_approve!==false) return '';
        var r=b.approve_blocked_reason;
        var t=r==='self_approval'?'You requested this budget \u2014 someone else must approve it'
          :(r==='already_approved'?'You have already approved this \u2014 it needs a different approver'
          :'You cannot approve this budget');
        return ' disabled title="'+esc(t)+'"';
      }
      document.getElementById('budgetList').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var dec=t.closest('.bDecide');
        if(!dec||!dec.dataset.campaignId||dec.disabled) return;
        // The note is read from the SAME ROW via the DOM, never by building a selector
        // out of an id \u2014 an id in a selector string is one more place a value has to be
        // escaped correctly, and the element is right here.
        var row=dec.parentElement?dec.parentElement.querySelector('.bnote'):null;
        decideBudget(dec.dataset.campaignId,dec.dataset.decision,row);
      });
      async function decideBudget(id,decision,noteEl){
        var note=noteEl?(noteEl.value||'').trim():'';
        var payload={decision:decision};
        if(note) payload.note=note;
        const r=await fetch('/api/campaigns/'+encodeURIComponent(id)+'/budget-review',
          {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'error'); await loadQueue(); return; }
        var out=await r.json().catch(function(){return {};});
        // A PARTIAL approval leaves the money exactly where it was, so without saying so
        // the click looks like it did nothing.
        if(out&&out.approval&&out.changed===false&&out.approval.remaining>0){
          pmToast('Approval recorded \u2014 '+out.approval.have+' of '+out.approval.need
            +'. This budget still needs '+out.approval.remaining+' more before it takes effect.','info');
        }
        await loadQueue();
        afterDecision(decision);
      }
      // The headline is the queue in one sentence: how much waits, and for how long.
      function headline(){
        var line=document.getElementById('qLine'), q=document.getElementById('qQuiet');
        if(!__loaded) return;
        // "On you" only counts what this person can decide; the rest waits for another
        // approver. Budgets are not per brand, so a brand filter leaves them out.
        var sel=document.getElementById('qBrand'), brand=sel.value?sel.options[sel.selectedIndex].text:'';
        var mine=__items.filter(function(x){ return x.can_approve!==false; });
        var bud=brand?[]:__budgets.filter(function(x){ return x.can_approve!==false; });
        var n=mine.length, b=bud.length, others=__items.length-n;
        var where=brand?' in '+brand:'';
        if(!n&&!b){
          line.textContent=others ? others+(others===1?' post waits':' posts wait')+where+' for another approver.' : 'Nothing waits on you'+where+'.';
          q.hidden=true; return;
        }
        var parts=[];
        if(n) parts.push(n+(n===1?' post':' posts'));
        if(b) parts.push(b+(b===1?' budget':' budgets'));
        line.textContent=parts.join(' and ')+where+(n+b===1?' waits':' wait')+' on you.';
        var oldest=0;
        mine.concat(bud).forEach(function(x){ oldest=Math.max(oldest,Number(x.waiting_ms)||0); });
        q.textContent='The oldest has been '+waitingLabel(oldest)+'.'; q.hidden=false;
      }
      function renderQueue(){
        headline();
        document.getElementById('queueList').innerHTML=__items.map(function(it){
          return '<div class="q-row">'
            +'<div class="q-meta"><span class="pill">'+esc(pmPlat(it.platform))+'</span>'
              +'<span class="muted">'+esc(brandName(it.brand_id))+'</span>'
              +'<span class="who">'+esc(waitingLabel(it.waiting_ms))+'</span></div>'
            // THE BODY, READABLE. It stays collapsed by default \u2014 the queue's whole
            // value is scanning many items at once \u2014 but the clip is now an
            // affordance, not a wall: clampToggle() emits a real <button> carrying
            // aria-expanded and aria-controls, and the one document-level listener in
            // the design module grows the body in place. The id is the SAME one on
            // both elements, so the control and the region it controls agree.
            +'<div class="pm-clamp">'
              +'<div class="pm-clamp-body" data-clamp-body dir="auto"'+(/[\u0600-\u06FF]/.test(it.body||'')?' lang="ar"':'')+' id="qb_'+esc(it.id)+'">'+esc(it.body)+'</div>'
              +clampToggle('qb_'+it.id)
            +'</div>'
            +'<div class="pm-meta" style="margin-top:9px">'+esc(submitterLabel(it))+'</div>'
            // The note placeholder below used to claim the note was delivered to the
            // submitter when no notification system existed and nothing was sent
            // anywhere. It genuinely is delivered now, so the copy states what actually
            // happens \u2014 and it holds for approvals too, not just rejections.
            // MULTI-STEP APPROVAL: how far this post has got, and who has already put
            // their name to it. Rendered for every reader, not just approvers \u2014 "this
            // is one signature short" is exactly what a writer wants to know too.
            +approvalHtml(it)
            // The verdict buttons use data-* + delegation, never an id interpolated
            // into an inline handler: an escaped value inside onclick is decoded TWICE
            // (HTML parser, then JS parser), which is how an escaper that looks right
            // stops being one. Approve is disabled when the server says this user
            // cannot cast \u2014 a courtesy only; the API 403s either way.
            +(__canReview
              ? '<div class="q-verdict">'
                +'<input id="qnote_'+esc(it.id)+'" aria-label="Note to the writer (optional)" placeholder="Note (optional). The writer sees it.">'
                +'<button type="button" class="qDecide" data-post-id="'+esc(it.id)+'" data-decision="approved"'+blockAttr(it)+'>Approve</button>'
                +'<button type="button" class="qDecide" data-post-id="'+esc(it.id)+'" data-decision="rejected">Reject</button>'
                +'</div>'
              : '')
            // Review rounds: the conversation that produced (or is producing) the
            // decision, right where the decision gets made.
            +'<div style="margin-top:8px">'
              +'<button type="button" class="btn btn-sm btn-quiet cmtToggle" data-post-id="'+esc(it.id)+'" aria-controls="cmt_'+esc(it.id)+'" aria-expanded="'+(__threadOpen[it.id]?'true':'false')+'">Comments</button>'
              +'<div id="cmt_'+esc(it.id)+'" style="'+(__threadOpen[it.id]?'':'display:none')+'">'
              +(__threadOpen[it.id]?threadHtml(it.id):'')+'</div>'
            +'</div>'
            +'</div>';
        }).join('') || (__loaded
          ? '<div class="pm-empty"><strong>Nothing waiting for review</strong>You are all caught up.</div>'
          // NOT the empty state. "You are all caught up" is a claim about the server's
          // answer, and before the first fetch lands there is no answer to report \u2014 so
          // the placeholder that reserved the layout goes back in its place.
          : skelHtml(3));
        // Hide the disclosure on rows that never overflowed. Same task as the write
        // above, so this lands before paint and nothing flickers.
        clampSync(document.getElementById('queueList'));
      }
      // --- Review rounds (comment thread) ------------------------------------
      // Same shape as the studio's, and the same rules: lazy load on first open,
      // decisions rendered distinctly from remarks, esc() on every value, and
      // data-* + delegation instead of ids inside inline handlers.
      function relTime(ms){
        var diff=Date.now()-(Number(ms)||0);
        if(diff<60000) return 'just now';
        var mins=Math.floor(diff/60000); if(mins<60) return mins+'m ago';
        var hrs=Math.floor(mins/60); if(hrs<24) return hrs+'h ago';
        return Math.floor(hrs/24)+'d ago';
      }
      function threadHtml(postId){
        var rows=__threads[postId];
        // Same placeholder shape as every other list on the product, so 'still
        // loading' looks like one thing wherever the reader meets it.
        if(!rows) return skelHtml(2);
        var body=rows.map(function(c){
          var decision=(c.kind==='decision');
          var who=c.author_email?esc(c.author_email):(c.author_name?esc(c.author_name):'the system');
          var mine=(!!c.author_email&&c.author_email===__meEmail);
          return '<div class="st-cmt'+(decision?' decision':'')+'">'
            +'<div class="pm-meta">'
              +(decision?'<b style="color:var(--accent-ink)">decision</b> \xB7 ':'')
              +who+' \xB7 '+esc(relTime(c.created_at))
              +((mine||__isAdmin)?' \xB7 <button type="button" class="btn btn-sm btn-quiet cmtDel" data-comment-id="'+esc(c.id)+'" data-post-id="'+esc(c.post_id)+'" style="color:var(--bad);padding:0 2px">delete</button>':'')
            +'</div>'
            +'<div style="white-space:pre-wrap;margin-top:3px;font-size:14px">'+esc(c.body)+'</div>'
            +'</div>';
        }).join('') || '<div class="pm-note">No comments yet \u2014 ask for what you need changed.</div>';
        return body+(__canEdit
          ? '<div style="display:flex;gap:6px;margin-top:8px">'
            +'<input class="cmtInput" data-post-id="'+esc(postId)+'" placeholder="Add a comment\u2026" style="flex:1;margin:0">'
            +'<button type="button" class="btn btn-sm cmtSend" data-post-id="'+esc(postId)+'">Comment</button>'
            +'</div>'
          : '');
      }
      function paintThread(postId){
        var box=document.getElementById('cmt_'+postId);
        if(box) box.innerHTML=threadHtml(postId);
      }
      async function loadThread(postId){
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments');
          if(!r.ok) return;
          const {comments}=await r.json();
          __threads[postId]=comments||[];
        }catch(e){ __threads[postId]=[]; }
        paintThread(postId);
      }
      async function sendComment(postId,input){
        var body=(input.value||'').trim();
        if(!body) return;
        input.disabled=true;
        try{
          const r=await fetch('/api/studio/posts/'+encodeURIComponent(postId)+'/comments',
            {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:body})});
          if(!r.ok){pmToast((await r.json().catch(function(){return {};})).error||'error');return;}
          input.value='';
          await loadThread(postId);
        } finally { input.disabled=false; }
      }
      async function removeComment(commentId,postId){
        if(!confirm('Delete this comment?')) return;
        const r=await fetch('/api/studio/comments/'+encodeURIComponent(commentId),{method:'DELETE'});
        if(!r.ok){pmToast((await r.json().catch(function(){return {};})).error||'error');return;}
        await loadThread(postId);
      }
      document.getElementById('queueList').addEventListener('click',function(ev){
        var t=ev.target; if(!t||!t.closest) return;
        var dec=t.closest('.qDecide');
        if(dec&&dec.dataset.postId&&!dec.disabled){ decide(dec.dataset.postId,dec.dataset.decision); return; }
        var toggle=t.closest('.cmtToggle');
        if(toggle&&toggle.dataset.postId){
          var pid=toggle.dataset.postId;
          __threadOpen[pid]=!__threadOpen[pid];
          var box=document.getElementById('cmt_'+pid);
          if(box) box.style.display=__threadOpen[pid]?'block':'none';
          toggle.setAttribute('aria-expanded',String(!!__threadOpen[pid]));
          if(__threadOpen[pid]&&!__threads[pid]){ paintThread(pid); loadThread(pid); }
          return;
        }
        var send=t.closest('.cmtSend');
        if(send&&send.dataset.postId){
          var box2=document.getElementById('cmt_'+send.dataset.postId);
          var input=box2?box2.querySelector('.cmtInput'):null;
          if(input) sendComment(send.dataset.postId,input);
          return;
        }
        var del=t.closest('.cmtDel');
        if(del&&del.dataset.commentId) removeComment(del.dataset.commentId,del.dataset.postId||'');
      });
      document.getElementById('queueList').addEventListener('keydown',function(ev){
        if(ev.key!=='Enter') return;
        var t=ev.target; if(!t||!t.classList||!t.classList.contains('cmtInput')) return;
        ev.preventDefault();
        if(t.dataset.postId) sendComment(t.dataset.postId,t);
      });
      // The clicked row is gone after a decision, and focus with it. Say what
      // happened, and put focus on the next thing to decide (or the headline).
      function afterDecision(decision){
        var left=__items.length+__budgets.length;
        document.getElementById('qStatus').textContent=(decision==='approved'?'Approved. ':'Rejected. ')+(left?left+' left.':'Nothing left to review.');
        var next=document.querySelector('#queueList .qDecide[data-decision="approved"]:not([disabled]), #budgetList .bDecide[data-decision="approved"]:not([disabled])');
        if(!next){ next=document.getElementById('qLine'); next.setAttribute('tabindex','-1'); }
        next.focus();
      }
      async function decide(id,decision){
        var noteEl=document.getElementById('qnote_'+id);
        var note=noteEl?(noteEl.value||'').trim():'';
        var payload={decision:decision};
        if(note) payload.note=note;
        const r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/review',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
        if(!r.ok){ pmToast((await r.json().catch(function(){return {};})).error||'error'); return; }
        // A PARTIAL approval leaves the post exactly where it was, so without saying so
        // the click looks like it did nothing. The server's own sentence is used rather
        // than one composed here, so the page cannot describe the state differently.
        var out=await r.json().catch(function(){return {};});
        if(out&&out.approval&&out.changed===false&&out.approval.remaining>0){
          pmToast('Approval recorded \u2014 '+out.approval.have+' of '+out.approval.need
            +'. This post still needs '+out.approval.remaining+' more before it can go out.','info');
        }
        // The decision just wrote an entry into this post's thread; the cached copy
        // is stale. The post normally leaves the queue on decision, but not always
        // (an approve\u2192reject correction keeps it visible), so drop the cache rather
        // than rely on it disappearing.
        delete __threads[id];
        await loadQueue();
        afterDecision(decision);
      }
      loadRole(); loadBrandList(); loadQueue();
    ` }} />
</Layout>;
export var Notifications = () => <Layout title={`Notifications \u2014 ${PRODUCT_NAME}`} chrome={<TopNav />}>
  <PageHead eyebrow="Notifications" title="What's happened" lede={"Sales your posts brought in, decisions on your posts, and anything waiting on you. These are yours alone; nobody else sees them."} />
  <Panel title="Your notifications" sub="Newest first. Every one links straight to the thing it is about." actions={<>
      <span id="nCount" class="pm-meta" />
      <label class="pm-row" style="gap:7px;font-size:13px;color:var(--ink)">
        <input type="checkbox" id="nUnreadOnly" onchange="loadNotifs()" />
        {"Unread only"}
      </label>
      <button type="button" class="btn btn-sm" onclick="markAll()">Mark all read</button>
    </>}><div id="notifList"><Skeleton rows={3} /></div></Panel>
  <script dangerouslySetInnerHTML={{ __html: `
      // esc(): the shared FULL escaper \u2014 the whole defence for these client-drawn rows.
      var __notifs=[];
      // The empty state is a real statement ("nothing here"), so it must not be shown
      // before the first fetch has actually answered.
      var __nLoaded=false;
      function whenLabel(ms){
        try{ return new Date(Number(ms)).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // Where a notification points. A post decision deep-links to the post itself;
      // a submission points at the queue, which is where it gets actioned.
      function linkFor(n){
        if(n.kind==='sale.recorded') return '/dashboard';
        if(n.kind==='connection.expiring') return '/settings#s-channels';
        if(n.kind==='post.results_due'&&n.entity_id) return '/dashboard#res-'+encodeURIComponent(n.entity_id);
        if(n.entity_type!=='post'||!n.entity_id) return '/app';
        return n.kind==='post.submitted' ? '/queue' : '/app#post-'+encodeURIComponent(n.entity_id);
      }
      // People read words, not event codes.
      var KIND_LABEL={'sale.recorded':'Sale','post.handoff_due':'Time to post','post.results_due':'Add results','post.assigned':'Assigned to you','connection.expiring':'Channel sign-in','post.submitted':'Submitted for review','post.approval_needed':'Needs your approval',
        'post.commented':'Comment','post.client_feedback':'Client','post.publish_abandoned':'Publishing failed','post.approved':'Approved','post.rejected':'Rejected',
        'campaign.budget_approval_needed':'Budget needs approval','campaign.budget_submitted':'Budget submitted','join':'Joined'};
      function kindLabel(k){ return Object.prototype.hasOwnProperty.call(KIND_LABEL,k)?KIND_LABEL[k]:'Update'; }
      async function loadNotifs(){
        try{
          var unread=document.getElementById('nUnreadOnly').checked;
          const r=await fetch('/api/notifications'+(unread?'?unreadOnly=1':'')); if(!r.ok) return;
          const j=await r.json();
          __notifs=j.notifications||[];
          __nLoaded=true;
          render();
        }catch(e){}
      }
      function render(){
        var unread=__notifs.filter(function(n){ return !n.read_at; }).length;
        document.getElementById('nCount').textContent=unread?('\xB7 '+unread+' unread'):'';
        document.getElementById('notifList').innerHTML=__notifs.map(function(n){
          // esc() on EVERY interpolated value, including the ones going into href="\u2026"
          // and the onclick id \u2014 a bare quote, not a tag, is what breaks an attribute.
          return '<div class="pm-item" style="'+(n.read_at?'opacity:.58':'')+'">'
            +'<div class="pm-meta">'+esc(whenLabel(n.created_at))+' \xB7 '+esc(kindLabel(n.kind))+'</div>'
            +'<div style="font-weight:600;margin:5px 0 2px">'
              +(n.read_at?'':'<span class="pill pill-accent" style="margin-right:7px">new</span>')
              +esc(n.title)+'</div>'
            +(n.body?'<div class="muted" style="white-space:pre-wrap;margin:0 0 8px;font-size:14px">'+esc(n.body)+'</div>':'')
            +'<a class="btn btn-sm" href="'+esc(linkFor(n))+'">'+(n.kind==='sale.recorded'?'Open ROI':'View')+'</a>'
            +(n.read_at?'':' <button type="button" class="btn btn-sm btn-quiet nmark" data-id="'+esc(n.id)+'">Mark read</button>')
            +'</div>';
        }).join('') || (__nLoaded
          ? '<div class="pm-empty"><strong>Nothing yet</strong>Sales and decisions on your posts will show up here.</div>'
          // Still loading is not the same statement as "nothing yet", and the gate is
          // the only thing that can tell them apart.
          : skelHtml(3));
      }
      // Delegated, NOT an inline onclick with the id spliced into it. An inline
      // handler would put the id through TWO decoders \u2014 the HTML attribute parser
      // runs before the JS parser, so an esc()'d quote (&#39;) would be decoded back
      // into a real quote and break out of the JS string literal. A data-* attribute
      // is a single context, and dataset hands the value back already decoded.
      document.getElementById('notifList').addEventListener('click',function(ev){
        var btn=ev.target.closest?ev.target.closest('.nmark'):null;
        if(btn&&btn.dataset.id) markOne(btn.dataset.id);
      });
      async function markOne(id){
        await fetch('/api/notifications/read',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({ids:[id]})});
        await loadNotifs();
      }
      async function markAll(){
        await fetch('/api/notifications/read',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({all:true})});
        await loadNotifs();
      }
      loadNotifs();
    ` }} />
</Layout>;
export var Audit = () => <Layout title={`Audit trail \u2014 ${PRODUCT_NAME}`} chrome={<TopNav current="/audit" />}>
  <PageHead eyebrow="Audit trail" title="Who did what" lede={"Every change to this account, newest first. Admins and owners only \u2014 the API refuses everyone else."} />
  <div id="auditDenied" class="pm-panel" style="display:none">
    <h2>Admins only</h2>
    <p class="pm-sub">The trail names who did what across the whole account, so it is limited to admins and owners.</p>
  </div>
  <div id="auditBody" class="pm-panel" style="display:none">
    <div class="pm-row" style="align-items:flex-end;gap:10px;margin-bottom:14px">
      <div style="flex:1;min-width:170px">
        <label>Action</label>
        <input id="fltAction" placeholder="e.g. post.approved" oninput="queueTrail()" style="margin:0" />
      </div>
      <div>
        <label>Entity</label>
        <select id="fltEntityType" onchange="loadTrail()" style="width:auto;margin:0">
          <option value="">all entities</option>
          <option value="post">post</option>
          <option value="brand">brand</option>
          <option value="member">member</option>
          <option value="account">account</option>
          <option value="connection">connection</option>
          <option value="billing">billing</option>
        </select>
      </div>
      <div>
        <label>Actor</label>
        <select id="fltActor" onchange="loadTrail()" style="width:auto;margin:0">
          <option value="">anyone</option>
          <option value="human">people</option>
          <option value="system">system</option>
        </select>
      </div>
      <div>
        <label>Since</label>
        <select id="fltSince" onchange="loadTrail()" style="width:auto;margin:0">
          <option value="0">any time</option>
          <option value="1">last 24 hours</option>
          <option value="7">last 7 days</option>
          <option value="30">last 30 days</option>
        </select>
      </div>
    </div>
    <div class="pm-scroll">
      <table class="pm-tbl atbl cards">
        <thead>
          <tr>
            <th>When</th>
            <th>Who</th>
            <th>Action</th>
            <th>Entity</th>
            <th>Summary</th>
          </tr>
        </thead>
        <tbody id="auditRows"><SkeletonRows cols={5} rows={4} /></tbody>
      </table>
    </div>
    <p class="pm-note">Showing the most recent 200 entries that match these filters.</p>
  </div>
  <style dangerouslySetInnerHTML={{ __html: `
      table.atbl td:first-child,table.atbl td:nth-child(3){font-family:var(--font-mono);font-size:12.5px}
      .sysbadge{display:inline-block;background:var(--glass-2);color:var(--ink-2);
        border-radius:var(--r-chip);font-size:11px;padding:2px 8px;font-weight:620;
        font-family:var(--font-mono);box-shadow:inset 0 0 0 1px var(--hairline-2)}
    ` }} />
  <script dangerouslySetInnerHTML={{ __html: `
      // esc(): the shared FULL escaper. Summaries and actions are user-influenced.
      var __isAdmin=false;
      function whenLabel(ms){
        try{ return new Date(Number(ms)).toLocaleString(undefined,{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}); }
        catch(e){ return ''; }
      }
      // A cron/automated entry has no actor_user_id. Say "system" rather than
      // leaving the column blank, which would read as missing data.
      function actorCell(e){
        if(!e.actor_user_id) return '<span class="sysbadge">system</span>';
        return esc(e.actor_email||'unknown')+' <span style="color:var(--ink-3)">\xB7 '+esc(e.actor_role||'\u2014')+'</span>';
      }
      async function loadRole(){
        try{
          const r=await fetch('/api/account'); if(!r.ok) return;
          const a=await r.json();
          __isAdmin=['admin','owner'].indexOf(a.role)>=0;
          document.getElementById('auditBody').style.display=__isAdmin?'block':'none';
          document.getElementById('auditDenied').style.display=__isAdmin?'none':'block';
          if(__isAdmin) await loadTrail();
        }catch(e){}
      }
      // The action box filters as you type, so debounce it \u2014 one request per pause,
      // not one per keystroke.
      var __trailTimer=null;
      function queueTrail(){
        if(__trailTimer) clearTimeout(__trailTimer);
        __trailTimer=setTimeout(loadTrail,250);
      }
      async function loadTrail(){
        if(!__isAdmin) return;
        var q=new URLSearchParams();
        q.set('limit','200');
        var action=(document.getElementById('fltAction').value||'').trim();
        if(action) q.set('action',action);
        var et=document.getElementById('fltEntityType').value; if(et) q.set('entityType',et);
        var actor=document.getElementById('fltActor').value; if(actor) q.set('actor',actor);
        var days=Number(document.getElementById('fltSince').value)||0;
        if(days) q.set('since',String(Date.now()-days*86400000));
        const r=await fetch('/api/audit?'+q.toString());
        if(!r.ok){ document.getElementById('auditRows').innerHTML='<tr><td colspan="5" class="muted">Could not load the trail \u2014 refresh to try again.</td></tr>'; return; }
        const {entries}=await r.json();
        document.getElementById('auditRows').innerHTML=(entries||[]).map(function(e){
          return '<tr>'
            +'<td style="white-space:nowrap">'+esc(whenLabel(e.created_at))+'</td>'
            +'<td>'+actorCell(e)+'</td>'
            +'<td style="white-space:nowrap">'+esc(e.action)+'</td>'
            +'<td>'+esc(e.entity_type)+'</td>'
            +'<td>'+esc(e.summary||'')+'</td>'
            +'</tr>';
        }).join('') || '<tr><td colspan="5" style="color:var(--ink-3)">Nothing recorded yet for these filters.</td></tr>';
      }
      loadRole();
    ` }} />
</Layout>;
