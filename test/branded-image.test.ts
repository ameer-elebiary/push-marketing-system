import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { duplicatePost, insertDrafts, setImageKey } from "../src/db/posts";
import { REEL_JS } from "../src/ui/reel";
import { currentPeriod, getUsage, incrUsage } from "../src/billing/usage";
import { BRANDED_JS } from "../src/ui/branded";

vi.setConfig({ testTimeout: 30_000 });

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46]);
const HTML = new TextEncoder().encode("<html><script>alert(1)</script></html>");

function r2() {
  const m = new Map<string, { bytes: Uint8Array; type: string }>();
  return {
    m,
    async put(k: string, v: Uint8Array, o: any) { m.set(k, { bytes: v, type: o?.httpMetadata?.contentType }); },
    async get(k: string) { return m.has(k) ? { arrayBuffer: async () => m.get(k)!.bytes.buffer } : null; },
    async head(k: string) { return m.has(k) ? { size: m.get(k)!.bytes.byteLength } : null; },
    async delete() {},
    async list() { return { objects: [], truncated: false }; },
  };
}

async function world(body = "New beans are in. Roasted this morning.") {
  const w = testWorld();
  const media = r2();
  w.env.MEDIA = media;
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", [body]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  const plain = `${a.accountId}/${post.id}.jpg`;
  await setImageKey(w.db, a.accountId, post.id, plain, "a cup of coffee");
  const send = (sid: string | null, bytes: Uint8Array, headers: Record<string, string> = {}) =>
    w.app.request(`https://app.test/api/studio/posts/${post.id}/branded-image`, {
      method: "POST",
      headers: { "content-type": "image/jpeg", ...(sid ? { cookie: `sid=${sid}` } : {}), ...headers },
      body: bytes,
    }, w.env);
  const row = () => w.db.sqlite.prepare("SELECT image_key, image_plain_key, image_alt, status FROM posts WHERE id = ?").get(post.id) as any;
  return { w, a, post, plain, media, send, row };
}

describe("POST /api/studio/posts/:id/branded-image", () => {
  it("makes the branded image the post's image, under a fresh key, and keeps the plain one", async () => {
    const { w, a, post, plain, media, send, row } = await world();
    const r = await send(a.b.sid, JPEG, { "content-type": "image/png" });
    expect(r.status).toBe(200);
    const j: any = await r.json();
    expect(j.image_key).toMatch(new RegExp(`^${a.accountId}/${post.id}-b\\d+\\.jpg$`));
    expect(media.m.get(j.image_key)!.type).toBe("image/jpeg");
    expect(row()).toMatchObject({ image_key: j.image_key, image_plain_key: plain, image_alt: "a cup of coffee" });
    // Branding again keeps the ORIGINAL plain image, not the first branded one.
    await new Promise((res) => setTimeout(res, 2));
    const j2: any = await (await send(a.b.sid, JPEG)).json();
    expect(j2.image_key).not.toBe(j.image_key);
    expect(row()).toMatchObject({ image_key: j2.image_key, image_plain_key: plain });
    expect(w.db.sqlite.prepare("SELECT COUNT(*) n FROM audit_log WHERE entity_id = ? AND action = 'post.branded_image'").get(post.id)).toEqual({ n: 2 });
  });

  it("goes back to the plain image, and a new AI image is plain again", async () => {
    const { w, a, post, plain, send, row } = await world();
    await send(a.b.sid, JPEG);
    const r = await a.b.req("DELETE", `/api/studio/posts/${post.id}/branded-image`);
    expect([r.status, r.json.image_key]).toEqual([200, plain]);
    expect(row()).toMatchObject({ image_key: plain, image_plain_key: null });
    expect((await a.b.req("DELETE", `/api/studio/posts/${post.id}/branded-image`)).status).toBe(409);
    await send(a.b.sid, JPEG);
    await setImageKey(w.db, a.accountId, post.id, `${a.accountId}/${post.id}.png`, "new");
    expect(row()).toMatchObject({ image_key: `${a.accountId}/${post.id}.png`, image_plain_key: null });
  });

  it("a duplicate keeps the plain image to go back to", async () => {
    const { w, a, post, plain, send } = await world();
    await send(a.b.sid, JPEG);
    const copy = await duplicatePost(w.db, a.accountId, post.id);
    expect((w.db.sqlite.prepare("SELECT image_plain_key FROM posts WHERE id = ?").get(copy) as any).image_plain_key).toBe(plain);
  });

  it("refuses bytes that are not an image, over 8 MB, a post with no image and a live post", async () => {
    const { w, a, post, media, send, row } = await world();
    expect((await send(a.b.sid, HTML)).status).toBe(415);
    expect((await send(a.b.sid, JPEG, { "content-length": String(9 * 1024 * 1024) })).status).toBe(413);
    const big = new Uint8Array(8 * 1024 * 1024 + 1);
    big.set(JPEG);
    expect((await send(a.b.sid, big, { "content-length": "8" })).status).toBe(413);
    w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await send(a.b.sid, JPEG)).status).toBe(409);
    w.db.sqlite.prepare("UPDATE posts SET status = 'draft', image_key = NULL WHERE id = ?").run(post.id);
    expect((await send(a.b.sid, JPEG)).status).toBe(400);
    expect(media.m.size).toBe(0);
    expect(row().image_plain_key).toBeNull();
  });

  it("sends an approved or scheduled post back to draft, branding and un-branding alike", async () => {
    for (const status of ["approved", "ready", "scheduled"]) {
      const { w, a, post, send, row } = await world();
      const approve = () => {
        w.db.sqlite.prepare("UPDATE posts SET status = ?, scheduled_at = ? WHERE id = ?").run(status, status === "scheduled" ? Date.now() + 1e6 : null, post.id);
        w.db.sqlite.prepare("INSERT OR REPLACE INTO post_approvals (id, account_id, post_id, user_id, decision, created_at) VALUES ('ap1', ?, ?, ?, 'approved', 1)").run(a.accountId, post.id, a.userId);
      };
      approve();
      const r: any = await (await send(a.b.sid, JPEG)).json();
      expect(r.status).toBe("draft");
      expect(row().status).toBe("draft");
      expect(w.db.sqlite.prepare("SELECT COUNT(*) n FROM post_approvals WHERE post_id = ?").get(post.id)).toEqual({ n: 0 });
      approve();
      const d = await a.b.req("DELETE", `/api/studio/posts/${post.id}/branded-image`);
      expect([d.status, d.json.status, row().status]).toEqual([200, "draft", "draft"]);
      const audits = w.db.sqlite.prepare("SELECT summary FROM audit_log WHERE entity_id = ? AND action = 'post.unapproved_by_edit'").all(post.id) as any[];
      expect(audits.map((x) => x.summary)).toEqual([
        expect.stringMatching(/^Made a branded image for an? .* post; it went back to draft for review$/),
        expect.stringMatching(/^Went back to the plain image for an? .* post; it went back to draft for review$/),
      ]);
    }
  });

  it("is for editors of this account: viewer 403, stranger 401, another account 404", async () => {
    const { w, a, post, media, send, row } = await world();
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await send(viewer.b.sid, JPEG)).status).toBe(403);
    expect((await send(null, JPEG)).status).toBe(401);
    const rival = await w.signup("rival");
    expect((await send(rival.b.sid, JPEG)).status).toBe(404);
    expect((await rival.b.req("DELETE", `/api/studio/posts/${post.id}/branded-image`)).status).toBe(404);
    expect((await rival.b.req("POST", `/api/studio/posts/${post.id}/headline`)).status).toBe(404);
    expect((await viewer.b.req("POST", `/api/studio/posts/${post.id}/headline`)).status).toBe(403);
    expect(media.m.size).toBe(0);
    expect(row().image_plain_key).toBeNull();
    const editor = await w.member("eddie", a.accountId, "editor");
    expect((await send(editor.b.sid, JPEG)).status).toBe(200);
  });
});

