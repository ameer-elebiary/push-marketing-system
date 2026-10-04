import { describe, it, expect, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { duplicatePost, insertDrafts } from "../src/db/posts";
import { clampSlides, parseSlides, SLIDE_BODY_MAX, SLIDE_TITLE_MAX } from "../src/ai/carousel";
import { currentPeriod, getUsage, incrUsage } from "../src/billing/usage";
import { needsHand } from "../src/publish/connector";
import { runMediaSweep } from "../src/retention/media-sweep";
import { REEL_JS } from "../src/ui/reel";
import { CAROUSEL_JS } from "../src/ui/carousel";
import { AppShell } from "../src/ui/pages";
import { encryptSecret } from "../src/crypto/secrets";
import { carouselFingerprint, carouselStale } from "../src/routes/studio";
import { upsertConnection } from "../src/db/connections";

vi.setConfig({ testTimeout: 30_000 });

// The browser half's pure parts. It runs after the reel script and borrows its helpers.
const C = new Function("document", REEL_JS + CAROUSEL_JS + "; return { carPdf, carJpegSize, carLayout, carStyleFor, carAdd, carRemove, carMove, carTight, carLen, CAR_STYLES, CAR_W, CAR_H, CAR_M };")(
  { getElementById: () => null },
) as any;

/** A JPEG header with no picture: SOI, APP0, SOF0 (w x h, 3 channels), EOI. Enough for every check here. */
function jpeg(w = 20, h = 10, extra = 0) {
  return new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0,
    0xff, 0xc0, 0, 17, 8, h >> 8, h & 255, w >> 8, w & 255, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1,
    ...new Array(extra).fill(0x55),
    0xff, 0xd9,
  ]);
}
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const latin1 = (b: Uint8Array) => Buffer.from(b).toString("latin1");

describe("carousel styles", () => {
  it("the first style takes the brand kit's primary, with words that read; Light and Dark stay", () => {
    expect(C.carStyleFor("cobalt", { primary: "#7A1F3D" })).toMatchObject({ bg: "#7A1F3D", ink: "#FFFFFF" });
    expect(C.carStyleFor("cobalt", { primary: "#FFE14D" })).toMatchObject({ bg: "#FFE14D", ink: "#0B0D12" });
    expect(C.carStyleFor("cobalt", null)).toBe(C.CAR_STYLES.cobalt);
    expect(C.carStyleFor("cobalt", { primary: "red" })).toBe(C.CAR_STYLES.cobalt);
    expect(C.carStyleFor("light", { primary: "#7A1F3D" })).toBe(C.CAR_STYLES.light);
    expect(C.carStyleFor("dark", { primary: "#7A1F3D" })).toBe(C.CAR_STYLES.dark);
  });
});

