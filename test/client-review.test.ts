import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { sha256Hex } from "../src/auth/reset-token";
import * as pages from "../src/ui/pages";
import { UI_JS } from "../src/ui/design";

vi.setConfig({ testTimeout: 60_000 });

const XSS = `<img src=x onerror="alert(1)">`;

async function world() {
  const w = testWorld();
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  const q = (sql: string, ...args: any[]) => w.db.sqlite.prepare(sql).get(...args) as any;
  const post = async (body: string, status = "pending_review", brandId = brand.id, accountId = a.accountId) => {
    await insertDrafts(w.db, accountId, brandId, "instagram", "g", [body]);
    const id = q("SELECT id FROM posts WHERE body = ? AND account_id = ?", body, accountId).id;
    w.db.sqlite.prepare("UPDATE posts SET status = ? WHERE id = ?").run(status, id);
    return id as string;
  };
  const link = async (brandId: string | null = null, by = a) => {
    const r = await by.b.req("POST", "/api/client-review/links", { label: "Sara at Acme", brandId });
    expect(r.status).toBe(200);
    return { ...r.json, token: String(r.json.url).split("/c/")[1] };
  };
  const page = async (token: string) => {
    const res = await w.app.request(`https://app.test/c/${token}`, {}, w.env);
    return { status: res.status, html: await res.text(), headers: res.headers };
  };
  const send = (token: string, postId: string, body: any, headers: Record<string, string> = {}) =>
    w.browser().req("POST", `/c/${token}/posts/${postId}/feedback`, body, headers);
  return { w, a, brand, q, post, link, page, send };
}