describe("POST /api/studio/posts/:id/headline", () => {
  it("is the model's hook, clamped to 8 words", async () => {
    const { w, a, post } = await world();
    w.env.AI = { run: async () => ({ response: '"Roasted at dawn, poured for you right now today friend"' }) };
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/headline`);
    expect(r.json).toEqual({ headline: "Roasted at dawn, poured for you right now", ai: true });
  });
  it("falls back to the post's first sentence without a model, or when the model leaves Arabic", async () => {
    const { a, post } = await world();
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/headline`)).json).toEqual({ headline: "New beans are in.", ai: false });
    const ar = await world("هل جربت قهوتنا الجديدة؟ محمصة اليوم");
    ar.w.env.AI = { run: async () => ({ response: "Try our new coffee" }) };
    expect((await ar.a.b.req("POST", `/api/studio/posts/${ar.post.id}/headline`)).json).toEqual({ headline: "هل جربت قهوتنا الجديدة؟", ai: false });
  });
  it("counts against the plan's AI allowance, and is refused once it is used up", async () => {
    const { w, a, post } = await world();
    w.env.AI = { run: async () => ({ response: "Roasted at dawn" }) };
    const period = currentPeriod(Date.now());
    expect((await a.b.req("POST", `/api/studio/posts/${post.id}/headline`)).status).toBe(200);
    expect(await getUsage(w.db, a.accountId, period)).toBe(1);
    await incrUsage(w.db, a.accountId, period, 30);
    const r = await a.b.req("POST", `/api/studio/posts/${post.id}/headline`);
    expect([r.status, r.json.upgrade]).toEqual([402, true]);
  });
});

// The compositor's pure parts, pulled out of the scripts the browser runs.
const B = new Function("document", REEL_JS + BRANDED_JS + "; return { brandClamp, brandFirstSentence, brandInk, brandHex, brandFont, brandLayout, reelFitLogo };")(
  { getElementById: () => null },
) as any;
const measure = (text: string, font: string) => text.length * Number(/(\d+)px/.exec(font)![1]) * 0.55;

