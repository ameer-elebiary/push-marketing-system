import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { testD1, migrationSql } from "./helpers/d1";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { clampHeadline, headlineFromBody, isHexColour } from "../src/brand/kit";
import { runMediaSweep } from "../src/retention/media-sweep";

vi.setConfig({ testTimeout: 30_000 });

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);
const SVG = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

function r2() {
  const m = new Map<string, { bytes: Uint8Array; type: string }>();
  const deleted: string[] = [];
  return {
    m,
    deleted,
    async put(k: string, v: Uint8Array, o: any) { m.set(k, { bytes: v, type: o?.httpMetadata?.contentType }); },
    async get(k: string) { return m.has(k) ? { arrayBuffer: async () => m.get(k)!.bytes.buffer } : null; },
    async head(k: string) { return m.has(k) ? { size: m.get(k)!.bytes.byteLength } : null; },
    async delete(keys: string | string[]) { for (const k of [keys].flat()) { deleted.push(k); m.delete(k); } },
    async list() { return { objects: [], truncated: false }; },
  };
}

async function world() {
  const w = testWorld();
  const media = r2();
  w.env.MEDIA = media;
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  const raw = (sid: string | null, method: string, path: string, body?: Uint8Array, headers: Record<string, string> = {}) =>
    w.app.request(`https://app.test${path}`, { method, headers: { ...(sid ? { cookie: `sid=${sid}` } : {}), ...headers }, body }, w.env);
  const logo = (sid: string | null, body: Uint8Array, headers: Record<string, string> = {}) =>
    raw(sid, "POST", `/api/brand/${brand.id}/logo`, body, { "content-type": "image/png", ...headers });
  const row = () => w.db.sqlite.prepare("SELECT kit_logo_key, kit_primary, kit_accent, kit_font FROM brands WHERE id = ?").get(brand.id) as any;
  return { w, a, brand, media, logo, raw, row };
}

describe("migration 0029", () => {
  it("applies on top of 0028 and adds the kit and plain-image columns", () => {
    const db = testD1({ upTo: "0028_market.sql" });
    db.sqlite.exec(migrationSql("0029_brand_kit.sql"));
    const cols = (t: string) => (db.sqlite.prepare("SELECT name FROM pragma_table_info(?)").all(t) as any[]).map((c) => c.name);
    expect(cols("brands")).toEqual(expect.arrayContaining(["kit_logo_key", "kit_primary", "kit_accent", "kit_font"]));
    expect(cols("posts")).toContain("image_plain_key");
  });
});

describe("pure helpers", () => {
  it("colours are #RRGGBB and nothing else", () => {
    for (const ok of ["#0071E3", "#ffffff", "#A1b2C3"]) expect(isHexColour(ok)).toBe(true);
    for (const bad of ["0071E3", "#FFF", "#0071E3 ", "#GGGGGG", "red", "", null, 123, "#0071E3;background:url(x)"]) expect(isHexColour(bad)).toBe(false);
  });
  it("headlines are one line, at most 8 words and 60 characters, without quotes, links or tags", () => {
    expect(clampHeadline('"Fresh beans, roasted this morning"\nmore')).toBe("Fresh beans, roasted this morning");
    expect(clampHeadline("Headline: one two three four five six seven eight nine ten")).toBe("one two three four five six seven eight");
    expect(clampHeadline("Order now https://x.example #coffee today")).toBe("Order now today");
    const long = clampHeadline("Supercalifragilistic expialidocious extraordinarily magnificent unbelievably wonderful");
    expect(long.length).toBeLessThanOrEqual(60);
    expect(clampHeadline("«قهوة طازجة كل صباح»")).toBe("قهوة طازجة كل صباح");
    expect(clampHeadline("")).toBe("");
  });
  it("without a model, the headline is the post's first sentence", () => {
    expect(headlineFromBody("New beans are in. Roasted this morning.\n#coffee")).toBe("New beans are in.");
    expect(headlineFromBody("هل جربت قهوتنا الجديدة؟ محمصة اليوم")).toBe("هل جربت قهوتنا الجديدة؟");
    expect(headlineFromBody("#tag #more\nhttps://x.example\nReal words here")).toBe("Real words here");
  });
});

