import { raw } from "hono/html";
import { MARK_INNER, MARK_VIEWBOX, SHARD_D, SHARD_VIEWBOX, WORDMARK_INNER, WORDMARK_VIEWBOX } from "../brand/assets";
import { PRODUCT_NAME } from "../brand/identity";

type TopNavProps = { current?: any };
type PageHeadProps = { eyebrow?: any; title?: any; lede?: any; children?: any };
type PanelProps = { title?: any; sub?: any; id?: any; style?: any; class?: any; actions?: any; children?: any };
type SectionProps = { id?: any; title?: any; sub?: any; danger?: any; children?: any };
type SecNavProps = { items?: any };
type SkeletonRowsProps = { cols?: any; rows?: number };

// src/ui/design.tsx
var CSS_TOKENS = `/* Onest is the closest free match to the wordmark's letters (0.75 overlap, best of
   33 tested); Alexandria carries Arabic output. Both are self-hosted, because the
   CSP allows fonts from 'self' only -- that is why Poppins never loaded. */
@font-face{font-family:Onest;src:url(/fonts/onest.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:Alexandria;src:url(/fonts/alexandria-arabic.woff2) format("woff2");font-weight:100 900;font-display:swap;
unicode-range:U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF}
:root{
--font:Onest,Alexandria,system-ui,-apple-system,"Segoe UI",sans-serif;
/* Labels and figures share the UI face. Mono is kept for code only: as a label
   style it was a costume, not a measurement. */
--font-mono:var(--font);
--font-code:ui-monospace,"SF Mono","Cascadia Mono",Menlo,Consolas,monospace;
--navy:#081226;
--navy-deep:#081226;
--navy-soft:#12203D;
/* Cobalt from the logo, and the only accent. Amber is kept for one meaning:
   a post that is waiting on a person. */
--accent:#0071E3;
--accent-hover:#0062C4;
--accent-press:#0057B8;
--accent-ink:#0057B8;
--accent-on:#FFFFFF;
--accent-wash:#EEF5FE;
--accent-soft:#D6E7FB;
--step-done:#5E97E0;
--step-todo:#8A93A3;
--ok:#0A7C4A;      --ok-wash:#E7F4EC;
--warn:#9C5000;    --warn-wash:#FDF1E3;
--bad:#C8102E;     --bad-wash:#FCEBEE;
--info:#0071E3;    --info-wash:#EEF5FE;
--ink:#0B0D12;
--ink-2:#394050;
--ink-3:#636B7A;
--ground:#F4F5F7;
--ground-mesh:none;
--glass-1:#FFFFFF;
--glass-2:#F4F5F7;
--glass-solid:#FFFFFF;
--nav-bg:#F4F5F7;
--field-bg:#FFFFFF;
--hover-bg:#EEF0F3;
--blur:none;
--spec:0 0 #0000;
--hairline:#E3E6EB;
--hairline-strong:#CDD2DA;
--hairline-2:#EDEFF2;
--shadow-1:0 1px 2px rgba(11,13,18,.05),0 2px 6px -2px rgba(11,13,18,.06);
--shadow-2:0 12px 32px -22px rgba(11,13,18,.28),0 1px 2px rgba(11,13,18,.05);
--r-panel:14px; --r-card:14px; --r-inner:10px; --r-control:10px; --r-chip:980px;
/* One control height: a button, a field and a select in a row share a baseline. */
--ctl-h:40px;
/* tan(37.8deg): the rising edge of the m. Every cut and wipe uses it. */
--rise:.776;
--ease:cubic-bezier(.16,1,.3,1);
--ease-out:cubic-bezier(.16,1,.3,1);
--dur:260ms;
--dur-fast:150ms;
}
::selection{background:var(--accent-soft);color:var(--ink)}
html{scrollbar-color:#C9CED6 transparent;scrollbar-width:thin}
:lang(ar){font-family:Alexandria,var(--font)}
/* Arabic: negative tracking breaks the joins between letters, and tight display
   leading clips the dots and descenders. (0,1,1)+ beats the single-class rules. */
html :lang(ar){letter-spacing:0}
html :lang(ar) :is(h1,h2,h3){line-height:1.3}
/* The Gulf/Egypt switch stays in the footer on phones; the nav keeps one language link. */
@media (max-width:520px){.mk-nav .mk-region,.mk-nav .mk-how{display:none}.mk-nav .pm-wrap{gap:8px}.mk-nav .pm-row .btn-quiet{padding-inline:6px}
/* Arabic labels run longer: on phones Log in lives in the footer and the signup box. */
[dir=rtl] .mk-nav .mk-login{display:none}}
/* On the smallest phones Log in gives way (it is in the signup box and footer);
   the Arabic switch stays, since Egypt and Gulf visitors are mostly on phones. */
@media (max-width:380px){.mk-nav .mk-login{display:none}}
@supports not (backdrop-filter: blur(1px)){
:root{--glass-1:var(--glass-solid);--glass-2:var(--glass-solid);--nav-bg:var(--ground);--blur:none}
}
*,*::before,*::after{box-sizing:border-box}
/* hidden always hides: component display rules (.btn is inline-flex) must not beat it. */
[hidden]{display:none!important}
.pm-dlg{border:1px solid var(--hairline);border-radius:var(--r-panel);padding:22px;max-width:560px;width:calc(100% - 32px);background:var(--glass-solid);color:var(--ink);box-shadow:var(--shadow-2)}
.pm-dlg::backdrop{background:rgba(11,13,18,.36)}
.pm-dlg h2{margin:0 0 4px;font-size:20px}
.pm-dlg textarea{min-height:160px}
.pm-dlg img,.pm-dlg video{max-width:100%;max-height:240px;border-radius:var(--r-inner);display:block;margin:8px 0}
.pm-ask{max-width:640px}
.pm-ask-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pm-ask-log{display:grid;gap:10px;max-height:min(52vh,460px);overflow-y:auto;margin:12px 0}
.pm-ask-log:empty{display:none}
.pm-ask-msg{padding:10px 12px;border-radius:var(--r-inner);white-space:pre-wrap;line-height:1.5;font-size:14px;text-align:start;overflow-wrap:anywhere}
.pm-ask-msg.you{justify-self:end;max-width:85%;background:var(--accent-wash);box-shadow:inset 0 0 0 1px var(--accent-soft)}
.pm-ask-msg.bot{background:var(--ground);box-shadow:inset 0 0 0 1px var(--hairline)}
.pm-ask-msg.bad{color:var(--bad)}
.pm-ask-act{gap:8px;margin-top:10px;flex-wrap:wrap;white-space:normal}
.pm-ask-starters{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}
.pm-ask-form{display:flex;gap:8px;align-items:flex-end}
.pm-ask-form textarea{min-height:0;flex:1}
.pm-reel{max-width:720px}
.pm-reel-grid{display:grid;grid-template-columns:200px 1fr;gap:18px;align-items:start}
.pm-reel canvas{width:200px;height:356px;border-radius:var(--r-inner);background:#000;display:block}
.pm-reel-styles{border:0;padding:0;margin:0 0 8px}
.pm-reel-styles legend{font-weight:600;margin-bottom:4px}
.pm-reel-styles label{display:flex;gap:8px;align-items:baseline;margin:2px 0;font-weight:500}
.pm-reel-styles input{width:auto;margin:0}
.pm-reel input[type=range]{width:100%}
.pm-reel textarea{min-height:96px}
@media (max-width:560px){.pm-reel-grid{grid-template-columns:1fr}.pm-reel canvas{width:150px;height:267px;margin:0 auto}}
.pm-car{max-width:780px}
.pm-car-grid{display:grid;grid-template-columns:280px 1fr;gap:18px;align-items:start}
.pm-car canvas{width:280px;height:350px;border-radius:var(--r-inner);background:#0B0D12;display:block}
.pm-car-nav{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:8px}
.pm-car-slides{max-height:380px;overflow:auto;padding-inline-end:4px}
.pm-car-slide{margin:0 0 10px}
.pm-car-slide label{font-weight:600;font-size:13px}
.pm-car-slide input{margin:2px 0 4px}
.pm-dlg .pm-car-slide textarea{min-height:56px}
.pm-car-count{margin:0;font-size:12px}
.pm-car-count.pm-car-warn{color:var(--warn)}
.pm-car-tools{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.pm-car-tools .btn-sm{min-height:28px;padding:3px 8px;font-size:12px}
.pm-car-thumbs{display:flex;gap:8px;overflow-x:auto;margin:8px 0}
.pm-car-thumbs a{flex:0 0 auto;text-align:center;font-size:12px;color:var(--ink-2,inherit)}
.pm-dlg .pm-car-thumbs img{width:96px;height:120px;max-height:none;object-fit:cover;margin:0 0 4px}
@media (max-width:640px){.pm-car-grid{grid-template-columns:1fr}.pm-car canvas{width:200px;height:250px;margin:0 auto}}
.pm-bi .pm-reel-grid{grid-template-columns:240px 1fr}
.pm-bi canvas{width:240px;height:auto}
@media (max-width:560px){.pm-bi .pm-reel-grid{grid-template-columns:1fr}.pm-bi canvas{width:200px;height:auto}}
html{-webkit-text-size-adjust:100%;scroll-padding-top:16px}
@media (max-width:900px){html{scroll-padding-top:120px}}
html:has(#pm-consent:not([hidden])){scroll-padding-bottom:96px}
body{
margin:0;font-family:var(--font);color:var(--ink);background:var(--ground);
font-size:15px;line-height:1.53;letter-spacing:-.002em;
-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;
}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
background:var(--ground);background-image:var(--ground-mesh)}
/* Tracking is size-specific, never one value for everything: large text reads
   too loose as it grows and wants negative tracking, body sits near zero.
   Leading moves the opposite way -- tight on display, comfortable on copy. */
h1,h2,h3,h4{margin:0;text-wrap:balance;color:var(--ink);font-optical-sizing:auto}
h1{font-size:var(--t-title-1,clamp(30px,4vw,48px));line-height:1.03;letter-spacing:-.04em;font-weight:900}
h2{font-size:clamp(17px,1.8vw,20px);line-height:1.22;letter-spacing:-.02em;font-weight:700}
h3{font-size:15.5px;line-height:1.32;letter-spacing:-.01em;font-weight:650}
p{margin:0 0 10px}
a{color:var(--accent-ink);text-underline-offset:3px;text-decoration-thickness:.06em}
small{font-size:12.5px}
code,kbd,.mono{font-family:var(--font-code);letter-spacing:0;font-size:.92em}
.num{font-weight:600}
/* Tabular only where figures stack in a column: Onest's tabular 1 is wide, and
   in running text it spaces "$4,110" into "$4,1 10". */
.tnum,table.pm-tbl td.num{font-variant-numeric:tabular-nums}
body{caret-color:var(--accent)}`;
var CSS_LAYOUT = `.pm-wrap{max-width:1120px;margin:0 auto;padding:0 clamp(16px,3.2vw,32px);width:100%}
/* Longhands: a padding shorthand here zeroed .pm-wrap's side gutter on phones. */
.pm-main{padding-top:clamp(20px,3vw,34px);padding-bottom:96px}
.pm-stack{display:grid;gap:clamp(14px,1.8vw,20px)}
.pm-stack>*{min-width:0}
.pm-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.pm-spacer{flex:1}`;
var CSS_TOOLBAR_THE_APP_S_ONE_PIECE_OF_CHROME = `/* The lockup is a logo, not text: the m leads the wordmark in every language. */
.pm-brand{display:inline-flex;align-items:center;gap:8px;text-decoration:none;direction:ltr;
color:var(--accent);font-weight:700;letter-spacing:-.02em;
font-size:17px;line-height:1;white-space:nowrap}
.pm-mark{height:20px;width:auto;color:var(--accent);flex:none;display:block}
.pm-word{height:15px;width:auto;color:var(--accent);flex:none;display:block;margin-top:2px}
.pm-brand-sub{color:var(--ink-3);font-weight:450}
/* The shard: the middle stroke of the logo's m, drawn from the mark's own path
   (a sprite symbol in Layout). It is the only accent shape in the product. */
svg.pm-sh{width:9px;height:11px;fill:currentColor;flex:none;overflow:visible}
/* THE RAIL. The app's one piece of chrome: a left column on a real screen, a top
   bar on a phone. The current page carries the shard at the rail's edge. */
body.app{padding-left:232px}
.pm-nav{position:fixed;inset:0 auto 0 0;width:232px;z-index:40;background:var(--glass-1);
box-shadow:1px 0 0 var(--hairline);display:flex;flex-direction:column;overflow-y:auto}
.pm-nav-inner{display:flex;flex-direction:column;gap:18px;padding:22px 14px 16px;min-height:100%}
.pm-nav .pm-brand{padding:0 10px}
.pm-tabs{display:flex;flex-direction:column;gap:1px}
.pm-grp{font-size:11.5px;font-weight:600;color:var(--ink-3);padding:14px 10px 6px}
.pm-grp:first-child{padding-top:0}
.pm-tab{position:relative;display:flex;align-items:center;gap:10px;white-space:nowrap;text-decoration:none;
color:var(--ink-2);font-size:13.5px;font-weight:500;padding:7px 10px;border-radius:8px;
transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
.pm-tab>svg:not(.pm-sh){width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;
stroke-linecap:round;stroke-linejoin:round;color:var(--ink-3);flex:none}
.pm-tab:hover{background:var(--glass-2);color:var(--ink)}
.pm-tab[aria-current="page"]>svg:not(.pm-sh){color:var(--ink)}
/* Current place. One treatment for the rail, the help sidebar and the Settings contents:
   ink label at 650, a quiet fill, and the cobalt shard at inline-start. In a sideways
   strip (phone tab bar, narrow Settings) the shard becomes a 2px cobalt underline. */
.pm-place{position:relative}
.pm-place>.pm-sh{display:none}
.pm-place[aria-current]{background:var(--glass-2);color:var(--ink);font-weight:650;box-shadow:none}
.pm-place[aria-current]>.pm-sh{display:block;position:absolute;inset-inline-start:-10px;top:50%;translate:0 -50%;color:var(--accent)}
.pm-tab .count{margin-left:auto;font-size:11px;font-weight:600;font-variant-numeric:tabular-nums;
color:#fff;background:var(--accent);border-radius:5px;padding:1px 6px;min-width:20px;text-align:center}
.pm-tab .count:empty{display:none}
.pm-nav-end{display:flex;flex-direction:column;gap:6px;margin-top:auto;padding-top:14px;
border-top:1px solid var(--hairline-2)}
.pm-nav-end select{margin:0;padding:7px 10px;font-size:13px;min-height:32px}
.pm-nav-end .btn{justify-content:flex-start}
.pm-help{position:relative}
.pm-help>summary{list-style:none;cursor:pointer;width:100%}
.pm-help>summary::-webkit-details-marker{display:none}
.pm-help[open]>summary{background:var(--glass-2)}
.pm-help-list{position:absolute;left:0;bottom:calc(100% + 6px);z-index:30;width:236px;display:grid;padding:6px;
background:var(--glass-1);border-radius:var(--r-inner);box-shadow:inset 0 0 0 1px var(--hairline),var(--shadow-2)}
.pm-help-list a,.pm-help-list button{display:block;width:100%;text-align:left;font:inherit;font-size:13px;font-weight:600;
color:var(--ink);text-decoration:none;background:transparent;border:0;box-shadow:none;border-radius:8px;padding:8px 10px;cursor:pointer;min-height:0}
.pm-help-list a:hover,.pm-help-list button:hover{background:var(--glass-2)}
.pm-help-list small{display:block;margin-top:2px;font-size:12px;font-weight:500;color:var(--ink-3)}
.pm-sample{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 18px;padding:10px 14px;
border-radius:var(--r-inner);background:var(--accent-wash);box-shadow:inset 0 0 0 1px var(--accent-soft);font-size:13.5px;color:var(--ink-2)}
.pm-sample b{color:var(--accent-ink)}
.pm-sample button{margin-left:auto}
@media (max-width:900px){
body.app{padding-left:0}
.pm-nav{position:sticky;inset:auto;top:0;width:auto;height:auto;flex-direction:row;overflow:visible;
box-shadow:0 1px 0 var(--hairline)}
.pm-nav-inner{flex-direction:row;align-items:center;gap:10px;padding:10px 16px;min-height:0;flex-wrap:wrap;
flex:1 1 auto;min-width:0;max-width:100%}
.pm-nav .pm-brand{padding:0}
.pm-tabs{flex-direction:row;order:3;width:100%;min-width:0;overflow-x:auto;scrollbar-width:none;
-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
.pm-tabs::-webkit-scrollbar{display:none}
.pm-grp{display:none}
.pm-tabs .pm-place[aria-current]{background:none;border-radius:0;box-shadow:inset 0 -2px 0 var(--accent)}
.pm-tabs .pm-place[aria-current]>.pm-sh{display:none}
.pm-nav-end{flex-direction:row;margin:0 0 0 auto;padding:0;border:0}
.pm-nav-end .lbl{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.pm-nav-end select{max-width:128px}
.pm-help-list{bottom:auto;top:calc(100% + 6px);left:auto;right:0}
}`;
var CSS_PAGE_HEADER = `.pm-head{padding:clamp(10px,2vw,22px) 0 clamp(14px,2vw,24px);max-width:64ch}
.pm-eyebrow{display:block;font-size:13.5px;font-weight:600;color:var(--ink-3);margin:0 0 10px}
.pm-title{font-size:clamp(30px,4.2vw,44px);line-height:1.02;letter-spacing:-.04em;
font-weight:900;margin:0}
.pm-title .quiet{display:block;color:#767E8C;font-weight:800}
.pm-title .quiet b{color:var(--ink);font-weight:900}
.pm-title .quiet[hidden]{display:none}
.pm-nav-end .count{font-size:11px;font-weight:600;color:#fff;background:var(--accent);border-radius:5px;padding:1px 6px}
.pm-nav-end .count:empty{display:none}
.pm-lede{margin:12px 0 0;color:var(--ink-2);font-size:clamp(15px,1.5vw,17px);max-width:62ch;
line-height:1.5}`;
var CSS_SURFACES = `.pm-panel,.card{
background:var(--glass-1);
border-radius:var(--r-panel);padding:clamp(18px,2.2vw,24px);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);
transition:box-shadow var(--dur) var(--ease),transform var(--dur) var(--ease)}
.card{margin:16px 0}
.pm-panel-tight{padding:15px 18px}
.pm-inset{background:var(--glass-2);border-radius:var(--r-inner);padding:14px 16px;
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;
flex-wrap:wrap;margin-bottom:14px}
.pm-hd h2{flex:1;min-width:180px}
.pm-sub{margin:5px 0 0;color:var(--ink-3);font-size:13.5px;max-width:70ch}
.pm-rule{height:1px;background:var(--hairline);border:0;margin:16px 0}`;
var CSS_CONTROLS = `input,textarea,select,button{font:inherit;font-family:inherit;letter-spacing:inherit}
input,textarea,select{
width:100%;margin:6px 0;padding:8px 12px;font-size:14px;border-radius:var(--r-control);
color:var(--ink);background:var(--field-bg);
border:1px solid var(--hairline-strong);box-shadow:inset 0 1px 1px rgba(16,18,24,.03);
transition:border-color var(--dur-fast) var(--ease),box-shadow var(--dur-fast) var(--ease)}
input::placeholder,textarea::placeholder{color:var(--ink-3)}
input:focus-visible,textarea:focus-visible,select:focus-visible{
outline:none;border-color:var(--accent);
box-shadow:0 0 0 3px var(--accent-wash),inset 0 1px 1px rgba(16,18,24,.03)}
input,select{min-height:var(--ctl-h)}
input[type=checkbox],input[type=radio]{width:auto;min-height:0;accent-color:var(--accent)}
/* In a row the row's gap spaces the controls; a stray field margin would knock
   them off the shared baseline. */
.pm-row>:is(input,select){margin:0}
input[type=color]{padding:2px}
textarea{min-height:76px;resize:vertical;line-height:1.5}
/* A label always sits above its field, never beside it: side-by-side and stacked
   labels in one row gave ragged baselines. */
label{display:block;font-weight:540;font-size:12.5px;color:var(--ink-2);letter-spacing:0}
button,.btn{
display:inline-flex;align-items:center;justify-content:center;gap:6px;
width:auto;margin:0;padding:8px 15px;border:0;cursor:pointer;text-decoration:none;
border-radius:var(--r-control);font-size:13px;font-weight:560;letter-spacing:-.006em;
background:var(--glass-1);color:var(--ink);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-strong),0 1px 2px rgba(16,18,24,.06);
transition:transform var(--dur-fast) var(--ease),box-shadow var(--dur-fast) var(--ease),
background var(--dur-fast) var(--ease),opacity var(--dur-fast) var(--ease)}
.btn{min-height:var(--ctl-h)}
button:hover,.btn:hover{background:var(--glass-2);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-strong),0 3px 10px -3px rgba(16,18,24,.16)}
button:active,.btn:active{transform:scale(.985)}
button:focus-visible,.btn:focus-visible,a:focus-visible{
outline:2px solid var(--accent);outline-offset:2px}
button[disabled],.btn[disabled]{opacity:.42;cursor:not-allowed;transform:none}
.btn-accent{background:var(--accent);color:var(--accent-on);
box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 1px 2px rgba(0,0,0,.12)}
.btn-accent:hover{background:var(--accent-hover);
box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 6px 14px -8px rgba(11,13,18,.35)}
.btn-accent:active{background:var(--accent-press)}
.btn-solid{background:var(--navy);color:#fff;
box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 1px 2px rgba(0,0,0,.2)}
.btn-solid:hover{background:var(--navy-soft)}
.btn-danger{background:transparent;color:var(--bad);
box-shadow:inset 0 0 0 1px var(--bad-wash)}
.btn-danger:hover{background:var(--bad-wash);box-shadow:inset 0 0 0 1px var(--bad)}
.btn-quiet{background:transparent;box-shadow:none;color:var(--ink-2)}
.btn-quiet:hover{background:var(--hover-bg);box-shadow:none;color:var(--ink)}
/* One button shape: every size takes the 10px control radius. Pills are for
   chips and status only. */
.btn-sm{padding:5px 10px;min-height:32px;font-size:12.5px;border-radius:var(--r-control)}
.btn-lg{padding:12px 20px;font-size:15px;min-height:48px;border-radius:var(--r-control)}
@media (pointer:coarse){.btn,.btn-sm,input,select{min-height:44px}
input[type=checkbox],input[type=radio]{min-height:0}}`;
var CSS_STATUS = `.pill{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:var(--r-chip);
font-size:11.5px;font-weight:600;letter-spacing:.01em;white-space:nowrap;
font-family:var(--font-mono);font-variant-numeric:tabular-nums;
background:var(--hover-bg);color:var(--ink-2);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pill::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
.pill-ok{background:var(--ok-wash);color:var(--ok);box-shadow:inset 0 0 0 1px var(--ok-wash)}
.pill-warn{background:var(--warn-wash);color:var(--warn);box-shadow:inset 0 0 0 1px var(--warn-wash)}
.pill-bad{background:var(--bad-wash);color:var(--bad);font-weight:700;box-shadow:inset 0 0 0 1px var(--bad-wash)}
.pill-accent{background:var(--accent-wash);color:var(--accent-ink);box-shadow:inset 0 0 0 1px var(--accent-wash)}
/* A post's four steps -- draft, in review, scheduled, live -- as four shards, all
   present, the current one struck. Pending is an outline, done is pale cobalt,
   and the current step carries the colour of what it needs: ink for a draft,
   amber when a person must act, cobalt when it is queued, black when it is live. */
.pm-steps{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--ink-2);white-space:nowrap}
.pm-steps>span{display:inline-flex;gap:2px}
.pm-steps svg{width:10px;height:12px;overflow:visible;fill:none;stroke:var(--step-todo);stroke-width:1.2px}
.pm-steps[data-at="2"] svg:nth-child(1),.pm-steps[data-at="3"] svg:nth-child(-n+2),
.pm-steps[data-at="4"] svg:nth-child(-n+3){fill:var(--step-done);stroke:var(--step-done)}
.pm-steps[data-at="1"] svg:nth-child(1){stroke:var(--ink-2);stroke-width:1.7px}
.pm-steps[data-at="2"] svg:nth-child(2){fill:var(--warn);stroke:var(--warn)}
.pm-steps[data-at="3"] svg:nth-child(3){fill:var(--accent);stroke:var(--accent)}
.pm-steps[data-at="4"] svg:nth-child(4){fill:var(--ink);stroke:var(--ink)}`;
var CSS_DATA = `.pm-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
/* On phones a wide table becomes a stack of small cards: the first cell is the
   row's title, every other cell a label and its value (labels come from the
   header, see pmCardLabels). */
@media (max-width:640px){
table.pm-tbl.cards thead{display:none}
table.pm-tbl.cards,table.pm-tbl.cards tbody,table.pm-tbl.cards tr{display:block;width:100%}
table.pm-tbl.cards tr{padding:12px 2px;border-bottom:1px solid var(--hairline-2)}
table.pm-tbl.cards td{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:3px 0;border:0;text-align:right}
table.pm-tbl.cards td::before{content:attr(data-label);color:var(--ink-3);font-weight:600;font-size:12.5px;text-align:left;flex:none}
table.pm-tbl.cards td:first-child{display:block;text-align:left;padding-bottom:6px}
table.pm-tbl.cards td:first-child::before,table.pm-tbl.cards td[colspan]::before{content:none}
table.pm-tbl.cards td:empty{display:none}
}
table.pm-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
table.pm-tbl th{text-align:left;padding:8px 10px;color:var(--ink-3);
font-size:12.5px;font-weight:600;
border-bottom:1px solid var(--hairline-strong);white-space:nowrap}
table.pm-tbl td{padding:11px 10px;border-bottom:1px solid var(--hairline-2);
color:var(--ink);vertical-align:top}
table.pm-tbl tr:last-child td{border-bottom:0}
table.pm-tbl td.num,table.pm-tbl th.num{text-align:right;font-family:var(--font-mono);
font-variant-numeric:tabular-nums}
.pm-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(146px,1fr));gap:10px}
.pm-stat{background:var(--glass-2);border-radius:var(--r-inner);padding:13px 15px;
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-stat .k{display:block;font-size:12.5px;font-weight:600;
color:var(--ink-3)}
.pm-stat .v{display:block;font-size:clamp(21px,2.4vw,28px);font-weight:700;
letter-spacing:-.02em;margin-top:6px;color:var(--ink);font-variant-numeric:tabular-nums}
.pm-stat.lead .v{color:var(--accent-ink)}
.pm-stat .d{display:block;font-size:12px;color:var(--ink-3);margin-top:3px}
.pm-empty{padding:26px 18px;text-align:center;color:var(--ink-3);font-size:14px;
background:var(--glass-2);border-radius:var(--r-inner);
box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-empty strong{display:block;color:var(--ink);font-weight:600;font-size:15px;margin-bottom:4px;
letter-spacing:-.012em}
.pm-note{font-size:12.5px;color:var(--ink-3);margin:8px 0 0}
.pm-item{padding:13px 0;border-top:1px solid var(--hairline-2)}
.pm-item:first-child{border-top:0}
.muted{color:var(--ink-3)}
.pm-meta{font-size:12px;color:var(--ink-3);font-family:var(--font-mono);font-variant-numeric:tabular-nums;letter-spacing:0}`;
var CSS_COMPOSITION = `
/* A solid raised feature surface. This is what the .st-hero / .db-hero linear-gradient
   blocks became: depth is the same hairline + inset highlight + ambient shadow the panels
   use, never a gradient, so a "hero" is just a panel with more presence. */
.pm-feature{position:relative;background:var(--glass-1);border-radius:var(--r-panel);
padding:clamp(22px,3vw,32px);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-2)}
.pm-feature.accent-top{border-top:2px solid var(--accent)}
.pm-feature-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,.85fr);
gap:clamp(20px,3vw,40px);align-items:center}
@media (max-width:720px){.pm-feature-grid{grid-template-columns:1fr}}

/* THE LEAD FIGURE. One number dominates a proof screen: mono, tabular, huge, and the one
   place the accent ink is spent on a value rather than an action. Everything else on the
   screen is sized to defer to it. */
.pm-figure{display:flex;flex-direction:column}
.pm-figure .lbl{font-size:13px;font-weight:600;color:var(--ink-3)}
.pm-figure .val{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-size:clamp(44px,6.6vw,74px);line-height:.94;letter-spacing:-.04em;font-weight:680;
color:var(--accent-ink);margin-top:10px}
.pm-figure .sub{font-size:13.5px;color:var(--ink-3);margin-top:10px;max-width:34ch}

/* A proportional value bar \u2014 money out against money in, two real figures made visible.
   The gain is money earned, so it is green; the base spend is quiet ink. Solid fills. */
.pm-bar{display:flex;height:13px;border-radius:var(--r-chip);overflow:hidden;
background:var(--hover-bg);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-bar i{display:block;height:100%}
.pm-bar .base{background:var(--ink-3)}
.pm-bar .gain{background:var(--ok)}
.pm-bar-key{display:flex;gap:18px;margin-top:11px;font-size:12px;color:var(--ink-3);flex-wrap:wrap}
.pm-bar-key span{display:inline-flex;align-items:center;gap:6px}
.pm-bar-key b{font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-weight:600;color:var(--ink-2)}
.pm-bar-key .dot{width:9px;height:9px;border-radius:3px;flex:none}
.pm-bar-key .dot.base{background:var(--ink-3)}
.pm-bar-key .dot.gain{background:var(--ok)}
.pm-bar-key .k-gain b{color:var(--ok)}

/* Approval progress as a real signal, not a sentence: one pip per required sign-off,
   filled gold as they land. The text stays (it survives greyscale and a screen reader);
   the pips make "1 of 2" legible at a glance. Gold is the needs-you state, so an
   unfinished row reads as still waiting on a person. */
.pm-prog{display:flex;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}
.pm-pips{display:inline-flex;gap:4px}
.pm-pip{width:17px;height:8px;border-radius:4px;background:var(--hover-bg);
box-shadow:inset 0 0 0 1px var(--hairline-strong)}
.pm-pip.on{background:var(--accent);box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.pm-prog-txt{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-size:12px;font-weight:600;color:var(--warn)}
.pm-prog-txt .who{color:var(--ink-3);font-weight:510}

/* Table emphasis, shared so every data table inherits it. The winner is marked by an
   accent RULE and wash (form first, colour second); a money-losing row shows its figures
   in the bad ink. A quiet row hover makes a long table feel like something you scan. */
table.pm-tbl tbody tr{transition:background var(--dur-fast) var(--ease)}
table.pm-tbl tbody tr:hover td{background:var(--hover-bg)}
table.pm-tbl tr.best td,table.pm-tbl tr.best:hover td{background:var(--accent-wash)}
table.pm-tbl tr.loss td.num{color:var(--bad)}

/* THE TREND. A hand-drawn instrument, not a dashboard-template chart: a faint hairline
   grid, the revenue line carrying a whisper-thin accent-wash area, the spend line a
   quiet ink hairline beneath it, and exactly ONE emphasised point \u2014 the latest revenue \u2014
   a small rounded-rect in the gold accent (a squircle, never a circle). Axis labels are
   mono/tabular so the trend reads as a readout. The whole thing is monochrome-plus-one
   like the rest of the system, and calm \u2014 it is proof, not decoration. */
.pm-spark{position:relative;width:100%}
.pm-spark svg{display:block;width:100%;height:auto;overflow:visible}
.pm-spark .grid{stroke:var(--hairline-2);stroke-width:1}
.pm-spark .axis{stroke:var(--hairline);stroke-width:1}
.pm-spark .rev-area{fill:var(--accent-wash);stroke:none}
.pm-spark .rev-line{fill:none;stroke:var(--accent);stroke-width:2;
stroke-linejoin:round;stroke-linecap:round}
.pm-spark .spend-line{fill:none;stroke:var(--ink-3);stroke-width:1.5;
stroke-linejoin:round;stroke-linecap:round;stroke-dasharray:3 3}
.pm-spark .tip{fill:var(--accent)}
.pm-spark text{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-size:11px;fill:var(--ink-3)}
.pm-spark .tick{fill:var(--ink-3)}
.pm-spark-key{display:flex;gap:18px;margin-top:12px;font-size:12px;color:var(--ink-3);flex-wrap:wrap}
.pm-spark-key span{display:inline-flex;align-items:center;gap:6px}
.pm-spark-key b{font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-weight:600;color:var(--ink-2)}
.pm-spark-key .dot{width:9px;height:9px;border-radius:3px;flex:none}
.pm-spark-key .dot.rev{background:var(--accent)}
.pm-spark-key .dot.spend{background:var(--ink-3)}
.pm-spark-key .k-rev b{color:var(--accent-ink)}

/* A USAGE METER \u2014 "used X of Y", one fill against a cap. Kin to .pm-bar but a
   different job: .pm-bar shows two real figures side by side (spend vs gain), this
   shows consumption of a single allowance and changes COLOUR as it fills \u2014 quiet
   accent normally, warn as it nears the cap, bad once it is spent. The state is also
   doubled in FORM (the caller adds a "near limit" / "at limit" word) so \u226580% survives
   greyscale and colour-blindness. An UNLIMITED allowance draws no bar at all \u2014 there
   is no wall to show, so rendering one would be a lie. The counts are mono/tabular,
   because a usage figure is data (numbers-are-the-brand). */
.pm-usage{display:grid;gap:13px}
.pm-usage-row .lbl{display:flex;align-items:baseline;justify-content:space-between;gap:10px;
font-size:13px;color:var(--ink-2)}
.pm-usage-row .lbl .name{display:inline-flex;align-items:center;gap:7px;min-width:0}
.pm-usage-row .lbl b{font-family:var(--font-mono);font-variant-numeric:tabular-nums;
font-weight:600;color:var(--ink);white-space:nowrap}
.pm-usage-row .lbl .inf{color:var(--ink-3);font-weight:510}
.pm-meter{display:block;height:8px;border-radius:var(--r-chip);overflow:hidden;margin-top:6px;
background:var(--hover-bg);box-shadow:inset 0 0 0 1px var(--hairline-2)}
.pm-meter i{display:block;height:100%;background:var(--accent);border-radius:var(--r-chip)}
.pm-meter.near i{background:var(--warn)}
.pm-meter.full i{background:var(--bad)}

/* A STATUS BANNER \u2014 a full-width notice for a state the reader must act on (a failed
   payment, a scheduled cancellation). A WASH with a hairline, never a saturated fill,
   and the state is carried by a leading GLYPH as well as the colour, so it reads in
   greyscale. warn = attention; bad = act now. */
.pm-banner{display:flex;gap:11px;align-items:flex-start;border-radius:var(--r-card);
padding:13px 15px;font-size:13.5px;line-height:1.5;color:var(--ink-2)}
.pm-banner::before{font-family:var(--font-mono);font-weight:700;line-height:1.45;flex:none}
.pm-banner b{color:var(--ink);font-weight:620}
.pm-banner.warn{background:var(--warn-wash);box-shadow:inset 0 0 0 1px var(--warn)}
.pm-banner.warn::before{content:"\u25D4";color:var(--warn)}
.pm-banner.bad{background:var(--bad-wash);box-shadow:inset 0 0 0 1px var(--bad)}
.pm-banner.bad::before{content:"\u26A0";color:var(--bad)}
`;
var CSS_DISCLOSURE = `.pm-clamp{position:relative}
.pm-clamp-body{font-size:15px;line-height:1.55;white-space:pre-wrap;word-break:break-word;
max-height:7.5em;overflow:hidden;
-webkit-mask-image:linear-gradient(180deg,#000 74%,transparent);
mask-image:linear-gradient(180deg,#000 74%,transparent)}
.pm-clamp[data-expanded] .pm-clamp-body{-webkit-mask-image:none;mask-image:none}
/* A textarea is an EDITOR, not a read-only body: it keeps its own scrollbar and its
   drag handle, so the toggle moves its height rather than masking it away. */
.pm-clamp textarea[data-clamp-body]{transition:none}
.pm-clamp-btn{margin-top:7px}
.pm-clamp-btn[hidden]{display:none}
.pm-clamp-btn::after{content:"\u2304";font-size:12px;line-height:1}
.pm-clamp[data-expanded] .pm-clamp-btn::after{content:"\u2303"}`;
var CSS_SECTIONS = `.pm-sec{margin-top:clamp(24px,3.2vw,38px);scroll-margin-top:80px}
.pm-sec:first-of-type{margin-top:4px}
.pm-sec-hd{margin:0 0 10px;padding:0 4px}
.pm-sec-hd h2{font-size:15px;font-weight:700;color:var(--ink);line-height:1.3}
.pm-sec-hd p{margin:5px 0 0;font-size:13px;color:var(--ink-3);max-width:74ch}
.pm-sec>.card:first-of-type{margin-top:0}
.pm-secnav{display:flex;gap:6px;flex-wrap:wrap;margin:20px 0 0}
.pm-secnav a{display:inline-flex;align-items:center;text-decoration:none;
font-size:12.5px;font-weight:540;color:var(--ink-2);background:var(--glass-2);
border-radius:var(--r-chip);padding:5px 11px;
box-shadow:inset 0 0 0 1px var(--hairline-2);
transition:background var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease)}
.pm-secnav a:hover{color:var(--ink);background:var(--hover-bg)}
.pm-secnav a.danger{color:var(--bad)}
/* The one section that must never be fired by accident: pushed away from the rest,
   ruled off, and labelled in the bad colour. */
.pm-sec-danger{margin-top:clamp(40px,5.4vw,72px);padding-top:clamp(20px,2.6vw,28px);
border-top:1px solid var(--hairline)}
.pm-sec-danger .pm-sec-hd h2{color:var(--bad)}`;
var CSS_SKELETON = `.pm-skel{animation:pm-breathe 1.9s var(--ease) infinite}
@keyframes pm-breathe{0%,100%{opacity:.6}50%{opacity:.3}}
.pm-skel-row{padding:14px 0;border-top:1px solid var(--hairline-2)}
.pm-skel-row:first-child{border-top:0}
.pm-skel-line{display:block;height:11px;border-radius:6px;background:var(--hairline);margin:0 0 9px}
.pm-skel-line:last-child{margin-bottom:0}
.pm-skel-row .pm-skel-line:nth-child(1){width:34%;height:9px}
.pm-skel-row .pm-skel-line:nth-child(2){width:100%}
.pm-skel-row .pm-skel-line:nth-child(3){width:68%}
tr.pm-skel td{padding:13px 10px;border-bottom:1px solid var(--hairline-2)}
.pm-auth-h{font-size:clamp(20px,2.2vw,24px);line-height:1.2;letter-spacing:-.02em;margin:0 0 6px}
.pm-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap;border:0}`;
var CSS_A11Y = `.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.sr-only-focusable:focus,.sr-only-focusable:focus-visible{position:fixed;width:auto;height:auto;
padding:9px 14px;margin:0;overflow:visible;clip:auto;clip-path:none;white-space:normal}
.pm-skip{top:10px;inset-inline-start:12px;z-index:100;background:var(--accent);color:var(--accent-on);
font-size:13px;font-weight:600;border-radius:var(--r-control);text-decoration:none;
box-shadow:var(--spec),var(--shadow-2)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`;
var CSS_MARKETING_SURFACES_KEYNOTE_BIG_TYPE_FEW_COLOURS_LOTS_OF_NOTHING = `body.wide{background:var(--ground);background-image:none}
body.wide .pm-main{padding:0}
.mk-band{padding:clamp(60px,9vw,124px) 0}
.mk-band.tint{background:var(--glass-2);box-shadow:inset 0 1px 0 var(--hairline-2),inset 0 -1px 0 var(--hairline-2)}
.mk-band.paper{background:var(--glass-1)}
.mk-band.ink{background:var(--navy-deep);color:#fff}
.mk-band.ink h2,.mk-band.ink .mk-h2{color:#fff}
.mk-band.ink .mk-lede,.mk-band.ink .mk-sub{color:#A7B0BE}
.mk-display{font-size:clamp(42px,6.8vw,76px);line-height:.98;letter-spacing:-.04em;
font-weight:700;margin:0 0 22px;text-wrap:balance}
.mk-h2{font-size:clamp(26px,3.9vw,40px);line-height:1.05;letter-spacing:-.032em;
font-weight:700;margin:0 0 14px;text-wrap:balance}
.mk-lede{font-size:clamp(16px,1.9vw,20px);color:var(--ink-2);max-width:56ch;margin:0;line-height:1.5}
.mk-sub{font-size:clamp(17px,2vw,21px);color:var(--ink-2);max-width:44ch;margin:0 0 30px;line-height:1.45}
.mk-grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(248px,1fr));gap:16px;margin-top:38px}
.mk-nav{position:sticky;top:0;z-index:30;background:var(--nav-bg);
-webkit-backdrop-filter:var(--blur);backdrop-filter:var(--blur);
box-shadow:0 1px 0 var(--hairline)}
.mk-nav .pm-wrap{display:flex;align-items:center;justify-content:space-between;gap:14px;
padding-top:13px;padding-bottom:13px}
@media (max-width:820px){
.pm-nav-inner{flex-wrap:wrap}
.pm-tabs{order:3;width:100%;margin-left:0}
}`;
var CSS_FOOTER = `.pm-foot{border-top:1px solid var(--hairline);background:var(--glass-2)}
.pm-foot .pm-wrap{padding:clamp(28px,4vw,44px) clamp(16px,3.2vw,32px)}
.pm-foot-top{display:flex;justify-content:space-between;gap:28px;flex-wrap:wrap}
.pm-foot-brand{display:flex;flex-direction:column;gap:8px;max-width:34ch}
.pm-foot-brand .b{display:inline-flex;align-items:center;gap:10px;font-weight:640;
letter-spacing:-.02em;color:var(--ink);font-size:15px}
.pm-foot-brand small{color:var(--ink-3);font-size:12.5px}
.pm-foot-nav{display:flex;gap:clamp(28px,5vw,64px);flex-wrap:wrap}
.pm-foot-col{display:grid;gap:9px;align-content:start}
.pm-foot-col .h{font-size:12.5px;font-weight:650;
color:var(--ink-3)}
.pm-foot-col a{color:var(--ink-2);text-decoration:none;font-size:13.5px}
.pm-foot-col a:hover{color:var(--ink)}
.pm-foot-col span{color:var(--ink-2);font-size:13.5px}
.pm-foot-btm{margin-top:clamp(22px,3vw,32px);padding-top:16px;border-top:1px solid var(--hairline-2);
display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;color:var(--ink-3);font-size:12.5px}
.pm-foot.compact .pm-wrap{padding:18px clamp(16px,3.2vw,32px)}
.pm-foot.compact .pm-foot-btm{margin-top:0;padding-top:0;border-top:0;align-items:center}
.pm-foot-links{display:flex;gap:16px;flex-wrap:wrap}
.pm-foot-links a{color:var(--ink-3);text-decoration:none}
.pm-foot-links a:hover{color:var(--ink-2)}
/* --- PUSH Holding endorsement ---
   Last thing on the page and quieter than the legal line above it: the group
   endorses the product, it does not compete with it. */
.pm-endorse{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;
padding:18px 0 4px;margin-top:14px;border-top:1px solid var(--hairline-2);
font-size:12px;color:var(--ink-3);letter-spacing:.01em;text-align:center}
.pm-endorse strong{color:var(--ink-2);font-weight:580}
.pm-endorse a{display:inline-flex;align-items:center;opacity:.75;
transition:opacity var(--dur) var(--ease)}
.pm-endorse a:hover{opacity:1}
.pm-endorse img{width:90px;height:auto;display:block}
.pm-endorse .svc{color:var(--ink-3)}
/* One mark, two polarities: a single-colour logo needs the opposite of the
   ground it sits on, so it follows the theme (the same rules as the tokens). */
.pm-endorse .ph-dark{display:none}
.pm-endorse .ph-light{display:block}
@media (prefers-color-scheme: dark){
:root:not([data-theme="light"]) .pm-endorse .ph-dark{display:block}
:root:not([data-theme="light"]) .pm-endorse .ph-light{display:none}}
:root[data-theme="dark"] .pm-endorse .ph-dark{display:block}
:root[data-theme="dark"] .pm-endorse .ph-light{display:none}`;
var CSS_CONSENT = `.pm-consent{position:fixed;left:0;right:0;bottom:0;z-index:60;
background:var(--glass-1);box-shadow:0 -1px 0 var(--hairline),var(--shadow-2);
padding:13px clamp(16px,3.2vw,32px)}
.pm-consent[hidden]{display:none}
.pm-consent-in{max-width:1120px;margin:0 auto;display:flex;gap:16px;align-items:center;
justify-content:space-between;flex-wrap:wrap}
.pm-consent p{margin:0;font-size:12.5px;color:var(--ink-2);max-width:56ch;line-height:1.5}
.pm-consent a{color:var(--accent-ink);font-weight:600;text-decoration:none}
.pm-consent .acts{display:flex;gap:8px;align-items:center;flex-shrink:0}`;
var CSS_LEGAL = `.lg{padding:clamp(32px,5vw,64px) 0 clamp(48px,7vw,88px)}
.lg .pm-wrap{max-width:800px}
.lg-draft{display:flex;gap:13px;align-items:flex-start;background:var(--warn-wash);
border-radius:var(--r-card);padding:15px 17px;margin:22px 0 4px;
box-shadow:inset 0 0 0 1px var(--warn)}
.lg-draft svg{flex:none;width:20px;height:20px;color:var(--warn);margin-top:1px}
.lg-draft p{margin:0;font-size:13.5px;color:var(--ink-2);line-height:1.55;max-width:66ch}
.lg p,.lg li{max-width:62ch}
.lg-draft b{color:var(--warn);font-weight:700}
.lg-meta{font-size:12.5px;color:var(--ink-3);margin:16px 0 0;
font-variant-numeric:tabular-nums}
.lg-doc{margin-top:32px}
.lg-doc p,.lg-doc li{max-width:60ch}
.lg-doc h2{font-size:clamp(18px,2.3vw,22px);letter-spacing:-.02em;margin:36px 0 10px}
.lg-doc h2:first-child{margin-top:0}
.lg-doc h3{font-size:15.5px;margin:22px 0 8px;color:var(--ink)}
.lg-doc p,.lg-doc li{color:var(--ink-2);font-size:15px;line-height:1.62}
.lg-doc p{margin:0 0 14px}
.lg-doc ul{margin:0 0 16px;padding-left:22px;display:grid;gap:7px}
.lg-doc a{color:var(--accent-ink)}
.lg-doc table{width:100%;border-collapse:collapse;margin:0 0 16px;font-size:14px}
.lg-doc th{text-align:left;padding:8px 10px;color:var(--ink-3);
font-size:12.5px;font-weight:600;
border-bottom:1px solid var(--hairline-strong)}
.lg-doc td{padding:9px 10px;border-bottom:1px solid var(--hairline-2);color:var(--ink-2);
vertical-align:top}
.lg-ph{font-family:var(--font-mono);font-size:.86em;background:var(--accent-wash);
color:var(--accent-ink);padding:1px 6px;border-radius:var(--r-chip);white-space:nowrap;
box-shadow:inset 0 0 0 1px var(--accent-wash)}
.lg-index{display:grid;gap:12px;margin-top:30px}
.lg-index a{display:block;text-decoration:none;color:var(--ink);
background:var(--glass-1);border-radius:var(--r-card);padding:18px 20px;
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1)}
.lg-index a strong{display:block;font-size:16px;letter-spacing:-.012em;margin-bottom:4px}
.lg-index a span{color:var(--ink-3);font-size:13.5px}`;
var CSS_HELP = `.hp{padding:clamp(28px,4.5vw,56px) 0 clamp(48px,7vw,88px)}
.hp-index{max-width:880px}
.hp-index .pm-title{margin:0}
.hp-find{display:block;max-width:420px;margin:22px 0 8px}
.hp-group{margin-top:30px}
.hp-group h2{font-size:15px;color:var(--ink-3);font-weight:650;letter-spacing:-.01em;margin:0 0 10px}
.hp-group ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.hp-group li[hidden]{display:none}
.hp-card{display:block;height:100%;padding:15px 16px;border-radius:var(--r-card);text-decoration:none;background:var(--glass-1);
box-shadow:var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-1);transition:box-shadow var(--dur-fast) var(--ease)}
.hp-card:hover{box-shadow:var(--spec),inset 0 0 0 1px var(--hairline-strong),var(--shadow-2)}
.hp-card b{display:block;font-size:15px;font-weight:600;color:var(--ink);letter-spacing:-.01em;line-height:1.3}
.hp-card span{display:block;margin-top:5px;font-size:13.5px;line-height:1.45;color:var(--ink-3)}
.hp-grid{display:grid;grid-template-columns:230px minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:start}
.hp-side{position:sticky;top:84px;font-size:13.5px}
.hp-side-h{display:block;font-weight:700;color:var(--ink);text-decoration:none;margin:4px 0 10px}
.hp-side ol{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.hp-side li a{display:block;padding:6px 10px;border-radius:var(--r-inner);color:var(--ink-2);text-decoration:none;line-height:1.35}
.hp-side li a:hover{background:var(--hover-bg);color:var(--ink)}
.hp-doc{margin-top:0;min-width:0}
.hp-doc .pm-title{margin:0 0 18px}
.hp-doc p,.hp-doc li{max-width:68ch}
.hp-doc h2{scroll-margin-top:84px}
.hp-doc ol{margin:0 0 16px;padding-left:24px;display:grid;gap:7px}
.hp-doc code{font-family:var(--font-code);font-size:.88em;background:var(--glass-2);padding:1px 5px;border-radius:6px;overflow-wrap:anywhere}
.hp-doc blockquote{margin:0 0 16px;padding:10px 16px;background:var(--accent-wash);border-radius:var(--r-inner);box-shadow:inset 0 0 0 1px var(--accent-soft)}
.hp-doc blockquote p:last-child{margin-bottom:0}
.hp-table{overflow-x:auto;margin:0 0 16px}
.hp-table table{margin:0;min-width:480px}
.hp-back{margin:0 0 12px;font-size:13.5px}
.hp-back a{text-decoration:none}
.hp-pn{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:40px;padding-top:20px;border-top:1px solid var(--hairline)}
.hp-pn a{display:block;padding:14px 16px;border-radius:var(--r-card);text-decoration:none;color:var(--ink);font-weight:600;font-size:14.5px;
box-shadow:inset 0 0 0 1px var(--hairline);background:var(--glass-1)}
.hp-pn a:hover{box-shadow:inset 0 0 0 1px var(--accent-soft)}
.hp-pn small{display:block;font-weight:500;font-size:12px;color:var(--ink-3);margin-bottom:3px}
.hp-pn .next{text-align:right}
@media (max-width:820px){
.hp-grid{grid-template-columns:1fr}
.hp-side{position:static;order:2;border-top:1px solid var(--hairline);padding-top:20px}
.hp-pn{grid-template-columns:1fr}
.hp-pn .next{text-align:left}
}`;
var CSS_MOTION_DISCIPLINE = `
/* Feedback lands on press, not release. Waiting for the click to acknowledge a
   button is the difference between an interface that feels direct and one that
   feels remote -- and it costs nothing. */
button,.btn,[role="button"],summary,.pm-tab,a.btn{
transition:transform var(--dur-fast) var(--ease-out),background-color var(--dur-fast) var(--ease),
box-shadow var(--dur-fast) var(--ease),color var(--dur-fast) var(--ease);
touch-action:manipulation}
button:active,.btn:active,[role="button"]:active,a.btn:active{transform:scale(.97)}
button:disabled:active,.btn:disabled:active{transform:none}

/* One focus ring everywhere, and only for keyboard users. */
:where(a,button,input,select,textarea,summary,[tabindex]):focus-visible{
outline:2px solid var(--accent);outline-offset:2px;border-radius:var(--r-control)}

@media (prefers-reduced-motion: reduce){
*,*::before,*::after{animation-duration:.001ms !important;animation-iteration-count:1 !important;
transition-duration:.001ms !important;scroll-behavior:auto !important}
/* Reduced motion is not "no feedback" -- keep the acknowledgement, drop the move. */
button:active,.btn:active,[role="button"]:active,a.btn:active{transform:none;background:var(--hover-bg)}
}

/* Frostier and solid rather than translucent, for anyone who asked for that. */
@media (prefers-reduced-transparency: reduce){
:root{--nav-bg:var(--ground);--blur:none}
.pm-nav,.mk-nav{background:var(--ground)}
}

/* Near-solid surfaces with a defined edge when more contrast is asked for. */
@media (prefers-contrast: more){
:root{--hairline:rgba(0,0,0,.34);--hairline-2:rgba(0,0,0,.22);--ink-3:#4A4A4E}
:root:not([data-theme="light"]){--hairline:rgba(255,255,255,.40);--hairline-2:rgba(255,255,255,.24);--ink-3:#B0B0B5}
}`;
var DARK_VARS = `--navy:#081226;
--navy-deep:#050B18;
--navy-soft:#12203D;
/* Dormant while the app is pinned light (layout.tsx). Built from the mrkd
   tokens, not a platform palette: the same cobalt lifted for a dark ground, a
   graphite ground rather than black, and navy staying navy for the AI blocks. */
--accent:#3D8BFF;
--accent-hover:#5C9DFF;
--accent-press:#2F76E0;
--accent-ink:#6EA8FF;
--accent-on:#FFFFFF;
--accent-wash:rgba(61,139,255,.16);
--accent-soft:rgba(61,139,255,.34);
--step-done:#3F6FB0;
--step-todo:#5B6475;
--ok:#3CB878;      --ok-wash:rgba(60,184,120,.15);
--warn:#E89A3C;    --warn-wash:rgba(232,154,60,.15);
--bad:#F0566B;     --bad-wash:rgba(240,86,107,.15);
--info:#3D8BFF;    --info-wash:rgba(61,139,255,.15);
--ink:#ECEEF2;
--ink-2:#A9B0BD;
--ink-3:#7A8394;
--ground:#0B0D12;
--ground-mesh:none;
--glass-1:#12161F;
--glass-2:#1A1F2B;
--glass-solid:#12161F;
--nav-bg:rgba(11,13,18,.78);
--field-bg:rgba(255,255,255,.04);
--hover-bg:rgba(255,255,255,.06);
--spec:0 0 #0000;
--hairline:rgba(255,255,255,.11);
--hairline-strong:rgba(255,255,255,.19);
--hairline-2:rgba(255,255,255,.07);
--shadow-1:0 1px 2px rgba(0,0,0,.5),0 4px 14px -8px rgba(0,0,0,.6);
--shadow-2:0 2px 8px rgba(0,0,0,.55),0 20px 44px -22px rgba(0,0,0,.7);`;
var CSS_DARK_MODE_DESIGNED_NOT_INVERTED = `@media (prefers-color-scheme: dark){
:root:not([data-theme="light"]){
${DARK_VARS}
}
@supports not (backdrop-filter: blur(1px)){
:root:not([data-theme="light"]){--glass-1:var(--glass-solid);--glass-2:var(--glass-solid);--nav-bg:var(--ground);--blur:none}
}
}
:root[data-theme="dark"]{
${DARK_VARS}
}`;
// One stack of toasts, bottom right (full width on a phone). pmToast() in UI_JS fills it.
var CSS_TOAST = `.pm-toasts{position:fixed;z-index:1000;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;
width:min(420px,calc(100vw - 32px));pointer-events:none}
.pm-toast{pointer-events:auto;display:flex;align-items:flex-start;gap:8px;padding:10px 8px 10px 14px;
background:var(--glass-solid);color:var(--ink);border:1px solid var(--hairline-strong);
border-radius:var(--r-inner);box-shadow:var(--shadow-2);font-size:14px;line-height:1.45;animation:pm-toast-in var(--dur) var(--ease-out)}
.pm-toast::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;margin-top:9px;background:var(--info)}
.pm-toast.ok::before{background:var(--ok)}
.pm-toast.bad::before{background:var(--bad)}
.pm-toast>span{flex:1;min-width:0;padding-top:3px;white-space:pre-line;overflow-wrap:anywhere}
.pm-toast-x{flex:none;min-width:32px;min-height:32px;margin:0;padding:0;border:0;border-radius:8px;background:none;box-shadow:none;
color:var(--ink-3);font-size:20px;line-height:1;cursor:pointer}
.pm-toast-x:hover{background:var(--hover-bg);box-shadow:none;color:var(--ink)}
@keyframes pm-toast-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){.pm-toast{animation:none}}`;
export var DESIGN_CSS = [
  CSS_TOKENS,
  CSS_LAYOUT,
  CSS_TOOLBAR_THE_APP_S_ONE_PIECE_OF_CHROME,
  CSS_PAGE_HEADER,
  CSS_SURFACES,
  CSS_CONTROLS,
  CSS_STATUS,
  CSS_DATA,
  CSS_COMPOSITION,
  CSS_DISCLOSURE,
  CSS_SECTIONS,
  CSS_SKELETON,
  CSS_A11Y,
  CSS_MARKETING_SURFACES_KEYNOTE_BIG_TYPE_FEW_COLOURS_LOTS_OF_NOTHING,
  CSS_FOOTER,
  CSS_CONSENT,
  CSS_LEGAL,
  CSS_HELP,
  CSS_TOAST,
  CSS_MOTION_DISCIPLINE,
  CSS_DARK_MODE_DESIGNED_NOT_INVERTED
].join("\n");
// A post's status in words. The one map: filters, pills and step labels all read it.
export var STATUS_LABEL: Record<string, string> = {
  draft: "Draft", pending_review: "In review", approved: "Approved", ready: "Ready",
  scheduled: "Scheduled", published: "Live", rejected: "Rejected", failed: "Failed"
};
export var statusLabel = (s: string) => Object.prototype.hasOwnProperty.call(STATUS_LABEL, s) ? STATUS_LABEL[s] : String(s ?? "");
export var UI_JS = `
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
async function logout(){ await fetch('/auth/logout',{method:'POST'}); location.href='/'; }
// --- Toasts -------------------------------------------------------------------
// Errors and notices, instead of the browser's native alert box: it looks cheap and some
// in-app browsers block it. kind 'ok' or 'info' is a notice; anything else is an
// error and is announced at once (role=alert). The message is set as textContent,
// never as HTML. Hides itself after about 5s (longer for long text); hover or
// focus holds it, and the x closes it.
function pmToast(msg,kind){
  var text=String(msg==null?'':msg); if(!text||!document.body) return;
  var bad=kind!=='ok'&&kind!=='info';
  // A failure always says what to do next. Bare fallbacks ('error', 'Could not save')
  // get a plain next step; a server reason (a full sentence) is shown as it is.
  if(bad&&/^error$/i.test(text)) text='Something went wrong. Try again in a moment.';
  else if(bad&&/^could not [^.!?]*$/i.test(text)) text=text.charAt(0).toUpperCase()+text.slice(1)+'. Try again in a moment.';
  var box=document.getElementById('pmToasts');
  if(!box){ box=document.createElement('div'); box.id='pmToasts'; box.className='pm-toasts'; box.setAttribute('aria-live','polite'); document.body.appendChild(box); }
  while(box.children.length>=3) box.removeChild(box.firstChild);
  var t=document.createElement('div'); t.className='pm-toast'+(bad?' bad':kind==='ok'?' ok':'');
  t.setAttribute('role',bad?'alert':'status');
  var p=document.createElement('span'); p.textContent=text; t.appendChild(p);
  var x=document.createElement('button'); x.type='button'; x.className='pm-toast-x'; x.setAttribute('aria-label','Dismiss'); x.textContent=String.fromCharCode(215);
  var timer=0;
  function gone(){ clearTimeout(timer); if(t.parentNode) t.parentNode.removeChild(t); }
  function arm(){ clearTimeout(timer); timer=setTimeout(gone,Math.min(12000,5000+text.length*30)); }
  x.addEventListener('click',gone); t.appendChild(x);
  t.addEventListener('mouseenter',function(){ clearTimeout(timer); }); t.addEventListener('mouseleave',arm);
  t.addEventListener('focusin',function(){ clearTimeout(timer); }); t.addEventListener('focusout',arm);
  box.appendChild(t); arm();
}
window.pmToast=pmToast;
// Toolbar counts. Painted by textContent, never innerHTML, and only where the
// toolbar actually rendered the badge \u2014 so any page carrying <TopNav> gets live
// counts without repeating the two fetches in its own script.
async function loadQueueCount(){
  var el=document.getElementById('navQueueCount'); if(!el) return;
  try{ var r=await fetch('/api/studio/queue'); if(!r.ok) return;
    var d=await r.json(); var n=(d.items&&d.items.length)||0;
    el.textContent=n?String(n):''; }catch(e){}
}
async function loadNotifCount(){
  var el=document.getElementById('navNotifCount'); if(!el) return;
  try{ var r=await fetch('/api/notifications/count'); if(!r.ok) return;
    var d=await r.json(); el.textContent=d.unread?String(d.unread):''; }catch(e){}
}
// Display names for platform slugs; a slug is data, not a label. Own keys only, so
// a slug like "constructor" can never reach Object.prototype.
var PM_PLAT={telegram:'Telegram',bluesky:'Bluesky',mastodon:'Mastodon',discord:'Discord',instagram:'Instagram',
  linkedin:'LinkedIn',facebook:'Facebook',tiktok:'TikTok',x:'X',threads:'Threads',slack:'Slack',whatsapp:'WhatsApp'};
function pmPlat(p){ return Object.prototype.hasOwnProperty.call(PM_PLAT,p)?PM_PLAT[p]:String(p==null?'':p); }
// Money, one way everywhere: whole dollars with separators, cents only under $100,
// so "$1,820" and "$15.50" but never "$1820.00" beside "$2,480".
// In the account's reporting currency (the pm-currency meta the server writes).
var pmCurrency='USD';
try{ var pmCurMeta=document.querySelector('meta[name="pm-currency"]'); if(pmCurMeta&&pmCurMeta.content) pmCurrency=pmCurMeta.content; }catch(e){}
function pmMoney(c){ var d=(Number(c)||0)/100, a=Math.abs(d), cents=a<100&&Math.round(a*100)%100!==0;
  try{ return new Intl.NumberFormat('en-US',{style:'currency',currency:pmCurrency,currencyDisplay:'narrowSymbol',
    minimumFractionDigits:cents?2:0,maximumFractionDigits:cents?2:0}).format(d); }
  catch(e){ return (d<0?'-':'')+a.toLocaleString('en-US',{maximumFractionDigits:cents?2:0})+' '+pmCurrency; } }
// The currency said as words, for sentences: "US dollar", "Egyptian pound".
function pmCurrencyName(){ try{ var n=new Intl.DisplayNames(['en'],{type:'currency'}).of(pmCurrency)||pmCurrency;
  return n.replace(/(^|\\s)([A-Z][a-z]+)$/,function(m,sp,w){ return sp+w.toLowerCase(); }); }catch(e){ return pmCurrency; } }
// Form labels that name the currency carry data-cur; they read the same code.
try{ document.addEventListener('DOMContentLoaded',function(){ document.querySelectorAll('[data-cur]').forEach(function(e){ e.textContent=pmCurrency; }); }); }catch(e){}
// --- A post's steps, as four shards ------------------------------------------
// draft 1, waiting on a person 2, queued to go 3, live 4. Failed and rejected are
// not a step on the way to live, so they keep their pill. The label is plain words:
// the shards are learnable, but nobody should have to learn them to read a row.
var PM_STATUS=${JSON.stringify(STATUS_LABEL)};
function pmStatus(s){ return Object.prototype.hasOwnProperty.call(PM_STATUS,s)?PM_STATUS[s]:String(s==null?'':s); }
var PM_STEP={draft:[1,pmStatus('draft')],pending_review:[2,pmStatus('pending_review')],approved:[3,pmStatus('approved')],ready:[3,pmStatus('ready')],
  scheduled:[3,pmStatus('scheduled')],published:[4,pmStatus('published')]};
// bare: shards only, for tight places like a calendar chip; the word moves to the
// accessible name so it is still read out.
function pmSteps(status,bare){
  var s=PM_STEP[status];
  if(!s){
    var bad=status==='failed'||status==='rejected';
    return '<span class="pill '+(bad?'pill-bad':'')+'">'+esc(pmStatus(status))+'</span>';
  }
  var sh='<svg><use href="#pm-sh"/></svg>';
  if(bare) return '<span class="pm-steps" data-at="'+s[0]+'" role="img" aria-label="'+s[1]+'"><span>'+sh+sh+sh+sh+'</span></span>';
  return '<span class="pm-steps" data-at="'+s[0]+'"><span aria-hidden="true">'+sh+sh+sh+sh+'</span>'+s[1]+'</span>';
}
// The Audit tab is admin+. It is revealed HERE, by the module that renders the
// toolbar, rather than by each page's own loadRole() \u2014 otherwise the tab would
// appear on the studio and vanish on every other page, which is what happened when
// the toolbar moved out of AppShell. Same mechanism as everywhere else: read
// /api/account, reveal by id. The API is the real control; this only avoids
// offering a link that would 403.
async function loadNavRole(){
  var el=document.getElementById('navAudit'); if(!el) return;
  try{ var r=await fetch('/api/account'); if(!r.ok) return;
    var a=await r.json();
    if(!pmAccountId) pmAccountId=a.accountId||null;
    el.style.display=(['admin','owner'].indexOf(a.role)>=0)?'':'none';
    fillAccountSwitcher(a); pmSampleBar(a); pmVerifyBar(a); }catch(e){}
}
// --- Sample workspace -------------------------------------------------------
// A separate, read-only account per person (src/demo/sample.ts). Inside it, one
// bar on every page says so and leads back; nothing in it passes for a result.
// A wa.me link that opens WhatsApp with the message filled in (the sender picks who).
function pmWhatsApp(text){ return 'https://wa.me/?text='+encodeURIComponent(String(text||'')); }
async function pmOpenSample(el){
  if(el) el.disabled=true;
  try{
    var r=await fetch('/auth/sample',{method:'POST'});
    if(r.ok){ location.assign('/app'); return; }
    // The server says why (still being built, too many tries); pass it on.
    var j=await r.json().catch(function(){ return {}; });
    pmToast(j.error||'Could not open the sample workspace.');
  }catch(e){ pmToast('Could not reach mrkd to open the sample workspace. Check your connection and try again.'); }
  if(el) el.disabled=false;
}
// The Help menu closes like any menu: outside click, or Escape back to its button.
document.addEventListener('click',function(e){
  document.querySelectorAll('details.pm-help[open]').forEach(function(d){ if(!d.contains(e.target)) d.open=false; });
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape') return;
  document.querySelectorAll('details.pm-help[open]').forEach(function(d){ d.open=false; var s=d.querySelector('summary'); if(s) s.focus(); });
});
// A <label> followed by its control but without for= names nothing for a screen
// reader. Tie each one to the control right after it (or inside it), once, here.
function pmTieLabels(root){
  var n=0, d=root||document;
  if(!d||typeof d.querySelectorAll!=='function') return;
  d.querySelectorAll('label:not([for])').forEach(function(l){
    if(l.querySelector('input,select,textarea')) return;
    var c=l.nextElementSibling;
    if(!c||!/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName)) return;
    if(!c.id) c.id='pmf'+(++n)+'_'+Math.random().toString(36).slice(2,7);
    l.setAttribute('for',c.id);
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ pmTieLabels(); }); else pmTieLabels();
// Give each cell of a card-style table the label of its column, now and after
// every re-render (the tables are filled by fetches).
function pmCardLabels(t){
  var hs=[].map.call(t.querySelectorAll('thead th'),function(h){ return h.textContent.trim(); });
  t.querySelectorAll('tbody tr').forEach(function(tr){ [].forEach.call(tr.children,function(td,i){ if(hs[i]&&!td.hasAttribute('data-label')) td.setAttribute('data-label',hs[i]); }); });
}
function pmCardTables(){
  if(typeof document.querySelectorAll!=='function'||typeof MutationObserver==='undefined') return;
  document.querySelectorAll('table.pm-tbl.cards').forEach(function(t){
    pmCardLabels(t); new MutationObserver(function(){ pmCardLabels(t); }).observe(t,{childList:true,subtree:true});
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pmCardTables); else pmCardTables();
function pmSampleBar(a){
  if(!a||!a.sample) return;
  var main=document.getElementById('main'); if(!main||document.getElementById('pmSample')) return;
  var home=((a.accounts)||[]).filter(function(x){ return !x.is_sample; })[0];
  var bar=document.createElement('div'); bar.id='pmSample'; bar.className='pm-sample'; bar.setAttribute('role','note');
  bar.innerHTML='<span><b>Sample workspace.</b> The brand, posts and numbers here are made up, to show how mrkd works. Nothing can be changed.</span>'
    +(home?'<button type="button" class="btn btn-sm">Back to my account</button>':'');
  main.insertBefore(bar, main.firstChild);
  var b=bar.querySelector('button');
  if(b) b.addEventListener('click',async function(){
    b.disabled=true;
    var r=await fetch('/auth/switch',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({accountId:home.id})});
    if(r.ok) location.assign('/app'); else { b.disabled=false; pmToast('Could not switch back.'); }
  });
}
// --- Unconfirmed email -------------------------------------------------------
// Until the address is proved, one bar on every page says where the link went,
// with a resend. The address is the only data in it, and it is escaped.
function pmVerifyBar(a){
  var main=document.getElementById('main'); if(!main||!a||document.getElementById('pmVerify')) return;
  var bar=document.createElement('div'); bar.id='pmVerify'; bar.className='pm-sample'; bar.setAttribute('role','note');
  if(a.verified){
    var q=new URLSearchParams(location.search); if(q.get('verified')!=='1') return;
    bar.innerHTML='<span><b>Email confirmed.</b> Thanks. You can invite your team now.</span>';
    main.insertBefore(bar, main.firstChild);
    q.delete('verified'); try{ history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash); }catch(e){}
    return;
  }
  bar.innerHTML='<span><b>Confirm your email:</b> we sent a link to '+esc(a.email)+'.</span><button type="button" class="btn btn-sm">Resend</button>';
  main.insertBefore(bar, main.firstChild);
  var b=bar.querySelector('button');
  b.addEventListener('click',async function(){
    b.disabled=true;
    try{
      var r=await fetch('/auth/verify/resend',{method:'POST'});
      var j=await r.json().catch(function(){ return {}; });
      if(r.ok){ b.textContent=j.verified?'Already confirmed':'Sent'; return; }
      b.textContent=r.status===429?'Try again later':'Could not send';
    }catch(e){ b.textContent='Could not send'; }
    b.disabled=false;
  });
}
// --- Several accounts, one login --------------------------------------------
// This tab remembers the account it was showing when it loaded, and every
// same-origin /api/ request says so in X-Account-Id. If another tab switched
// the session meanwhile, the server answers 409 instead of quietly writing into
// the other account. The server check is the control; this only carries it.
// Seeded from the page itself (the pm-account meta tag, written by the server
// when it rendered this page for a logged-in session), so even the first request
// the tab makes carries it. /api/account is only a fallback for pages without it.
var pmAccountId=null;
try{ var pmSeed=document.querySelector('meta[name="pm-account"]'); if(pmSeed&&pmSeed.content) pmAccountId=pmSeed.content; }catch(e){}
// While the page loads, several parts of it read the same thing (the toolbar
// and the studio both want /api/account, /api/brand, the queue...). Until the
// person first touches the page, or anything writes, one plain GET per URL is
// shared and each caller gets its own copy. After that every read is fresh.
var pmLoadReads={};
function pmEndLoad(){ pmLoadReads=null; }
try{ ['pointerdown','keydown','submit'].forEach(function(t){ document.addEventListener(t,pmEndLoad,true); });
  window.addEventListener('load',function(){ setTimeout(pmEndLoad,4000); }); }catch(e){}
(function(){
  var realFetch=window.fetch;
  window.fetch=function(input,init){
    var url=typeof input==='string'?input:(input&&input.url)||'';
    var path=url; try{ var u=new URL(url,location.href); path=u.origin===location.origin?u.pathname:''; }catch(e){ path=''; }
    var plainGet=typeof input==='string'&&(!init||((!init.method||String(init.method).toUpperCase()==='GET')&&!init.body&&!init.signal&&!init.headers));
    if(!plainGet) pmEndLoad();
    else if(pmLoadReads&&path.indexOf('/api/')===0){
      var shared=pmLoadReads[url]||(pmLoadReads[url]=send(input,init));
      return shared.then(function(res){ return res.clone(); });
    }
    return send(input,init);
  };
  function send(input,init){
    var url=typeof input==='string'?input:(input&&input.url)||'';
    var path=url; try{ var u=new URL(url,location.href); path=u.origin===location.origin?u.pathname:''; }catch(e){ path=''; }
    if(pmAccountId && path.indexOf('/api/')===0){
      init=Object.assign({},init||{});
      var h=new Headers(init.headers||(typeof input!=='string'&&input.headers)||undefined);
      h.set('X-Account-Id',pmAccountId); init.headers=h;
    }
    return realFetch.call(window,input,init).then(function(res){
      if(res.status===409 && path.indexOf('/api/')===0){
        res.clone().json().then(function(j){
          if(j&&j.error==='account_switched'){ pmToast('You switched accounts in another tab. This page will reload.','info'); setTimeout(function(){ location.reload(); },2500); }
        }).catch(function(){});
      }
      return res;
    });
  }
})();
function fillAccountSwitcher(a){
  var sel=document.getElementById('navAccount'); if(!sel) return;
  var list=((a&&a.accounts)||[]).filter(function(x){ return !x.is_sample; }); if(list.length<2) return;
  sel.textContent='';
  list.forEach(function(x){ var o=document.createElement('option'); o.value=x.id; o.textContent=x.name; if(x.id===a.accountId) o.selected=true; sel.appendChild(o); });
  sel.style.display='';
}
async function switchAccount(sel){
  sel.disabled=true;
  try{
    var r=await fetch('/auth/switch',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({accountId:sel.value})});
    if(r.ok){ location.assign('/app'); return; }
    pmToast('Could not switch account.');
    if(pmAccountId) sel.value=pmAccountId;
  }catch(e){} finally{ sel.disabled=false; }
}
// --- Cookie consent: honest, non-modal, privacy-preserving ------------------
// The product sets exactly ONE cookie \u2014 the strictly-necessary session cookie \u2014 and wires
// no analytics or third-party trackers, so the banner (rendered by <ConsentBanner/>) simply
// asks the visitor to acknowledge that. The acknowledgement lives in localStorage: FIRST
// PARTY, never sent to any server, so honouring it needs no cookie of its own and leaves no
// trace off the device. The banner ships HIDDEN and is revealed here only when it has NOT
// been acknowledged, so a returning visitor never sees a flash and the page is never blocked.
function pmConsentInit(){
  var el=document.getElementById('pm-consent'); if(!el) return;
  var KEY='pm_consent';
  try{ if(localStorage.getItem(KEY)){ if(el.parentNode) el.parentNode.removeChild(el); return; } }catch(e){}
  el.hidden=false;
  var btn=el.querySelector('[data-consent-ack]');
  if(btn) btn.addEventListener('click',function(){
    try{ localStorage.setItem(KEY,'1'); }catch(e){}
    el.hidden=true; if(el.parentNode) el.parentNode.removeChild(el);
  });
}
// --- Ask mrkd ----------------------------------------------------------------
// Answers from this account's own data (POST /api/assistant). The conversation
// lives in this tab only; the last few turns go with each question. Text is
// painted with textContent, never innerHTML: a model's answer is not markup.
var pmAskTurns=[];
function pmAskOpen(){
  var d=document.getElementById('askDlg'); if(!d) return;
  if(d.showModal){ if(!d.open) d.showModal(); } else d.setAttribute('open','');
  var q=document.getElementById('askQ'); if(q) q.focus();
}
function pmAskAdd(cls,text){
  var log=document.getElementById('askLog');
  var m=document.createElement('div'); m.className='pm-ask-msg '+cls; m.setAttribute('dir','auto');
  m.textContent=text; log.appendChild(m); log.scrollTop=log.scrollHeight; return m;
}
async function pmAsk(text){
  var q=document.getElementById('askQ'), send=document.getElementById('askSend'); if(!q||send.disabled) return;
  var question=String(text==null?q.value:text).trim(); if(!question) return;
  q.value=''; document.getElementById('askStarters').hidden=true;
  pmAskAdd('you',question);
  var a=pmAskAdd('bot','Thinking\u2026'); a.setAttribute('aria-busy','true'); send.disabled=true;
  try{
    var r=await fetch('/api/assistant',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question:question,history:pmAskTurns.slice(-6)})});
    var j=await r.json().catch(function(){ return {}; });
    if(!r.ok){ a.textContent=j.error||'mrkd could not answer just now. Please try again.'; a.classList.add('bad'); }
    else{
      a.textContent=j.answer||'';
      pmAskTurns.push({role:'user',text:question},{role:'assistant',text:j.answer||''});
      if(j.draft) pmAskDrafts(a,j.draft);
    }
  }catch(e){ a.textContent='Could not reach mrkd. Check your connection and try again.'; a.classList.add('bad'); }
  a.removeAttribute('aria-busy'); send.disabled=false; q.focus();
}
// The one action the assistant offers: save the posts the answer listed, word for
// word, as drafts (the route checks the role again). Nothing is published.
function pmAskDrafts(msg,d){
  var row=document.createElement('div'); row.className='pm-row pm-ask-act';
  var b=document.createElement('button'); b.type='button'; b.className='btn btn-sm btn-accent';
  b.textContent='Create '+d.count+' draft'+(d.count===1?'':'s')+' for '+pmPlat(d.platform);
  var note=document.createElement('span'); note.className='pm-meta'; note.setAttribute('role','status');
  b.addEventListener('click',async function(){
    b.disabled=true; note.textContent='Saving drafts\u2026';
    try{
      var r=await fetch('/api/assistant/drafts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({platform:d.platform,goal:d.goal,texts:d.texts})});
      var j=await r.json().catch(function(){ return {}; });
      if(r.ok){
        var n=(j.posts||[]).length; note.textContent=n+' draft'+(n===1?'':'s')+' saved. ';
        var l=document.createElement('a'); l.href='/app'; l.textContent='Open the Studio'; note.appendChild(l); return;
      }
      note.textContent=j.error||'Could not create the drafts.';
    }catch(e){ note.textContent='Could not reach mrkd. Check your connection and try again.'; }
    b.disabled=false;
  });
  row.appendChild(b); row.appendChild(note); msg.appendChild(row);
}
document.addEventListener('DOMContentLoaded',function(){ loadQueueCount(); loadNotifCount(); loadNavRole(); pmConsentInit(); });

// --- Disclosure: read the whole body without leaving the list ---------------
//
// A REAL <button> with aria-expanded, not a div with a click handler: it is in the
// tab order, Enter and Space work, and a screen reader announces the state change
// instead of narrating a mystery.
//
// The id travels through esc() into aria-controls, and the labels are author-written
// constants \u2014 nothing here is spliced into an inline handler, which is the property
// that keeps the full escaper safe (see the note above).
function clampToggle(id,more,less){
  var m=more||'Read the full post', l=less||'Show less';
  return '<button type="button" class="btn btn-sm btn-quiet pm-clamp-btn" data-clamp-toggle'
    +' aria-expanded="false" aria-controls="'+esc(id)+'"'
    +' data-more="'+esc(m)+'" data-less="'+esc(l)+'">'+esc(m)+'</button>';
}
// Grow to the CONTENT height rather than to 'none', so the change is animatable and
// the rows beneath slide instead of teleporting. scrollHeight is read while the body
// is still clipped, which is exactly the full height we want.
function clampSet(box,open){
  var body=box.querySelector('[data-clamp-body]');
  var btn=box.querySelector('[data-clamp-toggle]');
  if(!body||!btn) return;
  if(open) box.setAttribute('data-expanded','');
  else box.removeAttribute('data-expanded');
  btn.setAttribute('aria-expanded',open?'true':'false');
  btn.textContent=open
    ?(btn.getAttribute('data-less')||'Show less')
    :(btn.getAttribute('data-more')||'Read the full post');
  if(body.tagName==='TEXTAREA') body.style.height=open?(body.scrollHeight+2)+'px':'';
  else body.style.maxHeight=open?(body.scrollHeight+'px'):'';
  // Collapsing a long body pulls everything below it upward. Keep the control the
  // reader just pressed on screen rather than dumping them somewhere else in the list.
  if(!open&&box.getBoundingClientRect().top<0) box.scrollIntoView({block:'nearest'});
}
// Hide the toggle where the body never overflowed. Called in the SAME task as the
// innerHTML write that created these rows, so the browser has not painted yet and
// there is no flash of a control that immediately disappears.
// READ every row first, THEN write. Interleaving them costs one forced reflow per
// row \u2014 a style write invalidates layout and the next measurement recomputes it \u2014 which
// on the studio's list (re-rendered on every keystroke of the search box) is the
// difference between one reflow and two hundred.
function clampSync(root){
  var boxes=(root||document).querySelectorAll('.pm-clamp'), plan=[], i, box, body, btn;
  for(i=0;i<boxes.length;i++){
    box=boxes[i];
    if(box.getAttribute('data-expanded')!==null) continue;
    body=box.querySelector('[data-clamp-body]');
    btn=box.querySelector('[data-clamp-toggle]');
    if(!body||!btn) continue;
    plan.push([btn,body.scrollHeight<=body.clientHeight+2]);
  }
  for(i=0;i<plan.length;i++) plan[i][0].hidden=plan[i][1];
}
// ONE listener for every disclosure on every page \u2014 document level, because these
// rows are rebuilt by innerHTML constantly and a listener bound to a row would die
// with it. No id is spliced into any handler; the button IS the state.
document.addEventListener('click',function(ev){
  var t=ev.target; if(!t||!t.closest) return;
  var b=t.closest('[data-clamp-toggle]'); if(!b) return;
  var box=b.closest('.pm-clamp'); if(!box) return;
  clampSet(box,box.getAttribute('data-expanded')===null);
});

// --- Loading placeholders ---------------------------------------------------
// The same shapes <Skeleton>/<SkeletonRows> render server-side, for the moments a
// list is re-fetched and has to go back to "loading" after the first paint.
// aria-hidden: a screen reader is told "loading" by the live region, not by a
// description of grey rectangles.
function skelHtml(rows){
  var n=Number(rows)||3, out='';
  for(var i=0;i<n;i++){
    out+='<div class="pm-skel-row"><span class="pm-skel-line"></span>'
      +'<span class="pm-skel-line"></span><span class="pm-skel-line"></span></div>';
  }
  return '<div class="pm-skel" aria-hidden="true">'+out+'</div>'
    +'<span class="pm-sr" role="status">Loading\u2026</span>';
}
function skelCells(cols,rows){
  var c=Number(cols)||3, n=Number(rows)||3, out='';
  for(var i=0;i<n;i++){
    out+='<tr class="pm-skel" aria-hidden="true"><td colspan="'+c+'">'
      +'<span class="pm-skel-line"></span></td></tr>';
  }
  return out;
}

// --- Sparkline / trend path ------------------------------------------------
// Build an SVG path 'd' string from a numeric series, for a hand-drawn trend line
// (no chart library \u2014 CSP + bundle). Shared so any screen can draw one.
//
// SAFE BY CONSTRUCTION: every character this returns is a COMPUTED NUMBER (fixed to
// 2dp) or an SVG path command letter \u2014 nothing from the series is ever interpolated
// as text, so a hostile value cannot reach the markup through the path. A non-finite
// or null entry is a GAP: the pen lifts (M) and resumes, so a day with no value is a
// BREAK in the line, never a plotted zero \u2014 which on an ROI series would read as a
// loss the account never took. Callers pass min/max to put several series on one
// scale (e.g. revenue vs spend sharing a 0..max money axis).
function sparkPath(values,w,h,opts){
  opts=opts||{};
  var n=values.length; if(!n) return '';
  var min=opts.min, max=opts.max, i, v;
  if(min==null||max==null){
    var lo=Infinity, hi=-Infinity;
    for(i=0;i<n;i++){ v=values[i]; if(v==null||!isFinite(v)) continue; if(v<lo)lo=v; if(v>hi)hi=v; }
    if(lo===Infinity){ lo=0; hi=1; }
    if(min==null) min=lo;
    if(max==null) max=hi;
  }
  var span=(max-min)||1, pad=Number(opts.pad)||0, innerH=h-pad*2;
  function px(idx){ return n===1 ? w/2 : (idx/(n-1))*w; }
  function py(val){ return pad + innerH - ((val-min)/span)*innerH; }
  var d='', pen=false;
  for(i=0;i<n;i++){
    v=values[i];
    if(v==null||!isFinite(v)){ pen=false; continue; }
    d+=(pen?'L':'M')+px(i).toFixed(2)+' '+py(v).toFixed(2)+' ';
    pen=true;
  }
  return d.trim();
}
// The same points closed down to the baseline, for a filled area under a line that
// has NO gaps (money series are always defined). Returns '' for an empty/degenerate
// series so a caller can drop the fill rather than draw a sliver.
function sparkArea(values,w,h,opts){
  var line=sparkPath(values,w,h,opts);
  if(!line) return '';
  var n=values.length, lastX=(n===1?w/2:w).toFixed(2), firstX=(n===1?w/2:0).toFixed(2), baseY=h.toFixed(2);
  return line+' L'+lastX+' '+baseY+' L'+firstX+' '+baseY+' Z';
}
`;
/** The product mark, inline so it takes the text colour of wherever it sits. */
export var Mark = () => (
  <svg class="pm-mark" viewBox={MARK_VIEWBOX} aria-hidden="true">{raw(MARK_INNER)}</svg>
);

