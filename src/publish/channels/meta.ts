import { imageWarning, mediaFitsPlatform } from "../media";
import { findLinks } from "../utm";

/**
 * Meta: a Facebook Page, and the Instagram professional account linked to it.
 *
 * Off unless the operator sets META_APP_ID and META_APP_SECRET (metaEnabled).
 * Both channels need Meta's app review, so until then they stay hand-posted.
 *
 * Checked against Meta's docs on 2026-10-01 (latest Graph API: v26.0, July 29 2026):
 *   Versions        https://developers.facebook.com/docs/graph-api/changelog/
 *   Login (manual)  https://developers.facebook.com/docs/facebook-login/guides/advanced/manual-flow/
 *   Login for Biz   https://developers.facebook.com/docs/facebook-login/facebook-login-for-business/
 *   Long-lived      https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/
 *                   (user token ~60 days; Page tokens got from a long-lived user token have no expiry)
 *   Page posts      https://developers.facebook.com/docs/pages-api/posts/  (/feed message+link, /photos)
 *   Page photos     https://developers.facebook.com/docs/graph-api/reference/page/photos/  (multipart, 10 MB)
 *   IG publishing   https://developers.facebook.com/docs/instagram-platform/content-publishing/
 *                   (JPEG only, public image_url, 100 posts / 24 h, poll status_code)
 *   IG media ref    https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media
 *                   (8 MB, aspect 4:5 to 1.91:1)
 *   Page insights   https://developers.facebook.com/docs/graph-api/reference/insights/
 *                   (post_impressions* deprecated above v25: post_media_view instead)
 *   IG insights     https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/insights/
 *                   (views, reach, likes, comments, shares; impressions deprecated)
 *   Errors          https://developers.facebook.com/docs/graph-api/guides/error-handling/
 */
export const META_GRAPH_VERSION = "v26.0";
const GRAPH = `https://graph.facebook.com/${META_GRAPH_VERSION}`;
export const META_PLATFORMS = ["facebook", "instagram"];

/**
 * pages_show_list + business_management to find the Page (business_management
 * is needed when the Page sits in a business portfolio); pages_manage_posts +
 * pages_read_engagement to post and read counts; pages_read_user_content to
 * count comments (people's comments are user content, and instagram_basic
 * depends on it too); read_insights for views;
 * instagram_basic + instagram_content_publish + instagram_manage_insights for IG.
 */
export const META_SCOPES = [
  "pages_show_list", "pages_manage_posts", "pages_read_engagement", "pages_read_user_content", "read_insights",
  "instagram_basic", "instagram_content_publish", "instagram_manage_insights", "business_management",
];

export const metaEnabled = (env) => !!(env?.META_APP_ID && env?.META_APP_SECRET);

/** Instagram: JPEG only, 8 MB. */
export const INSTAGRAM_MAX_BYTES = 8 * 1024 * 1024;

export function metaAuthUrl(appId: string, redirectUri: string, state: string, configId?: string) {
  const q = new URLSearchParams({ client_id: appId, redirect_uri: redirectUri, state, response_type: "code" });
  // Facebook Login for Business: a configuration replaces the scope list.
  if (configId) q.set("config_id", configId);
  else q.set("scope", META_SCOPES.join(","));
  return `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth?${q}`;
}

export interface MetaPage { id: string; name: string; accessToken: string; igUserId: string | null; igUsername: string | null }

const auth = (token: string) => ({ authorization: `Bearer ${token}` });