describe("PUT /api/brand/:id/kit", () => {
  it("saves colours (upper-cased) and a font, and null clears one", async () => {
    const { a, brand, row } = await world();
    expect((await a.b.req("PUT", `/api/brand/${brand.id}/kit`, { primary: "#ff5500", accent: "#00aa88", font: "alexandria" })).status).toBe(200);
    expect(row()).toMatchObject({ kit_primary: "#FF5500", kit_accent: "#00AA88", kit_font: "alexandria" });
    expect((await a.b.req("PUT", `/api/brand/${brand.id}/kit`, { accent: null })).status).toBe(200);
    expect(row()).toMatchObject({ kit_primary: "#FF5500", kit_accent: null, kit_font: "alexandria" });
  });
  it("refuses a colour that is not #RRGGBB and a font off the list", async () => {
    const { a, brand, row } = await world();
    expect((await a.b.req("PUT", `/api/brand/${brand.id}/kit`, { primary: "red" })).status).toBe(400);
    expect((await a.b.req("PUT", `/api/brand/${brand.id}/kit`, { primary: "#000;}" })).status).toBe(400);
    expect((await a.b.req("PUT", `/api/brand/${brand.id}/kit`, { font: "Comic Sans" })).status).toBe(400);
    expect(row()).toMatchObject({ kit_primary: null, kit_font: null });
  });
  it("is for editors of this account: viewer 403, stranger 401, another account 404", async () => {
    const { w, a, brand, row } = await world();
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await viewer.b.req("PUT", `/api/brand/${brand.id}/kit`, { primary: "#111111" })).status).toBe(403);
    expect((await w.browser().req("PUT", `/api/brand/${brand.id}/kit`, { primary: "#111111" })).status).toBe(401);
    const rival = await w.signup("rival");
    expect((await rival.b.req("PUT", `/api/brand/${brand.id}/kit`, { primary: "#111111" })).status).toBe(404);
    expect(row().kit_primary).toBeNull();
    const editor = await w.member("eddie", a.accountId, "editor");
    expect((await editor.b.req("PUT", `/api/brand/${brand.id}/kit`, { primary: "#111111" })).status).toBe(200);
  });
});

