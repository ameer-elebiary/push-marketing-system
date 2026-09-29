/**
 * A brand's link-in-bio page. Instagram and TikTok do not make links in a
 * caption clickable, so the one link a profile gets (the bio) points here, and
 * this page lists the brand's recent posts' tracked links. A visit through it
 * counts on the post, like any other tracked click, and a sale that follows is
 * matched to the post by its link code.
 */

/** 3–40 characters: lowercase letters, digits and inner hyphens. */
export const BIO_SLUG = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;
/** How far back a post's links stay on the page. */
export const BIO_WINDOW_MS = 60 * 86400000;
export const BIO_MAX_LINKS = 12;

export function normalizeSlug(raw: unknown): string | null {
  const s = String(raw ?? "").trim().toLowerCase();
  return BIO_SLUG.test(s) ? s : null;
}

/** Set or clear a brand's slug. "taken" when another brand already has it. */
export async function setBioSlug(db, accountId: string, brandId: string, slug: string | null): Promise<"ok" | "taken" | "not_found"> {
  try {
    const r = await db.prepare("UPDATE brands SET bio_slug = ? WHERE id = ? AND account_id = ?").bind(slug, brandId, accountId).run();
    return (r?.meta?.changes ?? 0) > 0 ? "ok" : "not_found";
  } catch (e) {
    if (/UNIQUE/i.test(String((e as Error)?.message ?? e))) return "taken";
    throw e;
  }
}

/** The page behind a slug: the brand and its account. Never a sample workspace. */
export async function brandBySlug(db, slug: string) {
  return await db.prepare(
    `SELECT b.id AS id, b.name AS name, b.account_id AS account_id FROM brands b
     JOIN accounts a ON a.id = b.account_id WHERE b.bio_slug = ? AND a.is_sample = 0`
  ).bind(slug).first();
}

/**
 * The links: each URL once, from the most recent published post that carried
 * it, newest first. Labelled with the post's first line, which is what the
 * visitor just read on Instagram.
 */
export async function bioLinks(db, accountId: string, brandId: string, now = Date.now()) {
  const { results } = await db.prepare(
    `SELECT t.code AS code, t.url AS url, p.body AS body, p.published_at AS at
     FROM tracked_links t JOIN posts p ON p.id = t.post_id
     WHERE t.account_id = ? AND p.account_id = ? AND p.brand_id = ? AND p.status = 'published' AND p.published_at > ?
     ORDER BY p.published_at DESC, t.created_at DESC LIMIT 100`
  ).bind(accountId, accountId, brandId, now - BIO_WINDOW_MS).all();
  const seen = new Set<string>();
  const out: { code: string; label: string }[] = [];
  for (const r of results || []) {
    if (seen.has(r.url)) continue;
    seen.add(r.url);
    const first = String(r.body ?? "").split(/\n/)[0].replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
    let host = "";
    try { host = new URL(r.url).hostname; } catch { host = "Link"; }
    out.push({ code: String(r.code), label: first.length > 80 ? first.slice(0, 79) + "…" : first || host });
    if (out.length >= BIO_MAX_LINKS) break;
  }
  return out;
}
