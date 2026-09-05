import type { Env } from "../types";
import { getCampaign } from "../db/campaigns";
import { getSettings } from "../db/settings";
import { applyUtm } from "./utm";

/**
 * Everything that has to happen to a post between "approved" and "sent".
 *
 * Today that is campaign tagging. It lives here rather than in the connectors
 * so every channel gets identical treatment, and rather than at save time so
 * the stored body stays exactly what the writer typed.
 */
export async function preparePost(env: Env, post) {
  const settings = await getSettings(env.DB, post.account_id);
  if (!settings.utm_enabled) return post;

  let campaign = null;
  if (post.campaign_id) {
    // A campaign that has since been deleted just means no utm_campaign; it is
    // not a reason to fail a publish.
    const row = await getCampaign(env.DB, post.account_id, post.campaign_id).catch(() => null);
    campaign = row?.name ?? null;
  }

  const body = applyUtm(post.body, {
    platform: post.platform,
    campaign,
    medium: settings.utm_medium,
  });
  return body === post.body ? post : { ...post, body };
}
