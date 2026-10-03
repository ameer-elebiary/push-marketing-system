import type { AppEnv, Env } from "./types";
import { bioLinks, brandBySlug, normalizeSlug } from "./db/bio";
import { BioPage } from "./ui/bio";
import { Hono } from "hono";
import { requireAuth, requirePage } from "./auth/middleware";
import { PageAccount, PageCurrency } from "./ui/layout";
import { accountCurrency } from "./measure/currency";
import { PLANS } from "./billing/plans";
import { billingProvider } from "./billing/state";
import { FAVICON_32_PNG, FAVICON_SVG, ICON_180_PNG, OG_PNG, PUSH_HOLDING_LOGO_PNG, PUSH_HOLDING_LOGO_WHITE_PNG } from "./brand/assets";
import { ALEXANDRIA_ARABIC_WOFF2, ONEST_WOFF2 } from "./brand/fonts";
import { buildPublicDashboard } from "./dashboard/public";
import { auditAsSystem } from "./db/audit-actor";
import { notifyHandoffDue, notifyResultsDue, pruneNotifications } from "./db/notifications";
import { handoffEmails } from "./notify/handoff";
import { runLinkedinExpiryCheck } from "./notify/linkedin-expiry";
import { sendEmailBatch } from "./email/send";
import { SYNC_PLATFORMS } from "./measure/sync";
import { claimDuePost, releaseDuePost, listCalendarPosts, listDuePosts, listResultsDue, markHandoffNotified, markPublishedById, markResultsNudged, recordPublishFailure } from "./db/posts";
import { getReportByToken } from "./db/research";
import { getAccountByCalendarToken, getAccountByDashboardToken, getBranding, getWhiteLabelLogoKey } from "./db/settings";
import { buildCalendar } from "./calendar/ics";
import { runMetricsSync } from "./measure/sync";
import { clientIp, rateLimit } from "./mw/ratelimit";
import { firstClickRecently, isBot, linkByCode, pruneCodes, recordClick } from "./publish/tracking";
import { getAccountName } from "./db/accounts";
import { drainApprovalDigest, runApprovalDigest } from "./digest/approvals";
import { drainWeeklyDigest, runWeeklyDigest } from "./digest/weekly";
import { checkOperator } from "./hq/operator";
import { scrollStats } from "./hq/scroll";
import { marketingStats } from "./hq/stats";
import { securityHeaders, securityTxt } from "./mw/security";
import { notifyPublishAbandoned } from "./notify/workflow";
import { captureError } from "./observability/capture";
import { JOB, runCronJob } from "./observability/cron";
import { systemHealth } from "./observability/health";
import { needsHand, publishToChannel } from "./publish/connector";
import { platformName } from "./email/templates";
import { MAX_PUBLISH_ATTEMPTS } from "./publish/failure";
import { limitsForClient } from "./publish/limits";
import { loadPostMedia } from "./publish/media";
import { preparePost } from "./publish/prepare";
import { resolveConnection } from "./publish/resolve";
import { runDueGenerations } from "./recurring/run";
import { runMediaSweep } from "./retention/media-sweep";
import { accountRoutes, whitelabelRoutes } from "./routes/account";
import { assistantRoutes } from "./routes/assistant";
import { auditRoutes } from "./routes/audit";
import { authRoutes, confirmEmailToken, liveVerification } from "./routes/auth";
import { getCookie } from "hono/cookie";
import { getSession } from "./db/sessions";
import { billingRoutes, paddlePayPage } from "./routes/billing";
import { campaignRoutes } from "./routes/campaigns";
import { connectionRoutes } from "./routes/connections";
import { jevRoutes } from "./routes/jev";
import { metricsRoutes } from "./routes/metrics";
import { notificationRoutes } from "./routes/notifications";
import { brandRoutes } from "./routes/onboarding";
import { recurringRoutes } from "./routes/recurring";
import { researchRoutes } from "./routes/research";
import { settingsRoutes } from "./routes/settings";
import { studioRoutes } from "./routes/studio";
import { teamRoutes } from "./routes/team";
import { PublicDashboardPage } from "./ui/dashboard-public";
import { HqPage } from "./ui/hq";
import { Dpa, LegalIndex, Privacy, Terms } from "./ui/legal";
import { AppShell, Audit, Calendar, Campaigns, Dashboard, Forgot, Join, Landing, Login, NotFound, Notifications, Pricing, Queue, Research, Reset, Settings, Team, UnsubscribePage, VerifyPage } from "./ui/pages";
import { salesHookRoutes } from "./routes/sales-hook";
import { withLinkCode } from "./measure/sales";
import { setNotifyPrefs } from "./db/notifications";
import { verifyUnsubscribeToken } from "./notify/unsubscribe";
import { PublicReport } from "./ui/report";
import { mediaHeaders, parseRange, serveMedia } from "./mw/media-response";
import { mediaLinkRoutes } from "./mw/media-link";
import { lapseMetaConnection } from "./notify/meta-expiry";
import { clientReviewApi, clientReviewPublic } from "./routes/client-review";
import { HELP_SLUGS, HelpArticle, HelpIndex } from "./ui/help";