describe("client review link", () => {
  it("wears the account's white-label, like the shared dashboard", async () => {
    const { w, a, post, link, page } = await world();
    await post("Fresh beans are in");
    const l = await link();
    const plain = await page(l.token);
    expect(plain.html).toContain("Made with");
    expect(plain.html).not.toContain("/wl-logo/");
    w.db.sqlite.prepare("INSERT INTO settings (account_id) VALUES (?) ON CONFLICT(account_id) DO NOTHING").run(a.accountId);
    w.db.sqlite.prepare("UPDATE settings SET wl_brand_name = ?, wl_accent = ?, wl_logo_key = ? WHERE account_id = ?").run("Nile Agency", "#AA2200", `${a.accountId}/wl/logo.png`, a.accountId);
    const branded = await page(l.token);
    expect(branded.html).toContain(`src="/wl-logo/${a.accountId}"`);
    expect(branded.html).toContain("Nile Agency");
    expect(branded.html).toContain("--accent:#aa2200");
    expect(branded.html).not.toContain("Made with");
  });

  it("stores only the token's hash, shows the URL once, and revoking kills it", async () => {
    const { w, a, q, post, link, page, send } = await world();
    const id = await post("Fresh beans are in");
    const l = await link();
    expect(l.url).toMatch(/^https:\/\/app\.test\/c\/[0-9a-f]{64}$/);
    const row = q("SELECT * FROM client_review_links WHERE id = ?", l.id);
    expect(row.token_hash).toBe(await sha256Hex("client-review:" + l.token));
    expect(JSON.stringify(row)).not.toContain(l.token);
    const list = await a.b.req("GET", "/api/client-review/links");
    expect(list.json.links).toHaveLength(1);
    expect(JSON.stringify(list.json)).not.toContain(l.token);
    expect(JSON.stringify(list.json)).not.toContain(row.token_hash);

    const ok = await page(l.token);
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect(ok.html).toContain('name="robots" content="noindex, nofollow"');
    expect(ok.html).toContain("Fresh beans are in");
    expect(ok.html).toContain("Made with");

    expect((await a.b.req("DELETE", `/api/client-review/links/${l.id}`)).status).toBe(200);
    expect((await page(l.token)).status).toBe(404);
    expect((await send(l.token, id, { decision: "approved" })).status).toBe(404);
    expect((await page("0".repeat(64))).status).toBe(404);
    expect(q("SELECT action FROM audit_log WHERE action = 'client_review_link.revoked'")).toBeTruthy();
  });

  it("never shows or accepts another account's or another brand's post", async () => {
    const { w, a, q, post, link, page, send } = await world();
    const b = await w.signup("rival");
    const bBrand = await createBrand(w.db, b.accountId, "Rival");
    const theirs = await post("Rival secret launch", "pending_review", bBrand.id, b.accountId);
    const otherBrand = await createBrand(w.db, a.accountId, "Acme Two");
    const sibling = await post("Other brand post", "pending_review", otherBrand.id);
    const mine = await post("Acme post");
    const scoped = await link(q("SELECT brand_id FROM posts WHERE id = ?", mine).brand_id);
    const all = await link(null);

    const p = await page(scoped.token);
    expect(p.html).toContain("Acme post");
    expect(p.html).not.toContain("Other brand post");
    expect(p.html).not.toContain("Rival secret launch");
    expect((await page(all.token)).html).toContain("Other brand post");
    expect((await page(all.token)).html).not.toContain("Rival secret launch");

    expect((await send(scoped.token, sibling, { decision: "approved" })).status).toBe(404);
    expect((await send(all.token, theirs, { decision: "approved" })).status).toBe(404);
    expect((await send(scoped.token, mine, { decision: "approved" })).status).toBe(200);
    expect(q("SELECT COUNT(*) AS n FROM client_feedback").n).toBe(1);

    // A link cannot be revoked, or listed, from another account.
    expect((await b.b.req("DELETE", `/api/client-review/links/${all.id}`)).status).toBe(404);
    expect((await b.b.req("GET", "/api/client-review/links")).json.links).toEqual([]);
    // Nor made for another account's brand.
    expect((await a.b.req("POST", "/api/client-review/links", { label: "x", brandId: bBrand.id })).status).toBe(404);
  });

  it("shows and accepts only posts awaiting sign-off", async () => {
    const { post, link, page, send } = await world();
    const pending = await post("Pending one");
    const approved = await post("Approved one", "approved");
    const draft = await post("Draft one", "draft");
    const live = await post("Published one", "published");
    const { token } = await link();
    const { html } = await page(token);
    expect(html).toContain("Pending one");
    expect(html).toContain("Approved one");
    expect(html).not.toContain("Draft one");
    expect(html).not.toContain("Published one");
    for (const id of [draft, live]) expect((await send(token, id, { decision: "approved" })).status).toBe(404);
    for (const id of [pending, approved]) expect((await send(token, id, { decision: "approved" })).status).toBe(200);
  });

  it("an answer never changes the post, its approvals, or publishes it; the team is told", async () => {
    const { w, a, q, post, link, send } = await world();
    for (const [name, role] of [["ada", "admin"], ["apo", "approver"], ["eddie", "editor"], ["vic", "viewer"]]) {
      const u = await w.signup(name);
      w.addSeat(u.userId, a.accountId, role);
    }
    const pending = await post("Pending post body for the client");
    const approved = await post("Already approved", "approved");
    const { token } = await link();
    const snap = (id: string) => q("SELECT status, reviewed_by, reviewed_at, review_decision, published_at, scheduled_at FROM posts WHERE id = ?", id);
    const before = [snap(pending), snap(approved)];

    expect((await send(token, pending, { decision: "approved", name: "Sara" })).status).toBe(200);
    expect((await send(token, approved, { decision: "changes", note: "Swap the photo" })).status).toBe(200);
    expect([snap(pending), snap(approved)]).toEqual(before);
    expect(q("SELECT COUNT(*) AS n FROM post_approvals").n).toBe(0);

    const kinds = w.db.sqlite.prepare("SELECT n.user_id, u.email, n.title, n.body FROM notifications n JOIN users u ON u.id = n.user_id WHERE n.kind = 'post.client_feedback' AND n.entity_id = ?").all(pending) as any[];
    expect(kinds.map((k) => k.email).sort()).toEqual(["acme@example.com", "ada@example.com", "apo@example.com"]);
    expect(kinds[0].title).toBe("Client says it looks good: Pending post body for the client");
    const ch = q("SELECT title, body FROM notifications WHERE kind = 'post.client_feedback' AND entity_id = ? AND user_id = ?", approved, a.userId);
    expect(ch).toEqual({ title: "Client asked for changes: Already approved", body: "Swap the photo" });

    // A comment in the thread, attributed to the client, from nobody on the team.
    const cm = await a.b.req("GET", `/api/studio/posts/${pending}/comments`);
    expect(cm.json.comments[0]).toMatchObject({ user_id: null, kind: "client", author_name: "Client (Sara)", body: "Looks good", author_email: null });
    const cm2 = await a.b.req("GET", `/api/studio/posts/${approved}/comments`);
    expect(cm2.json.comments[0]).toMatchObject({ author_name: "Client (Sara at Acme)", body: "Asked for changes: Swap the photo" });

    // Studio sees the latest answer; latest wins.
    await send(token, pending, { decision: "changes", note: "Actually, shorter" });
    const posts = (await a.b.req("GET", "/api/studio/posts")).json.posts;
    expect(posts.find((p: any) => p.id === pending).client_feedback).toMatchObject({ decision: "changes", note: "Actually, shorter" });
    expect(posts.find((p: any) => p.id === pending).status).toBe("pending_review");

    // The trail records the fact, never the client's words.
    const au = q("SELECT * FROM audit_log WHERE action = 'post.client_changes_requested' AND entity_id = ?", approved);
    expect(au).toMatchObject({ actor_user_id: null, actor_role: "client" });
    expect(au.summary).toContain("Sara at Acme");
    expect(au.meta).not.toContain("Swap the photo");
  });

  it("validates the answer: decision, note needed for changes, length limits", async () => {
    const { q, post, link, send } = await world();
    const id = await post("Some post");
    const { token } = await link();
    expect((await send(token, id, { decision: "published" })).status).toBe(400);
    expect((await send(token, id, { decision: "changes" })).status).toBe(400);
    expect((await send(token, id, { decision: "changes", note: "   " })).status).toBe(400);
    expect((await send(token, id, { decision: "changes", note: "x".repeat(1001) })).status).toBe(400);
    expect((await send(token, id, { decision: "approved", name: "n".repeat(81) })).status).toBe(400);
    expect(q("SELECT COUNT(*) AS n FROM client_feedback").n).toBe(0);
    expect((await send(token, id, { decision: "changes", note: "x".repeat(1000), name: "n".repeat(80) })).status).toBe(200);
  });

  it("refuses a post from another site, and a plain form post redirects back", async () => {
    const { w, post, link, send } = await world();
    const id = await post("Form post");
    const { token } = await link();
    expect((await send(token, id, { decision: "approved" }, { origin: "https://evil.example" })).status).toBe(403);
    expect((await send(token, id, { decision: "approved" }, { origin: "null" })).status).toBe(403);
    expect((await send(token, id, { decision: "approved" }, { origin: "https://app.test" })).status).toBe(200);
    const res = await w.app.request(`https://app.test/c/${token}/posts/${id}/feedback`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", origin: "https://app.test" },
      body: new URLSearchParams({ decision: "approved", note: "", name: "Sara" }).toString(),
    }, w.env);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`/c/${token}?sent=${id}#post-${id}`);
    const bad = await w.app.request(`https://app.test/c/${token}/posts/${id}/feedback`, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ decision: "changes", note: "" }).toString(),
    }, w.env);
    expect(bad.status).toBe(400);
    expect(await bad.text()).toContain("Could not send");
  });

  it("rate-limits answers and page views per link", async () => {
    const { w, post, link, page, send } = await world();
    const id = await post("Busy post");
    const { token } = await link();
    for (let i = 0; i < 60; i++) expect((await send(token, id, { decision: "approved" })).status).toBe(200);
    expect((await send(token, id, { decision: "approved" })).status).toBe(429);
    for (let i = 0; i < 300; i++) await w.app.request(`https://app.test/c/${token}`, {}, w.env);
    expect((await page(token)).status).toBe(429);
    // Another link has its own budget.
    const other = await link();
    expect((await page(other.token)).status).toBe(200);
  });

  it("shows what will be posted through signed, expiring links to that post's files only", async () => {
    const { w, a, brand, post, link, page } = await world();
    const b = await w.signup("rival");
    const bBrand = await createBrand(w.db, b.accountId, "Rival");
    const withImage = await post("With image");
    const withVideo = await post("With video");
    const withSlides = await post("القهوة عندنا طازة كل يوم، تعالى جربها");
    const draft = await post("Draft with image", "draft");
    const otherBrand = await createBrand(w.db, a.accountId, "Acme Two");
    const sibling = await post("Sibling brand post", "pending_review", otherBrand.id);
    const theirs = await post("Rival post", "pending_review", bBrand.id, b.accountId);
    const set = (id: string, col: string, v: string) => w.db.sqlite.prepare(`UPDATE posts SET ${col} = ? WHERE id = ?`).run(v, id);
    const k = (name: string, acct = a.accountId) => `${acct}/${name}`;
    set(withImage, "image_key", k("branded.png"));
    set(withImage, "image_plain_key", k("plain.png"));
    set(withImage, "image_alt", "A cup on a table");
    set(withVideo, "image_key", k("poster.png"));
    set(withVideo, "video_key", k("reel.mp4"));
    const slides = [1, 2, 3].map((i) => ({ title: `شريحة ${i}`, body: i === 1 ? "قهوة طازة" : "", key: k(`car/${i}.jpg`) }));
    set(withSlides, "carousel", JSON.stringify({ style: "cobalt", slides, at: 1 }));
    set(draft, "image_key", k("draft.png"));
    set(sibling, "image_key", k("sibling.png"));
    set(theirs, "image_key", k("theirs.png", b.accountId));
    const stored: Record<string, string> = {};
    for (const key of [k("branded.png"), k("plain.png"), k("poster.png"), k("reel.mp4"), k("draft.png"), k("sibling.png"), k("theirs.png", b.accountId), ...slides.map((s) => s.key)])
      stored[key] = key.endsWith(".mp4") ? "video/mp4" : key.endsWith("branded.png") ? "image/svg+xml" : "image/png";
    w.env.MEDIA = {
      ...w.env.MEDIA,
      async get(key: string) {
        if (!(key in stored)) return null;
        return { body: "bytes:" + key, size: 6 + key.length, httpMetadata: { contentType: stored[key] } };
      },
    };
    const scoped = await link(brand.id);
    const { html } = await page(scoped.token);
    const urls = [...html.matchAll(/(?:src|poster)="(\/ml\/[^"]+)"/g)].map((m) => m[1]);
    const keyOf = (u: string) => decodeURIComponent(u.split("/").slice(4).join("/"));
    // The branded image, the reel with its poster (also shown as a still), the three slides. Nothing else.
    expect(urls.map(keyOf).sort()).toEqual([k("branded.png"), k("poster.png"), k("poster.png"), k("reel.mp4"), ...slides.map((s) => s.key)].sort());
    expect(html).toMatch(/<figure class="cr-still"><img src="\/ml\/[^"]+poster\.png"/);
    for (const not of ["plain.png", "draft.png", "sibling.png", "theirs.png"]) expect(html).not.toContain(not);
    expect(html).not.toContain(`/c/${scoped.token}/media`);

    // The reel plays inline, muted, with controls and a label.
    const video = /<video[^>]*>/.exec(html)![0];
    for (const attr of ["controls", "muted", "playsinline", 'aria-label="Reel for this Instagram post"']) expect(video).toContain(attr);
    // The carousel: a keyboard-scrollable strip, right to left for an Arabic post, every slide described.
    const strip = /<div class="cr-strip"[^>]*>/.exec(html)![0];
    expect(strip).toContain('tabindex="0"');
    expect(strip).toContain('dir="rtl"');
    expect(strip).toContain('aria-label="Carousel, 3 slides"');
    expect(html).toContain('alt="Slide 1 of 3: شريحة 1 — قهوة طازة"');
    expect(html).toContain('alt="Slide 3 of 3: شريحة 3"');
    expect(html).toContain('alt="A cup on a table"');

    // Each link opens its one file, with the safe headers.
    for (const u of urls) {
      const res = await w.app.request(`https://app.test${u}`, {}, w.env);
      expect(res.status).toBe(200);
      expect(await res.text()).toBe("bytes:" + keyOf(u));
    }
    const img = await w.app.request(`https://app.test${urls.find((u) => keyOf(u) === k("branded.png"))}`, {}, w.env);
    expect(img.headers.get("content-type")).toBe("application/octet-stream");
    expect(img.headers.get("x-content-type-options")).toBe("nosniff");
    expect(img.headers.get("content-security-policy")).toBe("default-src 'none'; sandbox");

    // Forged: another key under this signature, or a bent signature. Expired: an hour on.
    const [, , exp, sig] = urls[0].split("/");
    const get = (path: string) => w.app.request(`https://app.test${path}`, {}, w.env);
    expect((await get(`/ml/${exp}/${sig}/${k("theirs.png", b.accountId)}`)).status).toBe(404);
    expect((await get(`/ml/${exp}/${sig}/${k("draft.png")}`)).status).toBe(404);
    expect((await get(urls[0].replace(sig, sig.slice(0, -2) + (sig.endsWith("AA") ? "BB" : "AA")))).status).toBe(404);
    expect((await get(urls[0].replace(`/${exp}/`, `/${Number(exp) + 1000}/`))).status).toBe(404);
    // Opened in a tab: a small page that says what to do, with the same no-store, sandboxed headers.
    const tab = await w.app.request(`https://app.test${urls[0].replace(sig, sig.slice(0, -2) + (sig.endsWith("AA") ? "BB" : "AA"))}`, { headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8" } }, w.env);
    expect(tab.status).toBe(404);
    expect(tab.headers.get("content-type")).toContain("text/html");
    expect(tab.headers.get("cache-control")).toBe("private, no-store");
    expect(tab.headers.get("content-security-policy")).toContain("sandbox");
    expect(tab.headers.get("content-security-policy")).not.toContain("script");
    expect(await tab.text()).toContain("This link has expired");
    expect((await get(`/ml/${exp}/${sig}/${k("draft.png")}`)).headers.get("content-type")).toContain("application/json");
    const now = Date.now();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now + 61 * 60 * 1000);
    try {
      expect((await get(urls[0])).status).toBe(404);
    } finally {
      clock.mockRestore();
    }

    // A row pointing outside the account is never signed.
    set(withImage, "image_key", k("x.png", b.accountId));
    expect((await page(scoped.token)).html).not.toContain(b.accountId);
    // The old unexpiring per-token media route is gone.
    expect((await get(`/c/${scoped.token}/media/${withVideo}?kind=video`)).status).toBe(404);
  });

  it("is for approvers and up, and never in the sample workspace", async () => {
    const { w, a, link, page } = await world();
    const ed = await w.signup("eddie");
    w.addSeat(ed.userId, a.accountId, "editor");
    // eddie's session is in his own account; switch it to acme.
    expect((await ed.b.req("POST", "/auth/switch", { accountId: a.accountId })).status).toBe(200);
    expect((await ed.b.req("POST", "/api/client-review/links", { label: "x" })).status).toBe(403);
    expect((await ed.b.req("GET", "/api/client-review/links")).status).toBe(403);
    expect((await a.b.req("POST", "/api/client-review/links", { label: "" })).status).toBe(400);
    expect((await a.b.req("POST", "/api/client-review/links", { label: "l".repeat(81) })).status).toBe(400);
    const l = await link();
    w.db.sqlite.prepare("UPDATE accounts SET is_sample = 1 WHERE id = ?").run(a.accountId);
    expect((await a.b.req("POST", "/api/client-review/links", { label: "x" })).status).toBe(403);
    // A link made before is dead in a sample workspace.
    expect((await page(l.token)).status).toBe(404);
  });

  it("escapes the post, the note and the name on the public page", async () => {
    const { post, link, page, send } = await world();
    const id = await post(`Hello ${XSS} </script><script>alert(2)</script>`);
    const { token } = await link();
    await send(token, id, { decision: "changes", note: `Fix ${XSS}`, name: `<b>${XSS}</b>` });
    const { html } = await page(token);
    expect(html).not.toContain(XSS);
    expect(html).not.toContain("<script>alert(2)");
    expect(html).not.toContain("<b><img");
    expect(html).toContain("&lt;img src=x onerror=");
  });

  it("escapes the note and the name in Studio", () => {
    const shell = String(pages.AppShell({}));
    const fn = /function clientLine\(p\)\{[\s\S]*?\n      \}/.exec(shell)?.[0];
    const escSrc = /function esc\(s\)\{[^\n]*\}/.exec(UI_JS)?.[0];
    expect(fn && escSrc).toBeTruthy();
    const clientLine = new Function(`${escSrc}\nfunction relTime(){ return "2h ago"; }\n${fn}\nreturn clientLine;`)();
    expect(clientLine({})).toBe("");
    const ok = clientLine({ client_feedback: { decision: "approved", name: XSS, created_at: 1 } });
    expect(ok).toContain("Client: Looks good");
    expect(ok).not.toContain("<img");
    const ch = clientLine({ client_feedback: { decision: "changes", note: XSS, name: "Sara", created_at: 1 } });
    expect(ch).toContain("Client asked for changes: &lt;img");
    expect(ch).not.toContain("<img");
  });
});