describe("branded image layout", () => {
  it("clamps headlines and picks readable ink", () => {
    expect(B.brandClamp("one two three four five six seven eight nine\nsecond")).toBe("one two three four five six seven eight");
    expect(B.brandInk("#0071E3")).toBe("#FFFFFF");
    expect(B.brandInk("#FFE14D")).toBe("#0B1220");
    expect(B.brandHex("#abcdef", "#000000")).toBe("#ABCDEF");
    expect(B.brandHex("red", "#000000")).toBe("#000000");
  });
  it("opens with the post's first sentence, and asks the AI only on a click", () => {
    expect(B.brandFirstSentence("#new Fresh beans today! Come by https://x.y\nSecond line")).toBe("Fresh beans today!");
    expect(B.brandFirstSentence("قهوة طازجة اليوم. تعالى")).toBe("قهوة طازجة اليوم.");
    const open = BRANDED_JS.slice(BRANDED_JS.indexOf("async function brandOpenFor"), BRANDED_JS.indexOf("async function brandSave"));
    expect(open).not.toContain("brandHeadline(");
  });
  it("draws Arabic in Alexandria whatever face the kit picked", () => {
    expect(B.brandFont("serif", 60, true)).toMatch(/^800 60px Alexandria/);
    expect(B.brandFont("serif", 60, false)).toMatch(/^700 60px Georgia/);
    expect(B.brandFont("nope", 60, false)).toMatch(/^800 60px Onest/);
  });
  it("keeps a logo's shape inside its box", () => {
    expect(B.reelFitLogo(400, 100, 280, 108)).toEqual({ w: 280, h: 70 });
    expect(B.reelFitLogo(100, 400, 280, 108)).toEqual({ w: 27, h: 108 });
  });
  const EN = "Fresh beans roasted this morning for you";
  const AR = "قهوة طازجة محمصة هذا الصباح من أجلك";
  for (const tpl of ["band", "tag", "overlay"]) {
    for (const H of [1350, 1080]) {
      for (const [name, headline] of [["English", EN], ["Arabic", AR]] as const) {
        it(`${tpl} ${H}, ${name}: words and logo stay on the canvas`, () => {
          const sc = B.brandLayout({ tpl, W: 1080, H, headline, font: "onest", logo: { w: 400, h: 100 } }, measure);
          expect(sc.rtl).toBe(name === "Arabic");
          expect(sc.lines.length).toBeGreaterThan(0);
          expect(sc.top).toBeGreaterThanOrEqual(0);
          expect(sc.top + sc.lines.length * sc.lh).toBeLessThanOrEqual(H);
          const font = B.brandFont("onest", sc.size, sc.rtl);
          for (const l of sc.lines) {
            const w = measure(l, font);
            // Start-aligned: from x rightwards (LTR) or leftwards (RTL).
            const [x0, x1] = sc.rtl ? [sc.x - w, sc.x] : [sc.x, sc.x + w];
            expect(x0).toBeGreaterThanOrEqual(0);
            expect(x1).toBeLessThanOrEqual(1080);
          }
          const g = sc.logo;
          expect(g.x - g.pad).toBeGreaterThanOrEqual(0);
          expect(g.x + g.w + g.pad).toBeLessThanOrEqual(1080);
          expect(g.y + g.h + g.pad).toBeLessThanOrEqual(H);
          // The logo never sits on the words.
          const textTop = sc.tag ? sc.tag.y : sc.top, textBottom = sc.tag ? sc.tag.y + sc.tag.h : sc.top + sc.lines.length * sc.lh;
          const apart = g.y + g.h + g.pad <= textTop || g.y - g.pad >= textBottom
            || (sc.tag && (g.x + g.w + g.pad <= sc.tag.x || g.x - g.pad >= sc.tag.x + sc.tag.w));
          expect(apart).toBeTruthy();
        });
      }
    }
  }
  it("starts Arabic from the right edge and English from the left", () => {
    expect(B.brandLayout({ tpl: "band", W: 1080, H: 1350, headline: AR }, measure).x).toBeGreaterThan(540);
    expect(B.brandLayout({ tpl: "band", W: 1080, H: 1350, headline: EN }, measure).x).toBeLessThan(540);
  });
});

describe("the Studio", () => {
  it("ships the branded-image dialog, the kit panel, and page scripts that parse", async () => {
    const { AppShell } = await import("../src/ui/pages");
    const html = String(await AppShell({}));
    for (const id of ['id="biDlg"', 'id="biCanvas"', 'id="kitPrimary"', 'id="kitFont"', 'id="kitLogoFile"', "function brandOpenFor(", "function saveKit(", "branded:function(id)", "plainimg:function(id)"]) expect(html).toContain(id);
    const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(scripts.length).toBeGreaterThan(1);
    for (const s of scripts) expect(() => new Function(s)).not.toThrow();
  });
  it("the reel maker puts a brand-kit logo where the brand name was", () => {
    const R = new Function("document", REEL_JS + "; return { reelLayout };")({ getElementById: () => null }) as any;
    const names = (logo: boolean) => R.reelLayout({ preset: "clean", dur: 10, lines: ["Hello"], brand: "Acme", logo }, measure).blocks.filter((b: any) => b.text === "Acme").length;
    expect([names(false), names(true)]).toEqual([1, 0]);
  });
});