// src/index.tsx
var app = new Hono<AppEnv>();
async function onAppError(err, c) {
  let path = "";
  try {
    path = new URL(c.req.url).pathname;
  } catch {
    path = c.req.path;
  }
  let accountId = null;
  try {
    accountId = c.get("accountId") ?? null;
  } catch {
    accountId = null;
  }
  await captureError(c.env, {
    source: `fetch ${c.req.method} ${path}`,
    accountId,
    severity: "error",
    waitUntil: (p) => {
      try {
        c.executionCtx.waitUntil(p);
      } catch {
      }
    }
  }, err);
  return c.json({ error: "internal error" }, 500);
}
app.onError(onAppError);
// A person gets a page with a way back; an API caller gets JSON, like every other error.
app.notFound((c) => c.req.path.startsWith("/api/") ? c.json({ error: "not found" }, 404) : c.html(<NotFound />, 404));
app.use("*", securityHeaders);
app.get("/.well-known/security.txt", (c) => {
  const body = securityTxt(c.env.SECURITY_CONTACT);
  // No contact configured means no file. Publishing one with a placeholder
  // address is worse than publishing nothing.
  if (!body) return c.notFound();
  return c.text(body, 200, { "content-type": "text/plain; charset=utf-8" });
});
app.get("/health", (c) => c.json({ ok: true }));
app.route("/auth", authRoutes);
app.route("/api/brand", brandRoutes);
app.route("/api/studio", studioRoutes);
app.route("/api/settings", settingsRoutes);
app.route("/api/metrics", metricsRoutes);
app.route("/api/team", teamRoutes);
app.route("/api/account", accountRoutes);
app.route("/api/whitelabel", whitelabelRoutes);
app.route("/api/research", researchRoutes);
app.route("/api/campaigns", campaignRoutes);
app.route("/api/recurring", recurringRoutes);
app.route("/api/connections", connectionRoutes);
app.route("/api/billing", billingRoutes);
app.route("/api/audit", auditRoutes);
app.route("/api/notifications", notificationRoutes);
app.route("/api/jev", jevRoutes);
app.route("/api/assistant", assistantRoutes);
app.route("/api/client-review", clientReviewApi);
// A client's review page: public, keyed by the secret in the path, never cached.
app.route("/c", clientReviewPublic);
app.route("/hooks/sales", salesHookRoutes);
// One-hour signed links to a single stored image, for Instagram to fetch.
app.route("/", mediaLinkRoutes);
app.get("/api/me", requireAuth, async (c) => {
  const { results } = await c.env.DB.prepare("SELECT email FROM users WHERE id = ?").bind(c.get("userId")).all();
  return c.json({ email: results[0]?.email });
});
app.get("/media/:key{.+}", requireAuth, async (c) => {
  const key = c.req.param("key");
  const accountId = c.get("accountId");
  if (!key || !key.startsWith(accountId + "/")) return c.json({ error: "forbidden" }, 403);
  return (await serveMedia(c.env.MEDIA, key, c.req.header("range"))) ?? c.json({ error: "not found" }, 404);
});
export { parseRange };
app.get("/wl-logo/:accountId", async (c) => {
  const accountId = c.req.param("accountId");
  const key = await getWhiteLabelLogoKey(c.env.DB, accountId);
  if (!key) return c.json({ error: "not found" }, 404);
  const obj = await c.env.MEDIA.get(key);
  if (!obj) return c.json({ error: "not found" }, 404);
  return new Response(obj.body, { headers: mediaHeaders(obj.httpMetadata?.contentType ?? "image/png") });
});
// `billing` false means paid plans cannot be bought yet; the pricing page says so.
app.get("/api/plans", (c) => c.json({ plans: Object.values(PLANS), billing: !!billingProvider(c.env) }));
app.get("/billing/pay", paddlePayPage);
// Public: the composer needs these to show a live counter, and they are the
// platforms' own published limits, not anything about this account.
app.get("/api/platform-limits", (c) => c.json({ limits: limitsForClient() }));
// The configured origin, not the requested one: a workers.dev hostname must not
// get the site indexed twice.
app.get("/robots.txt", (c) => {
  const origin = c.env.APP_ORIGIN || new URL(c.req.url).origin;
  return c.text(
    [
      "User-agent: *",
      "Allow: /$",
      "Allow: /pricing",
      "Allow: /legal",
      "Allow: /terms",
      "Allow: /privacy",
      "Allow: /dpa",
      "Allow: /help",
      "Disallow: /app",
      "Disallow: /dashboard",
      "Disallow: /queue",
      "Disallow: /calendar",
      "Disallow: /campaigns",
      "Disallow: /team",
      "Disallow: /settings",
      "Disallow: /audit",
      "Disallow: /research",
      "Disallow: /notifications",
      "Disallow: /api/",
      "Disallow: /d/",
      "Disallow: /c/",
      "Disallow: /r/",
      "Disallow: /hq",
      `Sitemap: ${origin}/sitemap.xml`
    ].join("\n"),
    200,
    { "content-type": "text/plain; charset=utf-8" }
  );
});
app.get("/sitemap.xml", (c) => {
  const origin = c.env.APP_ORIGIN || new URL(c.req.url).origin;
  const paths = ["/", "/pricing", "/ar", "/ar/pricing", "/ar/eg", "/ar/eg/pricing", "/help", ...HELP_SLUGS.map((s) => `/help/${s}`), "/legal", "/terms", "/privacy", "/dpa"];
  const urls = paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  return c.text(xml, 200, { "content-type": "application/xml; charset=utf-8" });
});
var IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
var asset = (bytes, type) => new Response(bytes, { status: 200, headers: { "content-type": type, "cache-control": IMMUTABLE_CACHE } });
app.get("/favicon.svg", () => asset(FAVICON_SVG, "image/svg+xml; charset=utf-8"));
app.get("/favicon-32.png", () => asset(FAVICON_32_PNG, "image/png"));
app.get("/favicon.ico", () => asset(FAVICON_32_PNG, "image/png"));
app.get("/icon-180.png", () => asset(ICON_180_PNG, "image/png"));
app.get("/og.png", () => asset(OG_PNG, "image/png"));
// Self-hosted type (the CSP allows fonts from 'self' only).
app.get("/fonts/onest.woff2", () => asset(ONEST_WOFF2, "font/woff2"));
app.get("/fonts/alexandria-arabic.woff2", () => asset(ALEXANDRIA_ARABIC_WOFF2, "font/woff2"));
// The PUSH Holding endorsement mark, in both polarities: the marketing pages
// are light and the app is dark.
app.get("/brand/push-holding.png", () => asset(PUSH_HOLDING_LOGO_PNG, "image/png"));
app.get("/brand/push-holding-white.png", () => asset(PUSH_HOLDING_LOGO_WHITE_PNG, "image/png"));
app.get("/", (c) => c.html(<Landing />));
// Arabic marketing pages: /ar is MSA (the Gulf and pan-Arab default), /ar/eg Egyptian.
// No redirect by country or Accept-Language: the reader picks, from the language links.
app.get("/ar", (c) => c.html(<Landing locale="ar" />));
app.get("/ar/eg", (c) => c.html(<Landing locale="eg" />));
app.get("/pricing", (c) => c.html(<Pricing billing={!!billingProvider(c.env)} />));
app.get("/ar/pricing", (c) => c.html(<Pricing locale="ar" billing={!!billingProvider(c.env)} />));
app.get("/ar/eg/pricing", (c) => c.html(<Pricing locale="eg" billing={!!billingProvider(c.env)} />));
app.get("/legal", (c) => c.html(<LegalIndex />));
app.get("/terms", (c) => c.html(<Terms />));
app.get("/privacy", (c) => c.html(<Privacy />));
app.get("/dpa", (c) => c.html(<Dpa />));
// The help centre, public: the marketing site and emails link to it.
app.get("/help", (c) => c.html(<HelpIndex />));
app.get("/help/:slug", (c) => HELP_SLUGS.includes(c.req.param("slug")) ? c.html(<HelpArticle slug={c.req.param("slug")} />) : c.html(<NotFound />, 404));
// Logged-in pages carry the session's account in the markup (see PageAccount),
// so the tab's wrong-account guard is armed from its first request.
var authedPage = (Page) => [requirePage, async (c) => {
  const currency = await accountCurrency(c.env.DB, c.get("accountId"));
  return c.html(<PageAccount.Provider value={c.get("accountId")}><PageCurrency.Provider value={currency}><Page /></PageCurrency.Provider></PageAccount.Provider>);
}] as const;
app.get("/app", ...authedPage(AppShell));
app.get("/dashboard", ...authedPage(Dashboard));
app.get("/calendar", ...authedPage(Calendar));
app.get("/campaigns", ...authedPage(Campaigns));
app.get("/queue", ...authedPage(Queue));
app.get("/notifications", ...authedPage(Notifications));
app.get("/team", ...authedPage(Team));
app.get("/audit", ...authedPage(Audit));
app.get("/research", ...authedPage(Research));
app.get("/settings", ...authedPage(Settings));
app.get("/join", (c) => c.html(<Join />));