/**
 * The drawn "mrkd" letters from the logo artwork. The product name used to be
 * set in Poppins, which never loaded -- our own CSP blocked Google Fonts -- so
 * the wordmark was always the system font. This is the real one. Screen
 * readers get the name from aria-label.
 */
export var Wordmark = () => (
  <svg class="pm-word" viewBox={WORDMARK_VIEWBOX} role="img" aria-label={PRODUCT_NAME}>{raw(WORDMARK_INNER)}</svg>
);

/**
 * The shard sprite: the middle stroke of the m, cut from the mark's own path so
 * it can never drift from the logo. Rendered once per page by Layout; everything
 * else points at it with <use href="#pm-sh">.
 */
export var ShardSprite = () => (
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    {raw(`<symbol id="pm-sh" viewBox="${SHARD_VIEWBOX}"><path vector-effect="non-scaling-stroke" d="${SHARD_D}"/></symbol>`)}
  </svg>
);
export var Shard = () => <svg class="pm-sh" aria-hidden="true">{raw('<use href="#pm-sh"/>')}</svg>;

// Line icons for the rail: one stroke, one weight, drawn here rather than borrowed.
var NAV_ICON: Record<string, string> = {
  "/app": '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
  "/queue": '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  "/calendar": '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  "/research": '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  "/dashboard": '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  "/campaigns": '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  "/team": '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><path d="M16 5.5a3 3 0 0 1 0 5.6M18 14c1.4.7 2.3 2.4 2.6 5"/>',
  "/audit": '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
  "/settings": '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'
};
var navIcon = (href: string) => <svg viewBox="0 0 24 24" aria-hidden="true">{raw(NAV_ICON[href] || "")}</svg>;

