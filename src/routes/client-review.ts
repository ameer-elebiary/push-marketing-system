import type { AppEnv } from "../types";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { sha256Hex } from "../auth/reset-token";
import { recordAudit } from "../db/audit";
import { auditAsUser } from "../db/audit-actor";
import { getBrandForAccount } from "../db/brands";
import { getBranding } from "../db/settings";
import { addComment } from "../db/comments";
import { notifyClientFeedback } from "../db/notifications";
import { platformName } from "../email/templates";
import { signedMediaUrl } from "../mw/media-link";
import { checkRate, rateLimited } from "../mw/ratelimit";
import { snippet } from "../notify/workflow";
import { ClientReviewMissing, ClientReviewPage } from "../ui/client-review";
import { readCarousel } from "./studio";

// Client review links. The team hands a client /c/<token>; the client reads the
// posts waiting for sign-off and answers. The answer only NOTIFIES the team: it
// never changes a post's status, never counts toward the approval policy and
// never publishes. The team still approves inside mrkd.
//
// The token is 32 random bytes; only its sha256 is stored, so the URL is shown
// once. The lookup is by hash, so its timing says nothing about the token.

export const REVIEW_STATUSES = ["pending_review", "approved"];
export const MAX_POSTS = 50;
export const MAX_NOTE = 1000;
export const MAX_NAME = 80;
export const MAX_LABEL = 80;
const TOKEN_RE = /^[0-9a-f]{64}$/;

export const clientTokenHash = (token: string) => sha256Hex("client-review:" + token);
const chars = (s: string) => [...s].length;
const origin = (c) => c.env.APP_ORIGIN || new URL(c.req.url).origin;

/** The live link behind a token, or null. Revoked links and sample accounts never resolve. */
async function linkByToken(db, token: string) {
  if (!TOKEN_RE.test(token)) return null;
  return await db.prepare(
    `SELECT l.id AS id, l.account_id AS account_id, l.brand_id AS brand_id, l.label AS label
     FROM client_review_links l JOIN accounts a ON a.id = l.account_id
     WHERE l.token_hash = ? AND l.revoked_at IS NULL AND a.is_sample = 0`
  ).bind(await clientTokenHash(token)).first();
}

/** A post this link may show: its account, its brand (if set), and still awaiting sign-off. */
async function postForLink(db, link, postId: string) {
  const post = await db.prepare(
    `SELECT * FROM posts WHERE id = ? AND account_id = ?${link.brand_id ? " AND brand_id = ?" : ""}`
  ).bind(...[postId, link.account_id, ...(link.brand_id ? [link.brand_id] : [])]).first();
  return post && REVIEW_STATUSES.includes(post.status) ? post : null;
}

// ---------------------------------------------------------------- team API
export const clientReviewApi = new Hono<AppEnv>();
clientReviewApi.use("*", requireAuth);

clientReviewApi.post("/links", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const acct = await c.env.DB.prepare("SELECT is_sample FROM accounts WHERE id = ?").bind(accountId).first();
  if (acct?.is_sample) return c.json({ error: "the sample workspace cannot share a review link" }, 403);
  const body = await c.req.json().catch(() => ({}));
  const label = typeof body?.label === "string" ? body.label.trim() : "";
  if (!label || chars(label) > MAX_LABEL) return c.json({ error: `give the link a name (up to ${MAX_LABEL} characters)` }, 400);
  let brandId: string | null = null;
  if (body?.brandId != null && body.brandId !== "") {
    const brand = await getBrandForAccount(c.env.DB, accountId, String(body.brandId));
    if (!brand) return c.json({ error: "brand not found" }, 404);
    brandId = String(brand.id);
  }
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    "INSERT INTO client_review_links (id,account_id,brand_id,token_hash,label,created_by,created_at,revoked_at) VALUES (?,?,?,?,?,?,?,NULL)"
  ).bind(id, accountId, brandId, await clientTokenHash(token), label, c.get("userId"), Date.now()).run();
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "client_review_link.created",
    entity_type: "account",
    entity_id: accountId,
    summary: `Created a client review link "${label}" (anyone with it can read posts awaiting sign-off${brandId ? " for one brand" : ""})`,
    meta: { link_id: id, brand_id: brandId }
  });
  return c.json({ id, label, brand_id: brandId, url: `${origin(c)}/c/${token}` });
});