describe("POST /api/brand/:id/logo", () => {
  it("stores a PNG under the account's prefix, typed by its bytes, with a fresh key that replaces the old file", async () => {
    const { w, a, brand, media, logo, row } = await world();
    const r1 = await logo(a.b.sid, PNG, { "content-type": "image/jpeg" });
    expect(r1.status).toBe(200);
    const k1 = ((await r1.json()) as any).logo_key;
    // Under the account's prefix: the /media route serves it to this account only.
    expect(k1).toMatch(new RegExp(`^${a.accountId}/brand-${brand.id}-\\d+\\.png$`));
    expect(media.m.get(k1)!.type).toBe("image/png");
    expect(row().kit_logo_key).toBe(k1);
    await new Promise((r) => setTimeout(r, 2));
    const k2 = ((await (await logo(a.b.sid, JPEG)).json()) as any).logo_key;
    expect(k2).not.toBe(k1);
    expect(k2).toMatch(/\.jpg$/);
    expect(media.deleted).toEqual([k1]);
    expect(row().kit_logo_key).toBe(k2);
    const audit = w.db.sqlite.prepare("SELECT summary FROM audit_log WHERE entity_id = ? AND action = 'brand.logo_changed'").get(brand.id) as any;
    expect(audit.summary).toBe('Uploaded a logo for "Acme"');
  });
  it("refuses SVG, HTML and empty bodies whatever they claim", async () => {
    const { a, media, logo, row } = await world();
    expect((await logo(a.b.sid, SVG, { "content-type": "image/svg+xml" })).status).toBe(415);
    expect((await logo(a.b.sid, new TextEncoder().encode("<html>"), { "content-type": "image/png" })).status).toBe(415);
    expect((await logo(a.b.sid, new Uint8Array(0))).status).toBe(415);
    expect(media.m.size).toBe(0);
    expect(row().kit_logo_key).toBeNull();
  });
  it("refuses over 2 MB, by the header and by counting the bytes", async () => {
    const { a, media, logo } = await world();
    expect((await logo(a.b.sid, PNG, { "content-length": String(3 * 1024 * 1024) })).status).toBe(413);
    const big = new Uint8Array(2 * 1024 * 1024 + 1);
    big.set(PNG);
    expect((await logo(a.b.sid, big)).status).toBe(413);
    expect((await logo(a.b.sid, big, { "content-length": "12" })).status).toBe(413);
    expect(media.m.size).toBe(0);
  });
  it("is for editors of this account; removing it deletes the file", async () => {
    const { w, a, brand, media, logo, raw, row } = await world();
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await logo(viewer.b.sid, PNG)).status).toBe(403);
    expect((await logo(null, PNG)).status).toBe(401);
    const rival = await w.signup("rival");
    expect((await logo(rival.b.sid, PNG)).status).toBe(404);
    expect(media.m.size).toBe(0);
    const k = ((await (await logo(a.b.sid, PNG)).json()) as any).logo_key;
    expect((await raw(rival.b.sid, "DELETE", `/api/brand/${brand.id}/logo`)).status).toBe(404);
    expect(row().kit_logo_key).toBe(k);
    expect((await raw(a.b.sid, "DELETE", `/api/brand/${brand.id}/logo`)).status).toBe(200);
    expect(row().kit_logo_key).toBeNull();
    expect(media.m.has(k)).toBe(false);
  });
  it("deleting the brand deletes its logo and the plain images under branded ones", async () => {
    const { w, a, brand, media, logo } = await world();
    const k = ((await (await logo(a.b.sid, PNG)).json()) as any).logo_key;
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["hi"]);
    w.db.sqlite.prepare("UPDATE posts SET image_key = ?, image_plain_key = ? WHERE account_id = ?").run(`${a.accountId}/p-b1.jpg`, `${a.accountId}/p.jpg`, a.accountId);
    expect((await a.b.req("DELETE", `/api/brand/${brand.id}`)).status).toBe(200);
    expect(media.deleted).toEqual(expect.arrayContaining([k, `${a.accountId}/p-b1.jpg`, `${a.accountId}/p.jpg`]));
  });
});

describe("media sweep keeps brand-kit files", () => {
  it("never deletes a logo or a plain image that a row still points at", async () => {
    const db = testD1();
    const acct = "acct1";
    db.sqlite.prepare("INSERT INTO accounts (id, name, created_at) VALUES (?, 'A', 1)").run(acct);
    const brand = await createBrand(db, acct, "Acme");
    db.sqlite.prepare("UPDATE brands SET kit_logo_key = ? WHERE id = ?").run(`${acct}/brand-logo.png`, brand.id);
    await insertDrafts(db, acct, brand.id, "instagram", "g", ["hi"]);
    db.sqlite.prepare("UPDATE posts SET image_key = ?, image_plain_key = ?").run(`${acct}/p-b1.jpg`, `${acct}/p.jpg`);
    const old = Date.now() - 5 * 86_400_000;
    const keys = [`${acct}/brand-logo.png`, `${acct}/p-b1.jpg`, `${acct}/p.jpg`, `${acct}/p-b0.jpg`, `${acct}/brand-old.png`];
    const deleted: string[] = [];
    const bucket = {
      async list() { return { objects: keys.map((key) => ({ key, uploaded: new Date(old) })), truncated: false }; },
      async delete(k: string[]) { deleted.push(...k); },
    };
    await runMediaSweep({ MEDIA: bucket, DB: db, RL: null } as never);
    expect(deleted.sort()).toEqual([`${acct}/brand-old.png`, `${acct}/p-b0.jpg`]);
  });
});
