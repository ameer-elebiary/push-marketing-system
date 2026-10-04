import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REEL_JS } from "../src/ui/reel";
import { AppShell } from "../src/ui/pages";

// The reel maker's pure parts, pulled out of the script the browser runs.
// Loading it touches no DOM: the dialog wiring returns early without #reelDlg.
const R = new Function("document", REEL_JS + "; return { reelCaptionLines, reelIsRtl, reelSafeZone, reelWrap, reelBreakScore, reelTimeline, reelLayout, reelMuxMp4, reelAsc, reelDurFor, reelVoicePcm };")(
  { getElementById: () => null },
) as any;

// A stand-in for canvas measureText: ~0.55em per character.
const measure = (text: string, font: string) => text.length * Number(/(\d+)px/.exec(font)![1]) * 0.55;

describe("caption lines", () => {
  it("are the post's first short lines, without links or hashtags", () => {
    const body = "New beans are in. Roasted this morning in small batches for people who care about the cup!\n\nOrder now https://shop.example/beans #coffee #fresh\nSee you soon";
    const lines = R.reelCaptionLines(body, 4);
    expect(lines[0]).toBe("New beans are in.");
    expect(lines.length).toBeLessThanOrEqual(4);
    for (const l of lines) {
      expect(l.length).toBeLessThanOrEqual(36);
      expect(l).not.toMatch(/https?:|#/);
    }
    // A long sentence is cut into even pieces, not a full line and an orphan.
    expect(lines.slice(1, 4)).toEqual(["Roasted this morning in", "small batches for people", "who care about the cup!"]);
  });
  it("keep Arabic, split on the Arabic question mark, and drop lines with no words", () => {
    const lines = R.reelCaptionLines("هل جربت قهوتنا الجديدة؟ محمصة اليوم\n#قهوة\n🔥🔥", 4);
    expect(lines).toEqual(["هل جربت قهوتنا الجديدة؟", "محمصة اليوم"]);
  });
  it("stop at the limit", () => {
    expect(R.reelCaptionLines("a.\nb.\nc.\nd.\ne.", 3)).toEqual(["a.", "b.", "c."]);
  });
});

describe("Arabic line breaks", () => {
  // A line of up to n characters, so the cases read without a font.
  const wrap = (text: string, n: number) => R.reelWrap(text, n, (t: string) => t.length);
  it("never ends a line on a one-letter Arabic word (ب ٧٥)", () => {
    for (let n = 8; n <= 30; n++)
      for (const l of wrap("بحليب الشوفان ب ٧٥ جنيه؟", n)) expect(l).not.toMatch(/(^|\s)[بلكوف]$/);
  });
  it("break after Arabic punctuation, not one word past it", () => {
    // Plain filling would give "... كل يوم، تعالى" / "جربها بنفسك النهارده".
    expect(wrap("القهوة عندنا طازة كل يوم، تعالى جربها بنفسك النهارده", 34)).toEqual(["القهوة عندنا طازة كل يوم،", "تعالى جربها بنفسك النهارده"]);
    expect(wrap("خلصت القهوة اللي عندك؟ اطلب تاني دلوقتي", 30)).toEqual(["خلصت القهوة اللي عندك؟", "اطلب تاني دلوقتي"]);
  });
  it("break before a conjunction: بس, علشان, عشان, لكن, و", () => {
    expect(wrap("العرض ده لفترة محدودة بس استغل الفرصة النهارده", 30)).toEqual(["العرض ده لفترة محدودة", "بس استغل الفرصة النهارده"]);
    expect(wrap("هنقفل بدري النهارده عشان الصيانة السنوية", 28)).toEqual(["هنقفل بدري النهارده", "عشان الصيانة السنوية"]);
    expect(wrap("السعر زي ما هو لكن الكمية أكبر بكتير", 24)).toEqual(["السعر زي ما هو", "لكن الكمية أكبر بكتير"]);
  });
  it("captions take one word more to land on a phrase point", () => {
    expect(R.reelCaptionLines("احنا بنحمص البن كل يوم الصبح علشان توصلك القهوة طازة وريحتها تملى المكان", 4))
      .toEqual(["احنا بنحمص البن كل يوم الصبح", "علشان توصلك القهوة طازة", "وريحتها تملى المكان"]);
  });
  it("never end on a one-word line", () => {
    // Plain filling leaves "عندنا" alone.
    expect(wrap("قهوة طازة كل يوم الصبح من عندنا", 26)).toEqual(["قهوة طازة كل يوم الصبح", "من عندنا"]);
    for (const n of [12, 16, 20, 24, 28, 32]) {
      const lines = wrap("احنا بنحمص البن كل يوم الصبح علشان توصلك القهوة طازة وريحتها تملى المكان", n);
      if (lines.length > 1) expect(lines[lines.length - 1]).toContain(" ");
      for (const l of lines) expect(l.length).toBeLessThanOrEqual(n);
    }
  });
  it("read في and nouns as words, not conjunctions", () => {
    expect(R.reelBreakScore("قهوة", "فيها")).toBe(0);
    expect(R.reelBreakScore("قهوة", "وقت")).toBe(0);
    expect(R.reelBreakScore("قهوة", "وريحتها")).toBe(1);
    expect(R.reelBreakScore("قهوة", "و")).toBe(1);
    expect(R.reelBreakScore("قهوة،", "طازة")).toBe(2);
    expect(R.reelBreakScore("قهوة,", "طازة")).toBe(2);
  });
  it("glue stand-alone punctuation to its word: no one-word \"بس ،\" line (QA batch 2, Bold)", () => {
    const bold = R.reelLayout({ preset: "bold", dur: 6, lines: ["الويك إند ده بس ،"] }, measure);
    expect(bold.blocks[0].lines).toEqual(["الويك إند", "ده بس،"]);
    expect(R.reelCaptionLines("الويك إند ده بس ، عايز تشرب آيس لاتيه بحليب الشوفان ب ٧٥ جنيه؟", 4)[0]).toBe("الويك إند ده بس،");
    expect(wrap("خلصت القهوة اللي عندك ؟ اطلب تاني دلوقتي", 30)).toEqual(["خلصت القهوة اللي عندك؟", "اطلب تاني دلوقتي"]);
  });
  it("بس that ends the phrase means \"only\": no break before it", () => {
    expect(R.reelBreakScore("ده", "بس")).toBe(0);
    expect(R.reelBreakScore("ده", "بس،")).toBe(0);
    expect(R.reelBreakScore("ده", "بس", "استغل")).toBe(1);
  });
  it("English: phrase points too, and no one-word last line; plain filling otherwise", () => {
    expect(wrap("Fresh beans roasted this morning daily", 33)).toEqual(["Fresh beans roasted this", "morning daily"]);
    expect(wrap("Fresh beans, roasted this morning for you", 30)).toEqual(["Fresh beans, roasted this", "morning for you"]);
    // Plain filling: "Our beans are fresh, roasted" / "this morning in Cairo".
    expect(wrap("Our beans are fresh, roasted this morning in Cairo", 30)).toEqual(["Our beans are fresh,", "roasted this morning in Cairo"]);
    // Plain filling: "... today and" / "share it with the whole office" / "team".
    expect(wrap("Grab a cold brew today and share it with the whole office team", 30)).toEqual(["Grab a cold brew today", "and share it with the whole", "office team"]);
    expect(R.reelBreakScore("today", "and")).toBe(1);
    expect(R.reelBreakScore("today", "And")).toBe(1);
    expect(R.reelBreakScore("today", "android")).toBe(0);
  });
});

describe("RTL detection", () => {
  it("knows Arabic (and Hebrew) from Latin", () => {
    expect(R.reelIsRtl("قهوة طازجة")).toBe(true);
    expect(R.reelIsRtl("שלום")).toBe(true);
    expect(R.reelIsRtl("Fresh coffee 2026")).toBe(false);
    expect(R.reelIsRtl("")).toBe(false);
  });
});

describe("safe zones", () => {
  it("keep text out of the top 14%, the bottom 20% and the right-hand button column of a 1080x1920 frame", () => {
    expect(R.reelSafeZone(1080, 1920)).toEqual({ x0: 76, x1: 940, y0: 269, y1: 1536 });
  });
  const LONG_EN = ["Fresh beans, roasted this morning", "Small batches for people who care about the cup and everything in it", "Order today", "Free delivery in Dubai and Cairo this whole week only"];
  const LONG_AR = ["قهوة طازجة محمصة هذا الصباح", "دفعات صغيرة لمن يهتم بكل فنجان وبكل تفصيلة فيه", "اطلب اليوم", "توصيل مجاني في دبي والقاهرة طوال هذا الأسبوع فقط"];
  for (const preset of ["clean", "bold", "brand"]) {
    for (const [name, lines] of [["English", LONG_EN], ["Arabic", LONG_AR]] as const) {
      it(`${preset}, ${name}: every word sits inside the safe zone`, () => {
        const sc = R.reelLayout({ preset, dur: 12, lines, brand: "Acme Coffee" }, measure);
        const z = sc.zone;
        expect(sc.captions).toBe(4);
        for (const b of sc.blocks) {
          expect(b.top, b.text).toBeGreaterThanOrEqual(z.y0);
          // Clean slides captions up into place from 28px lower.
          expect(b.bottom + (b.slide ? 28 : 0), b.text).toBeLessThanOrEqual(z.y1);
          for (const l of b.lines) {
            const w = measure(l, `${b.weight} ${b.size}px x`);
            const left = b.align === "center" ? b.x - w / 2 : b.rtl ? b.x - w : b.x;
            const chip = b.slide ? 22 : 0; // Clean's dark chip behind each line
            expect(left - chip, l).toBeGreaterThanOrEqual(z.x0 - 1);
            expect(left + w + chip, l).toBeLessThanOrEqual(z.x1 + 1);
          }
          expect(b.rtl).toBe(R.reelIsRtl(b.text));
        }
        if (sc.panel) expect([sc.panel.top >= z.y0, sc.panel.bottom <= z.y1]).toEqual([true, true]);
      });
    }
  }
  it("Brand: Arabic captions anchor right, Latin left; Clean and Bold centre in the zone", () => {
    const lines = ["Hello", "مرحبا"];
    expect(R.reelLayout({ preset: "brand", dur: 10, lines, brand: "" }, measure).blocks.map((b: any) => [b.x, b.align])).toEqual([[120, "start"], [896, "start"]]);
    for (const preset of ["clean", "bold"]) {
      expect(R.reelLayout({ preset, dur: 10, lines, brand: "" }, measure).blocks.map((b: any) => [b.x, b.align])).toEqual([[508, "center"], [508, "center"]]);
    }
  });
  it("the script has no regex lookbehind (Safari before 16.4 cannot parse it)", () => {
    expect(REEL_JS).not.toMatch(/\(\?<[=!]/);
  });
  it("captions all arrive by ~65% of the clip, in order", () => {
    const tl = R.reelTimeline(4, 10);
    expect(tl.map((x: any) => x.start)).toEqual([...tl.map((x: any) => x.start)].sort((a, b) => a - b));
    expect(tl[0].start).toBe(0.4);
    expect(tl[3].start).toBeLessThan(6.5);
  });
});

describe("the MP4 writer", () => {
  // A real avcC record (Constrained Baseline 4.0) and three fake samples.
  const avcC = new Uint8Array([1, 0x42, 0xe0, 0x28, 0xff, 0xe1, 0, 4, 0x67, 0x42, 0xe0, 0x28, 1, 0, 2, 0x68, 0xce]);
  const samples = [
    { data: new Uint8Array([0, 0, 0, 2, 0x65, 0x88]), key: true, ts: 0 },
    { data: new Uint8Array([0, 0, 0, 1, 0x41]), key: false, ts: 33333 },
    { data: new Uint8Array([0, 0, 0, 1, 0x41, 9]), key: false, ts: 66667 },
  ];
  const mp4: Uint8Array = R.reelMuxMp4(samples, { width: 1080, height: 1920, fps: 30, avcC });
  const dv = new DataView(mp4.buffer);
  const type = (o: number) => String.fromCharCode(...mp4.slice(o + 4, o + 8));
  const find = (name: string) => { for (let i = 0; i < mp4.length - 4; i++) if (String.fromCharCode(...mp4.slice(i, i + 4)) === name) return i - 4; return -1; };

  it("is ftyp, then moov (fast start), then mdat, with sizes that add up", () => {
    let o = 0; const seen: string[] = [];
    while (o < mp4.length) { seen.push(type(o)); o += dv.getUint32(o); }
    expect(seen).toEqual(["ftyp", "moov", "mdat"]);
    expect(o).toBe(mp4.length);
  });
  it("points stco at the first sample and lists sizes, key frames and frame timing", () => {
    const stco = find("stco");
    expect(Array.from(mp4.slice(dv.getUint32(stco + 16), dv.getUint32(stco + 16) + 6))).toEqual(Array.from(samples[0].data));
    const stsz = find("stsz");
    expect([dv.getUint32(stsz + 16), dv.getUint32(stsz + 20), dv.getUint32(stsz + 24), dv.getUint32(stsz + 28)]).toEqual([3, 6, 5, 6]);
    const stss = find("stss");
    expect([dv.getUint32(stss + 12), dv.getUint32(stss + 16)]).toEqual([1, 1]);
    const mdhd = find("mdhd");
    expect([dv.getUint32(mdhd + 20), dv.getUint32(mdhd + 24)]).toEqual([30000, 3000]);
    const tkhd = find("tkhd");
    expect([dv.getUint32(tkhd + 84) >>> 16, dv.getUint32(tkhd + 88) >>> 16]).toEqual([1080, 1920]);
    expect(find("avcC")).toBeGreaterThan(0);
  });
  it("refuses reordered (B-frame) output rather than writing a broken file", () => {
    expect(() => R.reelMuxMp4([samples[1], samples[0]], { width: 2, height: 2, fps: 30, avcC })).toThrow(/reordered/);
  });
  it("is a file ffprobe reads as one 1080x1920 H.264 track, when ffprobe is here", () => {
    let probe = "";
    try { execFileSync("ffprobe", ["-version"], { stdio: "ignore" }); } catch { return; }
    const dir = mkdtempSync(join(tmpdir(), "reel-"));
    writeFileSync(join(dir, "r.mp4"), mp4);
    probe = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_name,width,height,nb_frames", "-of", "csv=p=0", join(dir, "r.mp4")], { encoding: "utf8", timeout: 20_000, stdio: ["ignore", "pipe", "ignore"] });
    expect(probe.trim()).toBe("h264,1080,1920,3");
  });
});

describe("the MP4 writer with a voice-over", () => {
  const avcC = new Uint8Array([1, 0x42, 0xe0, 0x28, 0xff, 0xe1, 0, 4, 0x67, 0x42, 0xe0, 0x28, 1, 0, 2, 0x68, 0xce]);
  const video = [
    { data: new Uint8Array([0, 0, 0, 2, 0x65, 0x88]), key: true, ts: 0 },
    { data: new Uint8Array([0, 0, 0, 1, 0x41]), key: false, ts: 33333 },
    { data: new Uint8Array([0, 0, 0, 1, 0x41, 9]), key: false, ts: 66667 },
  ];
  const frames = [new Uint8Array([0x21, 1, 2]), new Uint8Array([0x21, 3]), new Uint8Array([0x21, 4, 5, 6])];
  const audio = { samples: frames, asc: new Uint8Array([0x11, 0x88]), sampleRate: 48000, channels: 1, bitrate: 96000 };
  const mp4: Uint8Array = R.reelMuxMp4(video, { width: 1080, height: 1920, fps: 30, avcC, audio });
  const dv = new DataView(mp4.buffer);
  const all = (name: string) => { const out: number[] = []; for (let i = 4; i < mp4.length - 4; i++) if (String.fromCharCode(...mp4.slice(i, i + 4)) === name) out.push(i - 4); return out; };
  const u32s = (o: number, n: number) => Array.from({ length: n }, (_, k) => dv.getUint32(o + 4 * k));

  it("AudioSpecificConfig is AAC-LC with the sample rate index and channel count", () => {
    expect(Array.from(R.reelAsc(48000, 1))).toEqual([0x11, 0x88]);
    expect(Array.from(R.reelAsc(44100, 2))).toEqual([0x12, 0x10]);
    expect(() => R.reelAsc(12345, 1)).toThrow();
  });
  it("is still ftyp, moov, mdat, now with two tracks, and mdat holds the video then the audio", () => {
    let o = 0; const seen: string[] = [];
    while (o < mp4.length) { seen.push(String.fromCharCode(...mp4.slice(o + 4, o + 8))); o += dv.getUint32(o); }
    expect([seen, o]).toEqual([["ftyp", "moov", "mdat"], mp4.length]);
    expect(all("trak")).toHaveLength(2);
    const mvhd = all("mvhd")[0];
    // Movie length is the longer track (video: 3 frames = 100 ms; audio: 3x1024 at 48 kHz = 64 ms); next track ID 3.
    expect([dv.getUint32(mvhd + 24), dv.getUint32(mvhd + 104)]).toEqual([100, 3]);
    expect(Array.from(mp4.slice(mp4.length - 9))).toEqual([0x21, 1, 2, 0x21, 3, 0x21, 4, 5, 6]);
  });
  it("writes the esds byte for byte", () => {
    const e = all("esds")[0];
    expect(Array.from(mp4.slice(e, e + 39))).toEqual([
      0, 0, 0, 39, 0x65, 0x73, 0x64, 0x73, 0, 0, 0, 0,
      3, 25, 0, 0, 0, // ES_Descriptor, ES_ID 0, no flags
      4, 17, 0x40, 0x15, 0, 0, 0, 0, 1, 0x77, 0, 0, 1, 0x77, 0, // MPEG-4 audio stream, 96 kb/s
      5, 2, 0x11, 0x88, // AudioSpecificConfig
      6, 1, 2, // SLConfig
    ]);
  });
  it("describes the sound track: mp4a entry, sound handler, 1024-tick frames at 48 kHz, sizes and where they are", () => {
    const a = all("mp4a")[0];
    expect([dv.getUint16(a + 16 + 8), dv.getUint16(a + 16 + 10), dv.getUint32(a + 16 + 16) >>> 16]).toEqual([1, 16, 48000]);
    expect(all("hdlr").map((h) => String.fromCharCode(...mp4.slice(h + 16, h + 20)))).toEqual(["vide", "soun"]);
    expect(all("smhd")).toHaveLength(1);
    const mdhd = all("mdhd")[1];
    expect([dv.getUint32(mdhd + 20), dv.getUint32(mdhd + 24)]).toEqual([48000, 3072]);
    expect(u32s(all("stts")[1] + 12, 3)).toEqual([1, 3, 1024]);
    expect(u32s(all("stsz")[1] + 12, 5)).toEqual([0, 3, 3, 2, 4]);
    const off = dv.getUint32(all("stco")[1] + 16);
    expect(Array.from(mp4.slice(off, off + 3))).toEqual([0x21, 1, 2]);
    // Video still points at its own first frame.
    expect(Array.from(mp4.slice(dv.getUint32(all("stco")[0] + 16), dv.getUint32(all("stco")[0] + 16) + 6))).toEqual(Array.from(video[0].data));
    const tk = all("tkhd")[1];
    expect([dv.getUint32(tk + 20), dv.getUint32(tk + 28), dv.getUint16(tk + 44)]).toEqual([2, 64, 0x100]);
  });
  it("muxes real AAC frames into a track ffmpeg decodes cleanly, when ffmpeg is here", () => {
    try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch { return; }
    const dir = mkdtempSync(join(tmpdir(), "reel-aac-"));
    // One second of tone as ADTS AAC-LC, mono 48 kHz; the 7-byte ADTS headers come off, as WebCodecs gives raw frames.
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=1", "-ac", "1", "-c:a", "aac", "-b:a", "96k", "-f", "adts", join(dir, "a.aac")], { timeout: 20_000 });
    const adts = readFileSync(join(dir, "a.aac"));
    const raw: Uint8Array[] = [];
    for (let i = 0; i + 7 <= adts.length;) {
      const len = ((adts[i + 3] & 3) << 11) | (adts[i + 4] << 3) | (adts[i + 5] >> 5);
      const head = adts[i + 1] & 1 ? 7 : 9;
      raw.push(new Uint8Array(adts.subarray(i + head, i + len)));
      i += len;
    }
    const file = R.reelMuxMp4(video, { width: 1080, height: 1920, fps: 30, avcC, audio: { ...audio, samples: raw } });
    writeFileSync(join(dir, "r.mp4"), file);
    const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name,profile,sample_rate,channels,nb_frames", "-of", "csv=p=0", join(dir, "r.mp4")], { encoding: "utf8", timeout: 20_000, stdio: ["ignore", "pipe", "ignore"] });
    expect(probe.trim()).toBe(`aac,LC,48000,1,${raw.length}`);
    // Decode the sound to PCM. The fake video frames make the H.264 decoder complain; the AAC side must not.
    const out = spawnSync("ffmpeg", ["-v", "error", "-i", join(dir, "r.mp4"), "-map", "0:a", "-f", "s16le", "-"], { timeout: 20_000, maxBuffer: 1 << 24 });
    expect(String(out.stderr).split("\n").filter((l) => /aac|mov|mp4a|esds/i.test(l))).toEqual([]);
    expect(out.stdout.length).toBeGreaterThan(48000 * 2 * 0.95);
  });
});

describe("voice-over timing", () => {
  it("the clip grows to fit the narration, never shrinks below the chosen length", () => {
    expect(R.reelDurFor(10, 0)).toBe(10);
    expect(R.reelDurFor(10, 6.2)).toBe(10);
    expect(R.reelDurFor(10, 18.4)).toBe(20); // 0.3 s in, 18.4 s of voice, 0.7 s after
    expect(R.reelDurFor(15, 24.9)).toBe(26);
  });
  it("the narration starts 0.3 s in, on silence exactly as long as the clip", () => {
    const voice = new Float32Array(48000).fill(0.5);
    const pcm: Float32Array = R.reelVoicePcm({ getChannelData: () => voice }, 2);
    expect(pcm.length).toBe(96000);
    expect([pcm[14399], pcm[14400], pcm[14400 + 47999], pcm[14400 + 48000]]).toEqual([0, 0.5, 0.5, 0]);
    // A clip shorter than the voice cuts it rather than overflowing.
    expect(R.reelVoicePcm({ getChannelData: () => voice }, 1).length).toBe(48000);
  });
});

describe("the Studio", () => {
  it("ships the reel dialog and script, and the More menu offers Make reel", async () => {
    const html = String(await AppShell({}));
    expect(html).toContain('id="reelDlg"');
    expect(html).toContain("function reelOpenFor(");
    expect(html).toContain('id="reelVoice"');
    expect(html).toContain("Voice-over is English-only for now.");
    const page = (await import("node:fs")).readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    expect(page).toContain('data-act="reel"');
    expect(page).toContain("(p.status==='published'?'':'<button type=\"button\" data-act=\"reel\"");
    expect(page).toContain("reel:function(id)");
  });
});
