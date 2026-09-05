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
.cd-plat{text-transform:capitalize;font-weight:580;color:var(--ink)}
.cd-row{display:flex;justify-content:space-between;align-items:baseline;gap:12px;
padding:11px 0;border-top:1px solid var(--hairline-2)}
.cd-row:first-child{border-top:0}
.cd-row .n{text-transform:capitalize;font-weight:580;color:var(--ink)}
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
  function money(cents){ if(cents==null||isNaN(cents)) return '\u2014'; return '$'+(cents/100).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:0}); }
  function pct(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*10)/10)+'%'; }
  function roas(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*100)/100)+'\xD7'; }
  function num(v){ if(v==null||isNaN(v)) return '\u2014'; return Number(v).toLocaleString(); }
  function setText(id,t){ var el=document.getElementById(id); if(el) el.textContent=t; }
  function el(tag,cls,text){ var e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; }
  function show(id,on){ var e=document.getElementById(id); if(e) e.style.display=on?'block':'none'; }

  function render(d){
    setText('brandName', d.brandName || 'Live results');
    setText('k_rev', money(d.roi.revenueCents));
    setText('k_profit', money(d.roi.profitCents));
    setText('k_roi', pct(d.roi.roiPct));
    setText('k_roas', roas(d.roi.roas));
    setText('k_foll', num(d.followers.total));
    setText('k_clicks', num(d.roi.clicks));
    setText('k_inter', num((d.roi.likes||0)+(d.roi.comments||0)+(d.roi.shares||0)));
    setText('k_eng', pct(d.roi.engagementRatePct));

    // by-platform table
    var pb=document.getElementById('platBody'); pb.textContent='';
    var plats=d.byPlatform||[];
    show('platEmpty', !plats.length);
    plats.forEach(function(p){
      var tr=document.createElement('tr');
      tr.appendChild(el('td','cd-plat',p.platform));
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
      var left=el('div',null); left.appendChild(el('span','n',f.platform)); row.appendChild(left);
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
      meta.appendChild(el('span','pl',p.platform));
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
var PublicDashboardPage = /* @__PURE__ */ __name(({ token, branding }) => {
  const brandName = branding?.name || "PUSH Marketing System";
  const palette = brandPalette(branding?.accent);
  const logoUrl = branding?.logoUrl || null;
  const whiteLabeled = !!branding?.whiteLabeled;
  const initial = (brandName.trim()[0] || "\u2022").toUpperCase();
  return /* @__PURE__ */ jsxDEV("html", { lang: "en", style: brandVars(palette), "data-branded": palette.isDefault ? void 0 : "", children: [
    /* @__PURE__ */ jsxDEV("head", { children: [
      /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "robots", content: "noindex, nofollow" }),
      /* @__PURE__ */ jsxDEV("title", { children: [
        "Live dashboard \u2014 ",
        brandName
      ] }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: BRAND_CSS } }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DASH_CSS } })
    ] }),
    /* @__PURE__ */ jsxDEV("body", { "data-token": String(token), children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
        /* @__PURE__ */ jsxDEV("header", { class: "cd-top", children: [
          /* @__PURE__ */ jsxDEV("div", { class: "cd-id", children: [
            logoUrl ? /* @__PURE__ */ jsxDEV("img", { class: "cd-logo", src: logoUrl, alt: brandName }) : /* @__PURE__ */ jsxDEV("span", { class: "cd-mark", "aria-hidden": "true", children: initial }),
            /* @__PURE__ */ jsxDEV("span", { class: "cd-name", children: brandName })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { class: "cd-live", id: "live", children: [
            /* @__PURE__ */ jsxDEV("span", { class: "cd-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ jsxDEV("span", { id: "updated", children: "connecting\u2026" })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "cd-hero", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: [
            "Live dashboard",
            whiteLabeled ? "" : " \u2014 powered by PUSH Marketing System"
          ] }),
          /* @__PURE__ */ jsxDEV("h1", { id: "brandName", children: "Loading\u2026" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stack", children: [
          /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
            /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
              /* @__PURE__ */ jsxDEV("h2", { children: "Results" }),
              /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Everything published, measured against what it cost." })
            ] }) }),
            /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", id: "kpis", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat lead", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Revenue" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_rev", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Profit" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_profit", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROI" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_roi", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROAS" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_roas", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Followers" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_foll", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Clicks" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_clicks", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Interactions" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_inter", children: "\u2014" })
              ] }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
                /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Engagement rate" }),
                /* @__PURE__ */ jsxDEV("span", { class: "v", id: "k_eng", children: "\u2014" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxDEV("div", { class: "cd-cols", children: [
            /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: /* @__PURE__ */ jsxDEV("h2", { children: "By platform" }) }) }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-scroll", children: /* @__PURE__ */ jsxDEV("table", { class: "pm-tbl", children: [
                /* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", { children: [
                  /* @__PURE__ */ jsxDEV("th", { children: "Platform" }),
                  /* @__PURE__ */ jsxDEV("th", { class: "num", children: "Revenue" }),
                  /* @__PURE__ */ jsxDEV("th", { class: "num", children: "ROI" })
                ] }) }),
                /* @__PURE__ */ jsxDEV("tbody", { id: "platBody" })
              ] }) }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-empty", id: "platEmpty", style: "display:none", children: [
                /* @__PURE__ */ jsxDEV("strong", { children: "No platform results yet" }),
                "They appear as soon as the first campaign reports back."
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: /* @__PURE__ */ jsxDEV("h2", { children: "Audience growth" }) }) }),
              /* @__PURE__ */ jsxDEV("div", { id: "follBody" }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-empty", id: "follEmpty", style: "display:none", children: [
                /* @__PURE__ */ jsxDEV("strong", { children: "No follower data yet" }),
                "Growth appears once a second snapshot exists."
              ] })
            ] }),
            /* @__PURE__ */ jsxDEV("section", { class: "pm-panel cd-full", children: [
              /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: /* @__PURE__ */ jsxDEV("h2", { children: "Top posts" }) }) }),
              /* @__PURE__ */ jsxDEV("div", { id: "postBody" }),
              /* @__PURE__ */ jsxDEV("div", { class: "pm-empty", id: "postEmpty", style: "display:none", children: [
                /* @__PURE__ */ jsxDEV("strong", { children: "No posts with results yet" }),
                "The best performers will be listed here."
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "cd-foot", children: [
          /* @__PURE__ */ jsxDEV("span", { children: [
            /* @__PURE__ */ jsxDEV("strong", { children: brandName }),
            whiteLabeled ? "" : " \u2014 your marketing department, as software."
          ] }),
          /* @__PURE__ */ jsxDEV("span", { children: "Live, read-only view. Refreshes automatically." })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: DASH_JS } })
    ] })
  ] });
}, "PublicDashboardPage");
