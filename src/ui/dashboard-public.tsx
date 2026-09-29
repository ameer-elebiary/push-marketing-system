import { BRAND_CSS, brandPalette, brandVars } from "./brand-accent";
import { DESIGN_CSS, Mark, Wordmark } from "./design";
import { PRODUCT_NAME, PRODUCT_TAGLINE } from "../brand/identity";

type PublicDashboardPageProps = { token?: any; branding?: any };

// src/ui/dashboard-public.tsx
var DASH_CSS = `
.cd-top{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;
padding:22px 0 18px}
.cd-id{display:flex;align-items:center;gap:13px;min-width:0}
.cd-logo{max-height:44px;max-width:190px;width:auto;display:block;border-radius:8px}
.cd-mark{width:38px;height:38px;flex:none;border-radius:12px;background:var(--brand);
color:var(--on-brand);display:inline-flex;align-items:center;justify-content:center;
font-weight:700;font-size:17px;letter-spacing:-.02em;
box-shadow:var(--spec),0 4px 12px -4px var(--brand-glow)}
.cd-name{font-size:16px;font-weight:640;letter-spacing:-.018em;color:var(--ink);
overflow-wrap:anywhere}
.cd-live{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 10px;
border-radius:var(--r-control);background:var(--glass-1);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:var(--spec),0 1px 2px rgba(16,24,40,.08),inset 0 0 0 1px var(--hairline-2);
font-size:12.5px;color:var(--ink-2);white-space:nowrap;font-family:var(--font-mono);letter-spacing:0}
.cd-dot{width:9px;height:9px;flex:none;border-radius:3px;background:var(--ok);
box-shadow:0 0 0 0 var(--ok-wash);animation:cd-pulse 2.4s var(--ease) infinite}
@keyframes cd-pulse{0%{box-shadow:0 0 0 0 var(--ok-wash)}
70%{box-shadow:0 0 0 7px rgba(0,0,0,0)}100%{box-shadow:0 0 0 0 rgba(0,0,0,0)}}
.cd-live.stale{color:var(--warn)}
.cd-live.stale .cd-dot{background:var(--warn);animation:none}
.cd-hero{padding:clamp(18px,2.6vw,28px) 0 clamp(16px,2.4vw,26px);border-top:2px solid var(--brand)}
.cd-hero h1{font-size:clamp(27px,4vw,40px);line-height:1.05;letter-spacing:-.03em;
font-weight:700;margin:0;overflow-wrap:anywhere}
.cd-cols{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,1.8vw,20px)}
.cd-cols>*{min-width:0}
.cd-full{grid-column:1/-1}
@media(max-width:780px){.cd-cols{grid-template-columns:1fr}}
.cd-plat{font-weight:580;color:var(--ink)}
.cd-row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;
padding:11px 0;border-top:1px solid var(--hairline-2)}
.cd-row:first-child{border-top:0}
.cd-row .n{font-weight:580;color:var(--ink)}
.cd-row .v{font-family:var(--font-mono);font-variant-numeric:tabular-nums;color:var(--ink-2);
font-size:13.5px;letter-spacing:0}
.cd-chg{font-size:12px;font-weight:640;margin-left:9px;font-family:var(--font-mono);letter-spacing:0}
.cd-chg.up{color:var(--ok)} .cd-chg.down{color:var(--bad)} .cd-chg.flat{color:var(--ink-3)}
.cd-post{padding:12px 0;border-top:1px solid var(--hairline-2)}
.cd-post:first-child{border-top:0}
.cd-post .m{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:4px}
.cd-post .pl{font-size:11px;font-weight:640;letter-spacing:.075em;text-transform:uppercase;
color:var(--accent-ink)}
.cd-post .rev{font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-weight:620;
color:var(--ink);letter-spacing:0}
.cd-post .sn{font-size:13.5px;color:var(--ink-2);overflow-wrap:anywhere}
.cd-foot{margin-top:clamp(20px,3vw,32px);padding:16px 0 40px;border-top:1px solid var(--hairline);
font-size:12.5px;color:var(--ink-3);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.cd-foot strong{color:var(--ink-2);font-weight:600}
@media (prefers-color-scheme:dark){
/* A customer logo is usually dark artwork on transparency. On the dark ground it would
   disappear, so it sits on a light plate rather than being inverted. */
.cd-logo{background:rgba(255,255,255,.92);padding:5px 9px}
/* And a dark brand colour (the PUSH default navy among them) needs an edge, or the
   mark dissolves into the panel behind it. */
.cd-mark{box-shadow:var(--spec),0 4px 12px -4px var(--brand-glow),inset 0 0 0 1px rgba(255,255,255,.16)}
}
@media print{
:root{--glass-1:#fff;--glass-2:#fff;--blur:none;--ground:#fff;--ink:#000;--ink-2:#26313f;
--ink-3:#46505f;--hairline:#c4c9d1;--hairline-2:#dcdfe5;--spec:none;--shadow-1:none;--shadow-2:none}
body{background:#fff}
body::before{display:none}
.pm-panel,.card,.pm-inset,.pm-stat,.cd-live{background:#fff !important;box-shadow:none !important;
-webkit-backdrop-filter:none !important;backdrop-filter:none !important;border:1px solid #c4c9d1}
.cd-dot{animation:none;box-shadow:none}
.pm-panel,.pm-stat,.cd-post,.cd-row{break-inside:avoid}
.cd-foot{padding-bottom:0}
}`;
var DASH_JS = `
(function(){
  var TOKEN=document.body.getAttribute('data-token')||'';
  var lastUpdated=null, lastSig=null;
  var CUR='USD';
  function money(cents){ if(cents==null||isNaN(cents)) return '\u2014';
    try{ return new Intl.NumberFormat('en-US',{style:'currency',currency:CUR,currencyDisplay:'narrowSymbol',minimumFractionDigits:0,maximumFractionDigits:0}).format(cents/100); }
    catch(e){ return (cents/100).toLocaleString('en-US',{maximumFractionDigits:0}); } }
  function pct(v){ if(v==null||isNaN(v)) return '\u2014'; return Math.round(v).toLocaleString('en-US')+'%'; }
  // Channel names, not slugs ("Tiktok" was the slug capitalised).
  var PLAT={telegram:'Telegram',bluesky:'Bluesky',mastodon:'Mastodon',discord:'Discord',slack:'Slack',instagram:'Instagram',linkedin:'LinkedIn',facebook:'Facebook',tiktok:'TikTok',x:'X',threads:'Threads',whatsapp:'WhatsApp'};
  function plat(p){ return Object.prototype.hasOwnProperty.call(PLAT,p)?PLAT[p]:String(p==null?'':p); }
  function roas(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*100)/100)+'\xD7'; }
  function num(v){ if(v==null||isNaN(v)) return '\u2014'; return Number(v).toLocaleString(); }
  function setText(id,t){ var el=document.getElementById(id); if(el) el.textContent=t; }
  function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  function show(id,on){ var e=document.getElementById(id); if(e) e.style.display=on?'block':'none'; }

  function render(d){
    setText('brandName', d.brandName || 'Live results');
    if(d.currency) CUR=d.currency;
    setText('k_rev', money(d.roi.revenueCents));
    setText('k_profit', money(d.roi.profitCents));
    setText('k_roi', pct(d.roi.roiPct));
    setText('k_roas', roas(d.roi.roas));
    setText('k_foll', num(d.followers.total));
    setText('k_clicks', num(d.roi.clicks));
    setText('k_inter', num((d.roi.likes||0)+(d.roi.comments||0)+(d.roi.shares||0)));
    // Engagement is a small rate: one decimal carries the signal.
    setText('k_eng', d.roi.engagementRatePct==null?'\u2014':(Math.round(d.roi.engagementRatePct*10)/10)+'%');

    // by-platform table
    var pb=document.getElementById('platBody'); pb.textContent='';
    var plats=d.byPlatform||[];
    show('platEmpty', !plats.length);
    plats.forEach(function(p){
      var tr=document.createElement('tr');
      tr.appendChild(el('td','cd-plat',plat(p.platform)));
      tr.appendChild(el('td','num',money(p.revenueCents)));
      tr.appendChild(el('td','num',pct(p.roiPct)));
      pb.appendChild(tr);
    });

    // follower list with growth arrows
    var fb=document.getElementById('follBody'); fb.textContent='';
    var per=(d.followers&&d.followers.perPlatform)||[];
    show('follEmpty', !per.length);
    per.forEach(function(f){
      var row=el('div','cd-row');
      var left=el('div',null); left.appendChild(el('span','n',plat(f.platform))); row.appendChild(left);
      var right=el('div',null);
      right.appendChild(el('span','v',num(f.followers)));
      if(f.change==null){ right.appendChild(el('span','cd-chg flat','\u2014')); }
      else if(f.change>0){ right.appendChild(el('span','cd-chg up','\u25B2 '+num(f.change))); }
      else if(f.change<0){ right.appendChild(el('span','cd-chg down','\u25BC '+num(Math.abs(f.change)))); }
      else { right.appendChild(el('span','cd-chg flat','0')); }
      row.appendChild(right);
      fb.appendChild(row);
    });

    // top posts
    var ob=document.getElementById('postBody'); ob.textContent='';
    var posts=d.topPosts||[];
    show('postEmpty', !posts.length);
    posts.forEach(function(p){
      var box=el('div','cd-post');
      var meta=el('div','m');
      meta.appendChild(el('span','pl',plat(p.platform)));
      meta.appendChild(el('span','rev',money(p.revenueCents)));
      box.appendChild(meta);
      box.appendChild(el('div','sn',p.snippet||'\u2014'));
      ob.appendChild(box);
    });
  }

  function tick(){
    if(lastUpdated==null) return;
    var secs=Math.max(0,Math.round((Date.now()-lastUpdated)/1000));
    setText('updated','Updated '+secs+'s ago \u2022 live');
  }

  function fresh(on){ var l=document.getElementById('live'); if(l) l.classList.toggle('stale',!on); }

  function apply(d){
    // Only touch the DOM when something actually changed. A 20s poll that rebuilds
    // identical rows would fight text selection and re-run every entry transition.
    // updatedAt is EXCLUDED from the signature on purpose: the server stamps it with
    // Date.now() on every request, so including it would make the diff never match and
    // the whole optimisation a no-op.
    var sig=JSON.stringify([d.brandName,d.roi,d.followers,d.byPlatform,d.topPosts]);
    if(sig!==lastSig){ lastSig=sig; render(d); }
    lastUpdated=d.updatedAt||Date.now();
    fresh(true);
    tick();
  }

  function load(){
    fetch('/api/public/dashboard/'+encodeURIComponent(TOKEN),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(apply)
      .catch(function(){ fresh(false); setText('updated','reconnecting\u2026'); });
  }

  load();
  setInterval(load, 20000);   // live: poll every 20s
  setInterval(tick, 1000);    // keep the "Xs ago" indicator fresh
})();
`;
export var PublicDashboardPage = ({ token, branding }: PublicDashboardPageProps) => {
  const brandName = branding?.name || PRODUCT_NAME;
  const palette = brandPalette(branding?.accent);
  const logoUrl = branding?.logoUrl || null;
  const whiteLabeled = !!branding?.whiteLabeled;
  const initial = (brandName.trim()[0] || "\u2022").toUpperCase();
  return <html lang="en" style={brandVars(palette)} data-branded={palette.isDefault ? void 0 : ""}>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light" />
      <meta name="robots" content="noindex, nofollow" />
      <title>
        {"Live dashboard \u2014 "}
        {brandName}
      </title>
      <style dangerouslySetInnerHTML={{ __html: DESIGN_CSS }} />
      <style dangerouslySetInnerHTML={{ __html: BRAND_CSS }} />
      <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />
    </head>
    <body data-token={String(token)}>
      <div class="pm-wrap">
        <header class="cd-top">
          <div class="cd-id">
            {/* Not white-labelled: the product's own mark and name, not a letter in a box. */}
            {logoUrl ? <><img class="cd-logo" src={logoUrl} alt={brandName} /><span class="cd-name">{brandName}</span></>
              : whiteLabeled ? <><span class="cd-mark" aria-hidden="true">{initial}</span><span class="cd-name">{brandName}</span></>
              : <span class="cd-brand" style="display:inline-flex;align-items:center;gap:8px;color:var(--accent)"><Mark /><Wordmark /></span>}
          </div>
          <div class="cd-live" id="live">
            <span class="cd-dot" aria-hidden="true" />
            <span id="updated">{"connecting\u2026"}</span>
          </div>
        </header>
        <div class="cd-hero">
          <h1 id="brandName">{"Loading\u2026"}</h1>
          <p class="pm-sub" style="margin-top:8px">{whiteLabeled ? "Live results, updated as they come in." : `Live results, updated as they come in. Reported by ${PRODUCT_NAME}.`}</p>
        </div>
        <div class="pm-stack">
          <section class="pm-panel">
            <div class="pm-hd">
              <div style="flex:1;min-width:180px">
                <h2>Results</h2>
                <p class="pm-sub">Everything published, measured against what it cost.</p>
              </div>
            </div>
            <div class="pm-stats" id="kpis">
              <div class="pm-stat lead">
                <span class="k">Revenue</span>
                <span class="v" id="k_rev">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">Profit</span>
                <span class="v" id="k_profit">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">ROI</span>
                <span class="v" id="k_roi">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">ROAS</span>
                <span class="v" id="k_roas">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">Followers</span>
                <span class="v" id="k_foll">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">Clicks</span>
                <span class="v" id="k_clicks">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">Interactions</span>
                <span class="v" id="k_inter">{"\u2014"}</span>
              </div>
              <div class="pm-stat">
                <span class="k">Engagement rate</span>
                <span class="v" id="k_eng">{"\u2014"}</span>
              </div>
            </div>
          </section>
          <div class="cd-cols">
            <section class="pm-panel">
              <div class="pm-hd"><div style="flex:1;min-width:180px"><h2>By platform</h2></div></div>
              <div class="pm-scroll">
                <table class="pm-tbl">
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th class="num">Revenue</th>
                      <th class="num">ROI</th>
                    </tr>
                  </thead>
                  <tbody id="platBody" />
                </table>
              </div>
              <div class="pm-empty" id="platEmpty" style="display:none">
                <strong>No platform results yet</strong>
                {"They appear as soon as the first campaign reports back."}
              </div>
            </section>
            <section class="pm-panel">
              <div class="pm-hd"><div style="flex:1;min-width:180px"><h2>Audience growth</h2></div></div>
              <div id="follBody" />
              <div class="pm-empty" id="follEmpty" style="display:none">
                <strong>No follower data yet</strong>
                {"Growth appears once a second snapshot exists."}
              </div>
            </section>
            <section class="pm-panel cd-full">
              <div class="pm-hd"><div style="flex:1;min-width:180px"><h2>Top posts</h2></div></div>
              <div id="postBody" />
              <div class="pm-empty" id="postEmpty" style="display:none">
                <strong>No posts with results yet</strong>
                {"The best performers will be listed here."}
              </div>
            </section>
          </div>
        </div>
        <div class="cd-foot">
          <span>
            <strong>{brandName}</strong>
            {whiteLabeled ? "" : ` \u2014 ${PRODUCT_TAGLINE}`}
          </span>
          <span>Live, read-only view. Refreshes automatically.</span>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: DASH_JS }} />
    </body>
  </html>;
};
