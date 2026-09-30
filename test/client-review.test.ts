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

  it("serves only that post's media, with the safe headers", async () => {
    const { w, a, post, link } = await world();
    const withImage = await post("With image");
    const withVideo = await post("With video");
    const draft = await post("Draft with image", "draft");
    const imgKey = `${a.accountId}/${withImage}.png`;
    w.db.sqlite.prepare("UPDATE posts SET image_key = ? WHERE id = ?").run(imgKey, withImage);
    w.db.sqlite.prepare("UPDATE posts SET image_key = ?, video_key = ? WHERE id = ?").run(`${a.accountId}/v.png`, `${a.accountId}/v.mp4`, withVideo);
    w.db.sqlite.prepare("UPDATE posts SET image_key = ? WHERE id = ?").run(`${a.accountId}/d.png`, draft);
    const stored: Record<string, string> = { [imgKey]: "image/svg+xml", [`${a.accountId}/v.mp4`]: "video/mp4", [`${a.accountId}/d.png`]: "image/png", [`${a.accountId}/v.png`]: "image/png" };
    w.env.MEDIA = {
      ...w.env.MEDIA,
      async get(key: string) {
        if (!(key in stored)) return null;
        return { body: "bytes:" + key, size: 6 + key.length, httpMetadata: { contentType: stored[key] } };
      },
    };
    const { token } = await link();
    const get = (path: string) => w.app.request(`https://app.test/c/${token}/media/${path}`, {}, w.env);

    const img = await get(withImage);
    expect(img.status).toBe(200);
    // Stored as SVG: served as bytes, never as a document that can run.
    expect(img.headers.get("content-type")).toBe("application/octet-stream");
    expect(img.headers.get("x-content-type-options")).toBe("nosniff");
    expect(img.headers.get("content-security-policy")).toBe("default-src 'none'; sandbox");
    expect(img.headers.get("cache-control")).toBe("no-store");
    expect(await img.text()).toBe("bytes:" + imgKey);

    const vid = await get(`${withVideo}?kind=video`);
    expect(vid.headers.get("content-type")).toBe("video/mp4");
    expect(await vid.text()).toBe(`bytes:${a.accountId}/v.mp4`);

    expect((await get(draft)).status).toBe(404);
    expect((await get("not-a-post")).status).toBe(404);
    // A key outside the account is never served, even if a row points at it.
    w.db.sqlite.prepare("UPDATE posts SET image_key = ? WHERE id = ?").run("other-account/x.png", withImage);
    stored["other-account/x.png"] = "image/png";
    expect((await get(withImage)).status).toBe(404);
    // Revoked: nothing.
    const l2 = await link();
    await a.b.req("DELETE", `/api/client-review/links/${l2.id}`);
    expect((await w.app.request(`https://app.test/c/${l2.token}/media/${withVideo}?kind=video`, {}, w.env)).status).toBe(404);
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