describe("review follow-ups", () => {
  it("serves byte ranges, suffix ones too, and 416s one past the end", async () => {
    const { serveMedia } = await import("../src/mw/media-response");
    const bucket = (range: any) => ({ async get() { return { size: 100, range, body: "x", httpMetadata: { contentType: "video/mp4" } }; } });
    const suffix = await serveMedia(bucket({ suffix: 10 }), "k", "bytes=-10");
    expect([suffix!.status, suffix!.headers.get("content-range")]).toEqual([206, "bytes 90-99/100"]);
    const mid = await serveMedia(bucket({ offset: 0, length: 2 }), "k", "bytes=0-1");
    expect([mid!.status, mid!.headers.get("content-range"), mid!.headers.get("content-security-policy")]).toEqual([206, "bytes 0-1/100", "default-src 'none'; sandbox"]);
    const past = await serveMedia(bucket({ offset: 200, length: 5 }), "k", "bytes=200-204");
    expect(past!.status).toBe(416);
  });

  it("deleting a brand removes its review links and its posts' client feedback", async () => {
    const { testWorld } = await import("./helpers/app");
    const { createBrand, deleteBrandCascade } = await import("../src/db/brands");
    const { insertDrafts } = await import("../src/db/posts");
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["x"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    w.db.sqlite.prepare("INSERT INTO client_review_links (id, account_id, brand_id, token_hash, label, created_by, created_at) VALUES ('l1', ?, ?, 'h', 'x', ?, 1)").run(a.accountId, brand.id, a.userId);
    w.db.sqlite.prepare("INSERT INTO client_feedback (id, account_id, post_id, link_id, decision, created_at) VALUES ('f1', ?, ?, 'l1', 'approved', 1)").run(a.accountId, post.id);
    await deleteBrandCascade(w.db, a.accountId, brand.id);
    const n = (t: string) => (w.db.sqlite.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as any).n;
    expect([n("client_review_links"), n("client_feedback")]).toEqual([0, 0]);
  });
});