describe("the PDF writer", () => {
  const pages = [jpeg(20, 10), jpeg(1080, 1350, 7), jpeg(40, 40, 3)];
  const pdf: Uint8Array = C.carPdf(pages);
  const text = latin1(pdf);

  it("is a PDF with one page per JPEG", () => {
    expect(text.startsWith("%PDF-1.4\n")).toBe(true);
    expect(text.endsWith("%%EOF\n")).toBe(true);
    expect(text.match(/\/Type \/Page /g)).toHaveLength(3);
    expect(text).toContain("/Count 3");
    expect(text.match(/\/Filter \/DCTDecode/g)).toHaveLength(3);
    // Each page is its image at 144 dpi.
    expect(text).toContain("/MediaBox [0 0 10 5]");
    expect(text).toContain("/MediaBox [0 0 540 675]");
  });
  it("has an xref whose every offset lands on its object, and a startxref that lands on the xref", () => {
    const start = Number(/startxref\n(\d+)\n%%EOF\n$/.exec(text)![1]);
    expect(text.slice(start, start + 5)).toBe("xref\n");
    const head = /^xref\n0 (\d+)\n/.exec(text.slice(start))!;
    const size = Number(head[1]);
    expect(size).toBe(3 + 3 * 3);
    const rows = text.slice(start + head[0].length).split("\n").slice(0, size);
    expect(rows[0]).toBe("0000000000 65535 f ");
    for (let k = 1; k < size; k++) {
      expect(rows[k]).toMatch(/^\d{10} 00000 n $/);
      const off = Number(rows[k].slice(0, 10));
      expect(text.slice(off, off + `${k} 0 obj`.length)).toBe(`${k} 0 obj`);
    }
    expect(text).toContain(`trailer\n<< /Size ${size} /Root 1 0 R >>`);
  });
  it("carries each JPEG byte for byte, with /Length matching", () => {
    for (const j of pages) {
      const at = text.indexOf(latin1(j));
      expect(at).toBeGreaterThan(0);
      const dict = text.slice(text.lastIndexOf("<<", at), at);
      expect(dict).toContain(`/Length ${j.length} >>\nstream\n`);
    }
  });
  it("reads the size from the JPEG's frame header, and refuses what is not a JPEG", () => {
    expect(C.carJpegSize(jpeg(1080, 1350))).toEqual({ w: 1080, h: 1350, c: 3 });
    expect(C.carJpegSize(PNG)).toBeNull();
    expect(() => C.carPdf([jpeg(), PNG])).toThrow(/slide 2 is not a JPEG/);
    expect(() => C.carPdf([])).toThrow();
  });
  it("is a file pdfinfo reads as 3 pages, when pdfinfo is here", () => {
    try { execFileSync("pdfinfo", ["-v"], { stdio: "ignore" }); } catch { return; }
    const dir = mkdtempSync(join(tmpdir(), "car-"));
    writeFileSync(join(dir, "c.pdf"), pdf);
    const out = execFileSync("pdfinfo", [join(dir, "c.pdf")], { encoding: "utf8", timeout: 20_000, stdio: ["ignore", "pipe", "pipe"] });
    expect(out).toMatch(/Pages:\s+3/);
    expect(out).toMatch(/Page size:\s+10 x 5 pts/);
  });
});

