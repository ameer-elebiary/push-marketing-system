/**
 * Short links that count clicks, first-party.
 *
 * At publish, each link in the body is swapped for {APP_ORIGIN}/l/{code}. The
 * code is stored against the post and the original URL; GET /l/{code}
 * redirects there and counts one click. Clicks land in the metrics table as
 * one row per post per day, so every ROI view, trend and digest picks them up
 * with no change of its own.
 *
 * Link-preview bots are not clicks. Every platform here fetches a posted link
 * to draw its card, and counting those would credit each post with a click
 * per channel before anyone has seen it.
 *
 * ponytail: no dedupe per visitor, so one person clicking twice counts twice.
 * Add a short-lived IP+code key in KV if inflated counts start to matter.
 */

export const CODE_LEN = 8;
const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function shortCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LEN));
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

export function isValidCode(code: string) {
  return typeof code === "string" && code.length === CODE_LEN && [...code].every((ch) => ALPHABET.includes(ch));
}

export function shortUrl(origin: string, code: string) {
  return `${origin.replace(/\/$/, "")}/l/${code}`;
}

/** Same length as a real short link, for measuring a post without writing anything. */
export function placeholderUrl(origin: string) {
  return shortUrl(origin, "x".repeat(CODE_LEN));
}

// Unfurlers and fetchers, not people. Matched loosely: a missed human click
// is cheaper than a post credited with ten clicks from its own preview cards.
const BOT_UA = /bot\b|bot\/|crawl|spider|slurp|preview|facebookexternalhit|embedly|discord|telegram|slack|whatsapp|skype|linkedin|mastodon|bluesky|bsky|pleroma|misskey|curl\/|wget\/|python-|go-http|headless|lighthouse/i;

export function isBot(userAgent: string | undefined | null) {
  const ua = String(userAgent ?? "");
  return ua === "" || BOT_UA.test(ua);
}

/** The code for this post's link, creating it the first time. Idempotent per (post, url). */
export async function codeFor(db, accountId: string, postId: string, url: string, now = Date.now()) {
  const existing = await db.prepare("SELECT code FROM tracked_links WHERE post_id = ? AND url = ?").bind(postId, url).first();
  if (existing?.code) return existing.code as string;
  for (let attempt = 0; attempt < 3; attempt++) {
    const code = shortCode();
    try {
      await db.prepare(
        "INSERT INTO tracked_links (code, account_id, post_id, url, clicks, created_at) VALUES (?, ?, ?, ?, 0, ?)"
      ).bind(code, accountId, postId, url, now).run();
      return code;
    } catch {
      // Either the code collided (retry) or another publish of the same post
      // won the race on (post_id, url) -- in which case its code is the answer.
      const raced = await db.prepare("SELECT code FROM tracked_links WHERE post_id = ? AND url = ?").bind(postId, url).first();
      if (raced?.code) return raced.code as string;
    }
  }
  throw new Error("could not allocate a tracking code");
}

/** Clicks per tracked link for an account, busiest first. For the queue view. */
export async function clicksByPost(db, accountId: string, limit = 2000) {
  const { results } = await db.prepare(
    "SELECT post_id, url, clicks FROM tracked_links WHERE account_id = ? AND clicks > 0 ORDER BY clicks DESC LIMIT ?"
  ).bind(accountId, limit).all();
  const out: Record<string, { total: number; links: { url: string; clicks: number }[] }> = {};
  for (const r of results as any[]) {
    const e = (out[r.post_id] ??= { total: 0, links: [] });
    e.total += r.clicks;
    e.links.push({ url: r.url, clicks: r.clicks });
  }
  return out;
}

const DEDUPE_SEC = 600;
/**
 * True the first time this visitor clicks this link in ten minutes. Kept in
 * the Cache API: per-colo and best-effort, which suits deduping clicks, and
 * it costs no storage writes. No IP is stored anywhere readable -- the cache
 * key is a hash.
 */
export async function firstClickRecently(ip: string, code: string, cache?: Cache): Promise<boolean> {
  const store = cache ?? (globalThis as any).caches?.default;
  if (!store) return true;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ip}|${code}`)));
  const key = new Request(`https://click-dedupe.invalid/${[...digest].map((b) => b.toString(16).padStart(2, "0")).join("")}`);
  if (await store.match(key)) return false;
  await store.put(key, new Response("1", { headers: { "cache-control": `max-age=${DEDUPE_SEC}` } }));
  return true;
}

/** Codes for this post that the text actually sent no longer contains. */
export async function pruneCodes(db, accountId: string, postId: string, sentBody: string, origin: string) {
  const own = `${origin.replace(/\/$/, "")}/l/`;
  const keep = [...String(sentBody).matchAll(new RegExp(own.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([A-Za-z0-9]+)", "g"))].map((m) => m[1]);
  if (keep.length === 0) {
    await db.prepare("DELETE FROM tracked_links WHERE account_id = ? AND post_id = ?").bind(accountId, postId).run();
    return;
  }
  await db.prepare(
    `DELETE FROM tracked_links WHERE account_id = ? AND post_id = ? AND code NOT IN (${keep.map(() => "?").join(",")})`
  ).bind(accountId, postId, ...keep).run();
}

export async function linkByCode(db, code: string) {
  if (!isValidCode(code)) return null;
  return await db.prepare("SELECT code, account_id, post_id, url FROM tracked_links WHERE code = ?").bind(code).first();
}

function dayKey(ms: number) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Count one click: on the link, and on the post's metrics row for today. */
export async function recordClick(db, link: { code: string; account_id: string; post_id: string }, now = Date.now()) {
  const day = dayKey(now);
  await db.batch([
    db.prepare("UPDATE tracked_links SET clicks = clicks + 1 WHERE code = ?").bind(link.code),
    db.prepare(
      `INSERT INTO metrics (id, account_id, post_id, impressions, clicks, spend_cents, revenue_cents, likes, comments, shares, recorded_at)
       VALUES (?, ?, ?, 0, 1, 0, 0, 0, 0, 0, ?)
       ON CONFLICT(id) DO UPDATE SET clicks = clicks + 1`
    ).bind(`lt:${link.post_id}:${day}`, link.account_id, link.post_id, Date.parse(day + "T12:00:00Z")),
  ]);
}
