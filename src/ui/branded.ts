/**
 * Branded images: the post's plain AI image with a short headline, the brand's
 * logo and colours, drawn on a <canvas> in the browser and stored with
 * POST /posts/:id/branded-image. The plain image stays on the post to go back to.
 *
 * Runs after REEL_JS on the same page and reuses its helpers (reelIsRtl,
 * reelWrap, reelCover, reelRound, reelLoadImage, reelLogo, reelCaptionLines).
 *
 * String.raw: this ships as-is, so regex escapes are written once, not doubled.
 * No dollar-brace and no backticks inside. test/branded-client.test.ts runs the pure parts.
 */
export var BRANDED_JS = String.raw`
var BRAND_W=1080, BRAND_INK='#0B1220';
var BRAND_FACES={onest:'Onest, Alexandria', alexandria:'Alexandria, Onest', serif:'Georgia, "Times New Roman", Alexandria, serif'};

// ---- pure helpers (tested) ----
// Arabic always draws in Alexandria: the only face here that has it.
function brandFont(id,size,rtl){ return (id==='serif'&&!rtl?700:800)+' '+size+'px '+(rtl?'Alexandria, Onest':(BRAND_FACES[id]||BRAND_FACES.onest))+', system-ui, sans-serif'; }
function brandHex(v,fallback){ return /^#[0-9a-fA-F]{6}$/.test(String(v||''))?String(v).toUpperCase():fallback; }
// Dark ink on a light brand colour, white on a dark one (relative luminance).
function brandInk(hex){
  var h=brandHex(hex,'#000000'), c=[1,3,5].map(function(i){ var v=parseInt(h.slice(i,i+2),16)/255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); });
  return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]>0.45?BRAND_INK:'#FFFFFF';
}
// At most 8 words and 60 characters, one line, cut at a word.
function brandClamp(s){
  var w=String(s||'').split('\n')[0].replace(/https?:\/\/\S+/g,' ').replace(/(^|\s)#\S+/g,' ').split(/\s+/).filter(Boolean).slice(0,8);
  while(w.length>1&&w.join(' ').length>60) w.pop();
  return w.join(' ').slice(0,60);
}
// The post's first sentence, as a headline: what the dialog opens with (no AI call).
function brandFirstSentence(body){
  var s=String(body||'').replace(/https?:\/\/\S+/g,' ').replace(/([.!?؟…])\s+/g,'$1\n').split('\n')
    .map(function(x){ return x.replace(/(^|\s)#\S+/g,' ').trim(); }).filter(function(x){ return /[\p{L}\p{N}]/u.test(x); })[0]||'';
  return brandClamp(s);
}
// The last headline used on a post, kept on this device, so reopening starts from it.
function brandLastHeadline(id,v){
  try{ var k='mrkd.bi.headline.'+id; if(v===undefined) return localStorage.getItem(k)||''; localStorage.setItem(k,v); }catch(e){}
  return '';
}
// Where everything sits for one template. measure(text,font) -> px width; logo: {w,h} of the image or null.
function brandLayout(o,measure){
  var W=o.W||BRAND_W, H=o.H||1350, m=Math.round(W*0.06), tpl=o.tpl||'band', text=brandClamp(o.headline), rtl=reelIsRtl(text);
  var maxW=tpl==='tag'?Math.round(W*0.62):W-2*m, size=tpl==='tag'?56:tpl==='overlay'?92:76, maxLines=tpl==='overlay'?4:3, lines=[];
  for(;;){ lines=text?reelWrap(text,maxW,function(t){ return measure(t,brandFont(o.font,size,rtl)); }):[]; if(lines.length<=maxLines||size<=36) break; size-=4; }
  // Arabic needs more room between lines: its marks reach far above and below.
  var lh=Math.round(size*(rtl?1.4:1.2)), textH=lines.length*lh, widest=lines.reduce(function(a,l){ return Math.max(a,measure(l,brandFont(o.font,size,rtl))); },0);
  var sc={W:W, H:H, tpl:tpl, font:o.font, rtl:rtl, size:size, lh:lh, lines:lines, x:rtl?W-m:m, top:0, band:null, tag:null, bar:null, frame:0, logo:null};
  var logoAt=function(corner){
    if(!o.logo) return;
    var f=reelFitLogo(o.logo.w,o.logo.h,Math.round(W*0.26),Math.round(W*0.1)), pad=16, left=(corner==='start')!==rtl;
    sc.logo={w:f.w, h:f.h, pad:pad, x:left?m+pad:W-m-pad-f.w, y:corner==='start'?m+pad:H-m-pad-f.h};
  };
  if(tpl==='tag'){
    // A colour tag at the top start corner, a thin brand frame, the logo bottom end.
    var tp=36; sc.frame=Math.round(W*0.016);
    sc.tag={w:Math.round(widest)+2*tp, h:textH+2*tp, y:m};
    sc.tag.x=rtl?W-m-sc.tag.w:m; sc.top=m+tp; sc.x=rtl?W-m-tp:m+tp;
    sc.bar={x:sc.tag.x, y:sc.tag.y+sc.tag.h, w:sc.tag.w, h:10};
    logoAt('end');
  } else if(tpl==='overlay'){
    // The whole image under a dark gradient, big words at the bottom, an accent bar above them.
    sc.top=H-m-textH; sc.bar={x:rtl?W-m-120:m, y:sc.top-36, w:120, h:12};
    logoAt('start');
  } else {
    // A band of brand colour along the bottom, the accent as its top edge.
    var bp=48, bh=Math.max(textH+2*bp,Math.round(H*0.18));
    sc.band={x:0, y:H-bh, w:W, h:bh}; sc.top=H-bh+Math.round((bh-textH)/2);
    sc.bar={x:0, y:H-bh-10, w:W, h:10};
    logoAt('start');
  }
  return sc;
}

// ---- drawing ----
function brandDraw(ctx,sc,img,logo,kit){
  var W=sc.W, H=sc.H, primary=brandHex(kit&&kit.primary,REEL_COBALT), accent=brandHex(kit&&kit.accent,'#FFFFFF'), g;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.shadowBlur=0;
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  reelCover(ctx,img,0,0,W,H,1,0);
  var ink='#FFFFFF';
  if(sc.tpl==='overlay'){
    g=ctx.createLinearGradient(0,H*0.3,0,H); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.82)');
    ctx.fillStyle=g; ctx.fillRect(0,H*0.3,W,H*0.7);
    g=ctx.createLinearGradient(0,0,0,H*0.25); g.addColorStop(0,'rgba(0,0,0,0.35)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H*0.25);
  }
  if(sc.band){ ctx.fillStyle=primary; ctx.fillRect(sc.band.x,sc.band.y,sc.band.w,sc.band.h); ink=brandInk(primary); }
  if(sc.frame){ ctx.strokeStyle=primary; ctx.lineWidth=sc.frame; ctx.strokeRect(sc.frame/2,sc.frame/2,W-sc.frame,H-sc.frame); }
  if(sc.tag&&sc.lines.length){ ctx.fillStyle=primary; reelRound(ctx,sc.tag.x,sc.tag.y,sc.tag.w,sc.tag.h,18); ctx.fill(); ink=brandInk(primary); }
  if(sc.bar&&sc.lines.length){ ctx.fillStyle=accent; ctx.fillRect(sc.bar.x,sc.bar.y,sc.bar.w,sc.bar.h); }
  ctx.font=brandFont(sc.font,sc.size,sc.rtl); ctx.direction=sc.rtl?'rtl':'ltr'; ctx.textAlign='start'; ctx.textBaseline='top'; ctx.fillStyle=ink;
  if(sc.tpl==='overlay'){ ctx.shadowColor='rgba(0,0,0,0.45)'; ctx.shadowBlur=18; }
  sc.lines.forEach(function(l,i){ ctx.fillText(l,sc.x,sc.top+i*sc.lh); });
  ctx.shadowBlur=0;
  if(logo&&sc.logo) reelLogo(ctx,logo,sc.logo);
  ctx.restore();
}

// ---- the dialog ----
var __brand=null;
function brandEl(id){ return document.getElementById(id); }
function brandScene(st){
  var ctx=brandEl('biCanvas').getContext('2d'), canvas=brandEl('biCanvas');
  var tpl=(document.querySelector('input[name="biTpl"]:checked')||{}).value||'band';
  var H=(document.querySelector('input[name="biSize"]:checked')||{}).value==='1080'?1080:1350;
  if(canvas.height!==H) canvas.height=H;
  var font=(st.kit&&st.kit.font)||'onest';
  var sc=brandLayout({tpl:tpl, W:BRAND_W, H:H, headline:brandEl('biHeadline').value, font:font, logo:st.logo?{w:st.logo.naturalWidth||st.logo.width, h:st.logo.naturalHeight||st.logo.height}:null},
    function(text,f){ ctx.font=f; return ctx.measureText(text).width; });
  return sc;
}
function brandRender(){ var st=__brand; if(!st||!st.img) return; brandDraw(brandEl('biCanvas').getContext('2d'),brandScene(st),st.img,st.logo,st.kit); }
async function brandHeadline(st){
  var el=brandEl('biHeadline'), status=brandEl('biStatus'), typed=el.value;
  status.textContent='Writing a headline…'; brandEl('biAi').disabled=true;
  try{
    var r=await fetch('/api/studio/posts/'+encodeURIComponent(st.post.id)+'/headline',{method:'POST',headers:{'content-type':'application/json'}});
    var j=await r.json().catch(function(){ return {}; });
    // Only over words the person has not changed since asking.
    if(__brand===st&&r.ok&&j.headline&&el.value===typed){ el.value=j.headline; el.lang=reelIsRtl(j.headline)?'ar':''; brandLastHeadline(st.post.id,j.headline); brandRender(); }
    status.textContent=r.ok?(j.ai?'':'Taken from the post. Edit it as you like.'):(j.error||'Could not write a headline. Type one.');
  }catch(e){ status.textContent='Could not write a headline. Type one.'; }
  finally{ if(__brand===st) brandEl('biAi').disabled=false; }
}
async function brandOpenFor(post,kit,onSaved){
  if(!post) return;
  if(!post.image_key){ pmToast('Make an image first. The branded image is drawn on it.','info'); return; }
  var dlg=brandEl('biDlg'); if(!dlg) return;
  var st={post:post, kit:kit||null, onSaved:onSaved, img:null, logo:null};
  __brand=st;
  // The last headline used here, else the post's first sentence. The AI writes one only on "Write a headline".
  var h=brandEl('biHeadline'); h.value=brandClamp(brandLastHeadline(post.id))||brandFirstSentence(post.body); h.lang=reelIsRtl(h.value)?'ar':'';
  brandEl('biErr').textContent=''; brandEl('biStatus').textContent=''; brandEl('biGo').disabled=true;
  brandEl('biNoKit').hidden=!!(kit&&(kit.primary||kit.logo_key));
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  try{
    // Always from the plain image: branding a branded one would print two headlines.
    st.img=await reelLoadImage('/media/'+encodeURIComponent(post.image_plain_key||post.image_key));
  }catch(e){ brandEl('biErr').textContent='Could not load this post’s image. Make the image again, then try.'; return; }
  if(kit&&kit.logo_key) st.logo=await reelLoadImage('/media/'+encodeURIComponent(kit.logo_key)).catch(function(){ return null; });
  var f=(kit&&kit.font)||'onest';
  await Promise.all([document.fonts.load(brandFont(f,64,false)),document.fonts.load(brandFont(f,64,true),'ع')]).catch(function(){});
  if(document.fonts.ready) await document.fonts.ready;
  if(__brand!==st) return;
  brandEl('biGo').disabled=false; brandRender();
}
async function brandSave(){
  var st=__brand; if(!st||!st.img) return;
  if(!brandClamp(brandEl('biHeadline').value)){ brandEl('biErr').textContent='Add a headline.'; return; }
  brandEl('biErr').textContent=''; brandEl('biGo').disabled=true; brandEl('biStatus').textContent='Saving to the post…';
  brandRender();
  try{
    var blob=await new Promise(function(ok){ brandEl('biCanvas').toBlob(ok,'image/jpeg',0.9); });
    if(!blob) throw new Error('This browser could not make the image');
    var r=await fetch('/api/studio/posts/'+encodeURIComponent(st.post.id)+'/branded-image',{method:'POST',headers:{'content-type':'image/jpeg'},body:blob});
    var j=await r.json().catch(function(){ return {}; });
    if(!r.ok) throw new Error(j.error||('Could not save the image ('+r.status+')'));
    brandLastHeadline(st.post.id,brandClamp(brandEl('biHeadline').value));
    pmToast('Branded image saved. The plain one is kept: “Use plain image” brings it back.'+(j.status==='draft'&&st.post.status!=='draft'?' The post went back to draft for review.':''),'ok');
    __brand=null; brandEl('biDlg').close?brandEl('biDlg').close():brandEl('biDlg').removeAttribute('open');
    if(st.onSaved) await st.onSaved();
  }catch(e){ brandEl('biErr').textContent=(e&&e.message)||'Could not save the image'; brandEl('biStatus').textContent=''; }
  finally{ if(__brand===st) brandEl('biGo').disabled=false; }
}
async function brandRevert(id,onSaved,was){
  var r=await fetch('/api/studio/posts/'+encodeURIComponent(id)+'/branded-image',{method:'DELETE'});
  var j=await r.json().catch(function(){ return {}; });
  if(!r.ok){ pmToast(j.error||'Could not go back to the plain image'); return; }
  pmToast('Back to the plain image.'+(j.status==='draft'&&was&&was!=='draft'?' The post is a draft again, for review.':''),'ok');
  if(onSaved) await onSaved();
}
(function(){
  var dlg=brandEl('biDlg'); if(!dlg) return;
  brandEl('biHeadline').addEventListener('input',function(){ this.lang=reelIsRtl(this.value)?'ar':''; brandRender(); });
  document.querySelectorAll('input[name="biTpl"],input[name="biSize"]').forEach(function(r){ r.addEventListener('change',brandRender); });
  brandEl('biAi').addEventListener('click',function(){ if(__brand) brandHeadline(__brand); });
  brandEl('biGo').addEventListener('click',brandSave);
  brandEl('biCancel').addEventListener('click',function(){ dlg.close?dlg.close():dlg.removeAttribute('open'); });
  dlg.addEventListener('close',function(){ __brand=null; });
})();
`;