describe("slide layout", () => {
  const measure = (text: string, font: string) => text.length * Number(/(\d+)px/.exec(font)![1]) * 0.55;
  const EN = { title: "Five things every new coffee shop owner gets wrong in the first year", body: "Most of them are cheap to fix once you see them. We have watched dozens of shops open and close, and the pattern repeats: rent, menus that are too long, staff training that stops after week one, and no plan for slow afternoons." };
  const AR = { title: "خمسة أخطاء يقع فيها كل صاحب مقهى جديد في سنته الأولى", body: "معظمها سهل الإصلاح بمجرد أن تراها. شاهدنا عشرات المقاهي تفتح وتغلق، والنمط يتكرر: الإيجار، وقوائم طويلة جداً، وتدريب يتوقف بعد الأسبوع الأول، ولا خطة لساعات الظهيرة الهادئة." };
  for (const [name, slide] of [["English", EN], ["Arabic", AR]] as const) {
    for (const i of [0, 1, 4]) {
      for (const hasImg of [false, true]) {
        it(`${name}, slide ${i + 1} of 5${hasImg ? " on a photo" : ""}: every line fits inside the margins and above the swipe arrow`, () => {
          const L = C.carLayout({ slide, i, n: 5, hasImg }, measure);
          expect(L.kind).toBe(["cover", "point", "", "", "cta"][i]);
          expect(L.rtl).toBe(name === "Arabic");
          expect([L.x, L.align]).toEqual(name === "Arabic" ? [C.CAR_W - C.CAR_M, "right"] : [C.CAR_M, "left"]);
          expect(L.top).toBeGreaterThanOrEqual(200);
          expect(L.bottom).toBeLessThanOrEqual(C.CAR_H - 180);
          for (const b of L.blocks) for (const l of b.lines) expect(measure(l, `${b.weight} ${b.size}px x`), l).toBeLessThanOrEqual(C.CAR_W - 2 * C.CAR_M);
          expect(L.blocks.find((b: any) => b.role === "title").lines.join(" ")).toBe(slide.title);
          expect(L.arrow).toBe(i < 4);
        });
      }
    }
  }
  it("on a photo, the dark shade covers the whole text block, however long the heading", () => {
    const longAr = { title: "خصم خاص لعشاق القهوة الباردة في القاهرة: آيس لاتيه بحليب الشوفان بخمسة وسبعين جنيه فقط", body: AR.body };
    for (const slide of [EN, AR, longAr, { title: "Fresh", body: "" }]) {
      const L = C.carLayout({ slide, i: 0, n: 5, hasImg: true }, measure);
      const textTop = Math.min(...L.blocks.map((b: any) => b.top)), textBottom = Math.max(...L.blocks.map((b: any) => b.bottom));
      expect(L.shade.y, slide.title).toBeLessThanOrEqual(Math.min(L.top, textTop) - 48);
      expect(L.shade.y + L.shade.h).toBeGreaterThanOrEqual(Math.max(L.bottom, textBottom));
      expect([L.shade.x, L.shade.w]).toEqual([0, C.CAR_W]);
    }
    expect(C.carLayout({ slide: EN, i: 0, n: 5 }, measure).shade).toBeNull();
  });
  it("numbers the points from 01, after the cover", () => {
    expect(C.carLayout({ slide: EN, i: 1, n: 5 }, measure).blocks[0].lines).toEqual(["01"]);
    expect(C.carLayout({ slide: EN, i: 0, n: 5 }, measure).blocks[0].role).toBe("title");
  });
  it("the script has no regex lookbehind (Safari before 16.4 cannot parse it)", () => {
    expect(CAROUSEL_JS).not.toMatch(/\(\?<[=!]/);
  });
});

describe("editing the slide list", () => {
  const s = (n: number) => Array.from({ length: n }, (_, i) => ({ title: `S${i}`, body: "" }));
  const t = (l: any[] | null) => l && l.map((x) => x.title);
  it("adds a blank slide after the given one, up to ten", () => {
    const four = s(4);
    expect(t(C.carAdd(four, 1))).toEqual(["S0", "S1", "", "S2", "S3"]);
    expect(t(C.carAdd(four, 3))).toEqual(["S0", "S1", "S2", "S3", ""]);
    expect(t(four)).toEqual(["S0", "S1", "S2", "S3"]); // a new list, the old one untouched
    expect(C.carAdd(s(10), 0)).toBeNull();
  });
  it("removes a slide, keeping at least two", () => {
    expect(t(C.carRemove(s(3), 1))).toEqual(["S0", "S2"]);
    expect(C.carRemove(s(2), 0)).toBeNull();
    expect(C.carRemove(s(3), 3)).toBeNull();
  });
  it("moves any slide left or right, cover and call to action included, never off the ends", () => {
    expect(t(C.carMove(s(4), 0, 1))).toEqual(["S1", "S0", "S2", "S3"]);
    expect(t(C.carMove(s(4), 3, -1))).toEqual(["S0", "S1", "S3", "S2"]);
    expect(C.carMove(s(4), 0, -1)).toBeNull();
    expect(C.carMove(s(4), 3, 1)).toBeNull();
    const four = s(4), moved = C.carMove(four, 1, 1);
    expect(moved[2]).toBe(four[1]); // the same slide object: the editor keeps the preview on it
  });
  it("counts characters, not UTF-16 units", () => {
    expect(C.carLen("قهوة 😀")).toBe(6);
    expect(C.carLen(undefined)).toBe(0);
  });
  it("warns when the layout shrinks a slide's words below a readable size, not for a short slide", () => {
    const measure = (text: string, font: string) => text.length * Number(/(\d+)px/.exec(font)![1]) * 0.55;
    const short = C.carLayout({ slide: { title: "Fresh beans", body: "Roasted this morning." }, i: 1, n: 5 }, measure);
    expect([short.scale, short.fits, C.carTight(short)]).toEqual([1, true, false]);
    // An Arabic cover at the full 90 + 240 characters: taller lines, so it shrinks furthest.
    const mk = (n: number) => Array.from({ length: n }, (_, i) => (i % 6 === 5 ? " " : "ب")).join("");
    const long = C.carLayout({ slide: { title: mk(90), body: mk(240) }, i: 0, n: 5 }, measure);
    expect(long.scale).toBeLessThan(0.8);
    expect(C.carTight(long)).toBe(true);
    expect(C.carTight({ scale: 1, fits: false })).toBe(true);
  });
});

describe("a carousel made from older words", () => {
  const post = { body: "New coffee is in", image_key: "a/p-b.jpg", image_plain_key: "a/p.jpg", carousel: null as string | null };
  it("fingerprints the words and the picture the slides draw on", () => {
    const fp = carouselFingerprint(post);
    expect(fp).toMatch(/^[0-9a-f]{8}$/);
    expect(carouselFingerprint({ ...post })).toBe(fp);
    expect(carouselFingerprint({ ...post, body: "New coffee is in!" })).not.toBe(fp);
    expect(carouselFingerprint({ ...post, image_plain_key: "a/q.jpg" })).not.toBe(fp);
    // A branded version of the same plain image is the same picture to the carousel.
    expect(carouselFingerprint({ ...post, image_key: "a/p-b2.jpg" })).toBe(fp);
    expect(carouselFingerprint({ body: "x", image_key: "k" })).not.toBe(carouselFingerprint({ body: "x", image_key: null }));
  });
  it("is stale only when a stored fingerprint no longer matches; old carousels never are", () => {
    const made = { ...post, carousel: JSON.stringify({ style: "light", slides: [{ title: "A", key: "k" }], fp: carouselFingerprint(post) }) };
    expect(carouselStale(made)).toBe(false);
    expect(carouselStale({ ...made, body: "Changed" })).toBe(true);
    expect(carouselStale({ ...made, image_plain_key: null, image_key: "a/new.jpg" })).toBe(true);
    expect(carouselStale({ ...post, body: "Changed", carousel: JSON.stringify({ style: "light", slides: [{ title: "A", key: "k" }] }) })).toBe(false);
    expect(carouselStale({ ...post, carousel: null })).toBe(false);
    expect(carouselStale({ ...post, carousel: "not json" })).toBe(false);
  });
});

describe("parsing the model's slides", () => {
  const five = [{ title: "Hook", body: "" }, { title: "One", body: "a" }, { title: "Two", body: "b" }, { title: "Three", body: "c" }, { title: "Follow us", body: "" }];
  it("takes {slides: [...]} or a bare array, from inside prose or a fence", () => {
    expect(parseSlides("Sure! ```json\n" + JSON.stringify({ slides: five }) + "\n``` Enjoy")).toEqual(five);
    expect(parseSlides("Here: " + JSON.stringify(five))).toEqual(five);
    expect(parseSlides("no json here")).toBeNull();
    expect(parseSlides('{"slides": "nope"}')).toBeNull();
  });
  it("clamps long words, drops empty slides, and lifts a body-only slide's text into the title", () => {
    const s = clampSlides([{ title: "x".repeat(500), body: "y ".repeat(400) }, { title: "", body: "" }, { body: "only a body" }, "a plain string", { title: 7, body: ["no"] }, { heading: "Last" }])!;
    expect(s).toHaveLength(4);
    expect([...s[0].title]).toHaveLength(SLIDE_TITLE_MAX);
    expect(s[0].title.endsWith("…")).toBe(true);
    expect([...s[0].body].length).toBeLessThanOrEqual(SLIDE_BODY_MAX);
    expect(s[1]).toEqual({ title: "only a body", body: "" });
    expect(s[2]).toEqual({ title: "a plain string", body: "" });
    expect(s[3]).toEqual({ title: "Last", body: "" });
  });
  it("counts Arabic and emoji by character, not UTF-16 unit", () => {
    const s = clampSlides([{ title: "😀".repeat(SLIDE_TITLE_MAX) }, { title: "ب" }, { title: "ج" }])!;
    expect(s[0].title).toBe("😀".repeat(SLIDE_TITLE_MAX));
  });
  it("needs at least three slides, and keeps at most eight with the call to action last", () => {
    expect(clampSlides(five.slice(0, 2))).toBeNull();
    const twelve = Array.from({ length: 12 }, (_, i) => ({ title: `S${i}` }));
    const s = clampSlides(twelve)!;
    expect(s.map((x) => x.title)).toEqual(["S0", "S1", "S2", "S3", "S4", "S5", "S6", "S11"]);
  });
});

function r2() {
  const m = new Map<string, { bytes: Uint8Array; type: string }>();
  return {
    m,
    onPut: null as null | (() => void),
    async put(k: string, v: Uint8Array, o: any) { m.set(k, { bytes: v, type: o?.httpMetadata?.contentType }); this.onPut?.(); },
    async get(k: string) { return m.has(k) ? { arrayBuffer: async () => m.get(k)!.bytes.buffer } : null; },
    async head(k: string) { return m.has(k) ? { size: m.get(k)!.bytes.byteLength } : null; },
    async delete(keys: string | string[]) { for (const k of [keys].flat()) m.delete(k); },
    async list() { return { objects: [], truncated: false }; },
  };
}

const REPLY = JSON.stringify({ slides: [{ title: "قهوة اليوم", body: "" }, { title: "محمصة صباحاً", body: "طازجة" }, { title: "دفعات صغيرة", body: "" }, { title: "توصيل سريع", body: "" }, { title: "اطلب الآن", body: "" }] });

async function world(platform = "instagram") {
  const w = testWorld();
  const media = r2();
  w.env.MEDIA = media;
  const prompts: string[] = [];
  w.env.AI = { run: async (_m: string, o: any) => { prompts.push(o.messages[1].content); return { response: "```json\n" + REPLY + "\n```" }; } };
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  w.db.sqlite.prepare("UPDATE brands SET language = 'ar-eg' WHERE id = ?").run(brand.id);
  await insertDrafts(w.db, a.accountId, brand.id, platform, "g", ["قهوة جديدة وصلت"]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  const plan = (sid: string | null, id = post.id) =>
    w.app.request(`https://app.test/api/studio/posts/${id}/carousel/plan`, { method: "POST", headers: sid ? { cookie: `sid=${sid}` } : {} }, w.env);
  const save = async (sid: string | null, slides: any, files: (Uint8Array | null)[], headers: Record<string, string> = {}, style = "light") => {
    const fd = new FormData();
    fd.set("style", style);
    fd.set("slides", typeof slides === "string" ? slides : JSON.stringify(slides));
    files.forEach((f, i) => { if (f) fd.set(`slide${i}`, new Blob([f], { type: "image/jpeg" }), `s${i}.jpg`); });
    // Sent as bytes, as a browser does: the route counts them as they arrive.
    const form = new Request("https://x.test/", { method: "POST", body: fd });
    const body = new Uint8Array(await form.arrayBuffer());
    const ct = form.headers.get("content-type")!;
    return w.app.request(`https://app.test/api/studio/posts/${post.id}/carousel`, { method: "POST", headers: { "content-type": ct, ...(sid ? { cookie: `sid=${sid}` } : {}), ...headers }, body }, w.env);
  };
  const row = () => w.db.sqlite.prepare("SELECT * FROM posts WHERE id = ?").get(post.id) as any;
  return { w, a, post, media, plan, save, row, prompts };
}
const THREE = [{ title: "Cover", body: "" }, { title: "Point", body: "detail" }, { title: "Follow us", body: "" }];
const J3 = [jpeg(), jpeg(), jpeg()];

describe("POST /api/studio/posts/:id/carousel/plan", () => {
  it("writes the slides in the brand's dialect and counts one generation", async () => {
    const { w, a, plan, prompts } = await world();
    const r = await plan(a.b.sid);
    expect(r.status).toBe(200);
    expect(((await r.json()) as any).slides).toEqual(JSON.parse(REPLY).slides);
    expect(prompts[0]).toContain("LANGUAGE:");
    expect(prompts[0]).toContain("قهوة جديدة وصلت");
    expect(await getUsage(w.db, a.accountId, currentPeriod(Date.now()))).toBe(1);
  });
  it("refuses at the plan's generation limit, and costs nothing when the model fails", async () => {
    const { w, a, plan } = await world();
    w.env.AI = { run: async () => ({ response: "I cannot help with that." }) };
    expect((await plan(a.b.sid)).status).toBe(502);
    expect(await getUsage(w.db, a.accountId, currentPeriod(Date.now()))).toBe(0);
    await incrUsage(w.db, a.accountId, currentPeriod(Date.now()), 30);
    const r = await plan(a.b.sid);
    expect(r.status).toBe(402);
    expect(((await r.json()) as any).upgrade).toBe(true);
  });
  it("is for editors and up, on this account's posts only", async () => {
    const { w, a, plan } = await world();
    expect((await plan(null)).status).toBe(401);
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await plan(viewer.b.sid)).status).toBe(403);
    const other = await w.signup("rival");
    expect((await plan(other.b.sid)).status).toBe(404);
    const editor = await w.member("eddie", a.accountId, "editor");
    expect((await plan(editor.b.sid)).status).toBe(200);
  });
  it("refuses a live post", async () => {
    const { w, a, post, plan } = await world();
    w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await plan(a.b.sid)).status).toBe(409);
  });
  it("refuses a channel mrkd posts itself, where the slides would be dropped, and costs nothing", async () => {
    const { w, a, plan, save, media } = await world("telegram");
    const r = await plan(a.b.sid);
    expect(r.status).toBe(409);
    expect(((await r.json()) as any).error).toMatch(/carousels are for Instagram, LinkedIn, Facebook/);
    expect((await save(a.b.sid, THREE, J3)).status).toBe(409);
    expect(media.m.size).toBe(0);
    expect(await getUsage(w.db, a.accountId, currentPeriod(Date.now()))).toBe(0);
  });
});