/** Code -> short token -> long-lived user token -> the Pages it manages, each with its own (non-expiring) token. */
export async function metaConnect(
  opts: { appId: string; appSecret: string; redirectUri: string; code: string },
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: true; pages: MetaPage[] } | { ok: false; error: string }> {
  try {
    const short = await fetchImpl(`${GRAPH}/oauth/access_token?${new URLSearchParams({ client_id: opts.appId, redirect_uri: opts.redirectUri, client_secret: opts.appSecret, code: opts.code })}`);
    const s = (await short.json().catch(() => null)) as any;
    if (!short.ok || !s?.access_token) return { ok: false, error: "Facebook did not accept the sign-in" };
    const long = await fetchImpl(`${GRAPH}/oauth/access_token?${new URLSearchParams({ grant_type: "fb_exchange_token", client_id: opts.appId, client_secret: opts.appSecret, fb_exchange_token: s.access_token })}`);
    const l = (await long.json().catch(() => null)) as any;
    if (!long.ok || !l?.access_token) return { ok: false, error: "Facebook did not give a lasting sign-in" };
    const acc = await fetchImpl(`${GRAPH}/me/accounts?fields=id,name,access_token,instagram_business_account%7Bid,username%7D&limit=100`, { headers: auth(l.access_token) });
    const a = (await acc.json().catch(() => null)) as any;
    if (!acc.ok || !Array.isArray(a?.data)) return { ok: false, error: "Facebook did not list your Pages" };
    const pages = a.data.filter((p) => p?.id && p?.access_token).map((p) => ({
      id: String(p.id), name: String(p.name ?? p.id), accessToken: String(p.access_token),
      igUserId: p.instagram_business_account?.id ? String(p.instagram_business_account.id) : null,
      igUsername: p.instagram_business_account?.username ? String(p.instagram_business_account.username) : null,
    }));
    return { ok: true, pages };
  } catch {
    return { ok: false, error: "could not reach Facebook" };
  }
}

/** What mrkd stores for both rows (facebook, instagram). expiresAt 0 = no expiry; set to the moment Meta refused it. */
export const metaCreds = (p: MetaPage) => ({ pageId: p.id, pageName: p.name, pageToken: p.accessToken, igUserId: p.igUserId, igUsername: p.igUsername, expiresAt: 0 });

const RETRY_CODES = [1, 2, 4, 9, 17, 32, 341, 368, 613];
const AUTH_CODES = [3, 10, 102, 190];

/**
 * A Graph error as a publish result. Auth and permission errors are permanent
 * and set `reconnect` (the caller marks the connection lapsed, so posts go back
 * to being posted by hand). Throttling and outages retry. A bad request
 * (code 100, a duplicate post 506) will not get better by retrying.
 */
export function metaFailure(status: number, body: any, name: string) {
  const e = body?.error ?? {};
  const code = Number(e.code);
  const detail = String(e.error_user_msg || e.message || "").slice(0, 200);
  if (AUTH_CODES.includes(code) || (code >= 200 && code <= 299) || (!e.code && (status === 401 || status === 403))) {
    return { ok: false as const, error: `${name} refused mrkd's access — reconnect Facebook & Instagram in Settings`, permanent: true, reconnect: true };
  }
  const label = `${name.toLowerCase()} ${status}${detail ? `: ${detail}` : ""}`;
  if (RETRY_CODES.includes(code) || e.is_transient || status >= 500 || status === 429) return { ok: false as const, error: label };
  if (code === 100 || code === 506) return { ok: false as const, error: label, permanent: true };
  return { ok: false as const, error: label };
}

const lapsed = (creds, now: number) => Number(creds?.expiresAt) > 0 && Number(creds.expiresAt) <= now;
const LAPSED = (name: string) => ({ ok: false as const, error: `the ${name} connection stopped working — reconnect Facebook & Instagram in Settings`, permanent: true });

/** Why this post cannot go to the platform by mrkd, or null. Checked at schedule time and again at publish. */
export function metaMediaBlocker(platform: string, post, media: { contentType?: string; size?: number } | null): string | null {
  if (platform === "facebook") {
    return post?.video_key ? "mrkd does not post video to Facebook yet — remove the video to schedule this post (its image can still go)" : null;
  }
  if (platform !== "instagram") return null;
  if (post?.video_key) return "mrkd does not post video or Reels to Instagram yet — remove the video to schedule this post with its image";
  if (!post?.image_key || !media) return "Instagram needs an image — add one to this post before scheduling it";
  if (String(media.contentType).toLowerCase() !== "image/jpeg") return `Instagram takes JPEG images only and this one is ${String(media.contentType).replace("image/", "").toUpperCase() || "another type"} — make a new image or upload a JPEG`;
  if (Number(media.size) > INSTAGRAM_MAX_BYTES) return "Instagram allows images up to 8 MB — use a smaller image";
  return null;
}

const FB_MAYBE = { ok: false as const, error: "Facebook did not answer clearly, so the post may be on the Page — check the Page before posting it again", permanent: true };

/**
 * A post mrkd cannot send to a connected Page or Instagram account (video,
 * no image, not a JPEG), read from the post alone so needsHand() can use it:
 * one scheduled while the channel was hand-posted goes to a person, never to
 * an abandoned publish. Stored image keys end in the type sniffed at save.
 */
