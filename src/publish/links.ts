/**
 * Does each link in a post actually resolve?
 *
 * A typo in a URL is the cheapest mistake to make and the most expensive to
 * find: the post goes out, the audience clicks, and a 404 is what the brand
 * says that day. Checked at schedule time, as a warning -- the author may
 * be linking to a page that goes live with the post.
 *
 * HEAD first, because it is free; GET when the server refuses HEAD, which a
 * surprising number do. Redirects count as fine: what matters is that the
 * link leads somewhere.
 */

const MAX_LINKS = 5;
const TIMEOUT_MS = 4000;

/**
 * Only public web hosts are probed. A post body is customer-written text, and
 * this check fetches whatever it links to from inside the platform -- so a
 * link to a metadata endpoint, a private range, localhost or an odd port must
 * not turn the scheduler into a proxy that reports whether it answered.
 */
export function isProbeable(url: string): boolean {
  let u: URL;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return false;
  if (u.username || u.password) return false;
  if (u.port && u.port !== "80" && u.port !== "443") return false;
  // A trailing dot is the same host to DNS ("localhost." is localhost).
  const host = u.hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) return false;
  if (!host.includes(".")) return false;              // bare names resolve to the inside
  if (/^\[?[0-9a-f:.]+\]?$/i.test(host) && /^[\d.]+$|:/.test(host)) return false; // IP literal, v4 or v6
  return true;
}

const MAX_HOPS = 3;

/**
 * Follow redirects by hand, re-checking each hop. With redirect "follow" a
 * public URL could bounce the probe to an internal one and isProbeable would
 * never see it.
 */
async function probe(url: string, fetchImpl: typeof fetch, method: "HEAD" | "GET") {
  let current = url;
  for (let hop = 0; ; hop++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    let res: Response;
    try {
      res = await fetchImpl(current, { method, redirect: "manual", signal: ctl.signal });
    } finally {
      clearTimeout(timer);
    }
    const loc = res.status >= 300 && res.status < 400 ? res.headers?.get?.("location") : null;
    if (!loc) return res;
    // A redirect the checker will not follow still proves the link leads
    // somewhere -- which is all this check claims.
    let next: string;
    try { next = new URL(loc, current).toString(); } catch { return res; }
    if (hop + 1 >= MAX_HOPS || !isProbeable(next)) return { ok: true, status: res.status } as Response;
    current = next;
  }
}

/** One warning per link that does not resolve; none for a link that does. */
export async function checkLinks(urls: string[], fetchImpl: typeof fetch = fetch): Promise<string[]> {
  const results = await Promise.all(urls.filter(isProbeable).slice(0, MAX_LINKS).map(async (url) => {
    try {
      let res = await probe(url, fetchImpl, "HEAD");
      if (res.status === 405 || res.status === 501) res = await probe(url, fetchImpl, "GET");
      if (res.ok) return null;
      return `${url} returned ${res.status}`;
    } catch {
      return `${url} could not be reached`;
    }
  }));
  return results.filter((r): r is string => r != null);
}