// One-click unsubscribe from a digest, no login. The token is signed, so the
// route trusts the signature rather than a session; see src/notify/unsubscribe.ts.
// GET and POST both turn it off: mail clients send POST for the header-driven
// button (RFC 8058) and a human clicking the link in the body sends GET.
// GET only asks. Mail security scanners (Safe Links, Mimecast, Proofpoint)
// open every link in a message, so a GET that acted would unsubscribe people
// who never clicked. POST acts: the confirm button, and the RFC 8058
// one-click POST mail clients send from the List-Unsubscribe header.
app.get("/unsubscribe/:token", async (c) => {
  const claim = await verifyUnsubscribeToken(c.env.CREDENTIALS_KEY, c.req.param("token"));
  if (!claim) return c.html(<UnsubscribePage ok={false} />, 400);
  return c.html(<UnsubscribePage ok={true} kind={claim.kind} confirm />);
});
app.post("/unsubscribe/:token", async (c) => {
  const claim = await verifyUnsubscribeToken(c.env.CREDENTIALS_KEY, c.req.param("token"));
  if (!claim) return c.html(<UnsubscribePage ok={false} />, 400);
  const key = claim.kind === "weekly" ? "weekly_digest" : claim.kind === "reminders" ? "post_reminders" : claim.kind === "decisions" ? "decision_emails" : "approval_digest";
  await setNotifyPrefs(c.env.DB, claim.accountId, claim.userId, { [key]: false });
  return c.html(<UnsubscribePage ok={true} kind={claim.kind} />);
});
// Confirm an email address. Same rule as /unsubscribe: mail scanners open every
// link, so GET only checks the token and asks; the POST from the button acts.
var verifyLimit = rateLimit({ limit: 60, windowSec: 900, keyFn: (c) => `verify:${clientIp(c)}` });
async function verifyFallback(c) {
  const sid = getCookie(c, "sid");
  const session = sid ? await getSession(c.env.DB, sid) : null;
  const user = session ? await c.env.DB.prepare("SELECT email_verified_at FROM users WHERE id = ?").bind(session.user_id).first() : null;
  if (user?.email_verified_at) return c.html(<VerifyPage state="already" />);
  return c.html(<VerifyPage state="invalid" loggedIn={!!session} />, 400);
}
app.get("/verify", verifyLimit, async (c) => {
  if (await liveVerification(c.env.DB, c.req.query("token"))) return c.html(<VerifyPage state="confirm" />);
  return verifyFallback(c);
});
app.post("/verify", verifyLimit, async (c) => {
  if (await confirmEmailToken(c.env, c.req.query("token"), new URL(c.req.url).origin)) return c.redirect("/app?verified=1", 303);
  return verifyFallback(c);
});
app.get("/login", (c) => c.html(<Login />));
// Addresses people type by habit: sign-up lives on the landing, ROI is /dashboard.
app.get("/signup", (c) => c.redirect("/#start", 302));
app.get("/register", (c) => c.redirect("/#start", 302));
app.get("/roi", (c) => c.redirect("/dashboard", 302));
app.get("/forgot", (c) => c.html(<Forgot />));
app.get("/reset", (c) => c.html(<Reset />));
app.get("/r/:token", async (c) => {
  const r = await getReportByToken(c.env.DB, c.req.param("token"));
  if (!r || !r.share_token) return c.html('<!doctype html><meta charset=utf-8><title>Report not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#0B0D12"><h1>Report not found</h1><p style="color:#5b6472">This share link is invalid or has been revoked.</p></body>', 404);
  let data = {};
  try {
    data = JSON.parse(r.content);
  } catch {
  }
  const branding = await getBranding(c.env.DB, r.account_id);
  return c.html(<PublicReport kind={r.kind} title={r.title} createdAt={r.created_at} data={data} branding={branding} />);
});
// A shared client link: rate-limited per link and cached for a minute, so a
// forwarded link on a loop cannot turn into heavy reads for the account.
app.get("/api/public/dashboard/:token", rateLimit({ limit: 600, windowSec: 3600, keyFn: (c) => `pubdash:${c.req.param("token").slice(0, 64)}` }), async (c) => {
  const cache = (globalThis as any).caches?.default;
  const key = cache ? new Request(new URL(`/api/public/dashboard/${encodeURIComponent(c.req.param("token"))}`, c.req.url).toString()) : null;
  const hit = cache ? await cache.match(key).catch(() => null) : null;
  if (hit) return new Response(hit.body, hit);
  const accountId = await getAccountByDashboardToken(c.env.DB, c.req.param("token"));
  if (!accountId) return c.json({ error: "not found" }, 404);
  const res = new Response(JSON.stringify(await buildPublicDashboard(c.env, accountId, Date.now())), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" },
  });
  if (cache) { try { c.executionCtx.waitUntil(cache.put(key, res.clone())); } catch { /* no ctx in tests */ } }
  return res;
});
// A tracked link. Public by design -- it is what the audience clicks. Only a
// GET from something that looks like a person counts; HEAD requests and
// link-preview bots still get the redirect, uncounted.
// A brand's link-in-bio page: public, cached briefly, never a sample's.
app.get("/b/:slug", async (c) => {
  // A minute at the edge: a busy bio page is not two D1 reads per visitor.
  // Keyed on the path alone: Instagram adds its own ?igsh= to every share.
  const slug = normalizeSlug(c.req.param("slug"));
  const cache = c.req.method === "GET" && slug ? (globalThis as any).caches?.default : null;
  const key = cache ? new Request(new URL(`/b/${slug}`, c.req.url).toString()) : null;
  const hit = cache ? await cache.match(key).catch(() => null) : null;
  // A cached Response has read-only headers; the security middleware adds its own.
  if (hit) return new Response(hit.body, hit);
  const brand = slug ? await brandBySlug(c.env.DB, slug) : null;
  if (!brand) return c.html('<!doctype html><meta charset=utf-8><title>Page not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#0B0D12"><h1>Page not found</h1><p style="color:#636B7A">This link-in-bio page does not exist or was turned off.</p></body>', 404);
  const links = await bioLinks(c.env.DB, String(brand.account_id), String(brand.id));
  const res = new Response(String(await (<BioPage name={String(brand.name)} links={links} />)), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" },
  });
  if (cache) { try { c.executionCtx.waitUntil(cache.put(key, res.clone())); } catch { /* no ctx in tests */ } }
  return res;
});
app.get("/l/:code", async (c) => {
  const link = await linkByCode(c.env.DB, c.req.param("code"));
  if (!link) return c.html('<!doctype html><meta charset=utf-8><title>Link not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#1d1d1f"><h1>Link not found</h1><p style="color:#6e6e73">This link is not valid.</p></body>', 404);
  // Hono answers HEAD through GET handlers, and link checkers send HEAD.
  if (c.req.method === "GET" && !isBot(c.req.header("user-agent"))) {
    const count = async () => {
      // One click per visitor per link per ten minutes, remembered in the
      // colo's cache rather than KV (a KV write per click would spend the
      // free tier's daily writes on one busy post). Without it a script
      // could inflate a post's clicks, or a competitor's, at will.
      if (await firstClickRecently(clientIp(c), link.code as string)) {
        await recordClick(c.env.DB, link as any);
      }
    };
    const run = count().catch(() => {});
    // After the redirect, not before: the visitor should not wait on D1.
    try { c.executionCtx.waitUntil(run); } catch { await run; }
  }
  // 302, not 301: a permanent redirect would be cached by the browser and
  // every later click would skip the count. Referrer policy comes from the
  // security middleware.
  // The destination carries the link's code (utm_content), so a store that keeps
  // landing parameters on the order can report the sale back to this post.
  return new Response(null, { status: 302, headers: { location: withLinkCode(String(link.url), String(link.code)), "cache-control": "no-store" } });
});

