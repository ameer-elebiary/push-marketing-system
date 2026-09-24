/**
 * Campaign tagging for the links inside a post.
 *
 * The system measures ROI but had no way to attribute a visit back to the post
 * that caused it. Tagging happens at PUBLISH time, not on save: the stored body
 * stays clean, so a writer editing a draft never sees the machinery, and
 * changing a campaign name does not require rewriting old posts.
 *
 * Existing query strings and fragments are preserved, and a parameter the
 * author set by hand is never overwritten — someone who wrote their own
 * utm_source meant it.
 */

/** The tags applied, in the order they are appended. */
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;

/** Matches a bare http(s) URL in running text. */
const URL_RE = /\bhttps?:\/\/[^\s<>"'`)\]]+/gi;

/**
 * Trailing punctuation that belongs to the sentence, not the URL.
 *
 * "Read it at https://acme.com/sale." — the full stop is the writer's, and
 * swallowing it into the link breaks it.
 */
function splitTrailingPunctuation(url: string): [string, string] {
  const m = url.match(/[.,;:!?]+$/);
  if (!m) return [url, ""];
  return [url.slice(0, -m[0].length), m[0]];
}

/**
 * Every link in the text, trailing sentence punctuation stripped, in order,
 * without duplicates. The same regex and the same trimming that tagging uses,
 * so a link check and the tagger never disagree about what a link is.
 */
export function findLinks(text: string): string[] {
  const out: string[] = [];
  for (const m of String(text ?? "").match(URL_RE) ?? []) {
    const [url] = splitTrailingPunctuation(m);
    if (url && !out.includes(url)) out.push(url);
  }
  return out;
}

/**
 * Slug for a campaign name: `Summer Sale 2026` -> `summer-sale-2026`.
 *
 * Analytics tools group by exact string, so a stable, lowercase, punctuation
 * free value keeps one campaign from splitting into several rows.
 */
export function campaignSlug(name): string | null {
  const slug = String(name ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return slug || null;
}

export interface UtmOptions {
  /** utm_source — the platform the post went out on. */
  platform: string;
  /** utm_campaign — usually the campaign name, slugified. */
  campaign?: string | null;
  /** utm_medium — defaults to "social". */
  medium?: string | null;
}

/** Tag a single URL. Returns it unchanged if it cannot be parsed. */
export function tagUrl(raw: string, opts: UtmOptions): string {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return raw;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return raw;

  const values = {
    utm_source: opts.platform,
    utm_medium: opts.medium || "social",
    utm_campaign: campaignSlug(opts.campaign),
  };
  for (const key of UTM_KEYS) {
    const value = values[key];
    if (!value) continue;
    // Never clobber a parameter the author set themselves.
    if (url.searchParams.has(key)) continue;
    url.searchParams.set(key, value);
  }
  return url.toString();
}

/**
 * Tag every link in a post body.
 *
 * Returns the text unchanged when tagging is off or there are no links, so the
 * common case costs nothing and the body is byte-identical to what was written.
 */
export function applyUtm(text: string, opts: UtmOptions & { enabled?: boolean }): string {
  const body = String(text ?? "");
  if (opts?.enabled === false || !opts?.platform) return body;
  return mapLinks(body, (url) => tagUrl(url, opts));
}

/**
 * Rewrite every link in the text, leaving the sentence's own punctuation
 * outside it. The one place a link is found and replaced, so tagging and
 * tracking agree on what a link is.
 */
export function mapLinks(text: string, fn: (url: string) => string): string {
  return String(text ?? "").replace(URL_RE, (match) => {
    const [url, tail] = splitTrailingPunctuation(match);
    return fn(url) + tail;
  });
}

/** How many characters tagging would add — the composer needs this to warn. */
export function utmOverhead(text: string, opts: UtmOptions & { enabled?: boolean }): number {
  return applyUtm(text, opts).length - String(text ?? "").length;
}
