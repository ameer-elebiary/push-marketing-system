// src/index.tsx
var app = new Hono2();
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
    waitUntil: /* @__PURE__ */ __name((p) => {
      try {
        c.executionCtx.waitUntil(p);
      } catch {
      }
    }, "waitUntil")
  }, err);
  return c.json({ error: "internal error" }, 500);
}
__name(onAppError, "onAppError");
app.onError(onAppError);
app.use("*", securityHeaders);
app.get("/.well-known/security.txt", (c) => c.text(securityTxt(), 200, { "content-type": "text/plain; charset=utf-8" }));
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
app.get("/api/me", requireAuth, async (c) => {
  const { results } = await c.env.DB.prepare("SELECT email FROM users WHERE id = ?").bind(c.get("userId")).all();
  return c.json({ email: results[0]?.email });
});
app.get("/media/:key{.+}", requireAuth, async (c) => {
  const key = c.req.param("key");
  const accountId = c.get("accountId");
  if (!key || !key.startsWith(accountId + "/")) return c.json({ error: "forbidden" }, 403);
  const obj = await c.env.MEDIA.get(key);
  if (!obj) return c.json({ error: "not found" }, 404);
  return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType ?? "image/jpeg" } });
});
app.get("/wl-logo/:accountId", async (c) => {
  const accountId = c.req.param("accountId");
  const key = await getWhiteLabelLogoKey(c.env.DB, accountId);
  if (!key) return c.json({ error: "not found" }, 404);
  const obj = await c.env.MEDIA.get(key);
  if (!obj) return c.json({ error: "not found" }, 404);
  return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType ?? "image/png" } });
});
app.get("/api/plans", (c) => c.json({ plans: Object.values(PLANS) }));
app.get("/robots.txt", (c) => {
  const origin = new URL(c.req.url).origin;
  return c.text(
    [
      "User-agent: *",
      "Allow: /$",
      "Allow: /pricing",
      "Allow: /legal",
      "Allow: /terms",
      "Allow: /privacy",
      "Allow: /dpa",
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
      "Disallow: /r/",
      "Disallow: /hq",
      `Sitemap: ${origin}/sitemap.xml`
    ].join("\n"),
    200,
    { "content-type": "text/plain; charset=utf-8" }
  );
});
app.get("/sitemap.xml", (c) => {
  const origin = new URL(c.req.url).origin;
  const paths = ["/", "/pricing", "/legal", "/terms", "/privacy", "/dpa"];
  const urls = paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
  return c.text(xml, 200, { "content-type": "application/xml; charset=utf-8" });
});
var IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
var asset = /* @__PURE__ */ __name((bytes, type) => new Response(bytes, { status: 200, headers: { "content-type": type, "cache-control": IMMUTABLE_CACHE } }), "asset");
app.get("/favicon.svg", () => asset(FAVICON_SVG, "image/svg+xml; charset=utf-8"));
app.get("/favicon-32.png", () => asset(FAVICON_32_PNG, "image/png"));
app.get("/favicon.ico", () => asset(FAVICON_32_PNG, "image/png"));
app.get("/icon-180.png", () => asset(ICON_180_PNG, "image/png"));
app.get("/og.png", () => asset(OG_PNG, "image/png"));
app.get("/", (c) => c.html(/* @__PURE__ */ jsxDEV(Landing, {})));
app.get("/pricing", (c) => c.html(/* @__PURE__ */ jsxDEV(Pricing, {})));
app.get("/legal", (c) => c.html(/* @__PURE__ */ jsxDEV(LegalIndex, {})));
app.get("/terms", (c) => c.html(/* @__PURE__ */ jsxDEV(Terms, {})));
app.get("/privacy", (c) => c.html(/* @__PURE__ */ jsxDEV(Privacy, {})));
app.get("/dpa", (c) => c.html(/* @__PURE__ */ jsxDEV(Dpa, {})));
app.get("/app", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(AppShell, {})));
app.get("/dashboard", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Dashboard, {})));
app.get("/calendar", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Calendar, {})));
app.get("/campaigns", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Campaigns, {})));
app.get("/queue", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Queue, {})));
app.get("/notifications", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Notifications, {})));
app.get("/team", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Team, {})));
app.get("/audit", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Audit, {})));
app.get("/research", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Research, {})));
app.get("/settings", requirePage, (c) => c.html(/* @__PURE__ */ jsxDEV(Settings, {})));
app.get("/join", (c) => c.html(/* @__PURE__ */ jsxDEV(Join, {})));
app.get("/login", (c) => c.html(/* @__PURE__ */ jsxDEV(Login, {})));
app.get("/forgot", (c) => c.html(/* @__PURE__ */ jsxDEV(Forgot, {})));
app.get("/reset", (c) => c.html(/* @__PURE__ */ jsxDEV(Reset, {})));
app.get("/r/:token", async (c) => {
  const r = await getReportByToken(c.env.DB, c.req.param("token"));
  if (!r || !r.share_token) return c.html('<!doctype html><meta charset=utf-8><title>Report not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#1B2A44"><h1>Report not found</h1><p style="color:#5b6472">This share link is invalid or has been revoked.</p></body>', 404);
  let data = {};
  try {
    data = JSON.parse(r.content);
  } catch {
  }
  const branding = await getBranding(c.env.DB, r.account_id);
  return c.html(/* @__PURE__ */ jsxDEV(PublicReport, { kind: r.kind, title: r.title, createdAt: r.created_at, data, branding }));
});
app.get("/api/public/dashboard/:token", async (c) => {
  const accountId = await getAccountByDashboardToken(c.env.DB, c.req.param("token"));
  if (!accountId) return c.json({ error: "not found" }, 404);
  return c.json(await buildPublicDashboard(c.env, accountId, Date.now()));
});
app.get("/d/:token", async (c) => {
  const accountId = await getAccountByDashboardToken(c.env.DB, c.req.param("token"));
  if (!accountId) return c.html('<!doctype html><meta charset=utf-8><title>Dashboard not found</title><body style="font-family:system-ui;max-width:520px;margin:80px auto;text-align:center;color:#1B2A44"><h1>Dashboard not found</h1><p style="color:#5b6472">This link is invalid or has been revoked.</p></body>', 404);
  const branding = await getBranding(c.env.DB, accountId);
  return c.html(/* @__PURE__ */ jsxDEV(PublicDashboardPage, { token: c.req.param("token"), branding }));
});
app.get("/api/hq", async (c) => {
  const gate = checkOperator(c);
  if (!gate.ok) return c.json({ error: gate.status === 503 ? "operator dashboard not configured" : "unauthorized" }, gate.status);
  const [marketing, scroll] = await Promise.all([marketingStats(c.env), scrollStats(c.env)]);
  return c.json({ marketing, scroll });
});
app.get("/api/hq/health", async (c) => {
  const gate = checkOperator(c);
  if (!gate.ok) return c.json({ error: gate.status === 503 ? "operator dashboard not configured" : "unauthorized" }, gate.status);
  return c.json(await systemHealth(c.env, Date.now()));
});
app.get("/hq", (c) => {
  const key = c.req.query("key");
  return c.html(/* @__PURE__ */ jsxDEV(HqPage, { hasKey: !!key, keyValue: key ?? "" }));
});
async function runScheduledPublish(env) {
  const due = await listDuePosts(env.DB, Date.now());
  let published = 0;
  for (const post of due) {
    try {
      const conn = await resolveConnection(env, post.account_id, post.platform);
      const res = await publishToChannel(post, conn);
      if (res.ok) {
        await markPublishedById(env.DB, post.id, Date.now());
        await auditAsSystem(env.DB, post.account_id, {
          action: "post.published",
          entity_type: "post",
          entity_id: post.id,
          summary: `Auto-published to ${post.platform} (scheduled)`,
          meta: { platform: post.platform, scheduled_at: post.scheduled_at ?? null, external_id: res.externalId ?? null }
        });
        published++;
      } else {
        await handlePublishFailure(env, post, res.error);
      }
    } catch (e) {
      await handlePublishFailure(env, post, e);
    }
  }
  return published;
}
__name(runScheduledPublish, "runScheduledPublish");
async function handlePublishFailure(env, post, rawError) {
  try {
    await recordAndAnnouncePublishFailure(env, post, rawError);
  } catch {
  }
}
__name(handlePublishFailure, "handlePublishFailure");
async function recordAndAnnouncePublishFailure(env, post, rawError) {
  const outcome = await recordPublishFailure(env.DB, post, rawError, Date.now());
  if (!outcome.applied) return;
  const meta2 = {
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
    meta: meta2
  });
  if (outcome.abandoned) {
    await notifyPublishAbandoned(env, post.account_id, post, {
      attempts: outcome.attempts,
      error: outcome.error
    });
  }
}
__name(recordAndAnnouncePublishFailure, "recordAndAnnouncePublishFailure");
function jobsForCron(cron, env) {
  if (cron === "0 8 * * 1") return [
    { name: JOB.weeklyDigest, run: /* @__PURE__ */ __name(() => runWeeklyDigest(env, env.APP_ORIGIN), "run") },
    { name: JOB.mediaSweep, run: /* @__PURE__ */ __name(() => runMediaSweep(env), "run") }
  ];
  if (cron === "0 9 * * 1-5") return [
    { name: JOB.approvalDigest, run: /* @__PURE__ */ __name(() => runApprovalDigest(env, env.APP_ORIGIN), "run") }
  ];
  return [
    { name: JOB.autoPublish, run: /* @__PURE__ */ __name(() => runScheduledPublish(env), "run") },
    { name: JOB.recurringGenerations, run: /* @__PURE__ */ __name(() => runDueGenerations(env, Date.now()), "run") },
    { name: JOB.notificationPrune, run: /* @__PURE__ */ __name(() => pruneNotifications(env.DB, Date.now()), "run") },
    { name: JOB.weeklyDigestDrain, run: /* @__PURE__ */ __name(() => drainWeeklyDigest(env, env.APP_ORIGIN), "run") },
    { name: JOB.approvalDigestDrain, run: /* @__PURE__ */ __name(() => drainApprovalDigest(env, env.APP_ORIGIN), "run") }
  ];
}
__name(jobsForCron, "jobsForCron");
async function runScheduled(event, env, ctx) {
  const cron = event.cron;
  const waitUntil = /* @__PURE__ */ __name((p) => {
    try {
      ctx.waitUntil(p);
    } catch {
    }
  }, "waitUntil");
  for (const job of jobsForCron(cron, env)) {
    await runCronJob(env, job.name, job.run, waitUntil);
  }
}
__name(runScheduled, "runScheduled");
var index_default = {
  // Wrap app.fetch so an exception the framework itself surfaces (rather than a handler
  // throw, which onError catches) is still captured and answered with a clean 500. Both
  // paths route through captureError, which never throws.
  fetch: /* @__PURE__ */ __name(async (req, env, ctx) => {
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
        waitUntil: /* @__PURE__ */ __name((p) => {
          try {
            ctx.waitUntil(p);
          } catch {
          }
        }, "waitUntil")
      }, e);
      return new Response(JSON.stringify({ error: "internal error" }), {
        status: 500,
        headers: { "content-type": "application/json" }
      });
    }
  }, "fetch"),
  scheduled: /* @__PURE__ */ __name(async (event, env, ctx) => {
    await runScheduled(event, env, ctx);
  }, "scheduled")
};
export {
  index_default as default,
  jobsForCron,
  onAppError,
  runScheduled,
  runScheduledPublish
};
