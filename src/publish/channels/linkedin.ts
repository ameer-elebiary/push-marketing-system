import { mediaFitsPlatform, imageWarning } from "../media";

/**
 * LinkedIn, posting to a member's own profile.
 *
 * "Share on LinkedIn" (scope w_member_social) is open to every app without
 * review, unlike company Pages (w_organization_social, Community Management
 * API). The member signs in once with OAuth; the token lasts about 60 days and
 * self-serve apps get no refresh token, so an expired sign-in is a permanent
 * failure that asks for a reconnect.
 *
 *   OAuth:  www.linkedin.com/oauth/v2/authorization -> /accessToken
 *   Who:    api.linkedin.com/v2/userinfo (OpenID) -> sub -> urn:li:person:{sub}
 *   Image:  POST /rest/images?action=initializeUpload, PUT bytes to uploadUrl
 *   Post:   POST /rest/posts; the id comes back in the x-restli-id header
 *
 * See https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api
 */

/** LinkedIn supports each monthly version for at least a year; move this up yearly. */
export const LINKEDIN_DEFAULT_VERSION = "202608";
export const LINKEDIN_SCOPES = "openid profile w_member_social";

export function linkedinAuthUrl(clientId: string, redirectUri: string, state: string) {
  const q = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, state, scope: LINKEDIN_SCOPES });
  return `https://www.linkedin.com/oauth/v2/authorization?${q}`;
}

/** Code -> token -> who. Returns the credential set mrkd stores, or an error. */
export async function linkedinConnect(
  opts: { clientId: string; clientSecret: string; redirectUri: string; code: string },
  fetchImpl: typeof fetch = fetch, now = Date.now(),
): Promise<{ ok: true; creds: { accessToken: string; personUrn: string; name: string | null; expiresAt: number } } | { ok: false; error: string }> {
  try {
    const tok = await fetchImpl("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code: opts.code, redirect_uri: opts.redirectUri, client_id: opts.clientId, client_secret: opts.clientSecret }),
    });
    const t = (await tok.json().catch(() => null)) as any;
    if (!tok.ok || !t?.access_token) return { ok: false, error: "LinkedIn did not accept the sign-in" };
    const who = await fetchImpl("https://api.linkedin.com/v2/userinfo", { headers: { authorization: `Bearer ${t.access_token}` } });
    const u = (await who.json().catch(() => null)) as any;
    if (!who.ok || !u?.sub) return { ok: false, error: "LinkedIn did not say whose account this is" };
    const expiresIn = Number(t.expires_in) > 0 ? Number(t.expires_in) : 60 * 86400;
    return { ok: true, creds: { accessToken: String(t.access_token), personUrn: `urn:li:person:${u.sub}`, name: u.name ? String(u.name) : null, expiresAt: now + expiresIn * 1000 } };
  } catch {
    return { ok: false, error: "could not reach LinkedIn" };
  }
}

/**
 * LinkedIn's "little text": these characters are markup in commentary and a
 * bare one can cut the post short, so each is escaped. Hashtags are then
 * written in the hashtag template so they stay hashtags.
 */
export function linkedinText(text: string) {
  const escaped = String(text ?? "").replace(/[\\|{}@\[\]()<>#*_~]/g, (c) => "\\" + c);
  return escaped.replace(/(^|\s)\\#([\p{L}\p{N}]+)/gu, (_m, pre, tag) => `${pre}{hashtag|\\#|${tag}}`);
}

function headers(token: string, version: string) {
  return { authorization: `Bearer ${token}`, "linkedin-version": version, "x-restli-protocol-version": "2.0.0", "content-type": "application/json" };
}

async function uploadImage(creds, media, version: string, fetchImpl: typeof fetch): Promise<string | null> {
  try {
    const init = await fetchImpl("https://api.linkedin.com/rest/images?action=initializeUpload", {
      method: "POST",
      headers: headers(creds.accessToken, version),
      body: JSON.stringify({ initializeUploadRequest: { owner: creds.personUrn } }),
    });
    const j = (await init.json().catch(() => null)) as any;
    const uploadUrl = j?.value?.uploadUrl, image = j?.value?.image;
    if (!init.ok || !uploadUrl || !image) return null;
    const put = await fetchImpl(uploadUrl, { method: "PUT", headers: { authorization: `Bearer ${creds.accessToken}`, "content-type": media.contentType }, body: new Blob([media.bytes], { type: media.contentType }) });
    return put.ok ? String(image) : null;
  } catch {
    return null;
  }
}

export async function linkedinPublish(creds, text: string, fetchImpl: typeof fetch = fetch, media = null, version = LINKEDIN_DEFAULT_VERSION, now = Date.now()) {
  if (!creds?.accessToken || !creds?.personUrn) return { ok: false, error: "LinkedIn is not connected — connect it in Settings", permanent: true };
  if (Number(creds.expiresAt) && Number(creds.expiresAt) <= now) {
    return { ok: false, error: "the LinkedIn sign-in has expired — reconnect LinkedIn in Settings", permanent: true };
  }
  try {
    // Images only: LinkedIn video is a multi-part upload, and a post that
    // goes out as text beats one that fails.
    const image = media && media.kind !== "video" && mediaFitsPlatform(media, "linkedin") ? await uploadImage(creds, media, version, fetchImpl) : null;
    const body: Record<string, unknown> = {
      author: creds.personUrn,
      commentary: linkedinText(text),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    };
    if (image) body.content = { media: { id: image, ...(media?.alt ? { altText: String(media.alt).slice(0, 4086) } : {}) } };
    const res = await fetchImpl("https://api.linkedin.com/rest/posts", { method: "POST", headers: headers(creds.accessToken, version), body: JSON.stringify(body) });
    // 401: the sign-in is gone. 403: the permission is (revoked, or never
    // granted). Neither gets better by retrying for two days.
    if (res.status === 401 || res.status === 403) return { ok: false, error: "LinkedIn refused the sign-in — reconnect LinkedIn in Settings", permanent: true };
    if (!res.ok) {
      const e = (await res.json().catch(() => null)) as any;
      return { ok: false, error: `linkedin ${res.status}${e?.message ? `: ${String(e.message).slice(0, 200)}` : ""}` };
    }
    const id = res.headers.get("x-restli-id") ?? res.headers.get("x-linkedin-id");
    const note = media && !image ? imageWarning(media, "linkedin") ?? `the ${media.kind === "video" ? "video" : "image"} could not be uploaded — sent as text only` : null;
    return { ok: true, externalId: id ?? "linkedin", ...(note ? { mediaNote: note } : {}) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "linkedin error" };
  }
}