var ASK_STARTERS = ["What should I post this week?", "Which post made the most money last month?", "Which platform has the best ROI?", "What occasions are coming up?", "Draft 3 posts for my next occasion"];
export var TopNav = ({ current }: TopNavProps) => {
  const tab = (href, label, id?) => <a class="pm-tab pm-place" href={href} aria-current={current === href ? "page" : void 0}>
    <Shard />
    {navIcon(href)}
    {label}
    {id ? <span class="count" id={id} /> : null}
  </a>;
  return <nav class="pm-nav" aria-label="Main">
    <div class="pm-nav-inner">
      <a class="pm-brand" href="/app">
        <Mark />
        <Wordmark />
      </a>
      <div class="pm-tabs">
        <p class="pm-grp">Create</p>
        {tab("/app", "Studio")}
        {tab("/queue", "Review", "navQueueCount")}
        {tab("/calendar", "Calendar")}
        {tab("/research", "Research")}
        <p class="pm-grp">Measure</p>
        {tab("/dashboard", "ROI")}
        {tab("/campaigns", "Campaigns")}
        <p class="pm-grp">Account</p>
        {tab("/team", "Team")}
        <a class="pm-tab pm-place" id="navAudit" href="/audit" style="display:none" aria-current={current === "/audit" ? "page" : void 0}><Shard />{navIcon("/audit")}Audit trail</a>
        {tab("/settings", "Settings")}
      </div>
      <div class="pm-nav-end">
        {/* Filled and shown by loadNavRole() only for someone in two or more accounts. */}
        <select id="navAccount" aria-label="Switch account" style="display:none" onchange="switchAccount(this)" />
        <button type="button" class="btn btn-sm btn-quiet" onclick="pmAskOpen()" aria-haspopup="dialog" aria-controls="askDlg" aria-label="Ask mrkd">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z" />
          </svg>
          <span class="lbl">Ask mrkd</span>
        </button>
        {/* One click in, never in the way: the sample workspace and how the product works. */}
        <details class="pm-help">
          <summary class="btn btn-sm btn-quiet" aria-label="Help">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01" />
            </svg>
            <span class="lbl">Help</span>
          </summary>
          <div class="pm-help-list">
            <button type="button" onclick="pmOpenSample(this)">Sample workspace<small>A finished brand to look around. Read-only.</small></button>
            <a href="/help">Help centre<small>Short guides to every part of mrkd.</small></a>
            <a href="/#how">How mrkd works<small>The loop from brief to revenue.</small></a>
          </div>
        </details>
        <a class="btn btn-sm btn-quiet" href="/notifications">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 8-3 8h18s-3-1-3-8" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
          <span class="lbl">Notifications</span>
          <span class="count" id="navNotifCount" />
        </a>
        {/* An icon on a phone, like Help and Notifications, so it does not take a full slot. */}
        <button type="button" class="btn btn-sm btn-quiet" onclick="logout()" aria-label="Log out">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <path d="m16 17 5-5-5-5M21 12H9" />
          </svg>
          <span class="lbl">Log out</span>
        </button>
      </div>
    </div>
    {/* Ask mrkd: questions about this account, answered from its own data. */}
    <dialog id="askDlg" class="pm-dlg pm-ask" aria-labelledby="askTitle">
      <div class="pm-ask-hd">
        <h2 id="askTitle">Ask mrkd</h2>
        <button type="button" class="btn btn-sm btn-quiet" onclick="document.getElementById('askDlg').close()" aria-label="Close">{"\u00D7"}</button>
      </div>
      <p class="pm-meta" style="margin:0">Answers come from this account's posts, results, campaigns and occasions. Asking never publishes or changes anything.</p>
      <div id="askLog" class="pm-ask-log" aria-live="polite" />
      <div id="askStarters" class="pm-ask-starters">
        {ASK_STARTERS.map((q) => <button type="button" class="btn btn-sm" onclick="pmAsk(this.textContent)">{q}</button>)}
      </div>
      <form class="pm-ask-form" onsubmit="event.preventDefault();pmAsk()">
        <label for="askQ" class="sr-only">Your question</label>
        <textarea id="askQ" rows={2} maxlength={1000} dir="auto" placeholder="Ask about your posts, results, campaigns or occasions" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();pmAsk();}" />
        <button type="submit" class="btn btn-accent" id="askSend">Ask</button>
      </form>
    </dialog>
  </nav>;
};
export var PageHead = ({
  eyebrow,
  title,
  lede,
  children
}: PageHeadProps) => <header class="pm-head">
  {/* No eyebrow: the rail already names the page. The prop stays for callers. */}
  <h1 class="pm-title">{title}</h1>
  {lede ? <p class="pm-lede">{lede}</p> : null}
  {children}
