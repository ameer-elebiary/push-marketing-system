import { redactKnown } from "../failure";
import { limitFor } from "../limits";
import { imageWarning, mediaFileName, mediaFitsPlatform } from "../media";

/**
 * Mastodon, over the standard client API.
 *
 * Free and no review: the customer creates an application in their own account
 * settings and pastes the access token. Because Mastodon is federated the
 * instance URL is part of the credential — there is no single host to hard-code.
 *
 * See https://docs.joinmastodon.org/methods/statuses/.
 */

/** The default instance limit. Instances may configure their own. */
export const MASTODON_MAX_CHARS = limitFor("mastodon");

/** How long to wait for an uploaded image to finish processing. */
const MEDIA_POLL_ATTEMPTS = 5;
const MEDIA_POLL_MS = 400;

export function isMastodonInstance(v) {
  if (typeof v !== "string" || !v.trim()) return false;
  try {
    const u = new URL(v.trim());
    // https only, and a bare origin: a path here usually means someone pasted
    // their profile URL instead of the instance.
    return u.protocol === "https:" && (u.pathname === "/" || u.pathname === "");
  } catch {
    return false;
  }
}

function originOf(v) {
  return new URL(String(v).trim()).origin;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Upload an image and return its media id once the instance has processed it.
 *
 * v2/media answers 202 while it is still transcoding, and posting an id that is
 * not ready is a 422. Poll briefly, then give up — the post still goes out
 * without the image rather than failing.
 */
async function uploadMedia(origin, token, media, fetchImpl) {
  try {
    const form = new FormData();
    form.set("file", new Blob([media.bytes], { type: media.contentType }), mediaFileName(media));
    if (media.alt) form.set("description", media.alt);

    const res = await fetchImpl(`${origin}/api/v2/media`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      body: form,
    });
    if (!res.ok) return null;
    const body = (await res.json().catch(() => null)) as any;
    const id = body?.id;
    if (!id) return null;
    if (res.status !== 202) return id;

    // Video transcodes for seconds, not milliseconds; give it proportionally
    // longer before giving up and posting without it.
    const attempts = media.kind === "video" ? MEDIA_POLL_ATTEMPTS * 12 : MEDIA_POLL_ATTEMPTS;
    for (let i = 0; i < attempts; i++) {
      await sleep(MEDIA_POLL_MS);
      const check = await fetchImpl(`${origin}/api/v1/media/${id}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (check.status === 200) return id;
    }
    return null;
  } catch {
    return null;
  }
}

export async function mastodonPublish(creds, text, postId, fetchImpl = fetch, media = null) {
  if (!isMastodonInstance(creds?.instanceUrl)) {
    return { ok: false, error: "instance URL must be an https origin, e.g. https://mastodon.social" };
  }
  const token = typeof creds?.accessToken === "string" ? creds.accessToken : "";
  if (!token) return { ok: false, error: "mastodon access token required" };

  if (text.length > MASTODON_MAX_CHARS) {
    return { ok: false, error: `post is ${text.length} characters; Mastodon allows ${MASTODON_MAX_CHARS}` };
  }

  const origin = originOf(creds.instanceUrl);
  try {
    const body: Record<string, unknown> = { status: text };
    let mediaNote = imageWarning(media, "mastodon");
    if (mediaFitsPlatform(media, "mastodon")) {
      const id = await uploadMedia(origin, token, media, fetchImpl);
      if (id) body.media_ids = [id];
      else mediaNote = `${media!.kind === "video" ? "video" : "image"} upload to Mastodon failed \u2014 sent as text only`;
    }

    const res = await fetchImpl(`${origin}/api/v1/statuses`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        // Mastodon holds this for an hour, so a retry after a timeout cannot
        // post the same thing twice.
        "idempotency-key": `push-${postId}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const raw = await res.text?.().catch(() => "") ?? "";
      return { ok: false, error: `mastodon ${res.status}${raw ? `: ${redactKnown(raw, token).slice(0, 120)}` : ""}` };
    }
    const created = (await res.json().catch(() => null)) as any;
    return { ok: true, externalId: created?.url ?? created?.id ?? `mastodon-${postId}`, ...(mediaNote ? { mediaNote } : {}) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "mastodon error" };
  }
}
