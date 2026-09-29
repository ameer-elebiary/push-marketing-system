import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { bioLinks, brandBySlug, normalizeSlug, setBioSlug } from "../src/db/bio";

vi.setConfig({ testTimeout: 30_000 });
const DAY = 86_400_000;

describe("link-in-bio page", () => {
  it("slugs are simple, unique, and never a sample's", async () => {
    expect(normalizeSlug(" Nimbus-Coffee ")).toBe("nimbus-coffee");
    for (const bad of ["ab", "-x-", "a b", "café", "x".repeat(41), null]) expect(normalizeSlug(bad)).toBeNull();
    const w = testWorld();
    const a = await w.signup("acme");
    const b = await w.signup("other");
    const ba = await createBrand(w.db, a.accountId, "Acme");
    const bb = await createBrand(w.db, b.accountId, "Other");
    expect(await setBioSlug(w.db, a.accountId, ba.id, "acme")).toBe("ok");
    expect(await setBioSlug(w.db, b.accountId, bb.id, "acme")).toBe("taken");
    expect(await setBioSlug(w.db, b.accountId, ba.id, "mine")).toBe("not_found");
    expect(await brandBySlug(w.db, "acme")).toMatchObject({ id: ba.id, account_id: a.accountId });
    w.db.sqlite.prepare("UPDATE accounts SET is_sample = 1 WHERE id = ?").run(a.accountId);
    expect(await brandBySlug(w.db, "acme")).toBeFalsy();
  });

  it("lists recent published posts' tracked links, each URL once, newest first", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    const now = 100 * DAY;
    const mk = async (body: string, status: string, at: number | null, code: string, url: string) => {
      await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", [body]);
      const id = (w.db.sqlite.prepare("SELECT id FROM posts WHERE body = ?").get(body) as any).id;
      w.db.sqlite.prepare("UPDATE posts SET status = ?, published_at = ? WHERE id = ?").run(status, at, id);
      w.db.sqlite.prepare("INSERT INTO tracked_links (code, account_id, post_id, url, clicks, created_at) VALUES (?,?,?,?,0,?)").run(code, a.accountId, id, url, 1);
    };
    await mk("New beans https://shop.example/beans\nsecond line", "published", now - DAY, "Code2Aaa", "https://shop.example/beans");
    await mk("Telegram post", "published", now - DAY / 2, "Code6Aaa", "https://shop.example/tg");
    w.db.sqlite.prepare("UPDATE posts SET platform = 'telegram' WHERE body = 'Telegram post'").run();
    await mk("Old beans post", "published", now - 5 * DAY, "Code1Aaa", "https://shop.example/beans");
    await mk("Class tickets", "published", now - 2 * DAY, "Code3Aaa", "https://shop.example/class");
    await mk("Draft only", "draft", null, "Code4Aaa", "https://shop.example/draft");
    await mk("Too old", "published", now - 90 * DAY, "Code5Aaa", "https://shop.example/old");
    expect(await bioLinks(w.db, a.accountId, brand.id, now)).toEqual([
      { code: "Code2Aaa", label: "New beans" },
      { code: "Code3Aaa", label: "Class tickets" },
    ]);
  });

  it("is set in Settings by an admin, and served at /b/<slug>", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    await createBrand(w.db, a.accountId, "Acme Coffee");
    expect((await a.b.req("PUT", "/api/brand/bio", { slug: "No Spaces" })).status).toBe(400);
    expect((await a.b.req("PUT", "/api/brand/bio", { slug: "support" })).status).toBe(409);
    const on = await a.b.req("PUT", "/api/brand/bio", { slug: "acme-coffee" });
    expect(on.json).toMatchObject({ ok: true, slug: "acme-coffee", url: "https://app.test/b/acme-coffee" });
    expect((await a.b.req("GET", "/api/brand/bio")).json).toMatchObject({ slug: "acme-coffee", brand: { name: "Acme Coffee" }, taps: 0 });
    // Off keeps the address: nobody else can take it, and the page is gone.
    const off = (await a.b.req("PUT", "/api/brand/bio", { slug: null })).json;
    expect([off.on, off.slug, off.url]).toEqual([false, "acme-coffee", null]);
    expect(await brandBySlug(w.db, "acme-coffee")).toBeFalsy();
    const b = await w.signup("other");
    await createBrand(w.db, b.accountId, "Other");
    expect((await b.b.req("PUT", "/api/brand/bio", { slug: "acme-coffee" })).status).toBe(409);
    // Link tracking is off on a new account: the card warns the page would be empty.
    expect((await a.b.req("GET", "/api/brand/bio")).json.tracking).toBe(false);
  });
});
