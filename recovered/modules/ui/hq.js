// src/ui/hq.tsx
var HQ_CSS = `
.hq-top{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap;
padding:24px 0 20px;border-bottom:1px solid var(--hairline);margin-bottom:clamp(16px,2.4vw,24px)}
.hq-live{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 10px;
border-radius:var(--r-control);background:var(--glass-1);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:var(--spec),0 1px 2px rgba(16,24,40,.08),inset 0 0 0 1px var(--hairline-2);
font-size:12.5px;color:var(--ink-2);white-space:nowrap;font-family:var(--font-mono);letter-spacing:0}
.hq-dot{width:9px;height:9px;flex:none;border-radius:3px;background:var(--ok);
box-shadow:0 0 0 0 var(--ok-wash);animation:hq-pulse 2.4s var(--ease) infinite}
@keyframes hq-pulse{0%{box-shadow:0 0 0 0 var(--ok-wash)}
70%{box-shadow:0 0 0 7px rgba(0,0,0,0)}100%{box-shadow:0 0 0 0 rgba(0,0,0,0)}}
.hq-live.stale{color:var(--warn)}
.hq-live.stale .hq-dot{background:var(--warn);animation:none}
.hq-cols{display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,1.8vw,20px)}
.hq-cols>*{min-width:0}
@media(max-width:780px){.hq-cols{grid-template-columns:1fr}}
.hq-plans{margin-top:14px;display:flex;gap:8px;flex-wrap:wrap}
.hq-notwired{padding:20px 16px;text-align:center;color:var(--ink-3);font-size:13.5px;
border-radius:var(--r-inner);box-shadow:inset 0 0 0 1px var(--hairline);margin-top:8px}
.hq-foot{margin-top:clamp(20px,3vw,32px);padding:16px 0 40px;border-top:1px solid var(--hairline);
font-size:12.5px;color:var(--ink-3);display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap}
.hq-foot strong{color:var(--ink-2);font-weight:600}
.hq-gate{max-width:430px;margin:12vh auto 0}
.hq-gate h1{font-size:26px;letter-spacing:-.024em;margin:0 0 6px}
.hq-gate .lede{color:var(--ink-3);font-size:13.5px;margin:0 0 18px}
.hq-gate button{width:100%;margin-top:14px;padding:11px 14px;font-size:14.5px}

/* System-health panel: a full-width row under the two product columns. The cron
 * heartbeat list is the headline \u2014 a stale row is the real alarm \u2014 with the recent
 * error feed below it. All values are painted with textContent (never a raw-markup sink). */
.hq-health{margin-top:clamp(14px,1.8vw,20px)}
.hq-hb{display:grid;gap:8px;margin-top:4px}
.hq-hb-row{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:var(--r-inner);
background:var(--glass-2);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.hq-hb-row .lbl{font-size:13px;color:var(--ink);font-weight:520;flex:1;min-width:0}
.hq-hb-row .when{font-family:var(--font-mono);font-size:11.5px;color:var(--ink-3);
font-variant-numeric:tabular-nums;white-space:nowrap}
.hq-errhd{margin:clamp(16px,2vw,22px) 0 8px;font-family:var(--font-mono);font-size:11px;
font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-3)}
.hq-errcounts{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.hq-err{padding:10px 0;border-top:1px solid var(--hairline-2)}
.hq-err:first-child{border-top:0}
.hq-err-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.hq-err-src{font-family:var(--font-mono);font-size:12px;color:var(--ink-2);
font-variant-numeric:tabular-nums;word-break:break-all}
.hq-err-when{font-family:var(--font-mono);font-size:11px;color:var(--ink-3);
font-variant-numeric:tabular-nums;margin-left:auto;white-space:nowrap}
.hq-err-msg{margin:3px 0 0;font-size:13px;color:var(--ink);white-space:pre-wrap;word-break:break-word}
`;
var HQ_JS = `
(function(){
  var KEY=document.body.getAttribute('data-key')||'';
  function money(cents){ if(cents==null||isNaN(cents)) return '\u2014'; return '$'+(cents/100).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:0}); }
  function pct(v){ if(v==null||isNaN(v)) return '\u2014'; return (Math.round(v*10)/10)+'%'; }
  function num(v){ if(v==null||isNaN(v)) return '\u2014'; return Number(v).toLocaleString(); }
  function setText(id,t){ var el=document.getElementById(id); if(el) el.textContent=t; }
  function fresh(on){ var l=document.getElementById('hqLive'); if(l) l.classList.toggle('stale',!on); }

  function render(d){
    var m=(d&&d.marketing)||{};
    setText('m_accounts', num(m.accounts));
    setText('m_posts', num(m.posts));
    setText('m_brands', num(m.brands));
    setText('m_gens', num(m.generations_total));
    setText('m_rev', money(m.revenue_cents));
    setText('m_roi', pct(m.roi_pct));
    var pl=m.plans||{};
    setText('p_free', num(pl.free));
    setText('p_starter', num(pl.starter));
    setText('p_pro', num(pl.pro));

    var s=d&&d.scroll;
    var t=s&&s.totals;
    if(t){
      document.getElementById('scrollWired').style.display='block';
      document.getElementById('scrollNotWired').style.display='none';
      var rev=t.revenue_cents, sp=t.spend_cents;
      var profit=(rev!=null&&sp!=null)?(rev-sp):null;
      var roi=(sp!=null&&sp>0&&rev!=null)?((rev-sp)/sp*100):null;
      setText('s_rev', money(rev));
      setText('s_spend', money(sp));
      setText('s_profit', money(profit));
      setText('s_roi', pct(roi));
      setText('s_promos', num(s.promos?s.promos.length:0));
    } else {
      document.getElementById('scrollWired').style.display='none';
      document.getElementById('scrollNotWired').style.display='block';
    }
    fresh(true);
    setText('updated','Updated '+new Date().toLocaleTimeString()+' \u2022 live');
  }

  // --- System health -------------------------------------------------------
  // Every value below is written with textContent onto createElement'd nodes; no
  // raw-markup sink is used anywhere, so a sanitised error message that still
  // contains markup is inert. The pill CLASS comes from a fixed allow-list, never the payload.
  function ago(ts){
    if(ts==null||isNaN(ts)) return 'never';
    var s=Math.max(0,Math.floor((Date.now()-ts)/1000));
    if(s<60) return s+'s ago';
    if(s<3600) return Math.floor(s/60)+'m ago';
    if(s<86400) return Math.floor(s/3600)+'h ago';
    return Math.floor(s/86400)+'d ago';
  }
  function hbPill(status){
    var map={ ok:'pill pill-ok', stale:'pill pill-bad', never:'pill pill-warn' };
    var label={ ok:'live', stale:'STALE', never:'no run yet' };
    var span=document.createElement('span');
    span.className=map[status]||'pill';
    span.textContent=label[status]||status;
    return span;
  }
  function el(tag,cls,text){
    var n=document.createElement(tag);
    if(cls) n.className=cls;
    if(text!=null) n.textContent=text;
    return n;
  }
  function renderHealth(d){
    var hb=(d&&d.heartbeats)||[], list=document.getElementById('hbList');
    if(list){
      list.textContent='';
      for(var i=0;i<hb.length;i++){
        var h=hb[i], row=el('div','hq-hb-row');
        row.appendChild(el('span','lbl',h.label||h.name));
        row.appendChild(el('span','when', h.last_success_at?ago(h.last_success_at):'never'));
        row.appendChild(hbPill(h.status));
        list.appendChild(row);
      }
    }
    var counts=(d&&d.counts_by_source)||[], cc=document.getElementById('errCounts');
    if(cc){
      cc.textContent='';
      if(!counts.length){ cc.appendChild(el('span','muted','No errors recorded.')); }
      for(var j=0;j<counts.length;j++){
        var pill=el('span','pill', (counts[j].source||'?')+' ');
        pill.appendChild(el('b',null,String(counts[j].count)));
        cc.appendChild(pill);
      }
    }
    var errs=(d&&d.errors)||[], ec=document.getElementById('errList');
    if(ec){
      ec.textContent='';
      if(!errs.length){ ec.appendChild(el('div','muted','Nothing has thrown. Quiet is good.')); }
      for(var k=0;k<errs.length && k<25;k++){
        var e=errs[k], box=el('div','hq-err'), top=el('div','hq-err-top');
        top.appendChild(el('span','hq-err-src', e.source||'?'));
        top.appendChild(el('span','hq-err-when', ago(e.created_at)));
        box.appendChild(top);
        box.appendChild(el('p','hq-err-msg', e.message||''));
        ec.appendChild(box);
      }
    }
  }
  function loadHealth(){
    fetch('/api/hq/health?key='+encodeURIComponent(KEY),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(renderHealth)
      .catch(function(){ /* the main panel already shows the reconnect state */ });
  }

  function load(){
    fetch('/api/hq?key='+encodeURIComponent(KEY),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(render)
      .catch(function(){ fresh(false); setText('updated','reconnecting\u2026'); });
    loadHealth();
  }
  load();
  setInterval(load, 30000);
})();
`;
var GATE_JS = `
(function(){
  var f=document.getElementById('gateForm');
  if(!f) return;
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var k=document.getElementById('k').value.trim();
    if(k) location.href='/hq?key='+encodeURIComponent(k);
  });
})();
`;
var KeyGate = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("section", { class: "pm-panel hq-gate", children: [
    /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "PUSH HQ" }),
    /* @__PURE__ */ jsxDEV("h1", { children: "Operator access" }),
    /* @__PURE__ */ jsxDEV("p", { class: "lede", children: "Enter the operator key to view cross-product platform health." }),
    /* @__PURE__ */ jsxDEV("form", { id: "gateForm", children: [
      /* @__PURE__ */ jsxDEV("label", { for: "k", children: "Operator key" }),
      /* @__PURE__ */ jsxDEV("input", { id: "k", type: "password", autocomplete: "off", spellcheck: false, placeholder: "operator key" }),
      /* @__PURE__ */ jsxDEV("button", { type: "submit", class: "btn btn-accent", children: "Open dashboard" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: GATE_JS } })
] }), "KeyGate");
var Dashboard2 = /* @__PURE__ */ __name(() => /* @__PURE__ */ jsxDEV("div", { class: "pm-wrap", children: [
  /* @__PURE__ */ jsxDEV("header", { class: "hq-top", children: [
    /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("span", { class: "pm-eyebrow", children: "PUSH HQ \u2014 cross-product operator dashboard" }),
      /* @__PURE__ */ jsxDEV("h1", { class: "pm-title", children: "Platform health" })
    ] }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-live", id: "hqLive", children: [
      /* @__PURE__ */ jsxDEV("span", { class: "hq-dot", "aria-hidden": "true" }),
      /* @__PURE__ */ jsxDEV("span", { id: "updated", children: "connecting\u2026" })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "hq-cols", children: [
    /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
        /* @__PURE__ */ jsxDEV("h2", { children: "Marketing System" }),
        /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Across all accounts" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Accounts" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_accounts", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Posts" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_posts", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Brands" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_brands", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Generations" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_gens", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat lead", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Revenue" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_rev", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROI" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "m_roi", children: "\u2014" })
        ] })
      ] }),
      /* @__PURE__ */ jsxDEV("div", { class: "hq-plans", children: [
        /* @__PURE__ */ jsxDEV("span", { class: "pill", children: [
          "Free ",
          /* @__PURE__ */ jsxDEV("b", { id: "p_free", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("span", { class: "pill", children: [
          "Starter ",
          /* @__PURE__ */ jsxDEV("b", { id: "p_starter", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("span", { class: "pill", children: [
          "Pro ",
          /* @__PURE__ */ jsxDEV("b", { id: "p_pro", children: "\u2014" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxDEV("section", { class: "pm-panel", children: [
      /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
        /* @__PURE__ */ jsxDEV("h2", { children: "Scroll" }),
        /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Shopping-app platform economics" })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { id: "scrollWired", style: "display:none", children: /* @__PURE__ */ jsxDEV("div", { class: "pm-stats", children: [
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat lead", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Revenue" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_rev", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Spend" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_spend", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Profit" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_profit", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "ROI" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_roi", children: "\u2014" })
        ] }),
        /* @__PURE__ */ jsxDEV("div", { class: "pm-stat", children: [
          /* @__PURE__ */ jsxDEV("span", { class: "k", children: "Promos" }),
          /* @__PURE__ */ jsxDEV("span", { class: "v", id: "s_promos", children: "\u2014" })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxDEV("div", { class: "hq-notwired", id: "scrollNotWired", children: [
        "Scroll not connected \u2014 set ",
        /* @__PURE__ */ jsxDEV("code", { children: "SCROLL_ADMIN_KEY" }),
        " to pull its platform economics."
      ] })
    ] })
  ] }),
  /* @__PURE__ */ jsxDEV("section", { class: "pm-panel hq-health", children: [
    /* @__PURE__ */ jsxDEV("div", { class: "pm-hd", children: /* @__PURE__ */ jsxDEV("div", { style: "flex:1;min-width:180px", children: [
      /* @__PURE__ */ jsxDEV("h2", { children: "System health" }),
      /* @__PURE__ */ jsxDEV("p", { class: "pm-sub", children: "Cron heartbeats and recent errors, across the platform. A stale job is the alarm." })
    ] }) }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-hb", id: "hbList" }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-errhd", children: "Errors by source" }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-errcounts", id: "errCounts" }),
    /* @__PURE__ */ jsxDEV("div", { class: "hq-errhd", children: "Recent errors" }),
    /* @__PURE__ */ jsxDEV("div", { id: "errList" })
  ] }),
  /* @__PURE__ */ jsxDEV("div", { class: "hq-foot", children: [
    /* @__PURE__ */ jsxDEV("span", { children: [
      /* @__PURE__ */ jsxDEV("strong", { children: "PUSH HQ" }),
      " \u2014 Marketing System + Scroll, one operator view."
    ] }),
    /* @__PURE__ */ jsxDEV("span", { children: "Aggregates only. Auto-refreshes every 30s." })
  ] }),
  /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: HQ_JS } })
] }), "Dashboard");
var HqPage = /* @__PURE__ */ __name(({ hasKey, keyValue }) => /* @__PURE__ */ jsxDEV("html", { lang: "en", children: [
  /* @__PURE__ */ jsxDEV("head", { children: [
    /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
    /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
    /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
    /* @__PURE__ */ jsxDEV("meta", { name: "robots", content: "noindex, nofollow" }),
    /* @__PURE__ */ jsxDEV("title", { children: "PUSH HQ" }),
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
    /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: HQ_CSS } })
  ] }),
  /* @__PURE__ */ jsxDEV("body", { "data-key": hasKey ? String(keyValue) : void 0, children: hasKey ? /* @__PURE__ */ jsxDEV(Dashboard2, {}) : /* @__PURE__ */ jsxDEV(KeyGate, {}) })
] }), "HqPage");