describe("POST /api/studio/posts/:id/carousel", () => {
  it("stores each slide as a JPEG under a fresh key, and the slide list on the post, words clamped", async () => {
    const { w, a, post, media, save, row } = await world();
    const long = [{ title: "T".repeat(300), body: "B".repeat(900) }, ...THREE.slice(1)];
    const r = await save(a.b.sid, long, J3);
    expect(r.status).toBe(200);
    const j: any = await r.json();
    expect(j.status).toBe("draft");
    const stored = JSON.parse(row().carousel);
    expect(stored.style).toBe("light");
    expect(stored.slides).toHaveLength(3);
    expect([...stored.slides[0].title]).toHaveLength(SLIDE_TITLE_MAX);
    expect([...stored.slides[0].body]).toHaveLength(SLIDE_BODY_MAX);
    stored.slides.forEach((s: any, i: number) => {
      expect(s.key).toMatch(new RegExp(`^${a.accountId}/${post.id}-c\\d+-${i + 1}\\.jpg$`));
      expect(media.m.get(s.key)!.type).toBe("image/jpeg");
    });
    const audit = w.db.sqlite.prepare("SELECT summary FROM audit_log WHERE entity_id = ? AND action = 'post.carousel_made'").get(post.id) as any;
    expect(audit.summary).toBe("Carousel of 3 slides made in browser");
  });
  it("an unknown style is the default", async () => {
    const { a, save, row } = await world();
    expect((await save(a.b.sid, THREE, J3, {}, "<script>")).status).toBe(200);
    expect(JSON.parse(row().carousel).style).toBe("cobalt");
  });
  it("refuses a slide that is not a JPEG by its bytes, a missing slide, a bad list, and a slide with no heading", async () => {
    const { a, media, save, row } = await world();
    expect((await save(a.b.sid, THREE, [jpeg(), PNG, jpeg()])).status).toBe(415);
    expect((await save(a.b.sid, THREE, [jpeg(), jpeg(), null])).status).toBe(400);
    expect((await save(a.b.sid, THREE.slice(0, 1), [jpeg()])).status).toBe(400);
    expect((await save(a.b.sid, "not json", J3)).status).toBe(400);
    expect((await save(a.b.sid, Array(11).fill(THREE[0]), Array(11).fill(jpeg()))).status).toBe(400);
    expect((await save(a.b.sid, [THREE[0], { title: "  ", body: " " }, THREE[2]], J3)).status).toBe(400);
    expect(media.m.size).toBe(0);
    expect(row().carousel).toBeNull();
  });
  it("refuses a slide over 1.5 MB, and a body over the cap by its header or as it streams in", async () => {
    const { a, media, save } = await world();
    const r = await save(a.b.sid, THREE, [jpeg(), jpeg(10, 10, 1600 * 1024), jpeg()]);
    expect(r.status).toBe(413);
    expect(((await r.json()) as any).error).toBe("slide 2 is over 1.5 MB");
    // Ten slides at the per-slide cap, plus the form: about 15 MB, not 40.
    expect((await save(a.b.sid, THREE, J3, { "content-length": String(16 * 1024 * 1024) })).status).toBe(413);
    const big = jpeg(10, 10, 41 * 1024 * 1024);
    expect((await save(a.b.sid, THREE, [jpeg(), jpeg(), big], { "content-length": "100" })).status).toBe(413);
    expect(media.m.size).toBe(0);
  });
  it("sends an approved, ready or scheduled post back to draft, votes cleared", async () => {
    for (const status of ["approved", "ready", "scheduled"]) {
      const { w, a, post, save, row } = await world();
      w.db.sqlite.prepare("UPDATE posts SET status = ?, scheduled_at = ? WHERE id = ?").run(status, status === "scheduled" ? Date.now() + 1e6 : null, post.id);
      w.db.sqlite.prepare("INSERT INTO post_approvals (id, account_id, post_id, user_id, decision, created_at) VALUES ('ap1', ?, ?, ?, 'approved', 1)").run(a.accountId, post.id, a.userId);
      const r = await save(a.b.sid, THREE, J3);
      expect(((await r.json()) as any).status).toBe("draft");
      expect([row().status, row().scheduled_at]).toEqual(["draft", null]);
      expect(w.db.sqlite.prepare("SELECT COUNT(*) n FROM post_approvals WHERE post_id = ?").get(post.id)).toEqual({ n: 0 });
      const audit = w.db.sqlite.prepare("SELECT summary, meta FROM audit_log WHERE entity_id = ? AND action = 'post.unapproved_by_edit'").get(post.id) as any;
      expect(JSON.parse(audit.meta)).toMatchObject({ from: status, reason: "carousel" });
      expect(audit.summary).toBe(`Made a carousel for ${status === "approved" ? "an" : "a"} ${status} post; it went back to draft for review`);
    }
  });
  it("refuses a live post, and one that went live while the slides were uploading (its files removed)", async () => {
    const { w, a, post, media, save, row } = await world();
    w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await save(a.b.sid, THREE, J3)).status).toBe(409);
    expect(media.m.size).toBe(0);
    w.db.sqlite.prepare("UPDATE posts SET status = 'approved' WHERE id = ?").run(post.id);
    media.onPut = () => w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await save(a.b.sid, THREE, J3)).status).toBe(409);
    expect(media.m.size).toBe(0);
    expect([row().status, row().carousel]).toEqual(["published", null]);
  });
  it("is for editors and up, on this account's posts only", async () => {
    const { w, a, media, save } = await world();
    expect((await save(null, THREE, J3)).status).toBe(401);
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await save(viewer.b.sid, THREE, J3)).status).toBe(403);
    const other = await w.signup("rival");
    expect((await save(other.b.sid, THREE, J3)).status).toBe(404);
    expect(media.m.size).toBe(0);
    const editor = await w.member("eddie", a.accountId, "editor");
    expect((await save(editor.b.sid, THREE, J3)).status).toBe(200);
  });
  it("keeps the slides in the order sent (moved by the user), and stores what they were made from", async () => {
    const { w, a, post, save, row } = await world();
    const moved = [THREE[2], THREE[0], { title: "Added", body: "" }, THREE[1]];
    expect((await save(a.b.sid, moved, [...J3, jpeg()])).status).toBe(200);
    const stored = JSON.parse(row().carousel);
    expect(stored.slides.map((s: any) => s.title)).toEqual(["Follow us", "Cover", "Added", "Point"]);
    expect(stored.slides.map((s: any) => s.key.split("-").pop())).toEqual(["1.jpg", "2.jpg", "3.jpg", "4.jpg"]);
    expect(stored.fp).toBe(carouselFingerprint(row()));
    const list = async () => ((await a.b.req("GET", "/api/studio/posts")).json.posts as any[]).find((p) => p.id === post.id);
    expect((await list()).carousel_stale).toBe(false);
    w.db.sqlite.prepare("UPDATE posts SET body = 'Words changed after' WHERE id = ?").run(post.id);
    expect((await list()).carousel_stale).toBe(true);
    // Saving again from the new words clears it.
    await save(a.b.sid, THREE, J3);
    expect((await list()).carousel_stale).toBe(false);
  });
  it("leaves a duplicate's slides alone when the original is remade", async () => {
    const { w, a, post, save, row } = await world();
    await save(a.b.sid, THREE, J3);
    const first = row().carousel;
    const copyId = await duplicatePost(w.db, a.accountId, post.id);
    await new Promise((r) => setTimeout(r, 2));
    await save(a.b.sid, THREE, J3);
    expect(row().carousel).not.toBe(first);
    expect((w.db.sqlite.prepare("SELECT carousel FROM posts WHERE id = ?").get(copyId) as any).carousel).toBe(first);
  });
});

