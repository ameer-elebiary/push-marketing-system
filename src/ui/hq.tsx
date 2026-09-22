import { DESIGN_CSS } from "./design";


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
  var KEY = sessionStorage.getItem('hqKey') || '';
  // The dashboard ships on every render and is revealed client-side, because
  // the key lives in sessionStorage and the server never sees it. Without one
  // there is nothing to poll for.
  if(!KEY) return;
  function forget(){ sessionStorage.removeItem('hqKey'); location.reload(); }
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
    fetch('/api/hq/health',{headers:{'x-operator-key':KEY},cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(renderHealth)
      .catch(function(){ /* the main panel already shows the reconnect state */ });
  }

  function load(){
    fetch('/api/hq',{headers:{'x-operator-key':KEY},cache:'no-store'})
      .then(function(r){
        // A rejected key is not a transient outage; sitting on "reconnecting"
        // forever would hide the one thing the operator can act on.
        if(r.status===401||r.status===403){ forget(); throw new Error('rejected'); }
        if(!r.ok) throw new Error('http '+r.status);
        return r.json();
      })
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
    if(k) {
      sessionStorage.setItem('hqKey', k);
      location.href='/hq';
    }
  });
})();
`;
var KeyGate = () => <div class="pm-wrap" id="hqGate" hidden>
  <section class="pm-panel hq-gate">
    <span class="pm-eyebrow">PUSH HQ</span>
    <h1>Operator access</h1>
    <p class="lede">Enter the operator key to view cross-product platform health.</p>
    <form id="gateForm">
      <label for="k">Operator key</label>
      <input id="k" type="password" autocomplete="off" spellcheck={false} placeholder="operator key" />
      <button type="submit" class="btn btn-accent">Open dashboard</button>
    </form>
  </section>
  <script dangerouslySetInnerHTML={{ __html: GATE_JS }} />
</div>;
var Dashboard2 = () => <div class="pm-wrap" id="hqDash" hidden>
  <header class="hq-top">
    <div>
      <span class="pm-eyebrow">{"PUSH HQ \u2014 cross-product operator dashboard"}</span>
      <h1 class="pm-title">Platform health</h1>
    </div>
    <div class="hq-live" id="hqLive">
      <span class="hq-dot" aria-hidden="true" />
      <span id="updated">{"connecting\u2026"}</span>
    </div>
  </header>
  <div class="hq-cols">
    <section class="pm-panel">
      <div class="pm-hd">
        <div style="flex:1;min-width:180px">
          <h2>Marketing System</h2>
          <p class="pm-sub">Across all accounts</p>
        </div>
      </div>
      <div class="pm-stats">
        <div class="pm-stat">
          <span class="k">Accounts</span>
          <span class="v" id="m_accounts">{"\u2014"}</span>
        </div>
        <div class="pm-stat">
          <span class="k">Posts</span>
          <span class="v" id="m_posts">{"\u2014"}</span>
        </div>
        <div class="pm-stat">
          <span class="k">Brands</span>
          <span class="v" id="m_brands">{"\u2014"}</span>
        </div>
        <div class="pm-stat">
          <span class="k">Generations</span>
          <span class="v" id="m_gens">{"\u2014"}</span>
        </div>
        <div class="pm-stat lead">
          <span class="k">Revenue</span>
          <span class="v" id="m_rev">{"\u2014"}</span>
        </div>
        <div class="pm-stat">
          <span class="k">ROI</span>
          <span class="v" id="m_roi">{"\u2014"}</span>
        </div>
      </div>
      <div class="hq-plans">
        <span class="pill">
          {"Free "}
          <b id="p_free">{"\u2014"}</b>
        </span>
        <span class="pill">
          {"Starter "}
          <b id="p_starter">{"\u2014"}</b>
        </span>
        <span class="pill">
          {"Pro "}
          <b id="p_pro">{"\u2014"}</b>
        </span>
      </div>
    </section>
    <section class="pm-panel">
      <div class="pm-hd">
        <div style="flex:1;min-width:180px">
          <h2>Scroll</h2>
          <p class="pm-sub">Shopping-app platform economics</p>
        </div>
      </div>
      <div id="scrollWired" style="display:none">
        <div class="pm-stats">
          <div class="pm-stat lead">
            <span class="k">Revenue</span>
            <span class="v" id="s_rev">{"\u2014"}</span>
          </div>
          <div class="pm-stat">
            <span class="k">Spend</span>
            <span class="v" id="s_spend">{"\u2014"}</span>
          </div>
          <div class="pm-stat">
            <span class="k">Profit</span>
            <span class="v" id="s_profit">{"\u2014"}</span>
          </div>
          <div class="pm-stat">
            <span class="k">ROI</span>
            <span class="v" id="s_roi">{"\u2014"}</span>
          </div>
          <div class="pm-stat">
            <span class="k">Promos</span>
            <span class="v" id="s_promos">{"\u2014"}</span>
          </div>
        </div>
      </div>
      <div class="hq-notwired" id="scrollNotWired">
        {"Scroll not connected \u2014 set "}
        <code>{"SCROLL_ADMIN_KEY"}</code>
        {" to pull its platform economics."}
      </div>
    </section>
  </div>
  <section class="pm-panel hq-health">
    <div class="pm-hd">
      <div style="flex:1;min-width:180px">
        <h2>System health</h2>
        <p class="pm-sub">Cron heartbeats and recent errors, across the platform. A stale job is the alarm.</p>
      </div>
    </div>
    <div class="hq-hb" id="hbList" />
    <div class="hq-errhd">Errors by source</div>
    <div class="hq-errcounts" id="errCounts" />
    <div class="hq-errhd">Recent errors</div>
    <div id="errList" />
  </section>
  <div class="hq-foot">
    <span>
      <strong>PUSH HQ</strong>
      {" \u2014 Marketing System + Scroll, one operator view."}
    </span>
    <span>Aggregates only. Auto-refreshes every 30s.</span>
  </div>
  <script dangerouslySetInnerHTML={{ __html: HQ_JS }} />
</div>;
var BOOT_JS = `
(function(){
  var has = !!sessionStorage.getItem('hqKey');
  var g=document.getElementById('hqGate'), d=document.getElementById('hqDash');
  if(g) g.hidden = has;
  if(d) d.hidden = !has;
})();
`;

/**
 * The operator console.
 *
 * Both views are rendered and one is revealed on load. /hq used to be handed
 * hasKey={false} unconditionally, so it always drew the gate -- and the gate
 * saved the key to sessionStorage and reloaded to /hq, which drew the gate
 * again. The dashboard could not be reached at all, while the endpoints behind
 * it worked the whole time.
 *
 * The key stays in sessionStorage and rides on the x-operator-key header, so
 * the server cannot make this decision: it never sees the key on a page load,
 * and it must not, or it would land in a request log.
 */
export var HqPage = () => <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="robots" content="noindex, nofollow" />
    <title>PUSH HQ</title>
    <style dangerouslySetInnerHTML={{ __html: DESIGN_CSS }} />
    <style dangerouslySetInnerHTML={{ __html: HQ_CSS }} />
  </head>
  <body>
    <KeyGate />
    <Dashboard2 />
    <script dangerouslySetInnerHTML={{ __html: BOOT_JS }} />
  </body>
</html>;