clientReviewApi.get("/links", requireRole("approver"), async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT l.id, l.label, l.brand_id, b.name AS brand_name, l.created_at, l.revoked_at
     FROM client_review_links l LEFT JOIN brands b ON b.id = l.brand_id AND b.account_id = l.account_id
     WHERE l.account_id = ? ORDER BY l.created_at DESC LIMIT 100`
  ).bind(c.get("accountId")).all();
  return c.json({ links: results });
});

clientReviewApi.delete("/links/:id", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const link = await c.env.DB.prepare("SELECT label FROM client_review_links WHERE id = ? AND account_id = ?").bind(id, accountId).first();
  if (!link) return c.json({ error: "not found" }, 404);
  const r = await c.env.DB.prepare("UPDATE client_review_links SET revoked_at = ? WHERE id = ? AND account_id = ? AND revoked_at IS NULL").bind(Date.now(), id, accountId).run();
  if ((r.meta?.changes ?? 0) > 0) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "client_review_link.revoked",
      entity_type: "account",
      entity_id: accountId,
      summary: `Revoked the client review link "${link.label}"`,
      meta: { link_id: id }
    });
  }
  return c.json({ ok: true });
});

// ---------------------------------------------------------------- public
export const clientReviewPublic = new Hono<AppEnv>();
const NO_STORE = { "cache-control": "no-store" };
const page = async (node) => String(await node);

/**
 * Per live link, keyed on its id so the KV key never holds the secret. A token
 * that resolves to nothing costs one indexed read and no KV write: guessing
 * 256-bit tokens is hopeless, and a KV write per guess would spend the budget.
 */
async function limited(c, kind: string, limit: number, linkId: string) {
  const res = await checkRate(c.env.RL, `cr${kind}:${linkId}`, limit, 3600);
  return res.ok ? null : rateLimited(c, res.retryAfter);
}

clientReviewPublic.get("/:token", async (c) => {
  const token = c.req.param("token");
  const link = await linkByToken(c.env.DB, token);
  if (!link) return c.html(await page(ClientReviewMissing()), 404, NO_STORE);
  const stop = await limited(c, "g", 300, link.id);
  if (stop) return stop;
  const brandSql = link.brand_id ? " AND brand_id = ?" : "";
  const { results: posts } = await c.env.DB.prepare(
    `SELECT id, platform, body, status, image_key, image_alt, video_key, carousel, created_at FROM posts
     WHERE account_id = ?${brandSql} AND status IN ('pending_review','approved')
     ORDER BY created_at DESC LIMIT ${MAX_POSTS}`
  ).bind(...[link.account_id, ...(link.brand_id ? [link.brand_id] : [])]).all();
  // This link's own answers only; the latest per post is the one shown.
  const answers: Record<string, any> = {};
  if (posts.length) {
    const { results } = await c.env.DB.prepare(
      `SELECT post_id, decision, note, name, created_at FROM client_feedback
       WHERE link_id = ? AND account_id = ? AND post_id IN (${posts.map(() => "?").join(",")}) ORDER BY created_at, rowid`
    ).bind(link.id, link.account_id, ...posts.map((p) => p.id)).all();
    for (const r of results as any[]) answers[r.post_id] = r;
  }
  const named = link.brand_id
    ? await c.env.DB.prepare("SELECT name FROM brands WHERE id = ? AND account_id = ?").bind(link.brand_id, link.account_id).first()
    : await c.env.DB.prepare("SELECT name FROM accounts WHERE id = ?").bind(link.account_id).first();
  const branding = await getBranding(c.env.DB, link.account_id);
  const media = await postMedia(c.env.CREDENTIALS_KEY, link.account_id, posts as any[]);
  return c.html(await page(ClientReviewPage({ token, name: String(named?.name ?? ""), posts: posts as any, media, answers, sent: c.req.query("sent") ?? null, branding })), 200, NO_STORE);
});

/**
 * What each post will go out with, as signed /ml/ links (src/mw/media-link.ts):
 * one hour, one exact R2 key each, no session needed. Only keys inside the
 * link's account are signed, even if a row points elsewhere. Relative, so a
 * preview host serves its own files.
 */
async function postMedia(secret: string | undefined, accountId: string, posts: any[]) {
  const out: Record<string, { image?: string; video?: string; slides?: { url: string; alt: string }[] }> = {};
  if (!secret) return out;
  const sign = (key: unknown) => typeof key === "string" && key.startsWith(accountId + "/") ? signedMediaUrl(secret, "", key) : null;
  for (const p of posts) {
    const m: (typeof out)[string] = {};
    const image = await sign(p.image_key), video = await sign(p.video_key);
    if (image) m.image = image;
    if (video) m.video = video;
    const slides = readCarousel(p)?.slides ?? [];
    const signed = await Promise.all(slides.map(async (s, i) => ({ url: await sign(s?.key), alt: `Slide ${i + 1} of ${slides.length}: ${[s?.title, s?.body].filter(Boolean).join(" \u2014 ")}` })));
    if (signed.length && signed.every((s) => s.url)) m.slides = signed as { url: string; alt: string }[];
    out[p.id] = m;
  }
  return out;
}

clientReviewPublic.post("/:token/posts/:postId/feedback", async (c) => {
  // No cookie is involved: the secret in the path is the credential. A browser
  // posting from another site still says so in Origin, and that is refused.
  // The page's own host counts too, so a dev or preview host works.
  const from = c.req.header("origin");
  if (from && from !== origin(c) && from !== new URL(c.req.url).origin) return c.json({ error: "forbidden" }, 403);
  const token = c.req.param("token");
  const link = await linkByToken(c.env.DB, token);
  if (!link) return c.json({ error: "not found" }, 404);
  const stop = await limited(c, "p", 60, link.id);
  if (stop) return stop;
  const isJson = (c.req.header("content-type") ?? "").includes("application/json");
  const body: any = isJson ? await c.req.json().catch(() => ({})) : await c.req.parseBody().catch(() => ({}));
  const decision = body?.decision;
  const note = typeof body?.note === "string" ? body.note.trim() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const fail = async (error: string, status: 400 | 404 | 409) => (isJson ? c.json({ error }, status) : c.html(await page(ClientReviewMissing(error)), status, NO_STORE));
  if (decision !== "approved" && decision !== "changes") return fail('decision must be "approved" or "changes"', 400);
  if (decision === "changes" && !note) return fail("say what should change", 400);
  if (chars(note) > MAX_NOTE) return fail(`keep the note under ${MAX_NOTE} characters`, 400);
  if (chars(name) > MAX_NAME) return fail(`keep your name under ${MAX_NAME} characters`, 400);
  const postId = c.req.param("postId");
  const post = await postForLink(c.env.DB, link, postId);
  if (!post) return fail("this post is not waiting for your review", 404);

  const now = Date.now();
  const feedbackId = crypto.randomUUID();
  await c.env.DB.prepare(
    "INSERT INTO client_feedback (id,account_id,post_id,link_id,decision,note,name,created_at) VALUES (?,?,?,?,?,?,?,?)"
  ).bind(feedbackId, link.account_id, post.id, link.id, decision, note || null, name || null, now).run();
  const who = `Client (${name || link.label})`;
  const said = decision === "approved" ? "Looks good" + (note ? `: ${note}` : "") : `Asked for changes: ${note}`;
  await addComment(c.env.DB, link.account_id, post.id, null, said, "client", who);
  const lead = snippet(post.body) ?? platformName(post.platform);
  await notifyClientFeedback(c.env.DB, post, decision === "approved" ? `Client says it looks good: ${lead}` : `Client asked for changes: ${lead}`, note || null, now);
  // The trail records that an answer came in, not what was said: audit_log is
  // append-only and outlives the account, and a client's words do not belong there.
  await recordAudit(c.env.DB, {
    account_id: link.account_id,
    actor_user_id: null,
    actor_email: null,
    actor_role: "client",
    action: decision === "approved" ? "post.client_approved" : "post.client_changes_requested",
    entity_type: "post",
    entity_id: post.id,
    summary: `Client link "${link.label}" ${decision === "approved" ? "said the" : "asked for changes to the"} ${platformName(post.platform)} post${decision === "approved" ? " looks good" : ""}`,
    meta: { link_id: link.id, feedback_id: feedbackId, decision, note_length: chars(note), named: !!name }
  });
  if (isJson) return c.json({ ok: true, decision, created_at: now });
  return c.redirect(`/c/${token}?sent=${encodeURIComponent(post.id)}#post-${encodeURIComponent(post.id)}`, 303);
});