describe("a post with a carousel", () => {
  it("goes to a person even on a connected channel, and the hand-post window offers its slides", async () => {
    const { w, a, post, save } = await world();
    expect(needsHand("linkedin", { creds: {} }, Date.now(), { carousel: null })).toBe(false);
    expect(needsHand("linkedin", { creds: {} }, Date.now(), { carousel: "{}" })).toBe(true);
    expect(needsHand("telegram", { creds: {} }, Date.now(), { carousel: "{}" })).toBe(false);
    await save(a.b.sid, THREE, J3);
    await a.b.req("PATCH", `/api/studio/posts/${post.id}`, { status: "approved" });
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/handoff`);
    expect(r.status).toBe(200);
    expect(r.json.carousel.map((s: any) => s.alt)).toEqual(["Cover", "Point", "Follow us"]);
    expect(r.json.carousel[0].url).toMatch(new RegExp(`^/media/${a.accountId}%2F${post.id}-c\\d+-1\\.jpg$`));
  });
  it("is never published as one image by Publish now, even on a connected channel", async () => {
    const { w, a, post, save } = await world("linkedin");
    await upsertConnection(w.db, a.accountId, "linkedin", await encryptSecret(JSON.stringify({ accessToken: "t", authorUrn: "urn:li:person:1" }), w.env.CREDENTIALS_KEY));
    await save(a.b.sid, THREE, J3);
    await a.b.req("PATCH", `/api/studio/posts/${post.id}`, { status: "approved" });
    const sent = vi.fn(async () => Response.json({ id: "x" }, { status: 201 }));
    vi.stubGlobal("fetch", sent);
    try {
      const r = await a.b.req("POST", `/api/studio/posts/${post.id}/publish`);
      expect(r.status).toBe(409);
      expect(r.json.error).toMatch(/carousel/);
      expect(sent).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("keeps its slides through the media sweep; a replaced carousel's files go", async () => {
    const { w, a, post, save, row } = await world();
    await save(a.b.sid, THREE, J3);
    const keys = JSON.parse(row().carousel).slides.map((s: any) => s.key);
    // The sweep only runs once some post has an image (an empty index means a broken read, not orphans).
    w.db.sqlite.prepare("UPDATE posts SET image_key = ? WHERE id = ?").run(`${a.accountId}/${post.id}.jpg`, post.id);
    const gone = `${a.accountId}/${post.id}-c1-1.jpg`;
    const deleted: string[] = [];
    const bucket = {
      async list() { return { objects: [...keys, gone].map((key) => ({ key, uploaded: new Date(0) })), truncated: false }; },
      async delete(k: string[]) { deleted.push(...k); },
    };
    await runMediaSweep({ MEDIA: bucket, DB: w.db, RL: null } as never, { now: Date.now() });
    expect(deleted).toEqual([gone]);
  });
  it("the Studio ships the dialog and script, and More offers Make carousel", async () => {
    const html = String(await AppShell({}));
    expect(html).toContain('id="carDlg"');
    expect(html).toContain("function carOpenFor(");
    expect(html.indexOf("function reelWrap(")).toBeLessThan(html.indexOf("function carLayout("));
    const page = (await import("node:fs")).readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    expect(page).toContain('data-act="carousel"');
    expect(page).toContain("carousel:function(id)");
    // Only on hand-post channels; drawn with the post's own brand name.
    expect(page).toContain(`+(p.status==='published'||CH_HAND.indexOf(p.platform)<0?'':'<button type="button" data-act="carousel"`);
    expect(page).toContain('id="carStale"');
    expect(page).toContain("p.carousel_stale&&");
    expect(page.match(/b=p&&__brandsById\[p\.brand_id\]; (reel|car)OpenFor\(p,b\?b\.name:/g)).toHaveLength(2);
  });
  it("reel and carousel draw on the plain image, not a branded one with a headline baked in", () => {
    expect(REEL_JS).toContain("encodeURIComponent(post.image_plain_key||post.image_key)");
    expect(CAROUSEL_JS).toContain("encodeURIComponent(post.image_plain_key||post.image_key)");
  });
});