export function metaPostNeedsHand(platform: string, post): boolean {
  if (!post || !META_PLATFORMS.includes(platform)) return false;
  if (post.video_key) return true;
  return platform === "instagram" && !/\.jpe?g$/i.test(String(post.image_key ?? ""));
}

export async function facebookPublish(creds, post, fetchImpl: typeof fetch = fetch, media = null, now = Date.now()) {
  if (!creds?.pageId || !creds?.pageToken) return { ok: false, error: "Facebook is not connected — connect it in Settings", permanent: true };
  if (lapsed(creds, now)) return LAPSED("Facebook");
  const blocked = metaMediaBlocker("facebook", post, null);
  if (blocked) return { ok: false, error: blocked, permanent: true };
  const text = String(post.body ?? "");
  try {
    // Facebook's /photos takes jpeg, png, gif (not webp).
    const photo = media && media.kind !== "video" && /^image\/(jpeg|png|gif)$/.test(media.contentType) && mediaFitsPlatform(media, "facebook");
    let res: Response;
    if (photo) {
      const form = new FormData();
      form.set("caption", text);
      form.set("source", new Blob([media.bytes], { type: media.contentType }), media.contentType === "image/png" ? "image.png" : media.contentType === "image/gif" ? "image.gif" : "image.jpg");
      res = await fetchImpl(`${GRAPH}/${encodeURIComponent(creds.pageId)}/photos`, { method: "POST", headers: auth(creds.pageToken), body: form });
    } else {
      const body: Record<string, string> = { message: text };
      const link = findLinks(text)[0];
      if (link) body.link = link;
      res = await fetchImpl(`${GRAPH}/${encodeURIComponent(creds.pageId)}/feed`, { method: "POST", headers: { ...auth(creds.pageToken), "content-type": "application/json" }, body: JSON.stringify(body) });
    }
    const j = (await res.json().catch(() => null)) as any;
    if (!res.ok || j?.error) {
      const code = Number(j?.error?.code);
      // 506 "duplicate post": this exact post is already on the Page. It is live; never show it as failed.
      if (code === 506) return { ok: true };
      // The request reached Meta and the answer is unclear: it may have posted.
      // A retry could post it twice, so stop and say so.
      if (res.status >= 500 || code === 1 || code === 2) return FB_MAYBE;
      return metaFailure(res.status, j, "Facebook");
    }
    // /photos answers { id: photo, post_id }; /feed answers { id: post }.
    const id = String(j?.post_id ?? j?.id ?? "");
    if (!id) return { ok: true };
    const note = media && !photo ? imageWarning(media, "facebook") ?? "Facebook takes JPEG, PNG or GIF photos — sent as text only" : null;
    return { ok: true, externalId: id, ...(note ? { mediaNote: note } : {}) };
  } catch {
    // Lost connection mid-request: as unclear as a 5xx.
    return FB_MAYBE;
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Somewhere to remember an Instagram container between attempts (the RL KV namespace). */
export interface PublishStore { get(k: string): Promise<string | null>; put(k: string, v: string, o?: { expirationTtl?: number }): Promise<void>; delete(k: string): Promise<void> }
const igcKey = (postId: string) => `igc:${postId}`;

/** After a publish whose answer was lost, the post Instagram now shows with this caption, if any. */
async function findPublished(ig: string, token: string, caption: string, fetchImpl: typeof fetch): Promise<string | null> {
  const r = await fetchImpl(`${GRAPH}/${ig}/media?fields=id,caption,timestamp&limit=10`, { headers: auth(token) }).catch(() => null);
  const j = r?.ok ? ((await r.json().catch(() => null)) as any) : null;
  const hit = (j?.data ?? []).find((m) => String(m?.caption ?? "") === caption);
  return hit?.id ? String(hit.id) : null;
}

/**
 * Instagram: create a container from a public image URL, wait for it to be
 * FINISHED, publish it. `media.url` is a short-lived signed link to the R2
 * object (signedMediaUrl), set by loadPostMedia for Instagram only.
 *
 * Meta suggests polling once a minute for up to five; a JPEG is usually ready
 * at once, so this polls briefly and otherwise lets the scheduler retry.
 *
 * Never twice: the container id is kept (store, 24 h, as long as a container
 * lives) before media_publish. A retry asks that container first: PUBLISHED
 * means the last answer was lost and the post is live; FINISHED means publish
 * that same container; ERROR or EXPIRED means start again. Without a store, a
 * lost publish answer is permanent ("check Instagram") instead of a retry.
 */
export async function instagramPublish(creds, post, fetchImpl: typeof fetch = fetch, media = null, opts: { now?: number; sleep?: (ms: number) => Promise<unknown>; polls?: number; store?: PublishStore } = {}) {
  const now = opts.now ?? Date.now(), sleep = opts.sleep ?? wait, polls = opts.polls ?? 4, store = opts.store;
  if (!creds?.igUserId || !creds?.pageToken) return { ok: false, error: "Instagram is not connected — connect Facebook & Instagram in Settings", permanent: true };
  if (lapsed(creds, now)) return LAPSED("Instagram");
  const blocked = metaMediaBlocker("instagram", post, media ? { contentType: media.contentType, size: media.bytes?.byteLength } : null);
  if (blocked) return { ok: false, error: blocked, permanent: true };
  if (!media?.url) return { ok: false, error: "mrkd could not make a link Instagram can fetch the image from (APP_ORIGIN or CREDENTIALS_KEY missing)", permanent: true };
  const ig = encodeURIComponent(creds.igUserId);
  const caption = String(post.body ?? "");
  const json = { ...auth(creds.pageToken), "content-type": "application/json" };
  const statusOf = async (id: string) => {
    const s = await fetchImpl(`${GRAPH}/${encodeURIComponent(id)}?fields=status_code`, { headers: auth(creds.pageToken) });
    const sj = (await s.json().catch(() => null)) as any;
    return !s.ok || sj?.error ? { fail: metaFailure(s.status, sj, "Instagram") } : { status: String(sj?.status_code ?? "") };
  };
  const live = async () => {
    await store?.delete(igcKey(post.id)).catch(() => {});
    const id = await findPublished(ig, creds.pageToken, caption, fetchImpl);
    return { ok: true, ...(id ? { externalId: id } : {}) };
  };
  try {
    let container = post?.id && store ? await store.get(igcKey(post.id)).catch(() => null) : null;
    let status = "";
    if (container) {
      const prev = await statusOf(container);
      if (prev.fail) return prev.fail;
      status = prev.status!;
      if (status === "PUBLISHED") return await live();
      if (status !== "FINISHED" && status !== "IN_PROGRESS") { container = null; status = ""; }
    }
    if (!container) {
      const body: Record<string, string> = { image_url: media.url, caption };
      if (media.alt) body.alt_text = String(media.alt).slice(0, 1000);
      const c = await fetchImpl(`${GRAPH}/${ig}/media`, { method: "POST", headers: json, body: JSON.stringify(body) });
      const cj = (await c.json().catch(() => null)) as any;
      if (!c.ok || cj?.error) return metaFailure(c.status, cj, "Instagram");
      if (!cj?.id) return { ok: false, error: "Instagram did not return a container id" };
      container = String(cj.id);
      if (post?.id && store) await store.put(igcKey(post.id), container, { expirationTtl: 86400 });
    }
    for (let i = 0; status !== "FINISHED" && i < polls; i++) {
      if (i > 0) await sleep(2000);
      const s = await statusOf(container);
      if (s.fail) return s.fail;
      status = s.status!;
      if (status === "ERROR" || status === "EXPIRED" || status === "PUBLISHED") break;
    }
    if (status === "PUBLISHED") return await live();
    if (status === "ERROR") {
      await store?.delete(igcKey(post.id)).catch(() => {});
      return { ok: false, error: "Instagram could not process the image (check it is a JPEG between 4:5 and 1.91:1)", permanent: true };
    }
    if (status !== "FINISHED") return { ok: false, error: `Instagram is still processing the image (${status || "no status"}) — will try again` };
    const MAYBE = { ok: false, error: "Instagram did not answer clearly, so the post may be live — check Instagram before posting it again", permanent: true };
    let p: Response;
    try {
      p = await fetchImpl(`${GRAPH}/${ig}/media_publish`, { method: "POST", headers: json, body: JSON.stringify({ creation_id: container }) });
    } catch (e) {
      return store ? { ok: false, error: e instanceof Error ? e.message : "instagram error" } : MAYBE;
    }
    const pj = (await p.json().catch(() => null)) as any;
    if (!p.ok || pj?.error) {
      const f = metaFailure(p.status, pj, "Instagram");
      // A 5xx or "unknown" may have published: retry only if the container can tell us.
      return !store && (p.status >= 500 || [1, 2].includes(Number(pj?.error?.code))) ? MAYBE : f;
    }
    await store?.delete(igcKey(post.id)).catch(() => {});
    return pj?.id ? { ok: true, externalId: String(pj.id) } : await live();
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "instagram error" };
  }
}

/** Read-only check that the stored Page token still works and still reaches the Instagram account. */
export async function verifyMeta(platform: string, creds, fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<{ ok: boolean; detail?: string; error?: string }> {
  if (!creds?.pageId || !creds?.pageToken) return { ok: false, error: "not connected" };
  if (lapsed(creds, now)) return { ok: false, error: "Meta stopped accepting this connection. Reconnect Facebook & Instagram" };
  const res = await fetchImpl(`${GRAPH}/${encodeURIComponent(creds.pageId)}?fields=name,instagram_business_account%7Bid,username%7D`, { headers: auth(creds.pageToken) });
  const j = (await res.json().catch(() => null)) as any;
  if (!res.ok || j?.error) {
    const f = metaFailure(res.status, j, "Facebook");
    return { ok: false, error: f.reconnect ? "Meta no longer accepts this connection. Reconnect Facebook & Instagram" : f.error };
  }
  if (platform === "instagram") {
    const igId = j?.instagram_business_account?.id;
    if (!igId || String(igId) !== String(creds.igUserId)) return { ok: false, error: "this Page no longer has that Instagram account linked. Reconnect Facebook & Instagram" };
    return { ok: true, detail: `posting to @${j.instagram_business_account.username ?? creds.igUsername ?? "?"}` };
  }
  return { ok: true, detail: `posting to the Page "${j?.name ?? creds.pageName}"` };
}

/**
 * Only a dead token lapses the connection from the stats path. A permission
 * error on one post (an old post, a missing read permission) just means no
 * numbers for that post; the connection still posts fine.
 */
const tokenDead = (status: number, body: any) => {
  const code = Number(body?.error?.code);
  return code === 190 || code === 102 || (!body?.error?.code && status === 401);
};

export interface MetaStats { impressions: number; likes: number; comments: number; shares: number }
const n = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.trunc(Number(v)) : 0);

/**
 * A Page post's counts: reactions, comments and shares from the post itself,
 * views (post_media_view, the metric that replaced impressions) from insights.
 * Views are best-effort: without read_insights the rest still counts.
 * Returns { reconnect: true } when Meta refused the token.
 */
export async function fetchFacebookStats(token: string, postId: string, fetchImpl: typeof fetch = fetch): Promise<MetaStats | { reconnect: true } | null> {
  const id = encodeURIComponent(postId);
  const res = await fetchImpl(`${GRAPH}/${id}?fields=shares,comments.limit(0).summary(true),reactions.limit(0).summary(true)`, { headers: auth(token) });
  const j = (await res.json().catch(() => null)) as any;
  if (!res.ok || j?.error) return tokenDead(res.status, j) ? { reconnect: true } : null;
  let impressions = 0;
  const ins = await fetchImpl(`${GRAPH}/${id}/insights?metric=post_media_view`, { headers: auth(token) }).catch(() => null);
  if (ins?.ok) {
    const ij = (await ins.json().catch(() => null)) as any;
    impressions = n(ij?.data?.find((m) => m?.name === "post_media_view")?.values?.[0]?.value);
  }
  return { impressions, likes: n(j?.reactions?.summary?.total_count), comments: n(j?.comments?.summary?.total_count), shares: n(j?.shares?.count) };
}

/** An Instagram post's lifetime views, likes, comments and shares. */
export async function fetchInstagramStats(token: string, mediaId: string, fetchImpl: typeof fetch = fetch): Promise<MetaStats | { reconnect: true } | null> {
  const res = await fetchImpl(`${GRAPH}/${encodeURIComponent(mediaId)}/insights?metric=views,likes,comments,shares`, { headers: auth(token) });
  const j = (await res.json().catch(() => null)) as any;
  if (!res.ok || j?.error) return tokenDead(res.status, j) ? { reconnect: true } : null;
  const v = (name: string) => {
    const m = (j?.data ?? []).find((x) => x?.name === name);
    return n(m?.total_value?.value ?? m?.values?.[0]?.value);
  };
  return { impressions: v("views"), likes: v("likes"), comments: v("comments"), shares: v("shares") };
}
