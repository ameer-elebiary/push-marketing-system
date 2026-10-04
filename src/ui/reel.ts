/**
 * The free reel maker: a post's image and hook lines drawn as a 9:16 clip on a
 * <canvas> and encoded in the browser, then stored with POST /posts/:id/reel.
 * No server video model and no paid API, so it costs nothing to run.
 *
 * Encoding: WebCodecs H.264 into a small MP4 writer below (Instagram, TikTok
 * and Shorts want MP4/H.264). Where WebCodecs H.264 is missing, MediaRecorder
 * records the canvas in real time; that is WebM on some browsers, and the
 * dialog says Instagram may not take it.
 *
 * String.raw: this ships as-is, so regex escapes are written once, not doubled.
 * No ${...} and no backticks inside. test/reel-client.test.ts runs the pure parts.
 */
export var REEL_JS = String.raw`
var REEL_W=1080, REEL_H=1920, REEL_FPS=30, REEL_BITRATE=5000000, REEL_COBALT='#0071E3';

// ---- pure helpers (tested) ----
function reelIsRtl(s){ return /[֐-ࣿיִ-﷿ﹰ-﻿]/.test(String(s||'')); }
// Reels and TikTok cover the top ~14% (tabs), the bottom ~20% (caption) and a column on the
// right (like, comment, share: ~140px at 1080 wide) with their UI, whatever the text direction.
function reelSafeZone(W,H){ return {x0:Math.round(W*0.07), x1:W-Math.round(W*0.13), y0:Math.round(H*0.14), y1:Math.round(H*0.80)}; }
function reelFont(size,weight,rtl){ return weight+' '+size+'px '+(rtl?'Alexandria, Onest':'Onest, Alexandria')+', system-ui, sans-serif'; }
// The hook: the post's first short lines, no links or hashtags, long sentences cut at word breaks.
function reelCaptionLines(body,max){
  max=max||4; var out=[];
  String(body||'').replace(/https?:\/\/\S+/g,' ').split(/\n+/).forEach(function(para){
    // Sentence ends, without a regex lookbehind (Safari before 16.4 has none).
    para.replace(/([.!?؟。…])\s+/g,'$1\n').split('\n').forEach(function(s){
      s=s.replace(/(^|\s)#\S+/g,' ').replace(/\s+/g,' ').trim();
      if(!/[\p{L}\p{N}]/u.test(s)) return;
      // Long sentences become even pieces (~32 characters, ~26 for the wider Arabic face): one line each on screen.
      var per=reelIsRtl(s)?26:32, target=s.length/Math.ceil(s.length/per);
      out.push.apply(out,reelLines(s.split(' '),function(t){ return t.length<=target+2; },function(t){ return t.length<=target+6; }));
    });
  });
  return out.slice(0,max);
}
// Line breaks at phrase points: after a clause mark (2), before a conjunction (1).
// ponytail: a و/ف prefix is guessed from the word's shape (وقت is a noun, not "and"); it only
// nudges a break that would happen anyway within the line's last 40%, so a wrong guess is cheap.
var REEL_CONJ=/^(و|ف|بس|لكن|ولكن|بل|ثم|علشان|عشان|وعلشان|وعشان|لأن|لان|بعدين|وبعدين|فبعدين|حتى|and|but|so|or|with|for|to)$/i;
// after: the word after next, if any. بس that ends the phrase means "only", not "but".
function reelBreakScore(prev,next,after){
  if(/[،؛,;:.!?؟…]$/.test(prev)) return 2;
  if(next==='بس'&&!after) return 0;
  if(REEL_CONJ.test(next)||(/^[وف][^\s]{3,}$/.test(next)&&!/^في/.test(next))) return 1;
  return 0;
}
// Words into lines that each pass fits(line). Fills a line, then steps back to the best phrase
// point that keeps it at least 60% full, or one word on when that reaches a phrase point and the line
// still passes loose(line) (captions: a few characters over; default: no overflow at all).
// A one-word last line joins the line above, or the lines get narrower until it has company,
// or it takes a word from the line above.
function reelLines(words,fits,loose){
  loose=loose||fits;
  // Stand-alone punctuation ("بس ،") sticks to the word before it, so it is never a line or a "word".
  words=words.filter(Boolean).reduce(function(a,w){ if(a.length&&/^[،؛,;:.!?؟]+$/.test(w)) a[a.length-1]+=w; else a.push(w); return a; },[]);
  // A one-letter Arabic word ("ب ٧٥", "و ده") belongs to the word after it: never leave it at a line's end.
  words=words.reduce(function(a,w){ if(a.length&&/^[بلكوف]$/.test(a[a.length-1])) a[a.length-1]+=' '+w; else a.push(w); return a; },[]);
  var n=words.length;
  function fill(cap){
    var ok=function(t){ return t.length<=cap&&fits(t); }, lok=function(t){ return t.length<=cap&&loose(t); };
    var lines=[], i=0;
    while(i<n){
      var j=i+1;
      while(j<n&&ok(words.slice(i,j+1).join(' '))) j++;
      if(j<n){
        var full=words.slice(i,j).join(' ').length, best=j, top=0;
        var ahead=j+1===n?2:j+1<n?reelBreakScore(words[j],words[j+1],words[j+2]):0;
        if(ahead&&lok(words.slice(i,j+1).join(' '))){ best=j+1; top=ahead; }
        for(var k=j;k>=i+2;k--){
          if(words.slice(i,k).join(' ').length<full*0.6) break;
          var sc=reelBreakScore(words[k-1],words[k],words[k+1]);
          if(sc>top){ top=sc; best=k; }
        }
        j=best;
      }
      lines.push(words.slice(i,j).join(' ')); i=j;
    }
    return lines;
  }
  function orphan(ls){ return ls.length>1&&ls[ls.length-1].indexOf(' ')<0; }
  var lines=fill(Infinity), L=lines.length;
  if(!orphan(lines)) return lines;
  var both=lines[L-2]+' '+lines[L-1];
  if(fits(both)) return lines.slice(0,L-2).concat([both]);
  var cap=Math.max.apply(null,lines.map(function(l){ return l.length; }));
  while(--cap>0){ var t=fill(cap); if(t.length>L) break; if(!orphan(t)) return t; }
  // Last resort: take one word down from the line above, when it can spare one.
  var pw=lines[L-2].split(' '), m=pw[pw.length-1]+' '+lines[L-1];
  if(pw.length>=3&&fits(m)){ pw.pop(); lines[L-2]=pw.join(' '); lines[L-1]=m; }
  return lines;
}
function reelWrap(text,maxW,measure){
  return reelLines(String(text).split(/\s+/),function(t){ return measure(t)<=maxW; });
}
// When each caption comes in: from 0.4s, all in by ~65% of the clip, so the last one is read.
function reelTimeline(n,dur){
  var span=dur*0.65-0.4, out=[];
  for(var i=0;i<n;i++) out.push({start:0.4+i*span/Math.max(1,n)});
  return out;
}
// Where every piece of text sits, for one preset. measure(text,font) -> px width.
function reelLayout(o,measure){
  var W=o.W||REEL_W, H=o.H||REEL_H, z=reelSafeZone(W,H), maxW=z.x1-z.x0;
  var lines=(o.lines||[]).filter(Boolean).slice(0,4), n=lines.length, tl=reelTimeline(n,o.dur), blocks=[], panel=null;
  var brandRtl=reelIsRtl(o.brand);
  if(o.preset==='bold'){
    lines.forEach(function(text,i){
      var rtl=reelIsRtl(text), size=128, wrapped;
      for(;;){ wrapped=reelWrap(text,maxW,function(t){ return measure(t,reelFont(size,800,rtl)); }); if(wrapped.length<=4||size<=56) break; size-=8; }
      var lh=Math.round(size*1.18), h=wrapped.length*lh+28, top=Math.round((z.y0+z.y1)/2-h/2);
      blocks.push({text:text, lines:wrapped, rtl:rtl, size:size, weight:800, lh:lh, top:top, bottom:top+h, x:Math.round((z.x0+z.x1)/2), align:'center', start:tl[i].start, end:i<n-1?tl[i+1].start:o.dur, solo:true});
    });
  } else {
    // Clean puts each line on a dark chip (legible on any image); pad keeps the chip inside the zone.
    var isBrand=o.preset==='brand', size=isBrand?54:60, lh=Math.round(size*(isBrand?1.25:1.42)), gap=Math.round(lh*(isBrand?0.3:0.12)), pad=isBrand?44:22, inner=maxW-2*pad;
    var caps=lines.map(function(text,i){ var rtl=reelIsRtl(text); return {text:text, rtl:rtl, lines:reelWrap(text,inner,function(t){ return measure(t,reelFont(size,600,rtl)); }), start:tl[i].start}; });
    var textH=caps.reduce(function(s,c,i){ return s+c.lines.length*lh+(i?gap:0); },0);
    var brandH=isBrand&&o.brand?Math.round(34*1.7):0, y;
    if(isBrand){
      panel={x0:z.x0, x1:z.x1, bottom:z.y1, top:z.y1-(pad*2+brandH+textH), rtl:brandRtl};
      if(brandH) blocks.push({text:o.brand, lines:[o.brand], rtl:brandRtl, size:34, weight:700, lh:brandH, top:panel.top+pad, bottom:panel.top+pad+brandH, x:brandRtl?z.x1-pad:z.x0+pad, align:'start', start:0.5, end:o.dur, alpha:0.85, caps:true});
      y=panel.top+pad+brandH;
    } else y=z.y1-28-textH;
    caps.forEach(function(c,i){
      var h=c.lines.length*lh;
      // Clean: centred chips in the safe zone. Brand: from the panel's start edge (right for RTL).
      blocks.push({text:c.text, lines:c.lines, rtl:c.rtl, size:size, weight:600, lh:lh, top:y, bottom:y+h, x:isBrand?(c.rtl?z.x1-pad:z.x0+pad):Math.round((z.x0+z.x1)/2), align:isBrand?'start':'center', start:c.start+(isBrand?0.4:0), end:o.dur, slide:!isBrand});
      y+=h+gap;
    });
  }
  // A brand-kit logo takes the brand name's place at the top.
  if(o.brand&&o.preset!=='brand'&&!o.logo) blocks.push({text:o.brand, lines:[o.brand], rtl:brandRtl, size:34, weight:700, lh:48, top:z.y0, bottom:z.y0+48, x:brandRtl?z.x1:z.x0, align:'start', start:0, end:o.dur, alpha:0.85, caps:true, shadow:true});
  return {W:W, H:H, preset:o.preset, dur:o.dur, zone:z, blocks:blocks, panel:panel, captions:n};
}
// AudioSpecificConfig for AAC-LC, for when the encoder does not hand one over.
function reelAsc(sr,ch){
  var f=[96000,88200,64000,48000,44100,32000,24000,22050,16000,12000,11025,8000].indexOf(sr);
  if(f<0) throw new Error('unsupported sample rate');
  return new Uint8Array([2<<3|f>>1,(f&1)<<7|ch<<3]);
}
// The voice-over comes in a little after the clip starts, and the clip runs on past its last word.
var REEL_VOICE_LEAD=0.3, REEL_SR=48000;
function reelDurFor(dur,voiceSec){ return voiceSec?Math.max(dur,Math.ceil(REEL_VOICE_LEAD+voiceSec+0.7)):dur; }
// The narration on a silent track exactly as long as the clip. buf: an AudioBuffer at REEL_SR.
function reelVoicePcm(buf,dur){
  var pcm=new Float32Array(Math.round(dur*REEL_SR)), src=buf.getChannelData(0), at=Math.round(REEL_VOICE_LEAD*REEL_SR);
  pcm.set(src.subarray(0,Math.max(0,pcm.length-at)),at); return pcm;
}
// A minimal MP4 (ftyp, moov first for fast start, mdat) holding one H.264 track, and an
// AAC track when o.audio is given: {samples:[Uint8Array], asc, sampleRate, channels, bitrate}.
// samples: [{data:Uint8Array, key:bool, ts:microseconds}] in decode order; avcC from the encoder.
// ponytail: one chunk per track (all video, then all audio), not interleaved; fine at this size.
function reelMuxMp4(samples,o){
  var n=samples.length, TS=o.fps*1000, D=1000, i, au=o.audio||null, an=au?au.samples.length:0;
  // ponytail: no ctts/B-frames. Baseline H.264 never reorders; anything else is refused here.
  for(i=1;i<n;i++) if(samples[i].ts<samples[i-1].ts) throw new Error('reordered frames');
  function cat(parts){ var len=0, off=0; parts.forEach(function(p){ len+=p.length; }); var out=new Uint8Array(len); parts.forEach(function(p){ out.set(p,off); off+=p.length; }); return out; }
  function u8(a){ return a instanceof Uint8Array?a:new Uint8Array(a); }
  function u32(v){ return [v>>>24&255,v>>>16&255,v>>>8&255,v&255]; }
  function u16(v){ return [v>>>8&255,v&255]; }
  function str(s){ return Array.prototype.map.call(s,function(c){ return c.charCodeAt(0); }); }
  function box(type){ var body=cat(Array.prototype.slice.call(arguments,1).map(u8)); return cat([u8(u32(body.length+8)),u8(str(type)),body]); }
  function full(type,v,flags){ return box.apply(null,[type,[v,flags>>16&255,flags>>8&255,flags&255]].concat(Array.prototype.slice.call(arguments,3))); }
  // ES_Descriptor > DecoderConfigDescriptor (MPEG-4 audio) > AudioSpecificConfig, then SLConfig. All short: one-byte lengths.
  function esds(asc,rate){
    var dsi=[5,asc.length].concat(Array.prototype.slice.call(asc));
    var dcd=[4,13+dsi.length,0x40,0x15,0,0,0].concat(u32(rate),u32(rate),dsi);
    return full('esds',0,0,[3,3+dcd.length+3,0,0,0].concat(dcd,[6,1,2]));
  }
  var M=[].concat(u32(0x10000),u32(0),u32(0),u32(0),u32(0x10000),u32(0),u32(0),u32(0),u32(0x40000000));
  var dur=n*D, vDur=Math.round(dur*1000/TS), aDur=au?Math.round(an*1024*1000/au.sampleRate):0, mvDur=Math.max(vDur,aDur), sizes=[], keys=[], total=0, asizes=[], atotal=0;
  samples.forEach(function(s,k){ sizes.push.apply(sizes,u32(s.data.length)); if(s.key) keys.push.apply(keys,u32(k+1)); total+=s.data.length; });
  if(au) au.samples.forEach(function(s){ asizes.push.apply(asizes,u32(s.length)); atotal+=s.length; });
  function audioTrak(off){
    // AAC-LC: 1024 samples a frame, so the track's clock is the sample rate and every frame lasts 1024 ticks.
    return box('trak',
      full('tkhd',0,3,u32(0),u32(0),u32(2),u32(0),u32(aDur),u32(0),u32(0),u16(0),u16(0),u16(0x100),u16(0),M,u32(0),u32(0)),
      box('mdia',
        full('mdhd',0,0,u32(0),u32(0),u32(au.sampleRate),u32(an*1024),u16(0x55c4),u16(0)),
        full('hdlr',0,0,u32(0),str('soun'),u32(0),u32(0),u32(0),str('SoundHandler'),[0]),
        box('minf',
          full('smhd',0,0,u16(0),u16(0)),
          box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),
          box('stbl',
            full('stsd',0,0,u32(1),box('mp4a',[0,0,0,0,0,0],u16(1),u32(0),u32(0),u16(au.channels),u16(16),u16(0),u16(0),u32(au.sampleRate*65536),esds(au.asc,au.bitrate))),
            full('stts',0,0,u32(1),u32(an),u32(1024)),
            full('stsc',0,0,u32(1),u32(1),u32(an),u32(1)),
            full('stsz',0,0,u32(0),u32(an),asizes),
            full('stco',0,0,u32(1),u32(off))))));
  }
  function moov(off){
    return box('moov',
      full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(mvDur),u32(0x10000),u16(0x100),u16(0),u32(0),u32(0),M,new Array(24).fill(0),u32(au?3:2)),
      box('trak',
        full('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(vDur),u32(0),u32(0),u16(0),u16(0),u16(0),u16(0),M,u32(o.width*65536),u32(o.height*65536)),
        box('mdia',
          full('mdhd',0,0,u32(0),u32(0),u32(TS),u32(dur),u16(0x55c4),u16(0)),
          full('hdlr',0,0,u32(0),str('vide'),u32(0),u32(0),u32(0),str('VideoHandler'),[0]),
          box('minf',
            full('vmhd',0,1,u16(0),u16(0),u16(0),u16(0)),
            box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),
            box('stbl',
              full('stsd',0,0,u32(1),box('avc1',[0,0,0,0,0,0],u16(1),u16(0),u16(0),u32(0),u32(0),u32(0),u16(o.width),u16(o.height),u32(0x480000),u32(0x480000),u32(0),u16(1),new Array(32).fill(0),u16(0x18),u16(0xffff),box('avcC',o.avcC))),
              full('stts',0,0,u32(1),u32(n),u32(D)),
              full('stss',0,0,u32(keys.length/4),keys),
              full('stsc',0,0,u32(1),u32(1),u32(n),u32(1)),
              full('stsz',0,0,u32(0),u32(n),sizes),
              full('stco',0,0,u32(1),u32(off)))))),
      au?audioTrak(off+total):[]);
  }
  var ftyp=box('ftyp',str('isom'),u32(512),str('isom'),str('iso2'),str('avc1'),str('mp41'));
  var mv=moov(ftyp.length+moov(0).length+8);
  return cat([ftyp,mv,u8(u32(total+atotal+8)),u8(str('mdat'))].concat(samples.map(function(s){ return s.data; }),au?au.samples:[]));
}

// ---- drawing ----
function reelEase(x){ x=Math.min(1,Math.max(0,x)); return 1-Math.pow(1-x,3); }
function reelCover(ctx,img,x,y,w,h,scale,dx){
  var s=Math.max(w/img.width,h/img.height)*scale, iw=img.width*s, ih=img.height*s;
  ctx.drawImage(img,x+(w-iw)/2+(dx||0),y+(h-ih)/2,iw,ih);
}
// A logo inside maxW x maxH, its shape kept.
function reelFitLogo(w,h,maxW,maxH){ var s=Math.min(maxW/Math.max(1,w),maxH/Math.max(1,h)); return {w:Math.round(w*s), h:Math.round(h*s)}; }
// On a white plate: any logo, dark or light, reads on any picture. r: {x,y,w,h,pad}.
function reelLogo(ctx,img,r){
  ctx.save(); ctx.shadowColor='rgba(0,0,0,0.25)'; ctx.shadowBlur=12; ctx.fillStyle='#fff';
  reelRound(ctx,r.x-r.pad,r.y-r.pad,r.w+2*r.pad,r.h+2*r.pad,16); ctx.fill(); ctx.shadowBlur=0;
  ctx.drawImage(img,r.x,r.y,r.w,r.h); ctx.restore();
}
function reelRound(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function reelDraw(ctx,sc,t){
  var W=sc.W, H=sc.H, p=Math.min(1,t/sc.dur), z=sc.zone, g;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.shadowBlur=0;
  ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
  if(sc.preset==='clean'){
    // Slow Ken Burns: a 12% push-in with a small drift.
    reelCover(ctx,sc.img,0,0,W,H,1+0.12*p,24-48*p);
    g=ctx.createLinearGradient(0,H*0.45,0,H); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.8)');
    ctx.fillStyle=g; ctx.fillRect(0,H*0.45,W,H*0.55);
    g=ctx.createLinearGradient(0,0,0,H*0.28); g.addColorStop(0,'rgba(0,0,0,0.45)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H*0.28);
  } else if(sc.preset==='bold'){
    reelCover(ctx,sc.img,0,0,W,H,1.06+0.08*p,0);
    ctx.fillStyle='rgba(8,10,16,0.62)'; ctx.fillRect(0,0,W,H);
  } else {
    ctx.drawImage(sc.bg,0,0,W,H); ctx.fillStyle='rgba(8,10,16,0.45)'; ctx.fillRect(0,0,W,H);
    // The whole image, framed above the lower third: nothing of it is cropped away.
    var top=Math.round(H*0.09), bot=(sc.panel?sc.panel.top:z.y1)-40, aw=z.x1-z.x0, ah=Math.max(200,bot-top);
    var s=Math.min(aw/sc.img.width,ah/sc.img.height), iw=sc.img.width*s, ih=sc.img.height*s, ix=z.x0+(aw-iw)/2, iy=top+(ah-ih)/2;
    ctx.save(); reelRound(ctx,ix,iy,iw,ih,28); ctx.clip(); reelCover(ctx,sc.img,ix,iy,iw,ih,1+0.06*p,0); ctx.restore();
    if(sc.panel){
      var a=reelEase((t-0.2)/0.6), pw=(sc.panel.x1-sc.panel.x0)*a, px=sc.panel.rtl?sc.panel.x1-pw:sc.panel.x0;
      if(pw>1){ ctx.fillStyle=sc.color||REEL_COBALT; reelRound(ctx,px,sc.panel.top,pw,sc.panel.bottom-sc.panel.top,24); ctx.fill(); }
    }
  }
  sc.blocks.forEach(function(b){ reelDrawBlock(ctx,sc,b,t); });
  if(sc.logo){
    var f=reelFitLogo(sc.logo.naturalWidth||sc.logo.width,sc.logo.naturalHeight||sc.logo.height,300,96);
    ctx.globalAlpha=reelEase(t/0.5); reelLogo(ctx,sc.logo,{x:z.x0+16, y:z.y0+16, w:f.w, h:f.h, pad:16});
  }
  ctx.restore();
}
function reelDrawBlock(ctx,sc,b,t){
  var a=reelEase((t-b.start)/0.45);
  if(b.solo&&b.end<sc.dur) a=Math.min(a,1-reelEase((t-(b.end-0.25))/0.25));
  if(a<=0) return;
  ctx.save();
  ctx.globalAlpha=a*(b.alpha||1); ctx.font=reelFont(b.size,b.weight,b.rtl); ctx.direction=b.rtl?'rtl':'ltr';
  ctx.textBaseline='top'; ctx.textAlign=b.align; ctx.fillStyle='#fff';
  if(sc.preset!=='brand'||b.shadow){ ctx.shadowColor='rgba(0,0,0,0.5)'; ctx.shadowBlur=16; }
  var dy=b.slide?(1-a)*28:0, cy=(b.top+b.bottom)/2;
  if(b.slide){
    ctx.save(); ctx.fillStyle='rgba(10,12,18,0.62)';
    b.lines.forEach(function(l,i){
      var w=ctx.measureText(l).width, x=b.align==='center'?b.x-w/2-22:b.rtl?b.x-w-22:b.x-22;
      reelRound(ctx,x,b.top+i*b.lh+dy-Math.round(b.size*0.16),w+44,Math.round(b.size*1.32),14); ctx.fill();
    });
    ctx.restore();
  }
  if(b.solo){ var s=0.88+0.12*a; ctx.translate(b.x,cy); ctx.scale(s,s); ctx.translate(-b.x,-cy); }
  (b.caps?b.lines.map(function(l){ return l.toUpperCase(); }):b.lines).forEach(function(l,i){ ctx.fillText(l,b.x,b.top+i*b.lh+dy); });
  if(b.solo){
    // Under the last line, sized to that line as drawn (measured in the loaded face).
    var w=ctx.measureText(b.lines[b.lines.length-1]).width;
    var u=w*0.6*reelEase((t-b.start-0.15)/0.5); ctx.shadowBlur=0; ctx.fillStyle=sc.color||REEL_COBALT;
    ctx.fillRect(b.x-u/2,b.top+b.lines.length*b.lh+8,u,12);
  }
  ctx.restore();
}

// ---- encoding ----
function reelBytes(d){ return d instanceof ArrayBuffer?new Uint8Array(d.slice(0)):new Uint8Array(d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength)); }
async function reelPickCodec(){
  if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined') return null;
  // Constrained Baseline, level 4.0/4.2: big enough for 1080x1920, accepted everywhere, no B-frames.
  var list=['avc1.42e028','avc1.42e02a','avc1.42c028'];
  for(var i=0;i<list.length;i++){
    var cfg={codec:list[i], width:REEL_W, height:REEL_H, bitrate:REEL_BITRATE, framerate:REEL_FPS, avc:{format:'avc'}};
    try{ var s=await VideoEncoder.isConfigSupported(cfg); if(s&&s.supported) return cfg; }catch(e){}
  }
  return null;
}
async function reelPickAac(){
  if(typeof AudioEncoder==='undefined'||typeof AudioData==='undefined') return null;
  var cfg={codec:'mp4a.40.2', sampleRate:REEL_SR, numberOfChannels:1, bitrate:96000};
  try{ var s=await AudioEncoder.isConfigSupported(cfg); if(s&&s.supported) return cfg; }catch(e){}
  return null;
}
// The voice-over track as AAC frames, for reelMuxMp4's o.audio.
async function reelEncodeAac(pcm,cfg){
  var frames=[], asc=null, failure=null;
  var enc=new AudioEncoder({
    output:function(chunk,meta){
      if(!asc&&meta&&meta.decoderConfig&&meta.decoderConfig.description) asc=reelBytes(meta.decoderConfig.description);
      var b=new Uint8Array(chunk.byteLength); chunk.copyTo(b); frames.push(b);
    },
    error:function(e){ failure=e; }
  });
  try{
    enc.configure(cfg);
    for(var i=0;i<pcm.length;i+=cfg.sampleRate){
      var part=pcm.slice(i,Math.min(pcm.length,i+cfg.sampleRate));
      var d=new AudioData({format:'f32-planar', sampleRate:cfg.sampleRate, numberOfFrames:part.length, numberOfChannels:1, timestamp:Math.round(i*1000000/cfg.sampleRate), data:part});
      enc.encode(d); d.close();
    }
    await enc.flush();
  } finally { if(enc.state!=='closed') enc.close(); }
  if(failure) throw failure;
  if(!frames.length) throw new Error('the encoder gave no AAC audio');
  return {samples:frames, asc:asc||reelAsc(cfg.sampleRate,1), sampleRate:cfg.sampleRate, channels:1, bitrate:cfg.bitrate};
}
function reelCancelled(){ var e=new Error('cancelled'); e.name='AbortError'; return e; }
async function reelEncodeMp4(canvas,ctx,sc,cfg,onProgress,isCancelled,audio){
  var samples=[], desc=null, failure=null, n=Math.round(sc.dur*REEL_FPS);
  var enc=new VideoEncoder({
    output:function(chunk,meta){
      if(!desc&&meta&&meta.decoderConfig&&meta.decoderConfig.description) desc=reelBytes(meta.decoderConfig.description);
      var b=new Uint8Array(chunk.byteLength); chunk.copyTo(b); samples.push({data:b, key:chunk.type==='key', ts:chunk.timestamp});
    },
    error:function(e){ failure=e; }
  });
  try{
    enc.configure(cfg);
    for(var i=0;i<n;i++){
      if(isCancelled()) throw reelCancelled();
      if(failure) throw failure;
      reelDraw(ctx,sc,i/REEL_FPS);
      var f=new VideoFrame(canvas,{timestamp:Math.round(i*1000000/REEL_FPS), duration:Math.round(1000000/REEL_FPS)});
      enc.encode(f,{keyFrame:i%(REEL_FPS*2)===0}); f.close();
      while(enc.encodeQueueSize>6) await new Promise(function(r){ setTimeout(r,4); });
      if(i%6===0){ onProgress(i/n); await new Promise(function(r){ setTimeout(r,0); }); }
    }
    await enc.flush();
  } finally { if(enc.state!=='closed') enc.close(); }
  if(failure) throw failure;
  if(!desc) throw new Error('the encoder gave no H.264 settings');
  return new Blob([reelMuxMp4(samples,{width:REEL_W, height:REEL_H, fps:REEL_FPS, avcC:desc, audio:audio||null})],{type:'video/mp4'});
}
// Fallback: record the canvas as it plays. Real time, and the tab must stay open.
// voice: {buf:AudioBuffer, ac:AudioContext made on the click} mixes the narration in.
// What the recorder will save as, with or without sound; '' when it cannot record.
function reelRecType(withVoice){
  if(typeof MediaRecorder==='undefined') return '';
  var types=withVoice
    // No AAC (Chrome on Linux): H.264 with Opus beats a bare video/mp4, which there means VP9.
    ?['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/mp4;codecs=avc1.42E01E,opus','video/mp4;codecs=avc1,opus','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']
    :['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  return types.filter(function(x){ return MediaRecorder.isTypeSupported(x); })[0]||'';
}
async function reelRecord(canvas,ctx,sc,onProgress,isCancelled,voice){
  if(typeof MediaRecorder==='undefined'||!canvas.captureStream) throw new Error('This browser cannot make video. Try Chrome or Edge.');
  var withVoice=!!(voice&&voice.ac);
  var type=reelRecType(withVoice);
  if(!type) throw new Error('This browser cannot make video. Try Chrome or Edge.');
  var stream=canvas.captureStream(REEL_FPS), src=null;
  if(withVoice){
    var dest=voice.ac.createMediaStreamDestination();
    src=voice.ac.createBufferSource(); src.buffer=voice.buf; src.connect(dest);
    stream=new MediaStream(stream.getVideoTracks().concat(dest.stream.getAudioTracks()));
  }
  var rec=new MediaRecorder(stream,{mimeType:type, videoBitsPerSecond:REEL_BITRATE}), parts=[];
  rec.ondataavailable=function(e){ if(e.data&&e.data.size) parts.push(e.data); };
  var stopped=new Promise(function(r){ rec.onstop=r; });
  reelDraw(ctx,sc,0); rec.start(250);
  if(src) src.start(voice.ac.currentTime+REEL_VOICE_LEAD);
  var t0=performance.now();
  await new Promise(function(done){
    (function tick(){
      var t=(performance.now()-t0)/1000;
      if(isCancelled()||t>=sc.dur){ done(); return; }
      reelDraw(ctx,sc,t); onProgress(t/sc.dur); requestAnimationFrame(tick);
    })();
  });
  if(src) try{ src.stop(); }catch(e){}
  rec.stop(); stream.getTracks().forEach(function(k){ k.stop(); }); await stopped;
  if(isCancelled()) throw reelCancelled();
  return new Blob(parts,{type:type.split(';')[0]});
}

// ---- the dialog ----
var __reel=null;
function reelEl(id){ return document.getElementById(id); }
function reelBlur(img){
  // Down to 36x64 and back up: a soft blur every browser can do (ctx.filter is not everywhere).
  var c=document.createElement('canvas'); c.width=36; c.height=64;
  reelCover(c.getContext('2d'),img,0,0,36,64,1,0); return c;
}
function reelLoadImage(url){
  return new Promise(function(ok,bad){ var img=new Image(); img.onload=function(){ ok(img); }; img.onerror=bad; img.src=url; });
}
function reelLinesNow(){ return reelEl('reelLines').value.split('\n').map(function(s){ return s.trim(); }).filter(Boolean).slice(0,4); }
function reelScene(st,dur){
  var ctx=reelEl('reelCanvas').getContext('2d');
  var preset=(document.querySelector('input[name="reelStyle"]:checked')||{}).value||'clean';
  var logo=reelEl('reelBrand').checked?st.logo:null;
  var sc=reelLayout({preset:preset, dur:dur||Number(reelEl('reelDur').value)||10, lines:reelLinesNow(), brand:reelEl('reelBrand').checked?st.brand:'', logo:!!logo},
    function(text,font){ ctx.font=font; return ctx.measureText(text).width; });
  // The brand kit, when there is one: its colour for the panel and underline, its logo at the top.
  sc.img=st.img; sc.bg=st.bg; sc.logo=logo; sc.color=st.kit&&/^#[0-9a-fA-F]{6}$/.test(st.kit.primary||'')?st.kit.primary:REEL_COBALT; return sc;
}
function reelPreview(st){
  var ctx=reelEl('reelCanvas').getContext('2d'), t0=performance.now();
  st.scene=reelScene(st);
  (function loop(){
    if(__reel!==st||st.busy||!st.open) return;
    reelDraw(ctx,st.scene,((performance.now()-t0)/1000)%st.scene.dur);
    st.raf=requestAnimationFrame(loop);
  })();
}
function reelBusy(st,on){
  st.busy=on;
  ['reelGo','reelLines','reelDur','reelBrand'].forEach(function(id){ reelEl(id).disabled=on; });
  reelEl('reelVoice').disabled=on||st.rtl;
  document.querySelectorAll('input[name="reelStyle"]').forEach(function(r){ r.disabled=on; });
  reelEl('reelProg').hidden=!on;
  reelEl('reelCancel').textContent=on?'Cancel':'Close';
}
async function reelOpenFor(post,brand,onSaved,kit){
  if(!post) return;
  if(!post.image_key){ pmToast('Make an image first. A reel is made from the post’s image.','info'); return; }
  var dlg=reelEl('reelDlg'); if(!dlg) return;
  var st={post:post, brand:brand||'', onSaved:onSaved, open:true, busy:false, cancel:false, kit:kit||null, logo:null, cfg:null, aac:null, rtl:reelIsRtl(post.body)};
  __reel=st;
  reelEl('reelLines').value=reelCaptionLines(post.body,4).join('\n');
  reelEl('reelLines').lang=st.rtl?'ar':'';
  // The free voice model speaks no Arabic: the option stays off, and says so.
  reelEl('reelVoice').checked=false; reelEl('reelVoiceNote').hidden=!st.rtl;
  reelEl('reelErr').textContent=''; reelEl('reelStatus').textContent=''; reelEl('reelBar').value=0;
  reelEl('reelFormat').textContent='';
  reelBusy(st,false); reelEl('reelGo').disabled=true;
  if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  try{
    st.img=await reelLoadImage('/media/'+encodeURIComponent(post.image_plain_key||post.image_key));
    await Promise.all([document.fonts.load(reelFont(64,600,false)),document.fonts.load(reelFont(64,800,false)),document.fonts.load(reelFont(64,600,true),'ع'),document.fonts.load(reelFont(64,800,true),'ع')]).catch(function(){});
    // Layout measures text: measuring before the face is in gives the fallback's widths.
    if(document.fonts.ready) await document.fonts.ready;
  }catch(e){ reelEl('reelErr').textContent='Could not load this post’s image. Make the image again, then try.'; return; }
  if(kit&&kit.logo_key) st.logo=await reelLoadImage('/media/'+encodeURIComponent(kit.logo_key)).catch(function(){ return null; });
  if(__reel!==st||!st.open) return;
  st.bg=reelBlur(st.img);
  st.cfg=await reelPickCodec();
  st.aac=st.cfg?await reelPickAac():null;
  reelFormatNote(st);
  reelEl('reelGo').disabled=false;
  reelPreview(st);
}
// The browser hint only when this browser's encoders (WebCodecs H.264/AAC, then the recorder) really fall short.
function reelFormatNote(st){
  var voice=reelEl('reelVoice').checked;
  if(st.cfg&&(!voice||st.aac)){ reelEl('reelFormat').textContent='Saves as MP4 (H.264'+(voice?', AAC sound':'')+'): ready for Instagram Reels, TikTok, Facebook and Shorts.'; return; }
  // With sound, only AAC in MP4 is safe for Instagram and TikTok (Chrome on Linux records Opus).
  var rec=reelRecType(voice), ok=voice?/mp4a/.test(rec):/^video[/]mp4/.test(rec);
  reelEl('reelFormat').textContent=(st.cfg?'With voice-over, this browser records the clip as it plays (keep this tab open).':'This browser records the clip as it plays (keep this tab open).')
    +(ok?' It still saves as MP4.'
      :voice?' Its sound is not AAC, which Instagram and TikTok may not take. For an MP4 they take, untick Voice-over and add sound in the app, or use Chrome or Edge on Windows or Mac.'
      :' It saves as WebM, which Instagram and TikTok may not take. Use Chrome or Edge for MP4.');
}
// The narration as an AudioBuffer at REEL_SR, made once per caption text while the dialog is open.
async function reelVoice(st,text){
  if(st.voice&&st.voice.text===text) return st.voice;
  var r=await fetch('/api/studio/posts/'+encodeURIComponent(st.post.id)+'/voice',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({text:text}),signal:st.abort?st.abort.signal:undefined});
  if(!r.ok){ var j=await r.json().catch(function(){ return {}; }); throw new Error(j.error||('Could not make the voice-over ('+r.status+')')); }
  var bytes=await r.arrayBuffer(), OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!OAC) throw new Error('This browser cannot add a voice-over. Try Chrome or Edge.');
  var oac=new OAC(1,1,REEL_SR);
  var buf=await new Promise(function(ok,bad){ var p=oac.decodeAudioData(bytes,ok,bad); if(p&&p.then) p.then(ok,bad); });
  st.voice={text:text, buf:buf};
  return st.voice;
}
async function reelMake(){
  var st=__reel; if(!st||st.busy||!st.img) return;
  var sc=reelScene(st);
  if(!sc.captions){ reelEl('reelErr').textContent='Add at least one caption line.'; return; }
  var wantVoice=reelEl('reelVoice').checked&&!st.rtl;
  // Made here, on the click: an AudioContext started later may stay silent (autoplay rules). Only the recorder uses it.
  var AC=window.AudioContext||window.webkitAudioContext, ac=wantVoice&&AC?new AC():null;
  if(ac&&ac.resume) ac.resume().catch(function(){});
  reelEl('reelErr').textContent=''; st.cancel=false; reelBusy(st,true); cancelAnimationFrame(st.raf);
  var canvas=reelEl('reelCanvas'), ctx=canvas.getContext('2d'), bar=reelEl('reelBar'), status=reelEl('reelStatus');
  var isCancelled=function(){ return st.cancel||__reel!==st; };
  var prog=function(x){ bar.value=x; status.textContent='Making the reel… '+Math.round(x*100)+'%'; };
  var blob=null, voice=null;
  st.abort=typeof AbortController!=='undefined'?new AbortController():null;
  try{
    if(wantVoice){
      status.textContent='Making the voice-over…';
      voice=await reelVoice(st,reelLinesNow().join('\n'));
      if(isCancelled()) throw reelCancelled();
      // The clip runs as long as the narration needs, never shorter than chosen.
      sc=reelScene(st,reelDurFor(sc.dur,voice.buf.duration));
    }
    if(st.cfg&&(!voice||st.aac)){ try{ blob=await reelEncodeMp4(canvas,ctx,sc,st.cfg,prog,isCancelled,voice?await reelEncodeAac(reelVoicePcm(voice.buf,sc.dur),st.aac):null); }catch(e){ if(e&&e.name==='AbortError') throw e; if(window.console) console.warn('reel: MP4 encoding failed, recording the canvas instead',e); blob=null; } }
    if(!blob){ status.textContent='Recording the reel as it plays…'; blob=await reelRecord(canvas,ctx,sc,prog,isCancelled,voice&&{buf:voice.buf, ac:ac}); }
    bar.value=1; status.textContent='Saving to the post…';
    if(isCancelled()) throw reelCancelled();
    var r=await fetch('/api/studio/posts/'+encodeURIComponent(st.post.id)+'/reel',{method:'POST',headers:{'content-type':blob.type},body:blob,signal:st.abort?st.abort.signal:undefined});
    var j=await r.json().catch(function(){ return {}; });
    if(!r.ok) throw new Error(j.error||('Could not save the reel ('+r.status+')'));
    var mb=(blob.size/1048576).toFixed(1)+' MB';
    pmToast(j.type==='video/webm'?'Reel saved ('+mb+', WebM). Instagram and TikTok may not take WebM: remake it in Chrome or Edge for MP4.':'Reel saved to the post ('+mb+' MP4'+(voice?', '+sc.dur+' s with voice-over).':'). Add sound in the app when you post.')+(j.status==='draft'&&st.post.status!=='draft'?' The post went back to draft for review.':''),j.type==='video/webm'?'info':'ok');
    st.open=false; reelEl('reelDlg').close?reelEl('reelDlg').close():reelEl('reelDlg').removeAttribute('open');
    if(st.onSaved) await st.onSaved();
  }catch(e){
    if(e&&e.name==='AbortError'){ st.note='Cancelled. Nothing was saved.'; }
    else{ status.textContent=''; reelEl('reelErr').textContent=(e&&e.message)||'Could not make the reel'; }
  }finally{
    if(ac&&ac.close) ac.close().catch(function(){});
    if(__reel===st&&st.open){
      reelBusy(st,false); reelPreview(st);
      if(st.note){ reelEl('reelProg').hidden=false; bar.value=0; status.textContent=st.note; st.note=''; }
    }
  }
}
(function(){
  var dlg=reelEl('reelDlg'); if(!dlg) return;
  var redraw=function(){ var st=__reel; if(st&&st.img&&!st.busy){ cancelAnimationFrame(st.raf); reelPreview(st); } };
  ['reelLines','reelDur','reelBrand'].forEach(function(id){ reelEl(id).addEventListener('input',redraw); });
  document.querySelectorAll('input[name="reelStyle"]').forEach(function(r){ r.addEventListener('change',redraw); });
  reelEl('reelDur').addEventListener('input',function(){ reelEl('reelDurOut').textContent=this.value+' s'; });
  reelEl('reelVoice').addEventListener('change',function(){ if(__reel) reelFormatNote(__reel); });
  reelEl('reelGo').addEventListener('click',reelMake);
  reelEl('reelCancel').addEventListener('click',function(){
    var st=__reel;
    if(st&&st.busy){ st.cancel=true; if(st.abort) st.abort.abort(); reelEl('reelStatus').textContent='Cancelling…'; return; }
    dlg.close?dlg.close():dlg.removeAttribute('open');
  });
  // Esc or Close: stop the preview, and stop a render that is under way.
  dlg.addEventListener('close',function(){ var st=__reel; if(st){ var saving=st.busy; st.open=false; st.cancel=true; if(saving&&st.abort) st.abort.abort(); cancelAnimationFrame(st.raf); } });
})();
`;