</header>;
export var Panel = ({ title, sub, id, style, class: cls, actions, children }: PanelProps) => <section id={id} style={style} class={"pm-panel" + (cls ? " " + cls : "")}>
  {title ? <div class="pm-hd">
    <div style="flex:1;min-width:180px">
      <h2>{title}</h2>
      {sub ? <p class="pm-sub">{sub}</p> : null}
    </div>
    {actions ? <div class="pm-row">{actions}</div> : null}
  </div> : null}
  {children}
</section>;
export var Section = ({ id, title, sub, danger, children }: SectionProps) => <section id={id} class={"pm-sec" + (danger ? " pm-sec-danger" : "")}>
  <div class="pm-sec-hd">
    <h2>{title}</h2>
    {sub ? <p>{sub}</p> : null}
  </div>
  {children}
</section>;
export var SecNav = ({ items }: SecNavProps) => <nav class="pm-secnav" aria-label="Sections">{items.map((i) => <a href={i.href} class={"pm-place" + (i.danger ? " danger" : "")}><Shard />{i.label}</a>)}</nav>;
export var Skeleton = ({ rows = 3 }) => <>
  <div class="pm-skel" aria-hidden="true">
    {Array.from({ length: rows }, () => <div class="pm-skel-row">
      <span class="pm-skel-line" />
      <span class="pm-skel-line" />
      <span class="pm-skel-line" />
    </div>)}
  </div>
  <span class="pm-sr" role="status">{"Loading\u2026"}</span>
</>;
export var SkeletonRows = ({ cols, rows = 3 }: SkeletonRowsProps) => <>
  {Array.from({ length: rows }, () => <tr class="pm-skel" aria-hidden="true"><td colspan={cols}><span class="pm-skel-line" /></td></tr>)}
</>;
