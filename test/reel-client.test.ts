import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REEL_JS } from "../src/ui/reel";
import { AppShell } from "../src/ui/pages";

// The reel maker's pure parts, pulled out of the script the browser runs.
// Loading it touches no DOM: the dialog wiring returns early without #reelDlg.
const R = new Function("document", REEL_JS + "; return { reelCaptionLines, reelIsRtl, reelSafeZone, reelWrap, reelTimeline, reelLayout, reelMuxMp4 };")(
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

describe("the Studio", () => {
  it("ships the reel dialog and script, and the More menu offers Make reel", async () => {
    const html = String(await AppShell({}));
    expect(html).toContain('id="reelDlg"');
    expect(html).toContain("function reelOpenFor(");
    const page = (await import("node:fs")).readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    expect(page).toContain('data-act="reel"');
    expect(page).toContain("(p.status==='published'?'':'<button type=\"button\" data-act=\"reel\"");
    expect(page).toContain("reel:function(id)");
  });
});
