import type { Env } from "../types";
import { getCampaign } from "../db/campaigns";
import { getSettings } from "../db/settings";
import { applyUtm, findLinks, mapLinks } from "./utm";
import { codeFor, placeholderUrl, shortUrl } from "./tracking";

/**
 * What to do with links when tracking is on.
 *
 * "track" allocates real codes and is for the moment of publishing. The two
 * checks must not write anything, so they use "placeholder" (same length as
 * a real short link, for the length check) or "none" (the link the short link
 * will point at, for the dead-link check).
 */
export type LinkMode = "track" | "placeholder" | "none";

/**
 * Everything that has to happen to a post between "approved" and "sent".
 *
 * Campaign tagging, then click tracking. It lives here rather than in the connectors
 * so every channel gets identical treatment, and rather than at save time so
 * the stored body stays exactly what the writer typed.
 */
export async function preparePost(env: Env, post, opts: { links?: LinkMode } = {}) {
  const settings = await getSettings(env.DB, post.account_id);
  let body = post.body;

  if (settings.utm_enabled) {
    let campaign = null;
    if (post.campaign_id) {
      // A campaign that has since been deleted just means no utm_campaign; it is
      // not a reason to fail a publish.
      const row = await getCampaign(env.DB, post.account_id, post.campaign_id).catch(() => null);
      campaign = row?.name ?? null;
    }
    body = applyUtm(body, { platform: post.platform, campaign, medium: settings.utm_medium });
  }

  // After tagging, so the short link points at the tagged URL and analytics
  // still see where the visit came from.
  const mode = opts.links ?? "track";
  const origin = env.APP_ORIGIN;
  if (settings.link_tracking && origin && mode !== "none") {
    const own = `${origin.replace(/\/$/, "")}/l/`;
    const links = findLinks(body).filter((u) => !u.startsWith(own));
    if (mode === "placeholder") {
      body = mapLinks(body, (u) => (u.startsWith(own) ? u : placeholderUrl(origin)));
    } else {
      const codes = new Map<string, string>();
      for (const u of links) {
        let href = u;
        try { href = new URL(u).href; } catch { /* keep as written */ }
        codes.set(u, await codeFor(env.DB, post.account_id, post.id, href));
      }
      body = mapLinks(body, (u) => (codes.has(u) ? shortUrl(origin, codes.get(u)!) : u));
    }
  }
  return body === post.body ? post : { ...post, body };
}