// The subscribable calendar. No login: calendar apps poll this on their own
// schedule with nothing but the URL, so the token is the whole credential.
app.get("/cal/:token{.+\\.ics}", async (c) => {
  const token = c.req.param("token").replace(/\.ics$/, "");
  const accountId = await getAccountByCalendarToken(c.env.DB, token);
  if (!accountId) return c.text("not found", 404);
  const [name, posts] = await Promise.all([getAccountName(c.env.DB, accountId), listCalendarPosts(c.env.DB, accountId)]);
  const body = buildCalendar(posts as any, { name: name ?? "Posts", origin: c.env.APP_ORIGIN });
  return new Response(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'inline; filename="mrkd.ics"',
      // Calendar apps re-fetch on their own cadence, hours apart; five minutes
      // keeps a tight refresh loop from hammering D1 without going stale.
      "cache-control": "private, max-age=300",
    },
  });
});
app.get("/d/:token", async (c) => {
  const accountId = await getAccountByDashboardToken(c.env.DB, c.req.param("token"));
  if (!accountId) return c.html('<!doctype html><meta charset=utf-8><title>Dashboard not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#0B0D12"><h1>Dashboard not found</h1><p style="color:#5b6472">This link is invalid or has been revoked.</p></body>', 404);
  const branding = await getBranding(c.env.DB, accountId);
  return c.html(<PublicDashboardPage token={c.req.param("token")} branding={branding} />);
});
app.get("/api/hq", rateLimit({ limit: 600, windowSec: 3600, keyFn: (c) => `hq:${clientIp(c)}` }), async (c) => {
  const gate = checkOperator(c);
  if (!gate.ok) return c.json({ error: gate.status === 503 ? "operator dashboard not configured" : "unauthorized" }, gate.status);
  const [marketing, scroll] = await Promise.all([marketingStats(c.env), scrollStats(c.env)]);
  return c.json({ marketing, scroll });
});
app.get("/api/hq/health", rateLimit({ limit: 600, windowSec: 3600, keyFn: (c) => `hq:${clientIp(c)}` }), async (c) => {
  const gate = checkOperator(c);
  if (!gate.ok) return c.json({ error: gate.status === 503 ? "operator dashboard not configured" : "unauthorized" }, gate.status);
  return c.json(await systemHealth(c.env, Date.now()));
});
app.get("/hq", (c) => c.html(<HqPage />));
async function runScheduledPublish(env: Env) {
  const due = await listDuePosts(env.DB, Date.now());
  let published = 0;
  // Reminder emails go out together after the loop, in one batch call.
  const reminderMail: any[] = [];
  for (const post of due) {
    try {
      const conn = await resolveConnection(env, post.account_id, post.platform);
      // Nobody can post this one but a person: remind them, once.
      if (needsHand(post.platform, conn, Date.now(), post)) {
        const lead = String(post.body ?? "").replace(/\s+/g, " ").trim();
        const snippet = lead.length > 90 ? lead.slice(0, 89) + "\u2026" : lead;
        // Claim first: only the sweep that claims it reminds, and a failed
        // email never makes the next sweep remind twice.
        if (!(await markHandoffNotified(env.DB, post.id, post.scheduled_at, Date.now()))) continue;
        await notifyHandoffDue(env.DB, post, `Time to post on ${platformName(post.platform)}`, snippet || null);
        // The final words, tracked links in, so it can be copied from a phone.
        const ready = await preparePost(env, post).catch(() => post);
        reminderMail.push(...(await handoffEmails(env, post, snippet, ready.body).catch(() => [])));
        continue;
      }
      // Only one overlapping sweep may send it.
      if (!(await claimDuePost(env.DB, post.id, Date.now()))) continue;
      const media = await loadPostMedia(env, post, post.platform);
      // Campaign tagging is applied here, not on save: the stored body stays
      // exactly what the writer typed.
      const ready = await preparePost(env, post);
      const res = await publishToChannel(ready, conn, fetch, media, { store: env.RL });
      if (res.ok) {
        await markPublishedById(env.DB, post.id, Date.now(), res.externalId ?? null);
        if (env.APP_ORIGIN) await pruneCodes(env.DB, post.account_id, post.id, ready.body, env.APP_ORIGIN).catch(() => {});
        await auditAsSystem(env.DB, post.account_id, {
          action: "post.published",
          entity_type: "post",
          entity_id: post.id,
          summary: `Auto-published to ${post.platform} (scheduled)`,
          meta: { platform: post.platform, scheduled_at: post.scheduled_at ?? null, external_id: res.externalId ?? null, image_dropped: res.mediaNote ?? null }
        });
        published++;
      } else {
        // Meta refused the token: the connection lapses (admins told) and the
        // post stays scheduled, so the next sweep hands it to a person instead
        // of abandoning it.
        if (res.reconnect && (await lapseMetaConnection(env, post.account_id).catch(() => false))) {
          await releaseDuePost(env.DB, post.id);
          continue;
        }
        await handlePublishFailure(env, post, res.error, res.permanent);
      }
    } catch (e) {
      await handlePublishFailure(env, post, e);
    }
  }
  if (reminderMail.length) await sendEmailBatch(env, reminderMail).catch(() => 0);
  return published;
}
async function handlePublishFailure(env: Env, post, rawError, permanent = false) {
  try {
    await recordAndAnnouncePublishFailure(env, post, rawError, permanent);
  } catch {
  }
}
async function recordAndAnnouncePublishFailure(env: Env, post, rawError, permanent = false) {
  const outcome = await recordPublishFailure(env.DB, post, rawError, Date.now(), permanent);
  if (!outcome.applied) return;
  const meta = {
    platform: post.platform,
    scheduled_at: post.scheduled_at ?? null,
    attempts: outcome.attempts,
    max_attempts: MAX_PUBLISH_ATTEMPTS,
    next_attempt_at: outcome.nextAttemptAt,
    // Sanitised at the single choke point in src/publish/failure.ts. `audit_log` is
    // APPEND-ONLY (migration 0018 triggers), so an unredacted credential reaching this
    // meta could never be removed — which is why the redaction happens before the value
    // exists, not here.
    error: outcome.error
  };
  await auditAsSystem(env.DB, post.account_id, {
    action: outcome.abandoned ? "post.publish_abandoned" : "post.publish_failed",
    entity_type: "post",
    entity_id: post.id,
    summary: outcome.abandoned ? `Gave up publishing to ${post.platform} after ${outcome.attempts} attempts` : `Publish to ${post.platform} failed (attempt ${outcome.attempts} of ${MAX_PUBLISH_ATTEMPTS}) \u2014 retrying`,
    meta
  });
  if (outcome.abandoned) {
    await notifyPublishAbandoned(env, post.account_id, post, {
      attempts: outcome.attempts,
      error: outcome.error
    });
  }
}
function jobsForCron(cron, env: Env) {
  if (cron === "0 8 * * 1") return [
    { name: JOB.weeklyDigest, run: () => runWeeklyDigest(env, env.APP_ORIGIN) },
    { name: JOB.mediaSweep, run: () => runMediaSweep(env) }
  ];
  if (cron === "0 9 * * 0-5") return [
    { name: JOB.approvalDigest, run: () => runApprovalDigest(env, env.APP_ORIGIN) },
    { name: JOB.linkedinExpiry, run: () => runLinkedinExpiryCheck(env, Date.now()) }
  ];
  return [
    { name: JOB.autoPublish, run: () => runScheduledPublish(env) },
    { name: JOB.recurringGenerations, run: () => runDueGenerations(env, Date.now()) },
    { name: JOB.notificationPrune, run: () => pruneNotifications(env.DB, Date.now()) },
    { name: JOB.weeklyDigestDrain, run: () => drainWeeklyDigest(env, env.APP_ORIGIN) },
    { name: JOB.approvalDigestDrain, run: () => drainApprovalDigest(env, env.APP_ORIGIN) },
    { name: JOB.metricsSync, run: () => runMetricsSync(env, Date.now()) },
    { name: JOB.resultsNudge, run: () => runResultsNudge(env, Date.now()) }
  ];
}
/** "How did it do?", once, three days after a post goes out with no numbers. */
export async function runResultsNudge(env: Env, now: number) {
  const due = await listResultsDue(env.DB, now, SYNC_PLATFORMS);
  for (const post of due) {
    const lead = String(post.body ?? "").replace(/\s+/g, " ").trim();
    await notifyResultsDue(env.DB, post, `How did your ${platformName(post.platform)} post do?`,
      (lead.length > 80 ? lead.slice(0, 79) + "\u2026" : lead) + " Add its numbers so your results count it.", now);
    await markResultsNudged(env.DB, post.id, now);
  }
  return due.length;
}
async function runScheduled(event, env: Env, ctx) {
  const cron = event.cron;
  const waitUntil = (p) => {
    try {
      ctx.waitUntil(p);
    } catch {
    }
  };
  for (const job of jobsForCron(cron, env)) {
    await runCronJob(env, job.name, job.run, waitUntil);
  }
}
var index_default = {
  // Wrap app.fetch so an exception the framework itself surfaces (rather than a handler
  // throw, which onError catches) is still captured and answered with a clean 500. Both
  // paths route through captureError, which never throws.
  fetch: async (req, env: Env, ctx) => {
    try {
      return await app.fetch(req, env, ctx);
    } catch (e) {
      let path = "";
      try {
        path = new URL(req.url).pathname;
      } catch {
        path = req.url;
      }
      await captureError(env, {
        source: `fetch ${req.method} ${path}`,
        severity: "error",
        waitUntil: (p) => {
          try {
            ctx.waitUntil(p);
          } catch {
          }
        }
      }, e);
      return new Response(JSON.stringify({ error: "internal error" }), {
        status: 500,
        headers: { "content-type": "application/json" }
      });
    }
  },
  scheduled: async (event, env: Env, ctx) => {
    await runScheduled(event, env, ctx);
  }
};
export {
  index_default as default,
  jobsForCron,
  onAppError,
  runScheduled,
  runScheduledPublish
};
