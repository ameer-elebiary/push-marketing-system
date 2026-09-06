import type { Env } from "../types";
import { countForPlatform, limitFor } from "./limits";
import { preparePost } from "./prepare";

/**
 * Would this post survive being published, as written?
 *
 * The composer's counter measures the body a writer typed. What actually goes
 * out is the body after campaign tagging, which is longer -- so a Bluesky post
 * sitting at 290 characters can pass the counter and still be refused at
 * publish, five retries and an abandon notification later.
 *
 * Checked here at schedule and approve time, using the real prepare step rather
 * than a client-side estimate of it, so there is one implementation of what
 * "too long" means.
 */
export async function checkPublishable(env: Env, post) {
  const ready = await preparePost(env, post);
  const limit = limitFor(post.platform, !!post.image_key);
  if (!limit) return { ok: true };

  const length = countForPlatform(ready.body, post.platform);
  if (length <= limit) return { ok: true };

  const added = countForPlatform(ready.body, post.platform) - countForPlatform(post.body, post.platform);
  const because = added > 0
    ? ` — campaign tags add ${added}, so it is ${length} once published`
    : "";
  return {
    ok: false,
    error: `too long for ${post.platform}: ${limit} allowed${because}`,
    limit,
    length,
    added,
  };
}
