/**
 * The free carousel maker: a post's words, split into slides by the model
 * (POST /posts/:id/carousel/plan), drawn as 1080x1350 JPEGs on a <canvas> and
 * stored with POST /posts/:id/carousel. The PDF LinkedIn takes as a document
 * post is written here too, by hand: one JPEG per page, no library.
 *
 * Runs after REEL_JS on the same page and borrows its helpers (reelIsRtl,
 * reelWrap, reelFont, reelCover, reelLoadImage).
 *
 * String.raw: this ships as-is, so escapes are written once, not doubled.
 * No ${...} and no backticks inside. test/carousel.test.ts runs the pure parts.
 */
export var CAROUSEL_JS = String.raw`
var CAR_W=1080, CAR_H=1350, CAR_M=96;
// The save route takes 2 to 10 slides (Instagram's cap). Below CAR_SMALL the layout has shrunk the words
// too far to read on a phone: body text under 37px of 1080, about 13px on a phone-wide screen.
var CAR_MIN=2, CAR_MAX=10, CAR_SMALL=0.8;
var CAR_STYLES={
  cobalt:{bg:'#0071E3', ink:'#FFFFFF', soft:'rgba(255,255,255,0.8)', accent:'#FFFFFF'},
  light:{bg:'#F5F5F2', ink:'#0B0D12', soft:'#4A4F5C', accent:'#0071E3'},
  dark:{bg:'#0B0D12', ink:'#FFFFFF', soft:'rgba(255,255,255,0.72)', accent:'#3D8BFF'}
};

// ---- pure helpers (tested) ----
// The colours for a style. With a brand kit colour, the first style ("cobalt") is the brand's:
// its primary as the ground, with dark or white words, whichever reads.
function carStyleFor(style,kit){
  var p=kit&&/^#[0-9a-fA-F]{6}$/.test(String(kit.primary||''))?String(kit.primary):'';
  if(style!=='cobalt'||!p) return CAR_STYLES[style]||CAR_STYLES.cobalt;
  var c=[1,3,5].map(function(i){ var v=parseInt(p.slice(i,i+2),16)/255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); });
  var dark=0.2126*c[0]+0.7152*c[1]+0.0722*c[2]>0.45;
  return dark?{bg:p, ink:'#0B0D12', soft:'rgba(11,13,18,0.78)', accent:'#0B0D12'}:{bg:p, ink:'#FFFFFF', soft:'rgba(255,255,255,0.8)', accent:'#FFFFFF'};
}
// Editing the slide list. Each returns a new list, or null when the move is not allowed.
// A blank slide after slide at (it stays out of the carousel until it has a heading).
function carAdd(slides,at){
  if(slides.length>=CAR_MAX) return null;
  var out=slides.slice(); out.splice(Math.max(0,Math.min(at+1,out.length)),0,{title:'',body:''}); return out;
}
function carRemove(slides,at){
  if(slides.length<=CAR_MIN||at<0||at>=slides.length) return null;
  var out=slides.slice(); out.splice(at,1); return out;
}
// d: -1 left (earlier), +1 right (later).
function carMove(slides,at,d){
  var to=at+d;
  if(at<0||at>=slides.length||to<0||to>=slides.length) return null;
  var out=slides.slice(), s=out[at]; out[at]=out[to]; out[to]=s; return out;
}
// The layout shrank this slide's words below a readable size, or they still run over.
function carTight(L){ return !L.fits||L.scale<CAR_SMALL; }
function carLen(t){ return Array.from(String(t||'')).length; }
// Width, height and colour channels from a JPEG's start-of-frame marker; null if it is not a JPEG.
function carJpegSize(b){
  if(!b||b.length<4||b[0]!==0xFF||b[1]!==0xD8) return null;
  var i=2;
  while(i+9<b.length){
    if(b[i]!==0xFF){ i++; continue; }
    var m=b[i+1];
    if(m===0xFF||m===0x01||(m>=0xD0&&m<=0xD8)){ i+=(m===0xFF?1:2); continue; }
    // SOF0..SOF15, but not DHT (C4), JPG (C8) or DAC (CC), which share the range.
    if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC) return {w:b[i+7]<<8|b[i+8], h:b[i+5]<<8|b[i+6], c:b[i+9]};
    i+=2+(b[i+2]<<8|b[i+3]);
  }
  return null;
}
// A PDF with one JPEG per page, each page the image's size at 144 dpi (1080x1350 -> 540x675 pt).
// DCTDecode: the JPEG bytes go in as they are, no re-encoding.
function carPdf(jpegs){
  var parts=[], offs=[0], pos=0, n=jpegs.length;
  function put(x){
    if(typeof x==='string'){ var s=x; x=new Uint8Array(s.length); for(var k=0;k<s.length;k++) x[k]=s.charCodeAt(k)&255; }
    parts.push(x); pos+=x.length;
  }
  function obj(id){ offs[id]=pos; put(id+' 0 obj\n'); for(var k=1;k<arguments.length;k++) put(arguments[k]); put('\nendobj\n'); }
  if(!n) throw new Error('no pages');
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  var kids=[]; for(var i=0;i<n;i++) kids.push((3+i*3)+' 0 R');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+n+' >>');
  jpegs.forEach(function(j,i){
    var sz=carJpegSize(j); if(!sz) throw new Error('slide '+(i+1)+' is not a JPEG');
    var p=3+i*3, w=sz.w/2, h=sz.h/2, cs=sz.c===1?'/DeviceGray':sz.c===4?'/DeviceCMYK':'/DeviceRGB';
    var draw='q '+w+' 0 0 '+h+' 0 0 cm /Im0 Do Q';
    obj(p,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Im0 '+(p+2)+' 0 R >> >> /Contents '+(p+1)+' 0 R >>');
    obj(p+1,'<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream');
    obj(p+2,'<< /Type /XObject /Subtype /Image /Width '+sz.w+' /Height '+sz.h+' /ColorSpace '+cs+' /BitsPerComponent 8 /Filter /DCTDecode /Length '+j.length+' >>\nstream\n',j,'\nendstream');
  });
  var size=3+n*3, xref=pos;
  put('xref\n0 '+size+'\n0000000000 65535 f \n');
  for(var k=1;k<size;k++) put(('000000000'+offs[k]).slice(-10)+' 00000 n \n');
  put('trailer\n<< /Size '+size+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
  var out=new Uint8Array(pos), at=0;
  parts.forEach(function(x){ out.set(x,at); at+=x.length; });
  return out;
}
// Where the words sit on one slide. measure(text,font) -> px width.
// Cover: the hook, large; on the post's image it sits low, over a shade. Points: a number, then
// the point. Last: the call to action, centred in height. Everything shrinks together until it fits.
function carLayout(o,measure){
  var s=o.slide||{}, n=o.n||1, i=o.i||0, kind=i===0?'cover':(i===n-1&&n>2?'cta':'point');
  var rtl=reelIsRtl((s.title||'')+' '+(s.body||'')), maxW=CAR_W-2*CAR_M, top=200, bottom=CAR_H-180;
  var photo=kind==='cover'&&!!o.hasImg, base=kind==='cover'?104:kind==='cta'?88:80, blocks, h;
  function build(scale){
    // Arabic letters rise above the em box and stack taller: more room above and between lines.
    var bl=[], y=0, ts=Math.round(base*scale), bs=Math.max(28,Math.round(46*scale)), tlh=Math.round(ts*(rtl?1.32:1.14)), blh=Math.round(bs*(rtl?1.6:1.45));
    if(kind==='point'){ bl.push({role:'num', lines:[(i<10?'0':'')+i], size:120, weight:800, lh:120, top:0}); y=176; }
    y+=44+(rtl?Math.round(ts*0.22):0); // the stroke, above the title
    var tl=reelWrap(s.title||'',maxW,function(t){ return measure(t,reelFont(ts,800,rtl)); });
    bl.push({role:'title', lines:tl, size:ts, weight:800, lh:tlh, top:y}); y+=tl.length*tlh;
    if(s.body){
      var bline=reelWrap(s.body,maxW,function(t){ return measure(t,reelFont(bs,500,rtl)); });
      y+=Math.round(bs*0.9);
      bl.push({role:'body', lines:bline, size:bs, weight:500, lh:blh, top:y}); y+=bline.length*blh;
    }
    return {bl:bl, h:y};
  }
  for(var sc=1;;sc-=0.05){ var r=build(sc); blocks=r.bl; h=r.h; if(h<=bottom-top||sc<=0.5) break; }
  // Cover on a photo: low, where the shade is. Otherwise points start at the top; the rest centre.
  var y0=photo?bottom-h:kind==='point'?top:Math.round(top+(bottom-top-h)/2);
  blocks.forEach(function(b){ b.top+=y0; b.bottom=b.top+b.lines.length*b.lh; });
  var strokeTop=(kind==='point'?y0+176:y0)+4;
  // On a photo, the dark shade starts above the whole text block (Arabic glyphs rise over their box), down to the foot.
  var shY=Math.max(0,y0-64), shade=photo?{x:0, y:shY, w:CAR_W, h:CAR_H-shY}:null;
  return {kind:kind, rtl:rtl, photo:photo, shade:shade, scale:Math.round(sc*100)/100, fits:h<=bottom-top, x:rtl?CAR_W-CAR_M:CAR_M, align:rtl?'right':'left', blocks:blocks, top:y0, bottom:y0+h,
    stroke:{x:rtl?CAR_W-CAR_M-120:CAR_M, y:strokeTop, w:120, h:14}, arrow:kind!=='cta'&&i<n-1, i:i, n:n};
}

// ---- drawing ----
function carDraw(ctx,sc){
  var S=carStyleFor(sc.style,sc.kit), W=CAR_W, H=CAR_H, g;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.shadowBlur=0;
  ctx.fillStyle=S.bg; ctx.fillRect(0,0,W,H);
  if(sc.photo&&sc.img){
    reelCover(ctx,sc.img,0,0,W,H,1,0);
    // Fades in above the shade, then at least 60% black behind every line: white words read on a bright photo.
    var sh=sc.shade, f0=Math.min(H*0.3,sh.y-200);
    g=ctx.createLinearGradient(0,f0,0,H); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop((sh.y-f0)/(H-f0),'rgba(0,0,0,0.6)'); g.addColorStop(1,'rgba(0,0,0,0.85)');
    ctx.fillStyle=g; ctx.fillRect(0,f0,W,H-f0);
    g=ctx.createLinearGradient(0,0,0,220); g.addColorStop(0,'rgba(0,0,0,0.5)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,220);
  }
  var ink=sc.photo?'#FFFFFF':S.ink, soft=sc.photo?'rgba(255,255,255,0.88)':S.soft;
  ctx.textBaseline='top';
  // The brand on the reading side, the count on the other.
  var startX=sc.rtl?W-CAR_M:CAR_M, endX=sc.rtl?CAR_M:W-CAR_M;
  if(sc.brand){
    var brtl=reelIsRtl(sc.brand);
    ctx.font=reelFont(30,700,brtl); ctx.direction=brtl?'rtl':'ltr'; ctx.textAlign=sc.rtl?'right':'left'; ctx.fillStyle=soft;
    ctx.fillText(brtl?sc.brand:sc.brand.toUpperCase(),startX,80);
  }
  ctx.font=reelFont(30,600,false); ctx.direction='ltr'; ctx.textAlign=sc.rtl?'left':'right'; ctx.fillStyle=soft;
  ctx.fillText((sc.i+1)+' / '+sc.n,endX,80);
  ctx.fillStyle=S.accent; ctx.fillRect(sc.stroke.x,sc.stroke.y,sc.stroke.w,sc.stroke.h);
  sc.blocks.forEach(function(b){
    ctx.font=reelFont(b.size,b.weight,sc.rtl&&b.role!=='num'); ctx.direction=sc.rtl?'rtl':'ltr'; ctx.textAlign=sc.align;
    ctx.fillStyle=b.role==='num'?S.accent:b.role==='title'?ink:soft;
    b.lines.forEach(function(l,k){ ctx.fillText(l,sc.x,b.top+k*b.lh); });
  });
  if(sc.arrow){
    // Swipe: an arrow drawn, not typed, so it looks the same in every font. Points the reading way.
    var cx=sc.rtl?CAR_M+20:W-CAR_M-20, cy=H-104, d=sc.rtl?-1:1;
    ctx.strokeStyle=sc.photo?'#FFFFFF':S.accent; ctx.lineWidth=8; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath(); ctx.moveTo(cx-d*44,cy); ctx.lineTo(cx+d*16,cy); ctx.moveTo(cx-d*8,cy-24); ctx.lineTo(cx+d*16,cy); ctx.lineTo(cx-d*8,cy+24); ctx.stroke();
  }
  ctx.restore();
}

// ---- the dialog ----
var __car=null;
function carEl(id){ return document.getElementById(id); }
function carSaved(post){ try{ var c=post&&post.carousel?JSON.parse(post.carousel):null; return c&&c.slides&&c.slides.length?c:null; }catch(e){ return null; } }
// Slides with a heading, in order: clearing a heading leaves that slide out.
function carList(st){ return st.slides.filter(function(s){ return String(s.title||'').trim(); }); }
function carScene(st,list,i,ctx){
  var sc=carLayout({slide:list[i], i:i, n:list.length, hasImg:!!st.img}, function(t,f){ ctx.font=f; return ctx.measureText(t).width; });
  sc.style=st.style; sc.img=st.img; sc.brand=st.brand; sc.kit=st.kit; return sc;
}
function carPreview(st){
  if(__car!==st) return;
  var list=carList(st), cv=carEl('carCanvas'), ctx=cv.getContext('2d');
  st.cur=Math.max(0,Math.min(st.cur,list.length-1));
  carNav(st);
  carEl('carPos').textContent=list.length?(st.cur+1)+' / '+list.length:'';
  carHints(st,ctx);
  if(!list.length){ ctx.fillStyle='#0B0D12'; ctx.fillRect(0,0,CAR_W,CAR_H); return; }
  carDraw(ctx,carScene(st,list,st.cur,ctx));
}
function carFields(st){
  var box=carEl('carSlides'); box.textContent='';
  st.slides.forEach(function(s,j){
    var row=document.createElement('div'); row.className='pm-car-slide'; row.setAttribute('role','group');
    var lab=document.createElement('label'), t=document.createElement('input'), b=document.createElement('textarea'), cnt=document.createElement('p'), tools=document.createElement('div');
    lab.textContent='Slide '+(j+1)+(j===0?': cover':j===st.slides.length-1?': call to action':'');
    lab.id='carL'+j; row.setAttribute('aria-labelledby',lab.id);
    t.id='carT'+j; lab.htmlFor=t.id; t.dir='auto'; t.maxLength=90; t.value=s.title||''; t.setAttribute('aria-label','Slide '+(j+1)+' heading');
    if(!s.title) t.placeholder='Heading (the slide is left out without one)';
    b.dir='auto'; b.rows=2; b.maxLength=240; b.value=s.body||''; b.setAttribute('aria-label','Slide '+(j+1)+' text');
    cnt.id='carC'+j; cnt.className='pm-meta pm-car-count'; t.setAttribute('aria-describedby',cnt.id); b.setAttribute('aria-describedby',cnt.id);
    var pick=function(){ var list=carList(st), k=list.indexOf(s); if(k>=0&&k!==st.cur){ st.cur=k; carPreview(st); } };
    t.addEventListener('input',function(){ s.title=t.value; pick(); carPreview(st); });
    b.addEventListener('input',function(){ s.body=b.value; pick(); carPreview(st); });
    t.addEventListener('focus',pick); b.addEventListener('focus',pick);
    // Buttons, not drag and drop: they work from the keyboard, and focus follows the slide.
    tools.className='pm-car-tools';
    function tool(id,text,fn){ var x=document.createElement('button'); x.type='button'; x.className='btn btn-sm btn-quiet'; x.id=id; x.textContent=text; x.addEventListener('click',fn); tools.appendChild(x); }
    tool('carMvL'+j,'Move earlier',function(){ carApply(st,carMove(st.slides,j,-1),s,['carMvL'+(j-1),'carMvR'+(j-1)]); });
    tool('carMvR'+j,'Move later',function(){ carApply(st,carMove(st.slides,j,1),s,['carMvR'+(j+1),'carMvL'+(j+1)]); });
    tool('carAdd'+j,'Add slide after',function(){ carApply(st,carAdd(st.slides,j),null,['carT'+(j+1)]); });
    tool('carDel'+j,'Remove',function(){ carApply(st,carRemove(st.slides,j),null,['carDel'+j,'carDel'+(j-1),'carT'+j,'carT'+(j-1)]); });
    row.appendChild(lab); row.appendChild(t); row.appendChild(b); row.appendChild(cnt); row.appendChild(tools); box.appendChild(row);
  });
  carRowState(st);
}
// After an add, remove or move: redraw the list, keep the preview on the slide that moved, put focus back.
function carApply(st,next,keep,focus){
  if(!next||st.busy) return;
  st.slides=next; carFields(st);
  var k=keep?carList(st).indexOf(keep):-1; if(k>=0) st.cur=k;
  carPreview(st);
  for(var i=0;i<focus.length;i++){ var f=carEl(focus[i]); if(f&&!f.disabled){ f.focus(); break; } }
}
function carRowState(st){
  var n=st.slides.length;
  st.slides.forEach(function(s,j){
    var off={carMvL:j<=0, carMvR:j>=n-1, carAdd:n>=CAR_MAX, carDel:n<=CAR_MIN};
    Object.keys(off).forEach(function(p){ var x=carEl(p+j); if(x) x.disabled=st.busy||off[p]; });
  });
}
// The count under each slide, and a warning when the layout would shrink its words too small to read.
function carHints(st,ctx){
  var list=carList(st);
  st.slides.forEach(function(s,j){
    var el=carEl('carC'+j); if(!el) return;
    var k=list.indexOf(s), tight=k>=0&&carTight(carScene(st,list,k,ctx));
    el.textContent='Heading '+carLen(s.title)+'/90, text '+carLen(s.body)+'/240'+(tight?'. Too long for one slide: the words will be drawn small. Cut some, or add a slide.':'');
    el.classList.toggle('pm-car-warn',tight);
  });
}
// Previous is off on the first slide, next on the last.
function carNav(st){ var n=carList(st).length; carEl('carPrev').disabled=st.busy||st.cur<=0; carEl('carNext').disabled=st.busy||st.cur>=n-1; }
function carBusy(st,on,msg){
  st.busy=on;
  ['carGo','carPlan','carPdf','carOne'].forEach(function(id){ carEl(id).disabled=on; });
  carNav(st);
  document.querySelectorAll('#carSlides input, #carSlides textarea, input[name="carStyle"]').forEach(function(x){ x.disabled=on; });
  carRowState(st);
  carEl('carStatus').textContent=on?(msg||''):'';
  carEl('carCancel').textContent=on&&st.abort?'Cancel':'Close';
}
function carCancelled(){ var e=new Error('cancelled'); e.name='AbortError'; return e; }
async function carJpegs(st,only){
  var list=carList(st), c=document.createElement('canvas'), out=[];
  c.width=CAR_W; c.height=CAR_H; var ctx=c.getContext('2d');
  for(var i=0;i<list.length;i++){
    if(only!=null&&i!==only) continue;
    if(st.cancel) throw carCancelled();
    carDraw(ctx,carScene(st,list,i,ctx));
    var blob=await new Promise(function(r){ c.toBlob(r,'image/jpeg',0.9); });
    if(!blob) throw new Error('This browser could not draw the slides.');
    out.push(blob);
  }
  return out;
}
async function carPdfBlob(blobs){
  var bytes=await Promise.all(blobs.map(function(b){ return b.arrayBuffer().then(function(x){ return new Uint8Array(x); }); }));
  return new Blob([carPdf(bytes)],{type:'application/pdf'});
}
function carDownload(blob,name){
  var a=document.createElement('a'), u=URL.createObjectURL(blob);
  a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(u); },5000);
}
async function carFonts(){
  await Promise.all([document.fonts.load(reelFont(64,500,false)),document.fonts.load(reelFont(64,800,false)),document.fonts.load(reelFont(64,500,true),'ع'),document.fonts.load(reelFont(64,800,true),'ع')]).catch(function(){});
  // Layout measures text: measuring before the face is in gives the fallback's widths.
  if(document.fonts.ready) await document.fonts.ready;
}
async function carOpenFor(post,brand,onSaved,kit){
  if(!post) return;
  var dlg=carEl('carDlg'); if(!dlg) return;
  var saved=carSaved(post);
  var st={post:post, brand:brand||'', onSaved:onSaved, kit:kit||null, open:true, busy:false, cancel:false, cur:0, img:null,
    style:saved&&CAR_STYLES[saved.style]?saved.style:'cobalt',
    slides:saved?saved.slides.map(function(s){ return {title:s.title||'', body:s.body||''}; }):[]};
  __car=st;
  document.querySelectorAll('input[name="carStyle"]').forEach(function(r){ r.checked=r.value===st.style; });
  var kitOn=carStyleFor('cobalt',st.kit)!==CAR_STYLES.cobalt;
  carEl('carStyle1').textContent=kitOn?'Brand colour':'Cobalt';
  carEl('carStyle1Note').textContent=kitOn?'your brand kit’s primary colour':'white on brand blue';
  // Saved slides made from older words or another image: say so, they may not match the post now.
  carEl('carStale').hidden=!(saved&&post.carousel_stale);
  carEl('carErr').textContent=''; carFields(st); carBusy(st,false);
  // Counts now; the shrink warning is measured again once the fonts and image are in (carPreview).
  carHints(st,carEl('carCanvas').getContext('2d'));
  carEl('carPlan').textContent=st.slides.length?'Rewrite slides':'Write slides';
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  carBusy(st,true,'Loading…');
  await carFonts();
  if(post.image_key){ try{ st.img=await reelLoadImage('/media/'+encodeURIComponent(post.image_plain_key||post.image_key)); }catch(e){ st.img=null; } }
  if(__car!==st||!st.open) return;
  carBusy(st,false);
  if(st.slides.length) carPreview(st); else await carPlan();
}
async function carPlan(){
  var st=__car; if(!st||st.busy) return;
  carEl('carErr').textContent='';
  carBusy(st,true,'Writing the slides from the post…');
  try{
    var r=await fetch('/api/studio/posts/'+encodeURIComponent(st.post.id)+'/carousel/plan',{method:'POST',headers:{'content-type':'application/json'}});
    var j=await r.json().catch(function(){ return {}; });
    if(!r.ok) throw new Error(j.error||('Could not write the slides ('+r.status+')'));
    if(__car!==st) return;
    st.slides=j.slides.map(function(s){ return {title:s.title||'', body:s.body||''}; }); st.cur=0;
    carFields(st); carEl('carPlan').textContent='Rewrite slides'; carEl('carStale').hidden=true;
  }catch(e){ if(__car===st) carEl('carErr').textContent=(e&&e.message)||'Could not write the slides'; }
  finally{ if(__car===st&&st.open){ carBusy(st,false); carPreview(st); } }
}
async function carSave(){
  var st=__car; if(!st||st.busy) return;
  var list=carList(st);
  if(list.length<2){ carEl('carErr').textContent='A carousel needs at least two slides with a heading.'; return; }
  carEl('carErr').textContent=''; st.cancel=false;
  st.abort=typeof AbortController!=='undefined'?new AbortController():null;
  carBusy(st,true,'Drawing the slides…');
  try{
    var blobs=await carJpegs(st), fd=new FormData();
    fd.append('style',st.style);
    fd.append('slides',JSON.stringify(list.map(function(s){ return {title:String(s.title).trim(), body:String(s.body||'').trim()}; })));
    blobs.forEach(function(b,i){ fd.append('slide'+i,b,'slide-'+(i+1)+'.jpg'); });
    carEl('carStatus').textContent='Saving to the post…';
    var r=await fetch('/api/studio/posts/'+encodeURIComponent(st.post.id)+'/carousel',{method:'POST',body:fd,signal:st.abort?st.abort.signal:undefined});
    var j=await r.json().catch(function(){ return {}; });
    if(!r.ok) throw new Error(j.error||('Could not save the carousel ('+r.status+')'));
    pmToast('Carousel saved to the post: '+list.length+' slides. Post it yourself offers the images and a PDF for LinkedIn.'+(j.status==='draft'&&st.post.status!=='draft'?' The post went back to draft for review.':''),'ok');
    st.open=false; carEl('carDlg').close?carEl('carDlg').close():carEl('carDlg').removeAttribute('open');
    if(st.onSaved) await st.onSaved();
  }catch(e){
    if(e&&e.name==='AbortError') st.note='Cancelled. Nothing was saved.';
    else carEl('carErr').textContent=(e&&e.message)||'Could not save the carousel';
  }finally{
    st.abort=null;
    if(__car===st&&st.open){ carBusy(st,false); carPreview(st); if(st.note){ carEl('carStatus').textContent=st.note; st.note=''; } }
  }
}
// Downloads straight from what is drawn, saved or not.
async function carDownloadAll(){
  var st=__car; if(!st||st.busy) return;
  if(carList(st).length<1) return;
  st.cancel=false; carBusy(st,true,'Making the PDF…');
  try{ carDownload(await carPdfBlob(await carJpegs(st)),'carousel.pdf'); }
  catch(e){ carEl('carErr').textContent=(e&&e.message)||'Could not make the PDF'; }
  finally{ if(__car===st&&st.open) carBusy(st,false); }
}
async function carDownloadOne(){
  var st=__car; if(!st||st.busy||!carList(st).length) return;
  st.cancel=false;
  try{ var b=await carJpegs(st,st.cur); carDownload(b[0],'slide-'+(st.cur+1)+'.jpg'); }
  catch(e){ carEl('carErr').textContent=(e&&e.message)||'Could not save the slide'; }
}
// For the hand-post window: the stored slides, fetched and bound into one PDF.
async function carPdfFromUrls(urls){
  var blobs=await Promise.all(urls.map(function(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error('A slide is missing. Make the carousel again.'); return r.blob(); }); }));
  return carPdfBlob(blobs);
}
(function(){
  var dlg=carEl('carDlg'); if(!dlg) return;
  document.querySelectorAll('input[name="carStyle"]').forEach(function(r){ r.addEventListener('change',function(){ var st=__car; if(st){ st.style=r.value; carPreview(st); } }); });
  carEl('carPrev').addEventListener('click',function(){ var st=__car; if(st){ st.cur--; carPreview(st); } });
  carEl('carNext').addEventListener('click',function(){ var st=__car; if(st){ st.cur++; carPreview(st); } });
  carEl('carPlan').addEventListener('click',carPlan);
  carEl('carGo').addEventListener('click',carSave);
  carEl('carPdf').addEventListener('click',carDownloadAll);
  carEl('carOne').addEventListener('click',carDownloadOne);
  carEl('carCancel').addEventListener('click',function(){
    var st=__car;
    if(st&&st.busy&&st.abort){ st.cancel=true; st.abort.abort(); carEl('carStatus').textContent='Cancelling…'; return; }
    dlg.close?dlg.close():dlg.removeAttribute('open');
  });
  dlg.addEventListener('close',function(){ var st=__car; if(st){ st.open=false; st.cancel=true; if(st.abort) st.abort.abort(); } });
})();
`;
