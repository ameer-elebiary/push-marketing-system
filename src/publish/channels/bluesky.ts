import type { BlueskyRecord, BlueskySession } from "../../types";
import { redactKnown } from "../failure";
import { imageWarning, mediaFitsPlatform } from "../media";
import { countForPlatform, limitFor } from "../limits";
/**
 * Bluesky, over the AT Protocol.
 *
 * Free, and an app password is issued from the account's own settings — no
 * developer program, no review queue. Two calls:
 *   com.atproto.server.createSession  {identifier, password} -> {accessJwt, did}
 *   com.atproto.repo.createRecord     {repo, collection, record}
 *
 * See https://docs.bsky.app/blog/create-post.
 *
 * Posts go out as plain text. Bluesky needs "facets" for a link or a mention to
 * be clickable, which means byte-offset ranges over the text; without them a
 * URL still appears, just not as a link. Worth adding, deliberately not
 * guessed at here.
 */

export const BLUESKY_MAX_GRAPHEMES = limitFor("bluesky");
const DEFAULT_PDS = "https://bsky.social";

/**
 * Bluesky counts graphemes, not UTF-16 code units, so "🇪🇬" is one character to
 * them and two to `String.length`. Kept as a named export because the limit is
 * the most surprising thing about this connector; the counting itself lives in
 * ../limits with every other platform's.
 */
export function graphemeLength(text) {
  return countForPlatform(text, "bluesky");
}

function pdsHost(creds) {
  const raw = typeof creds?.service === "string" ? creds.service.trim() : "";
  if (!raw) return DEFAULT_PDS;
  try {
    const u = new URL(raw);
    return u.protocol === "https:" ? u.origin : DEFAULT_PDS;
  } catch {
    return DEFAULT_PDS;
  }
}

async function uploadBlob(host, jwt, media, fetchImpl) {
  try {
    const res = await fetchImpl(`${host}/xrpc/com.atproto.repo.uploadBlob`, {
      method: "POST",
      headers: { authorization: `Bearer ${jwt}`, "content-type": media.contentType },
      body: media.bytes,
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { blob?: unknown };
    return body?.blob ?? null;
  } catch {
    return null;
  }
}

export async function blueskyPublish(creds, text, postId, fetchImpl = fetch, now = () => new Date(), media = null) {
  const identifier = typeof creds?.identifier === "string" ? creds.identifier.trim() : "";
  const password = typeof creds?.appPassword === "string" ? creds.appPassword : "";
  if (!identifier || !password) return { ok: false, error: "bluesky handle and app password required" };

  const graphemes = graphemeLength(text);
  if (graphemes > BLUESKY_MAX_GRAPHEMES) {
    return { ok: false, error: `post is ${graphemes} characters; Bluesky allows ${BLUESKY_MAX_GRAPHEMES}` };
  }

  const host = pdsHost(creds);
  try {
    const authRes = await fetchImpl(`${host}/xrpc/com.atproto.server.createSession`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    if (!authRes.ok) {
      // Never echo the body here: a failed auth response can repeat the
      // identifier, and the app password is in the request we just sent.
      return { ok: false, error: `bluesky sign-in failed (${authRes.status})` };
    }
    const session = await authRes.json<BlueskySession>().catch(() => null);
    const jwt = session?.accessJwt;
    const repo = session?.did ?? identifier;
    if (!jwt) return { ok: false, error: "bluesky sign-in returned no token" };

    // An image is a separate upload first; the returned blob reference is then
    // embedded in the record. A failed upload must not lose the post, so the
    // text still goes out on its own.
    let embed;
    let mediaNote = imageWarning(media, "bluesky");
    if (mediaFitsPlatform(media, "bluesky")) {
      const blob = await uploadBlob(host, jwt, media, fetchImpl);
      if (!blob) mediaNote = "image upload to Bluesky failed \u2014 sent as text only";
      if (blob) {
        embed = {
          $type: "app.bsky.embed.images",
          // Required by the lexicon. Prefer a real description of the image;
          // fall back to the copy only for posts whose image predates alt text.
          images: [{ alt: media.alt ?? text.slice(0, 300), image: blob }],
        };
      }
    }

    const record: Record<string, unknown> = {
      $type: "app.bsky.feed.post",
      text,
      createdAt: now().toISOString(),
    };
    if (embed) record.embed = embed;

    const postRes = await fetchImpl(`${host}/xrpc/com.atproto.repo.createRecord`, {
      method: "POST",
      headers: { authorization: `Bearer ${jwt}`, "content-type": "application/json" },
      body: JSON.stringify({ repo, collection: "app.bsky.feed.post", record }),
    });
    if (!postRes.ok) {
      const raw = await postRes.text?.().catch(() => "") ?? "";
      const detail = redactKnown(raw, password, jwt).slice(0, 120);
      return { ok: false, error: `bluesky ${postRes.status}${detail ? `: ${detail}` : ""}` };
    }
    const created = await postRes.json<BlueskyRecord>().catch(() => null);
    return { ok: true, externalId: created?.uri ?? `bluesky-${postId}`, ...(mediaNote ? { mediaNote } : {}) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "bluesky error" };
  }
}
