import type { AppEnv, Env } from "../types";
import { accountMarket, occasionsBetween } from "../brain/occasions";
import { SYNC_PLATFORMS } from "../measure/sync";
import { accountCurrency } from "../measure/currency";
import { Hono } from "hono";
import { generatePosts, generateVariations } from "../ai/generate";
import { altTextFromPrompt } from "../ai/alt-text";
import { makeImageFn } from "../ai/image";
import { imagePrompt } from "../ai/image-prompt";
import { makeModelFn } from "../ai/model";
import { cleanSlide, planCarousel } from "../ai/carousel";
import { repurpose } from "../ai/repurpose";
import { approvalProgress, evaluateCast } from "../approval/policy";
import { requireAuth } from "../auth/middleware";
import { atLeast, requireRole } from "../auth/roles";
import { planLimits } from "../billing/enforce";
import { aiQuota } from "../billing/quota";
import { withinLimit } from "../billing/plans";
import { currentPeriod, getUsage, incrUsage } from "../billing/usage";
import { assembleBrainContext, assembleLearnings } from "../brain/assembler";
import { listMemberEmails } from "../db/accounts";
import { clearApprovals, listApprovals, listApprovalsForPosts, recordApproval } from "../db/approvals";
import { auditAsUser } from "../db/audit-actor";
import { getBrandForAccount, listFacts, resolveActiveBrand } from "../db/brands";
import { assignPostToCampaign, createCampaign, listPendingBudgets } from "../db/campaigns";
import { addComment, deleteComment, getComment, listComments, normalizeCommentBody } from "../db/comments";
import { listCorrections, recordCorrection } from "../db/corrections";
import { CAMPAIGN_BUDGET, listEntityApprovalsFor } from "../db/entity-approvals";
import { deleteMediaKeys } from "../db/media";
import { listMetrics, recordMetric, upsertScrollMetric } from "../db/metrics";
import { todayFor, canReview, deletePost, getPost, holdForApprovals, insertDrafts, listPendingReview, listPosts, markPublished, retryFailedPublish, reviewPost, schedulePost, setImageKey, setStatus, submitForReview, updateBody, setVideoKey, listPostsByIds, duplicatePost, revertToDraft, setCarousel, setBrandedImage, revertBrandedImage } from "../db/posts";
import { clampHeadline, headlineFromBody, MAX_BRANDED_BYTES } from "../brand/kit";
import { getScrollPush, recordScrollPush } from "../db/scroll";
import { getApprovalPolicy, getSettings } from "../db/settings";
import { topPerformers } from "../measure/performers";
import { checkRate, rateLimit, rateLimited } from "../mw/ratelimit";
import { notifyApprovalNeeded, notifyComment, notifyDecision, notifySubmitted, snippet } from "../notify/workflow";
import { notify } from "../db/notifications";
import { handoffOpenUrl, isHandoff, needsHand, publishToChannel } from "../publish/connector";
import { safeHttpUrl } from "../research/url";
import { platformName } from "../email/templates";
import { statusLabel } from "../ui/design";
// A status as people say it, for error messages: "in review", not "pending_review".
const word = (s) => statusLabel(s).toLowerCase();
import { GENERATABLE_PLATFORMS } from "../publish/limits";
import { csvObjects } from "../export/csv";
import { clicksByPost, pruneCodes } from "../publish/tracking";
import { MAX_VIDEO_BYTES } from "../publish/media";
import { bestTimes, spreadTimes } from "../measure/timing";
import { sniffImageType } from "../ai/selfhosted";
import { loadPostMedia } from "../publish/media";
import { preparePost } from "../publish/prepare";
import { checkSchedulable } from "../publish/publishable";
import { ConnectionUnreadableError, resolveConnection } from "../publish/resolve";
import { lapseMetaConnection } from "../notify/meta-expiry";
import { isMp4, makeVideoFn, MOTION_PROMPT, VideoError } from "../ai/video";
import { audioType, hasArabic, MAX_VOICE_BYTES, speak, voiceScript } from "../ai/voice";

/**
 * resolveConnection now throws when a row exists but will not decrypt, so that
 * a rotated key cannot masquerade as "not connected" and stub the publish. In
 * a request handler that is a 409 the operator can act on, not a 500.
 */
async function resolveConnectionOr409(c, accountId, platform) {
  try {
    return { conn: await resolveConnection(c.env, accountId, platform) };
  } catch (e) {
    if (e instanceof ConnectionUnreadableError) {
      return {
        response: c.json(
          { error: e.message, reconnect: platform },
          409
        )
      };
    }
    throw e;
  }
}

// src/routes/studio.ts
var nowMs = () => Date.now();
var WORKFLOW_LIMIT = 600;
var WORKFLOW_WINDOW_SEC = 3600;
var workflowKey = (accountId) => `wf:${accountId}`;
var AI_RATE_LIMIT = 60;
var AI_RATE_WINDOW_SEC = 86400;
var aiRateKey = (accountId) => `ai:${accountId}`;
var workflowLimit = rateLimit({
  limit: WORKFLOW_LIMIT,
  windowSec: WORKFLOW_WINDOW_SEC,
  keyFn: (c) => workflowKey(c.get("accountId"))
});
var MAX_NOTE_CHARS = 1e3;
function normalizeNote(raw2) {
  if (typeof raw2 !== "string") return void 0;
  const trimmed = raw2.trim();
  if (!trimmed) return void 0;
  const points = [...trimmed];
  return points.length > MAX_NOTE_CHARS ? points.slice(0, MAX_NOTE_CHARS).join("") : trimmed;
}
async function readJson(c) {
  const parsed = await c.req.json().catch(() => null);
  return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
}
async function decideOnPost(env: Env, accountId, userId, post, decision, note?, notifyOpts: Record<string, any> = {}) {
  if (post.status === decision) return { outcome: "unchanged" };
  if (!canReview(post.status)) return { outcome: "illegal" };
  const policy = await getApprovalPolicy(env.DB, accountId);
  const casts = await listApprovals(env.DB, accountId, post.id);
  const verdict = evaluateCast({ policy, post, actorUserId: userId, casts, decision });
  if (!verdict.allowed) return { outcome: "blocked", reason: verdict.reason, message: verdict.message };
  if (verdict.decision === "approved" && verdict.effect === "partial") {
    await recordApproval(env.DB, accountId, post.id, userId, "approved", note ?? null);
    const after = await listApprovals(env.DB, accountId, post.id);
    const settled = approvalProgress(after, policy);
    if (settled.complete) {
      const promoted = await reviewPost(env.DB, accountId, post.id, "approved", userId, note);
      if (promoted) {
        const progress3 = {
          recorded: true,
          have: settled.have,
          need: settled.need,
          remaining: 0
        };
        await auditAsUser(env.DB, accountId, userId, {
          action: "post.approved",
          entity_type: "post",
          entity_id: post.id,
          summary: `Approved ${post.platform} post`,
          meta: {
            from: post.status,
            to: "approved",
            ...note ? { note } : {},
            approvals: settled.have,
            required: settled.need,
            raced: true
          }
        });
        await notifyDecision(env, accountId, userId, post, "approved", note, notifyOpts);
        try {
          await addComment(env.DB, accountId, post.id, userId, decisionEntryBody("approved", note), "decision");
        } catch {
        }
        return { outcome: "changed", progress: progress3 };
      }
    }
    await holdForApprovals(env.DB, accountId, post.id);
    const progress2 = {
      recorded: true,
      have: settled.have,
      need: settled.need,
      remaining: settled.remaining
    };
    await auditAsUser(env.DB, accountId, userId, {
      action: "post.approval_cast",
      entity_type: "post",
      entity_id: post.id,
      summary: `Approved ${post.platform} post (${progress2.have} of ${progress2.need}) \u2014 still needs sign-off`,
      meta: { have: progress2.have, need: progress2.need, remaining: progress2.remaining, ...note ? { note } : {} }
    });
    await notifyApprovalNeeded(env, accountId, userId, post, progress2, casts.map((c) => c.user_id));
    try {
      await addComment(env.DB, accountId, post.id, userId, partialEntryBody(progress2.have, progress2.need, note), "decision");
    } catch {
    }
    return { outcome: "partial", progress: progress2 };
  }
  const ok = await reviewPost(env.DB, accountId, post.id, decision, userId, note);
  if (!ok) return { outcome: "illegal" };
  if (decision === "approved") await recordApproval(env.DB, accountId, post.id, userId, "approved", note ?? null);
  else {
    await clearApprovals(env.DB, accountId, post.id);
    await recordApproval(env.DB, accountId, post.id, userId, "rejected", note ?? null);
  }
  const progress = verdict.decision === "approved" ? { recorded: true, have: verdict.have, need: verdict.need, remaining: verdict.remaining } : { recorded: true, have: 0, need: policy.approvals_required, remaining: policy.approvals_required };
  await auditAsUser(env.DB, accountId, userId, {
    action: decision === "approved" ? "post.approved" : "post.rejected",
    entity_type: "post",
    entity_id: post.id,
    summary: `${decision === "approved" ? "Approved" : "Rejected"} ${post.platform} post`,
    meta: {
      from: post.status,
      to: decision,
      ...note ? { note } : {},
      // How many signatures this verdict actually rested on — the question a compliance
      // reader asks first, and one the status alone cannot answer.
      ...decision === "approved" ? { approvals: progress.have, required: progress.need } : {}
    }
  });
  await notifyDecision(env, accountId, userId, post, decision, note, notifyOpts);
  try {
    await addComment(env.DB, accountId, post.id, userId, decisionEntryBody(decision, note), "decision");
  } catch {
  }
  return { outcome: "changed", progress };
}
function decisionEntryBody(decision, note) {
  const verb = decision === "approved" ? "Approved" : "Rejected";
  return note ? `${verb} \u2014 ${note}` : verb;
}
function partialEntryBody(have, need, note) {
  const verb = `Approved (${have} of ${need}) \u2014 awaiting further sign-off`;
  return note ? `${verb} \xB7 ${note}` : verb;
}
export var studioRoutes = new Hono<AppEnv>();
studioRoutes.use("*", requireAuth);
/**
 * Draft posts in the brand's voice, with what it has learned (corrections,
 * approved posts, top performers), and count them against the plan. Shared by
 * the composer and by planning an occasion. Returns a response to send back
 * when it cannot go ahead.
 */
async function draftPosts(c, platform: string, goal: string, count: number): Promise<{ ids: string[]; brand: any } | { refuse: Response }> {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return { refuse: c.json({ error: "no brand \u2014 complete onboarding first" }, 400) };
  const { plan } = await planLimits(c.env, accountId);
  const period = currentPeriod(Date.now());
  const used = await getUsage(c.env.DB, accountId, period);
  if (!withinLimit(used, plan.limits.generationsPerMonth))
    return { refuse: c.json({ error: "monthly generation limit reached \u2014 upgrade your plan", upgrade: true }, 402) };
  const facts = await listFacts(c.env.DB, accountId, brand.id);
  const brandContext = assembleBrainContext(brand.name, facts, brand.language);
  const corrections = await listCorrections(c.env.DB, accountId, brand.id);
  const allPosts = await listPosts(c.env.DB, accountId);
  const approvedBodies = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
  const metrics = await listMetrics(c.env.DB, accountId);
  const performers = topPerformers(metrics, allPosts, brand.id);
  const learnings = assembleLearnings(corrections, approvedBodies, performers);
  const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
  try {
    const bodies = await generatePosts({ brandContext: fullContext, platform, goal, count }, makeModelFn(c.env));
    const ids = await insertDrafts(c.env.DB, accountId, brand.id, platform, goal, bodies);
    await incrUsage(c.env.DB, accountId, period, bodies.length);
    return { ids, brand };
  } catch {
    return { refuse: c.json({ error: "generation failed \u2014 please try again" }, 502) };
  }
}
studioRoutes.post("/generate", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `ai:${c.get("accountId")}` }), async (c) => {
  const { platform, goal, count } = await c.req.json();
  if (!GENERATABLE_PLATFORMS.includes(String(platform))) return c.json({ error: "unsupported platform" }, 400);
  const n = Math.min(Math.max(Number(count) || 3, 1), 10);
  const out = await draftPosts(c, String(platform), goal, n);
  if ("refuse" in out) return out.refuse;
  return c.json({ posts: await listPostsByIds(c.env.DB, c.get("accountId"), out.ids) });
});
// Plan an occasion: a campaign named for it and three drafts for its run-up,
// the day, and a last call. Drafts, not scheduled posts: they go through
// review like any other; the suggested days come back for the team to use.
studioRoutes.post("/occasions/plan", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `ai:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const raw = await c.req.json().catch(() => null);
  const platform = String(raw?.platform ?? "instagram");
  if (!GENERATABLE_PLATFORMS.includes(platform)) return c.json({ error: "unsupported platform" }, 400);
  // Only an occasion mrkd itself lists for this market: the name goes into a campaign and a prompt.
  const now = Date.now();
  const market = await accountMarket(c.env.DB, accountId);
  const occ = occasionsBetween(now - 86400000, now + 366 * 86400000, market).find((o) => o.date === raw?.date && o.name === raw?.name);
  if (!occ) return c.json({ error: "that occasion is not on this account's calendar" }, 400);
  const day = Date.parse(occ.date + "T09:00:00Z");
  const goal = `${occ.idea}. Occasion: ${occ.name} on ${occ.date}${occ.expected ? " (expected date)" : ""}. Write three posts for three moments: 1) a teaser a week before, 2) on the day itself, 3) a warm last call or thank-you two days after.`;
  const out = await draftPosts(c, platform, goal, 3);
  if ("refuse" in out) return out.refuse;
  const campaign = await createCampaign(c.env.DB, accountId, {
    brand_id: out.brand.id, name: `${occ.name} ${occ.date.slice(0, 4)}`, goal: occ.idea,
    starts_at: day - 7 * 86400000, ends_at: day + 2 * 86400000,
  });
  for (const id of out.ids) await assignPostToCampaign(c.env.DB, accountId, id, campaign.id);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "occasion.planned", entity_type: "campaign", entity_id: campaign.id,
    summary: `Planned ${occ.name} (${occ.date}): a campaign and ${out.ids.length} draft${out.ids.length === 1 ? "" : "s"}`,
    meta: { platform, date: occ.date, posts: out.ids },
  });
  const suggested = [day - 7 * 86400000, day, day + 2 * 86400000].slice(0, out.ids.length);
  // In the order written, so each suggested day lines up with its post.
  const rows = await listPostsByIds(c.env.DB, accountId, out.ids);
  const posts = out.ids.map((id) => rows.find((p) => p.id === id)).filter(Boolean);
  return c.json({ campaign: { id: campaign.id, name: campaign.name }, posts, suggested });
});
studioRoutes.post(
  "/posts/:id/variations",
  requireRole("editor"),
  rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `ai:${c.get("accountId")}` }),
  async (c) => {
    const accountId = c.get("accountId");
    const id = c.req.param("id");
    const seed = await getPost(c.env.DB, accountId, id);
    if (!seed) return c.json({ error: "not found" }, 404);
    const { count } = await c.req.json().catch(() => ({}));
    const n = Math.min(Math.max(Number(count) || 3, 1), 10);
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "no brand" }, 400);
    const { plan } = await planLimits(c.env, accountId);
    const period = currentPeriod(Date.now());
    const used = await getUsage(c.env.DB, accountId, period);
    if (!withinLimit(used, plan.limits.generationsPerMonth))
      return c.json({ error: "monthly generation limit reached \u2014 upgrade your plan", upgrade: true }, 402);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts, brand.language);
    const corrections = await listCorrections(c.env.DB, accountId, brand.id);
    const allPosts = await listPosts(c.env.DB, accountId);
    const approvedBodies = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
    const metrics = await listMetrics(c.env.DB, accountId);
    const performers = topPerformers(metrics, allPosts, brand.id);
    const learnings = assembleLearnings(corrections, approvedBodies, performers);
    const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
    try {
      const bodies = await generateVariations(
        { brandContext: fullContext, platform: seed.platform, seedBody: seed.body, count: n },
        makeModelFn(c.env)
      );
      const ids = await insertDrafts(c.env.DB, accountId, brand.id, seed.platform, seed.goal, bodies);
      await incrUsage(c.env.DB, accountId, period, bodies.length);
      const posts = await listPostsByIds(c.env.DB, accountId, ids);
      return c.json({ posts });
    } catch {
      return c.json({ error: "generation failed \u2014 please try again" }, 502);
    }
  }
);
studioRoutes.post(
  "/repurpose",
  requireRole("editor"),
  async (c) => {
    const accountId = c.get("accountId");
    const { source, postId, platforms } = await c.req.json().catch(() => ({}));
      let sourceText;
    if (postId != null && String(postId).length > 0) {
      const post = await getPost(c.env.DB, accountId, String(postId));
      if (!post) return c.json({ error: "not found" }, 404);
      sourceText = post.body;
    } else if (typeof source === "string" && source.trim().length > 0) {
      sourceText = source.trim();
    } else {
      return c.json({ error: "provide a source idea/post or a postId" }, 400);
    }
    if (!Array.isArray(platforms) || platforms.length === 0) return c.json({ error: "select at least one platform" }, 400);
    const valid = [...new Set(platforms.map((p) => String(p)))].filter((p) => GENERATABLE_PLATFORMS.includes(p));
    if (valid.length === 0) return c.json({ error: "no valid platforms" }, 400);
    const brand = await resolveActiveBrand(c.env.DB, accountId);
    if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);
    const { plan } = await planLimits(c.env, accountId);
    const period = currentPeriod(Date.now());
    const used = await getUsage(c.env.DB, accountId, period);
    if (!withinLimit(used, plan.limits.generationsPerMonth))
      return c.json({ error: "monthly generation limit reached \u2014 upgrade your plan", upgrade: true }, 402);
    const rate = await checkRate(c.env.RL, aiRateKey(accountId), AI_RATE_LIMIT, AI_RATE_WINDOW_SEC, valid.length);
    if (!rate.ok) return rateLimited(c, rate.retryAfter);
    const facts = await listFacts(c.env.DB, accountId, brand.id);
    const brandContext = assembleBrainContext(brand.name, facts, brand.language);
    const corrections = await listCorrections(c.env.DB, accountId, brand.id);
    const allPosts = await listPosts(c.env.DB, accountId);
    const approvedBodies = allPosts.filter((p) => p.brand_id === brand.id && p.status === "approved").map((p) => p.body);
    const metrics = await listMetrics(c.env.DB, accountId);
    const performers = topPerformers(metrics, allPosts, brand.id);
    const learnings = assembleLearnings(corrections, approvedBodies, performers);
    const fullContext = learnings ? `${brandContext}

${learnings}` : brandContext;
    const model = makeModelFn(c.env);
    // One platform at a time. If one fails part-way, the drafts already made
    // are kept, counted and returned -- they cost a generation each, and a
    // 502 used to hide them while they sat in the queue unexplained.
    const ids: string[] = [];
    let failed: string | null = null;
    for (const platform of valid) {
      try {
        const body = await repurpose({ brandContext: fullContext, source: sourceText, platform }, model);
        ids.push(...await insertDrafts(c.env.DB, accountId, brand.id, platform, "repurpose", [body]));
      } catch {
        failed = platform;
        break;
      }
    }
    if (ids.length === 0) return c.json({ error: "repurpose failed \u2014 please try again" }, 502);
    await incrUsage(c.env.DB, accountId, period, ids.length);
    const posts = await listPostsByIds(c.env.DB, accountId, ids);
    return c.json(failed ? { posts, partial: true, error: `stopped at ${failed} \u2014 ${ids.length} of ${valid.length} made` } : { posts });
  }
);
// The Today strip: what needs a person now. Review counts only for people
// who can review; the rest is the same for everyone on the account.
studioRoutes.get("/today", requireRole("viewer"), async (c) => {
  const t = await todayFor(c.env.DB, c.get("accountId"), { autoSynced: SYNC_PLATFORMS });
  // Editors see only the hand posts given to them: the rest are not theirs to post.
  if (!atLeast(c.get("role"), "approver")) {
    t.hand = t.hand.filter((p) => p.assignee_id && p.assignee_id === c.get("userId"));
    t.handCount = t.hand.length;
  }
  const snip = (s) => { const x = String(s ?? "").replace(/\s+/g, " ").trim(); return x.length > 70 ? x.slice(0, 69) + "\u2026" : x; };
  return c.json({
    hand: t.hand.map((p) => ({ id: p.id, platform: p.platform, snippet: snip(p.body), due_at: p.scheduled_at, assignee_id: p.assignee_id ?? null })),
    hand_count: t.handCount,
    failed: t.failed.map((p) => ({ id: p.id, platform: p.platform, snippet: snip(p.body) })),
    review: atLeast(c.get("role"), "approver") ? t.review : 0,
    results: atLeast(c.get("role"), "editor") ? t.results : 0,
  });
});
studioRoutes.get("/posts", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const posts = await listPosts(c.env.DB, accountId);
  // A client's latest answer on a review link, shown under the status. It is
  // information only: it never moves the post or counts as an approval.
  const { results } = await c.env.DB.prepare(
    // Only each post's latest row: the table grows with every answer.
    "SELECT post_id, decision, note, name, created_at FROM client_feedback WHERE rowid IN (SELECT MAX(rowid) FROM client_feedback WHERE account_id = ? GROUP BY post_id)"
  ).bind(accountId).all();
  const latest = new Map((results as any[]).map((r) => [r.post_id, { decision: r.decision, note: r.note, name: r.name, created_at: r.created_at }]));
  // Posted by a person or by mrkd: the same rule the handoff and the scheduler
  // use, so the buttons match what will really happen (LinkedIn depends on the
  // sign-in).
  const conns = new Map<string, any>();
  for (const pl of new Set<string>(posts.map((p) => String(p.platform)).filter(isHandoff))) {
    conns.set(pl, await resolveConnection(c.env, accountId, pl).catch(() => null));
  }
  const now = Date.now();
  return c.json({ posts: posts.map((p) => ({ ...p, needs_hand: needsHand(p.platform, conns.get(p.platform) ?? null, now, p), carousel_stale: carouselStale(p), ...(latest.has(p.id) ? { client_feedback: latest.get(p.id) } : {}) })) });
});
studioRoutes.get("/activation", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  const posts = await listPosts(c.env.DB, accountId);
  const hasBrand = !!brand;
  const hasFacts = hasBrand ? (await listFacts(c.env.DB, accountId, brand.id)).length > 0 : false;
  const hasGenerated = posts.length > 0;
  const hasPublished = posts.some((p) => p.status === "published");
  const metrics = await listMetrics(c.env.DB, accountId);
  const hasResults = metrics.length > 0;
  const steps = [
    { key: "brand", label: "Add your brand", done: hasBrand },
    { key: "facts", label: "Teach it your voice", done: hasFacts },
    { key: "generate", label: "Generate posts", done: hasGenerated },
    { key: "publish", label: "Approve & publish one", done: hasPublished },
    { key: "results", label: "Connect your store or record results", done: hasResults }
  ];
  const complete = steps.filter((s) => s.done).length;
  return c.json({ steps, complete, total: steps.length });
});
studioRoutes.post("/posts/:id/submit", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  if (await submitForReview(c.env.DB, accountId, id, userId)) {
    const post2 = await getPost(c.env.DB, accountId, id);
    await auditAsUser(c.env.DB, accountId, userId, {
      action: "post.submitted",
      entity_type: "post",
      entity_id: id,
      summary: `Submitted ${post2?.platform ?? "post"} for review`,
      meta: { to: "pending_review" }
    });
    if (post2) await notifySubmitted(c.env, accountId, userId, post2);
    return c.json({ ok: true });
  }
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  return c.json({ error: `a post that is ${word(post.status)} cannot be submitted` }, 409);
});
studioRoutes.post("/posts/:id/review", requireRole("approver"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { decision, note } = payload;
  if (decision !== "approved" && decision !== "rejected")
    return c.json({ error: 'decision must be "approved" or "rejected"' }, 400);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const clean = normalizeNote(note);
  const result = await decideOnPost(c.env, accountId, userId, post, decision, clean);
  if (result.outcome === "illegal")
    return c.json({ error: `a post that is ${word(post.status)} cannot be reviewed` }, 409);
  if (result.outcome === "blocked")
    return c.json({ error: result.message, reason: result.reason }, 403);
  const after = result.outcome === "partial" ? "pending_review" : decision;
  return c.json({
    ok: true,
    changed: result.outcome === "changed",
    status: result.outcome === "unchanged" ? post.status : after,
    ...result.outcome === "changed" || result.outcome === "partial" ? { approval: result.progress } : {}
  });
});
studioRoutes.post("/posts/:id/comments", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const body = normalizeCommentBody(payload.body);
  if (!body) return c.json({ error: "comment body required" }, 400);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const prior = await listComments(c.env.DB, accountId, id);
  const comment = await addComment(c.env.DB, accountId, id, userId, body);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.commented",
    entity_type: "post",
    entity_id: id,
    summary: `Commented on ${post.platform} post`,
    // META CARRIES NO BODY, ONLY ITS LENGTH. Two reasons, both load-bearing:
    // audit_log is append-only (migration 0018 blocks UPDATE/DELETE at the database)
    // and is deliberately RETAINED past account deletion — so a comment body copied
    // here would become permanent, unerasable free text about a named person's work,
    // outliving both the comment and the account it belonged to. A length answers
    // "was something substantive said?" without keeping the thing said.
    meta: { comment_id: comment.id, length: comment.body.length }
  });
  await notifyComment(c.env, accountId, userId, post, comment.body, prior.map((p) => p.user_id));
  return c.json({ ok: true, comment });
});
studioRoutes.get("/posts/:id/comments", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const rows = await listComments(c.env.DB, accountId, id);
  const emailById = new Map(
    rows.length === 0 ? [] : (await listMemberEmails(c.env.DB, accountId)).map((m) => [m.id, m.email])
  );
  const comments = rows.map((r) => ({
    ...r,
    author_email: r.user_id ? emailById.get(r.user_id) ?? null : null
  }));
  return c.json({ comments });
});
studioRoutes.delete("/comments/:commentId", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const commentId = c.req.param("commentId");
  const comment = await getComment(c.env.DB, accountId, commentId);
  if (!comment) return c.json({ error: "not found" }, 404);
  if (comment.user_id !== userId) {
    if (!atLeast(c.get("role"), "admin")) return c.json({ error: "your role cannot do this" }, 403);
  }
  await deleteComment(c.env.DB, accountId, commentId);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.comment_deleted",
    entity_type: "post",
    entity_id: comment.post_id,
    summary: "Deleted a review comment",
    // Same no-body rule as post.commented above. `kind` and authorship are the
    // load-bearing facts: deleting somebody ELSE's comment, or a decision entry, is
    // what an investigator would actually be looking for.
    meta: { comment_id: comment.id, kind: comment.kind, author_user_id: comment.user_id, own: comment.user_id === userId }
  });
  return c.json({ ok: true });
});
studioRoutes.get("/queue", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const raw2 = (c.req.query("brandId") ?? "").trim();
  const brandId = raw2.length > 0 ? raw2 : void 0;
  const pending = await listPendingReview(c.env.DB, accountId, brandId);
  // The approval policy says whether THIS approval would count; the role says
  // whether this person may approve at all. Both decide the button.
  const canReview = atLeast(c.get("role"), "approver");
  const allPendingBudgets = await listPendingBudgets(c.env.DB, accountId);
  const pendingBudgets = brandId ? allPendingBudgets.filter((cp) => cp.brand_id === brandId) : allPendingBudgets;
  const emailById = new Map(
    pending.length === 0 && pendingBudgets.length === 0 ? [] : (await listMemberEmails(c.env.DB, accountId)).map((m) => [m.id, m.email])
  );
  const policy = await getApprovalPolicy(c.env.DB, accountId);
  const castsByPost = await listApprovalsForPosts(c.env.DB, accountId, pending.map((p) => p.id));
  const me = c.get("userId");
  const now = Date.now();
  const items = pending.map((p) => {
    const casts = castsByPost.get(p.id) ?? [];
    const progress = approvalProgress(casts, policy);
    const verdict = evaluateCast({ policy, post: p, actorUserId: me, casts, decision: "approved" });
    return {
      ...p,
      submitted_by_email: p.submitted_by ? emailById.get(p.submitted_by) ?? null : null,
      waiting_ms: Math.max(0, now - (p.submitted_at ?? p.created_at)),
      approvals: {
        have: progress.have,
        need: progress.need,
        remaining: progress.remaining,
        // Emails, not ids: "who has already signed off" is a question about people, and
        // resolving it SERVER-side from this tenant's own member list is what stops an
        // unknown id from leaking anything. An id with no member resolves to null.
        approvers: progress.approvers.map((id) => emailById.get(id) ?? null).filter((e) => !!e)
      },
      can_approve: canReview && verdict.allowed,
      approve_blocked_reason: !canReview ? "role" : verdict.allowed ? null : verdict.reason
    };
  });
  const budgets = budgetQueueItems(pendingBudgets, await castsForBudgets(c.env.DB, accountId, pendingBudgets), me, policy, emailById);
  return c.json({ items, budgets });
});
function castsForBudgets(db, accountId, pending) {
  return listEntityApprovalsFor(db, accountId, CAMPAIGN_BUDGET, pending.map((cp) => cp.id));
}
function budgetQueueItems(pending, castsByCampaign, me, policy, emailById) {
  const now = Date.now();
  return pending.map((cp) => {
    const casts = castsByCampaign.get(cp.id) ?? [];
    const progress = approvalProgress(casts, policy);
    const verdict = evaluateCast({
      policy,
      post: { submitted_by: cp.budget_submitted_by },
      actorUserId: me,
      casts,
      decision: "approved",
      entity: "budget"
    });
    return {
      id: cp.id,
      name: cp.name,
      brand_id: cp.brand_id,
      // BOTH NUMBERS, ALWAYS. "approve $50,000" is not a decision anybody should make
      // without seeing what it is replacing.
      budget_cents: cp.budget_cents,
      pending_budget_cents: cp.pending_budget_cents,
      submitted_by_email: cp.budget_submitted_by ? emailById.get(cp.budget_submitted_by) ?? null : null,
      waiting_ms: Math.max(0, now - (cp.budget_submitted_at ?? cp.created_at)),
      approvals: {
        have: progress.have,
        need: progress.need,
        remaining: progress.remaining,
        approvers: progress.approvers.map((id) => emailById.get(id) ?? null).filter((e) => !!e)
      },
      can_approve: canReview && verdict.allowed,
      approve_blocked_reason: !canReview ? "role" : verdict.allowed ? null : verdict.reason
    };
  });
}
studioRoutes.patch("/posts/:id", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { body } = payload;
  // "ready" counts as approved everywhere a post is let through to the queue,
  // but editors could set it themselves -- skipping the approver role and a
  // two-approval policy in one PATCH. It now goes through approval like
  // "approved" does, because that is what it means.
  const status = payload.status === "ready" ? "approved" : payload.status;
  const existing = await getPost(c.env.DB, accountId, id);
  if (!existing) return c.json({ error: "not found" }, 404);
  const isDecision = status === "approved" || status === "rejected";
  const willReview = isDecision && existing.status !== "published";
  if (isDecision) {
    if (!atLeast(c.get("role"), "approver")) return c.json({ error: "your role cannot do this" }, 403);
  }
  if (willReview && !canReview(existing.status))
    return c.json({ error: `a post that is ${word(existing.status)} cannot be reviewed` }, 409);
  if (willReview && status === "approved") {
    const policy = await getApprovalPolicy(c.env.DB, accountId);
    const casts = await listApprovals(c.env.DB, accountId, id);
    const verdict = evaluateCast({ policy, post: existing, actorUserId: userId, casts, decision: "approved" });
    if (!verdict.allowed) return c.json({ error: verdict.message, reason: verdict.reason }, 403);
  }
  // A Live post is already out on the channel; changing its text here would make
  // the record disagree with what people saw. Duplicate it to post new words.
  if (typeof body === "string" && body !== existing.body && existing.status === "published")
    return c.json({ error: "this post is live; duplicate it to change the words" }, 409);
  if (typeof body === "string" && body !== existing.body) {
    if (!await updateBody(c.env.DB, accountId, id, body))
      return c.json({ error: "this post is live; duplicate it to change the words" }, 409);
    await recordCorrection(c.env.DB, accountId, existing.brand_id, id, existing.body, body);
    // An approval is of the words that were approved. Changing them on an
    // approved or scheduled post used to leave it approved and queued, and the
    // cron published text nobody had reviewed. Back to draft, votes cleared,
    // off the schedule.
    if (["approved", "ready", "scheduled"].includes(existing.status)) {
      await revertToDraft(c.env.DB, accountId, id);
      await auditAsUser(c.env.DB, accountId, userId, {
        action: "post.unapproved_by_edit",
        entity_type: "post",
        entity_id: id,
        summary: `Edited ${/^[aeiou]/.test(existing.status) ? "an" : "a"} ${existing.status} post; it went back to draft for review`,
        meta: { from: existing.status }
      });
      existing.status = "draft";
    }
  }
  let approval;
  if (typeof status === "string" && ["draft", "approved", "rejected", "ready"].includes(status) && existing.status !== "published") {
    if (willReview) {
      const result = await decideOnPost(c.env, accountId, userId, existing, status);
      if (result.outcome === "blocked") return c.json({ error: result.message, reason: result.reason }, 403);
      if (result.outcome === "partial" || result.outcome === "changed") approval = result.progress;
    } else if (existing.status !== status) {
      await setStatus(c.env.DB, accountId, id, status);
      await auditAsUser(c.env.DB, accountId, userId, {
        action: "post.status_changed",
        entity_type: "post",
        entity_id: id,
        summary: `Status ${existing.status} \u2192 ${status}`,
        meta: { from: existing.status, to: status }
      });
    }
  }
  return c.json({ ok: true, ...approval ? { approval } : {} });
});
function deletionMeta(post) {
  return { platform: post.platform, status: post.status, brand_id: post.brand_id };
}
studioRoutes.delete("/posts/:id", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  // Files stay: a duplicate may share them. The media sweep removes what no post references.
  await deletePost(c.env.DB, accountId, id);
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.deleted",
    entity_type: "post",
    entity_id: id,
    summary: `Deleted ${post.platform} post (${post.status})`,
    meta: deletionMeta(post)
  });
  return c.json({ ok: true });
});
studioRoutes.post("/posts/bulk", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const payload = await readJson(c);
  if (!payload) return c.json({ error: "invalid JSON body" }, 400);
  const { ids, action } = payload;
  if (!Array.isArray(ids) || ids.length === 0) return c.json({ error: "ids required" }, 400);
  if (typeof action !== "string" || !["approve", "reject", "delete"].includes(action))
    return c.json({ error: "bad action" }, 400);
  if (ids.length > 200) return c.json({ error: "too many" }, 400);
  if (action === "approve" || action === "reject") {
    if (!atLeast(c.get("role"), "approver")) return c.json({ error: "your role cannot do this" }, 403);
  }
  const userId = c.get("userId");
  const uniqueIds = [...new Set(ids.map(String))];
  const rate = await checkRate(c.env.RL, workflowKey(accountId), WORKFLOW_LIMIT, WORKFLOW_WINDOW_SEC, uniqueIds.length);
  if (!rate.ok) return rateLimited(c, rate.retryAfter);
  let n = 0;
  let approved = 0, partial = 0, blocked = 0;
  for (const id of uniqueIds) {
    const post = await getPost(c.env.DB, accountId, id);
    if (!post) continue;
    if (post.status === "published") continue;
    if (action === "delete") {
      await deletePost(c.env.DB, accountId, post.id);
      await auditAsUser(c.env.DB, accountId, userId, {
        action: "post.deleted",
        entity_type: "post",
        entity_id: post.id,
        summary: `Deleted ${post.platform} post (${post.status})`,
        meta: { ...deletionMeta(post), bulk: true }
      });
      n++;
      continue;
    }
    const result = await decideOnPost(
      c.env,
      accountId,
      userId,
      post,
      action === "approve" ? "approved" : "rejected",
      void 0,
      { email: false }
    );
    if (result.outcome === "changed") {
      n++;
      if (action === "approve") approved++;
    } else if (result.outcome === "partial") partial++;
    else if (result.outcome === "blocked") blocked++;
  }
  return c.json({ ok: true, affected: n, approved, partial, blocked });
});
var NEVER_SHIPPABLE = ["rejected", "pending_review"];
// A published post re-queued goes out a second time: the cron has no memory
// of having sent it, and Mastodon's idempotency key lasts an hour.
var ALREADY_PUBLISHED = "this post is already published \u2014 duplicate it to post it again";
function terminalRefusal(status, verb) {
  return NEVER_SHIPPABLE.includes(status) ? `a post that is ${word(status)} cannot be ${verb} \u2014 resubmit it for review first` : null;
}
/**
 * Every check that stands between a post and the queue, then the queueing.
 *
 * One function so the single and the batch route cannot drift apart -- the
 * platform allowlist was hand-copied into two routes once and ended up the
 * exact inverse of reality.
 */
type ScheduleOutcome =
  | { ok: true; warnings: string[] }
  | { ok: false; status: 400 | 409; body: { error: string; [k: string]: unknown } };
async function trySchedule(c, post, whenMs, settings, linkBudget?: { left: number }): Promise<ScheduleOutcome> {
  if (post.status === "published") return { ok: false, status: 409, body: { error: ALREADY_PUBLISHED } };
  const refusal = terminalRefusal(post.status, "scheduled");
  if (refusal) return { ok: false, status: 409, body: { error: refusal } };
  // "scheduled" passed approval to get there: moving it keeps that approval (the
  // words have not changed; an edit sends it back to draft). Without it an
  // already scheduled post could not be moved at all.
  if (settings.social_requires_approval && !["approved", "ready", "scheduled"].includes(post.status)) {
    return { ok: false, status: 409, body: { error: "approval required before scheduling" } };
  }
  if (!Number.isFinite(whenMs)) return { ok: false, status: 400, body: { error: "invalid when" } };
  if (whenMs < Date.now() - 6e4) return { ok: false, status: 400, body: { error: "cannot schedule in the past" } };
  // Catch a post that only becomes over-length once campaign tags are added,
  // here rather than on a cron three days from now.
  const fits = await checkSchedulable(c.env, post, fetch, { linkBudget });
  if (!fits.ok) return { ok: false, status: 409, body: { error: fits.error, limit: fits.limit, length: fits.length, connect: fits.blocked ? post.platform : undefined } };
  await schedulePost(c.env.DB, c.get("accountId"), post.id, whenMs);
  await auditAsUser(c.env.DB, c.get("accountId"), c.get("userId"), {
    action: "post.scheduled",
    entity_type: "post",
    entity_id: post.id,
    summary: `Scheduled ${post.platform} post for autonomous publish`,
    meta: { platform: post.platform, from: post.status, scheduled_at: whenMs, warnings: fits.warnings ?? null }
  });
  return { ok: true, warnings: fits.warnings ?? [] };
}
studioRoutes.post("/posts/:id/schedule", requireRole("approver"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const { when } = await c.req.json();
  const post = await getPost(c.env.DB, accountId, c.req.param("id"));
  if (!post) return c.json({ error: "not found" }, 404);
  const out = await trySchedule(c, post, Number(when), await getSettings(c.env.DB, accountId));
  if ("body" in out) return c.json(out.body, out.status);
  return c.json({ ok: true, warnings: out.warnings });
});

/** Ranked posting slots from this account's own results; defaults until there are enough. */
studioRoutes.get("/best-times", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const [posts, metrics] = await Promise.all([listPosts(c.env.DB, accountId), listMetrics(c.env.DB, accountId)]);
  const tz = Number(c.req.query("tz") ?? 0);
  return c.json(bestTimes(posts, metrics, {
    platform: c.req.query("platform") || undefined,
    tzOffsetMin: Number.isFinite(tz) && Math.abs(tz) <= 14 * 60 ? tz : 0,
  }));
});

/**
 * Schedule several posts across a window, on the best slots. Each post goes
 * through the same checks as a single schedule; one that fails is reported
 * and skipped, the rest still go.
 */
var BATCH_MAX = 50;
studioRoutes.post("/schedule-batch", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const { ids, from, to, tz } = await c.req.json().catch(() => ({}));
  if (!Array.isArray(ids) || ids.length === 0) return c.json({ error: "pick at least one post" }, 400);
  if (ids.length > BATCH_MAX) return c.json({ error: `at most ${BATCH_MAX} posts at a time` }, 400);
  // Charged per post, like /posts/bulk. One unit per batch let fifty posts --
  // and their link checks -- go through for the price of one.
  const rate = await checkRate(c.env.RL, workflowKey(accountId), WORKFLOW_LIMIT, WORKFLOW_WINDOW_SEC, ids.length);
  if (!rate.ok) return rateLimited(c, rate.retryAfter);
  const fromMs = Number(from), toMs = Number(to);
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs) || toMs <= fromMs) return c.json({ error: "pick a start and an end date" }, 400);
  if (toMs - fromMs > 92 * 86_400_000) return c.json({ error: "the window can be at most three months" }, 400);
  if (toMs <= Date.now() + 5 * 60_000) return c.json({ error: "that window has already passed \u2014 pick an end date in the future" }, 400);
  const tzMin = Number.isFinite(Number(tz)) && Math.abs(Number(tz)) <= 14 * 60 ? Number(tz) : 0;

  const [all, metrics, settings] = await Promise.all([
    listPosts(c.env.DB, accountId), listMetrics(c.env.DB, accountId), getSettings(c.env.DB, accountId),
  ]);
  const wanted = new Set(ids.map(String));
  const posts = all.filter((p) => wanted.has(p.id));
  const scheduled: { id: string; when: number; warnings: string[] }[] = [];
  const skipped: { id: string; reason: string }[] = [];
  for (const id of wanted) if (!posts.some((p) => p.id === id)) skipped.push({ id, reason: "not found" });

  // Per platform, because a slot that works on LinkedIn says little about Telegram.
  const byPlatform = new Map<string, any[]>();
  for (const p of posts) byPlatform.set(p.platform, [...(byPlatform.get(p.platform) ?? []), p]);
  const earliest = Math.max(fromMs, Date.now() + 5 * 60_000);
  const linkBudget = { left: 10 };
  for (const [platform, group] of byPlatform) {
    const { slots } = bestTimes(all, metrics, { platform, tzOffsetMin: tzMin });
    const times = spreadTimes(group.length, earliest, toMs, slots, { tzOffsetMin: tzMin });
    for (let i = 0; i < group.length; i++) {
      const out = await trySchedule(c, group[i], times[i], settings, linkBudget);
      if ("body" in out) skipped.push({ id: group[i].id, reason: out.body.error });
      else scheduled.push({ id: group[i].id, when: times[i], warnings: out.warnings });
    }
  }
  scheduled.sort((a, b) => a.when - b.when);
  return c.json({ ok: true, scheduled, skipped });
});
studioRoutes.post("/posts/:id/publish", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: ALREADY_PUBLISHED }, 409);
  const refusal = terminalRefusal(post.status, "published");
  if (refusal) return c.json({ error: refusal }, 409);
  const settings = await getSettings(c.env.DB, accountId);
  if (settings.social_requires_approval && !["approved", "ready"].includes(post.status)) {
    return c.json({ error: "approval required before publishing" }, 409);
  }
  const resolved = await resolveConnectionOr409(c, accountId, post.platform);
  if (resolved.response) return resolved.response;
  // No connector sends a carousel: publishing would put out one image, not what was approved.
  if (post.carousel && needsHand(post.platform, resolved.conn, Date.now(), post)) return c.json({ error: "a carousel is posted by hand \u2014 use Post it yourself" }, 409);
  if (post.video_key && needsHand(post.platform, resolved.conn, Date.now(), post)) return c.json({ error: `mrkd cannot send a video to ${platformName(post.platform)} \u2014 use Post it yourself` }, 409);
  const media = await loadPostMedia(c.env, post, post.platform);
  const ready = await preparePost(c.env, post);
  const result = await publishToChannel(ready, resolved.conn, fetch, media, { store: c.env.RL });
  if (!result.ok && result.reconnect) await lapseMetaConnection(c.env, accountId).catch(() => false);
  // A permanent block is the caller's problem to fix (connect the channel), not
  // an upstream failure, so it answers 409 rather than 502.
  if (!result.ok) {
    return result.permanent
      ? c.json({ error: result.error, connect: post.platform }, 409)
      : c.json({ error: "publish failed", detail: result.error }, 502);
  }
  await markPublished(c.env.DB, accountId, id, nowMs(), result.externalId ?? null);
  // A failed attempt with different links would otherwise leave live codes
  // for text that never went out.
  if (c.env.APP_ORIGIN) await pruneCodes(c.env.DB, accountId, id, ready.body, c.env.APP_ORIGIN).catch(() => {});
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.published",
    entity_type: "post",
    entity_id: id,
    summary: `Published to ${post.platform}`,
    meta: { platform: post.platform, from: post.status, external_id: result.externalId ?? null, image_dropped: result.mediaNote ?? null }
  });
  return c.json({ ok: true, externalId: result.externalId, imageNote: result.mediaNote ?? null });
});
// Channels a person posts by hand (Instagram, TikTok, LinkedIn, ...). The same
// gates as publishing, since handing over the final words is the publish.
async function handoffPost(c) {
  const accountId = c.get("accountId");
  const post = await getPost(c.env.DB, accountId, c.req.param("id"));
  if (!post) return { error: c.json({ error: "not found" }, 404) };
  // Approvers post anything; an editor posts what is assigned to them.
  if (!atLeast(c.get("role"), "approver") && post.assignee_id !== c.get("userId")) {
    return { error: c.json({ error: "only an approver, or the person it is assigned to, can post this" }, 403) };
  }
  if (!isHandoff(post.platform) && !needsHand(post.platform, null, Date.now(), post)) return { error: c.json({ error: `mrkd publishes ${platformName(post.platform)} posts itself \u2014 use Publish now` }, 409) };
  // LinkedIn with a live sign-in: mrkd posts it at its time. Handing it over
  // too is how the same post goes out twice.
  const conn = await resolveConnection(c.env, accountId, post.platform).catch(() => null);
  if (!needsHand(post.platform, conn, Date.now(), post)) return { error: c.json({ error: `${platformName(post.platform)} is connected, so mrkd posts this itself \u2014 use Publish now or leave it scheduled` }, 409) };
  if (post.status === "published") return { error: c.json({ error: ALREADY_PUBLISHED }, 409) };
  const refusal = terminalRefusal(post.status, "published");
  if (refusal) return { error: c.json({ error: refusal }, 409) };
  const settings = await getSettings(c.env.DB, accountId);
  // An editor posting their assignment never skips approval, whatever the setting:
  // otherwise assigning a draft would be a way round an approver.
  const mustBeApproved = settings.social_requires_approval || !atLeast(c.get("role"), "approver");
  if (mustBeApproved && !["approved", "ready", "scheduled"].includes(post.status)) {
    return { error: c.json({ error: "approval required before posting" }, 409) };
  }
  return { post };
}
// Who posts a hand-posted post: a member who can at least edit, or nobody
// (then anyone who can approve). Changing it re-arms the reminder only by
// rescheduling; the assignment itself sends nothing.
studioRoutes.put("/posts/:id/assignee", requireRole("approver"), async (c) => {
  const accountId = c.get("accountId");
  const post = await getPost(c.env.DB, accountId, c.req.param("id"));
  if (!post) return c.json({ error: "not found" }, 404);
  if (!isHandoff(post.platform) && !needsHand(post.platform, null, Date.now(), post)) return c.json({ error: "only posts that are posted by hand take an assignee" }, 400);
  if (post.status === "published") return c.json({ error: ALREADY_PUBLISHED }, 409);
  const raw = await c.req.json().catch(() => null);
  const userId = raw?.userId == null || raw.userId === "" ? null : String(raw.userId);
  if (userId) {
    const m = await c.env.DB.prepare("SELECT role FROM memberships WHERE account_id = ? AND user_id = ?").bind(accountId, userId).first();
    if (!m) return c.json({ error: "that person is not on this team" }, 400);
    if (!atLeast(m.role, "editor")) return c.json({ error: "a viewer cannot post; pick an editor or above" }, 400);
  }
  await c.env.DB.prepare("UPDATE posts SET assignee_id = ? WHERE id = ? AND account_id = ?").bind(userId, post.id, accountId).run();
  // Tell the person, unless they picked themselves.
  if (userId && userId !== c.get("userId") && userId !== post.assignee_id) {
    const lead = String(post.body ?? "").replace(/\s+/g, " ").trim();
    const when = post.status === "scheduled" && post.scheduled_at ? ` It is due ${new Date(Number(post.scheduled_at)).toISOString().slice(0, 16).replace("T", " ")} UTC.` : "";
    await notify(c.env.DB, {
      account_id: accountId, user_id: userId, kind: "post.assigned", entity_type: "post", entity_id: post.id,
      title: `You post this on ${platformName(post.platform)}`,
      body: (lead.length > 90 ? lead.slice(0, 89) + "\u2026" : lead) + when,
    });
  }
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.assigned",
    entity_type: "post",
    entity_id: post.id,
    summary: userId ? `Assigned a ${platformName(post.platform)} post to post by hand` : `Unassigned a ${platformName(post.platform)} post`,
    meta: { from: post.assignee_id ?? null, to: userId }
  });
  return c.json({ ok: true, assignee_id: userId });
});
studioRoutes.post("/posts/:id/handoff", requireRole("editor"), async (c) => {
  const got = await handoffPost(c);
  if (got.error) return got.error;
  const post = got.post;
  // The words exactly as they should go out: campaign tags and tracked links in.
  const ready = await preparePost(c.env, post);
  const media = post.video_key ? { kind: "video", url: `/media/${encodeURIComponent(post.video_key)}` }
    : post.image_key ? { kind: "image", url: `/media/${encodeURIComponent(post.image_key)}`, alt: post.image_alt ?? null } : null;
  // Instagram and TikTok captions do not make links clickable: point at the
  // brand's link-in-bio page, or say how to get one.
  let linkNote: string | null = null;
  if ((post.platform === "instagram" || post.platform === "tiktok") && /https?:\/\//.test(ready.body)) {
    const brand = post.brand_id ? await getBrandForAccount(c.env.DB, c.get("accountId"), post.brand_id) : null;
    const origin = (c.env.APP_ORIGIN ?? new URL(c.req.url).origin).replace(/\/$/, "");
    const tracking = !!(await getSettings(c.env.DB, c.get("accountId"))).link_tracking;
    const cant = `Links in ${platformName(post.platform)} captions do not click.`;
    linkNote = !tracking
      ? `${cant} Turn on click tracking and a link-in-bio page in Settings \u2192 Link attribution, so visitors can reach them and mrkd counts the visits.`
      : brand?.bio_slug && brand?.bio_on
      ? `${cant} Your bio page lists this post's links once you mark it posted: ${origin}/b/${brand.bio_slug}`
      : `${cant} Turn on your link-in-bio page in Settings \u2192 Link attribution, so visitors can reach them and mrkd counts the visits.`;
  }
  // The slides, for a person to post as a carousel (Instagram) or a PDF document (LinkedIn).
  const carousel = readCarousel(post)?.slides.map((s) => ({ url: `/media/${encodeURIComponent(s.key)}`, alt: s.title })) ?? null;
  return c.json({ platform: post.platform, name: platformName(post.platform), body: ready.body, media, carousel, openUrl: handoffOpenUrl(post.platform, ready.body), linkNote });
});
studioRoutes.post("/posts/:id/posted", requireRole("editor"), async (c) => {
  const got = await handoffPost(c);
  if (got.error) return got.error;
  const post = got.post, accountId = c.get("accountId");
  const raw = await c.req.json().catch(() => ({}));
  const given = typeof raw?.url === "string" ? raw.url.trim() : "";
  const link = given ? safeHttpUrl(given) : null;
  if (given && !link) return c.json({ error: "that does not look like a link to the post" }, 400);
  if (!(await markPublished(c.env.DB, accountId, post.id, nowMs(), link))) return c.json({ error: ALREADY_PUBLISHED }, 409);
  const ready = await preparePost(c.env, post);
  if (c.env.APP_ORIGIN) await pruneCodes(c.env.DB, accountId, post.id, ready.body, c.env.APP_ORIGIN).catch(() => {});
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.published",
    entity_type: "post",
    entity_id: post.id,
    summary: `Posted to ${platformName(post.platform)} by hand`,
    meta: { platform: post.platform, from: post.status, by_hand: true, url: link }
  });
  return c.json({ ok: true });
});
studioRoutes.post("/posts/:id/retry-publish", requireRole("approver"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status !== "failed")
    return c.json({ error: `only a failed post can be retried \u2014 this one is ${word(post.status)}` }, 409);
  const whenMs = nowMs();
  if (!await retryFailedPublish(c.env.DB, accountId, id, whenMs))
    return c.json({ error: "post is no longer failed" }, 409);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.publish_retried",
    entity_type: "post",
    entity_id: id,
    summary: `Requeued failed ${post.platform} post for autonomous publish`,
    meta: {
      platform: post.platform,
      failed_attempts: post.publish_attempts ?? 0,
      // Already sanitised when it was written (src/publish/failure.ts) — never re-derived
      // from a raw connector string here.
      last_error: post.publish_last_error ?? null,
      failed_at: post.publish_failed_at ?? null,
      scheduled_at: whenMs
    }
  });
  return c.json({ ok: true, scheduled_at: whenMs });
});
// Shares the video route's daily budget: this path renders too, and without
// a limit it was an unmetered way to spend paid renders or tie up the GPU.
studioRoutes.post("/posts/:id/to-scroll", requireRole("editor"), rateLimit({ limit: 20, windowSec: 86400, keyFn: (c) => `vid:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const resolved = await resolveConnectionOr409(c, accountId, "scroll");
  if (resolved.response) return resolved.response;
  const conn = resolved.conn;
  if (!conn) return c.json({ error: "connect Scroll first (Settings \u2192 Channels)", configured: false }, 400);
  // Reuse the post's video when it already has one, rather than paying for
  // (or waiting on) a second render of the same thing.
  let video;
  const stored = post.video_key ? await c.env.MEDIA.get(post.video_key) : null;
  if (stored) {
    video = new Uint8Array(await stored.arrayBuffer());
    // A reel from a browser without H.264 is WebM; Scroll's feed is sent MP4 only.
    if (sniffReel(video) === "video/webm") return c.json({ error: "Scroll takes MP4 video only — remake the reel in Chrome or Edge" }, 400);
  } else {
    const out = await videoFor(c, post);
    if ("error" in out) return c.json({ error: out.error, configured: out.status !== 503 }, out.status);
    if (out.video.byteLength > MAX_VIDEO_BYTES) return c.json({ error: "the generated video is over 40 MB" }, 502);
    video = out.video;
    // Kept with the post, so the next send reuses it rather than rendering again.
    // A fresh name (a duplicate shares video_key), and never on a live post: its record is what went out.
    if (post.status !== "published") {
      const key = `${accountId}/${id}-${Date.now()}.mp4`;
      await c.env.MEDIA.put(key, video, { httpMetadata: { contentType: "video/mp4" } });
      await setVideoKey(c.env.DB, accountId, id, key);
      await unapproveForMedia(c.env, accountId, c.get("userId"), post, "Made a video", "video");
    }
  }
  const form2 = new FormData();
  form2.set("video", new Blob([video], { type: "video/mp4" }), "promo.mp4");
  form2.set("caption", post.body.slice(0, 200));
  form2.set("price", "0");
  form2.set("currency", await accountCurrency(c.env.DB, accountId));
  const productUrl = conn.creds.productUrl ? String(conn.creds.productUrl) : "https://pushholding.com";
  form2.set("product_url", productUrl);
  form2.set("source", "push-marketing-system");
  if (conn.creds.merchantHandle) form2.set("merchant_handle", String(conn.creds.merchantHandle));
  const _ingestUrl = String(conn.creds.ingestUrl);
  const _useBinding = c.env.SCROLL && new URL(_ingestUrl).hostname.endsWith(".workers.dev");
  const res = _useBinding ? await c.env.SCROLL.fetch(_ingestUrl, { method: "POST", headers: { "x-ingest-key": String(conn.creds.ingestKey) }, body: form2 }) : await fetch(_ingestUrl, { method: "POST", headers: { "x-ingest-key": String(conn.creds.ingestKey) }, body: form2 });
  if (!res.ok) return c.json({ error: "scroll rejected the promo", status: res.status }, 502);
  const data = await res.json<{ id?: string | number }>().catch(() => ({}) as { id?: string | number });
  if (data && data.id != null) await recordScrollPush(c.env.DB, accountId, id, String(data.id));
  return c.json({ ok: true, scroll: data });
});
studioRoutes.post("/posts/:id/sync-scroll", requireRole("editor"), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  const push = await getScrollPush(c.env.DB, accountId, id);
  if (!push) return c.json({ error: "this post wasn't sent to Scroll" }, 400);
  const resolved = await resolveConnectionOr409(c, accountId, "scroll");
  if (resolved.response) return resolved.response;
  const conn = resolved.conn;
  if (!conn) return c.json({ error: "connect Scroll first" }, 400);
  const origin = new URL(String(conn.creds.ingestUrl)).origin;
  const _url = `${origin}/api/ingest/economics/${push.scroll_post_id}`;
  let eco;
  try {
    const useBinding = c.env.SCROLL && new URL(_url).hostname.endsWith(".workers.dev");
    const res = useBinding ? await c.env.SCROLL.fetch(_url, { headers: { "x-ingest-key": String(conn.creds.ingestKey) } }) : await fetch(_url, { headers: { "x-ingest-key": String(conn.creds.ingestKey) } });
    if (!res.ok) return c.json({ error: "could not fetch Scroll economics", status: res.status }, 502);
    eco = await res.json();
  } catch {
    return c.json({ error: "could not reach Scroll" }, 502);
  }
  // Results are summed with the store's and hand-entered ones, so they must be
  // in the same currency. Scroll reports in EGP unless it says otherwise.
  const scrollCur = String(eco.currency ?? "EGP").toUpperCase(), cur = await accountCurrency(c.env.DB, accountId);
  if (scrollCur !== cur) return c.json({ error: `Scroll reports in ${scrollCur} and this workspace reports in ${cur}. Change the reporting currency in Settings to count Scroll results.` }, 409);
  await upsertScrollMetric(c.env.DB, accountId, id, {
    revenue_cents: Number(eco.revenue_cents) || 0,
    spend_cents: Number(eco.spend_cents) || 0,
    impressions: Number(eco.impressions) || 0,
    clicks: Number(eco.taps) || 0
  });
  return c.json({ ok: true, synced: { revenue_cents: eco.revenue_cents, spend_cents: eco.spend_cents, roi_pct: eco.roi_pct } });
});
studioRoutes.post("/posts/:id/image", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `img:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to change its image" }, 409);
  const facts = await listFacts(c.env.DB, accountId, post.brand_id);
  const { prompt, scene } = await imagePrompt(post, facts, makeModelFn(c.env));
  let bytes;
  try {
    bytes = await makeImageFn(c.env)(prompt);
  } catch {
    return c.json({ error: "image generation failed \u2014 please try again" }, 502);
  }
  // Stored as what it is. Every image used to be labelled image/jpeg, but
  // Gemini returns PNG, and a mislabelled upload is the kind of thing a
  // platform rejects without saying why.
  const contentType = sniffImageType(bytes) ?? "image/jpeg";
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  // A new name every time (a duplicate shares keys); the sweep removes the old one.
  const key = `${accountId}/${id}-${Date.now()}.${ext}`;
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType } });
  // The scene is the one description of this image the system has, and it is
  // already in hand -- no extra model call to make the image accessible.
  const alt = altTextFromPrompt(scene, post.body);
  await setImageKey(c.env.DB, accountId, id, key, alt);
  const unapprove = await unapproveForMedia(c.env, accountId, c.get("userId"), post, "Made an image", "image");
  return c.json({ ok: true, image_key: key, image_alt: alt, status: unapprove ? "draft" : post.status });
});
/**
 * Turn a post's image into a short video, and keep it with the post.
 *
 * Image-to-video rather than text-to-video: the image is already on-brand and
 * approved-looking, and animating it is what open video models do best on
 * modest hardware. No generator configured is a 503 that says so -- there is
 * no free hosted video model to fall back to, unlike images.
 */
async function videoFor(c, post) {
  const make = makeVideoFn(c.env);
  if (!make) return { error: "video generation is not set up \u2014 the workspace operator needs to add a video provider (self-hosted, Higgsfield or Google Veo)", status: 503 as const };
  if (!post.image_key) return { error: "generate an image for this post first \u2014 the video animates it", status: 400 as const };
  const img = await c.env.MEDIA.get(post.image_key);
  if (!img) return { error: "this post's image is missing \u2014 generate it again", status: 400 as const };
  const video = await make(new Uint8Array(await img.arrayBuffer()), MOTION_PROMPT).catch((e) => {
    if (e instanceof VideoError) return e;
    throw e;
  });
  if (video instanceof VideoError) return { error: video.message, status: (video.permanent ? 422 : 502) as 422 | 502 };
  if (!video) return { error: "video generation failed \u2014 please try again", status: 502 as const };
  return { video };
}
/** Tracked clicks per post, for the queue. Empty until click tracking is on. */
studioRoutes.get("/link-clicks", requireRole("viewer"), async (c) => {
  return c.json({ byPost: await clicksByPost(c.env.DB, c.get("accountId")) });
});
studioRoutes.post("/posts/:id/duplicate", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const id = await duplicatePost(c.env.DB, accountId, c.req.param("id"));
  if (!id) return c.json({ error: "not found" }, 404);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "post.duplicated",
    entity_type: "post",
    entity_id: id,
    summary: "Duplicated a post as a new draft",
    meta: { from: c.req.param("id") }
  });
  const [post] = await listPostsByIds(c.env.DB, accountId, [id]);
  return c.json({ ok: true, post });
});
studioRoutes.post("/posts/:id/video", requireRole("editor"), rateLimit({ limit: 20, windowSec: 86400, keyFn: (c) => `vid:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to make a video" }, 409);
  const out = await videoFor(c, post);
  if ("error" in out) return c.json({ error: out.error }, out.status);
  if (out.video.byteLength > MAX_VIDEO_BYTES) return c.json({ error: "the generated video is over 40 MB \u2014 shorten it on the model side" }, 502);
  // A new name every time (a duplicate shares video_key); the sweep removes the old one.
  const key = `${accountId}/${id}-${Date.now()}.mp4`;
  await c.env.MEDIA.put(key, out.video, { httpMetadata: { contentType: "video/mp4" } });
  await setVideoKey(c.env.DB, accountId, id, key);
  const unapprove = await unapproveForMedia(c.env, accountId, c.get("userId"), post, "Made a video", "video");
  return c.json({ ok: true, video_key: key, status: unapprove ? "draft" : post.status });
});
/**
 * A reel the browser made from the post's image and words (see src/ui/reel.ts).
 * Free: the render happened on the person's machine, so this only stores it.
 * The bytes are trusted for nothing: an MP4 or WebM by its own header, or refused.
 */
/** The request body, or null once it passes `cap` bytes: read as a stream, so a lying Content-Length cannot get more in. */
export async function readCapped(req: Request, cap: number): Promise<Uint8Array | null> {
  if (!req.body) return new Uint8Array(0);
  const reader = req.body.getReader();
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > cap) { await reader.cancel().catch(() => {}); return null; }
    parts.push(value);
  }
  const out = new Uint8Array(n);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.byteLength; }
  return out;
}
export function sniffReel(bytes: Uint8Array): "video/mp4" | "video/webm" | null {
  if (isMp4(bytes)) return "video/mp4";
  // EBML magic: every WebM (and Matroska) file starts with it.
  if (bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return "video/webm";
  return null;
}
studioRoutes.post("/posts/:id/reel", requireRole("editor"), rateLimit({ limit: 40, windowSec: 86400, keyFn: (c) => `reel:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  // Refused before the body is read, like an import: an unbounded upload is memory taken from everyone.
  if (Number(c.req.header("content-length") ?? 0) > MAX_VIDEO_BYTES) return c.json({ error: "the reel is over 40 MB — make it shorter" }, 413);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  // Live is what people saw: a new video would make the record disagree with it.
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to make a reel" }, 409);
  const bytes = await readCapped(c.req.raw, MAX_VIDEO_BYTES);
  if (!bytes) return c.json({ error: "the reel is over 40 MB — make it shorter" }, 413);
  const type = sniffReel(bytes);
  if (!type) return c.json({ error: "that is not an MP4 or WebM video" }, 415);
  // A new name every time: a duplicated post shares this post's video_key, and
  // writing over it would change the copy's video too. The media sweep removes
  // the old file once no post points at it.
  const key = `${accountId}/${id}-${Date.now()}.${type === "video/mp4" ? "mp4" : "webm"}`;
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: type } });
  await setVideoKey(c.env.DB, accountId, id, key);
  const userId = c.get("userId");
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.reel_made",
    entity_type: "post",
    entity_id: id,
    summary: "Reel made in browser",
    meta: { bytes: bytes.byteLength, type }
  });
  const unapprove = await unapproveForMedia(c.env, accountId, userId, post, "Made a reel", "reel");
  return c.json({ ok: true, video_key: key, type, status: unapprove ? "draft" : post.status });
});
/**
 * Spoken narration for the reel maker (src/ai/voice.ts): the reel's caption
 * lines, or the post, as WAV (or MP3). The browser muxes it into the reel; nothing is
 * stored here. One AI generation each. English only, for now.
 */
studioRoutes.post("/posts/:id/voice", requireRole("editor"), rateLimit({ limit: 40, windowSec: 86400, keyFn: (c) => `voice:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  if (Number(c.req.header("content-length") ?? 0) > 16384) return c.json({ error: "too much text for a voice-over" }, 413);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to make a reel" }, 409);
  const raw = await readCapped(c.req.raw, 16384);
  if (!raw) return c.json({ error: "too much text for a voice-over" }, 413);
  let given = "";
  try { given = String(JSON.parse(new TextDecoder().decode(raw) || "{}")?.text ?? ""); } catch { return c.json({ error: "send { text }" }, 400); }
  const script = voiceScript(given) || voiceScript(post.body);
  if (hasArabic(post.body) || hasArabic(script)) return c.json({ error: "Voice-over is English-only for now", english_only: true }, 422);
  if (!script) return c.json({ error: "nothing to say: add a caption line" }, 400);
  const { plan } = await planLimits(c.env, accountId);
  const period = currentPeriod(Date.now());
  if (!withinLimit(await getUsage(c.env.DB, accountId, period), plan.limits.generationsPerMonth))
    return c.json({ error: "monthly generation limit reached — upgrade your plan", upgrade: true }, 402);
  let audio: Uint8Array;
  try {
    audio = await speak(c.env.AI, script);
  } catch {
    return c.json({ error: "voice-over failed — please try again" }, 502);
  }
  const type = audioType(audio);
  if (!type || audio.byteLength > MAX_VOICE_BYTES) return c.json({ error: "voice-over failed — please try again" }, 502);
  await incrUsage(c.env.DB, accountId, period, 1);
  return new Response(audio, { headers: { "content-type": type, "x-content-type-options": "nosniff", "cache-control": "no-store" } });
});
/**
 * Carousel slides from a post (src/ui/carousel.ts draws them). Writing the words
 * is a model call, so it counts as one generation and shares the AI budget; the
 * drawing and the PDF happen in the browser and cost nothing.
 */
studioRoutes.post("/posts/:id/carousel/plan", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `ai:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const post = await getPost(c.env.DB, accountId, c.req.param("id"));
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to make a carousel" }, 409);
  if (!isHandoff(post.platform)) return c.json({ error: `mrkd posts ${platformName(post.platform)} itself and cannot send a carousel there \u2014 carousels are for Instagram, LinkedIn, Facebook and other hand-post channels` }, 409);
  // The post's own brand: its LANGUAGE rule is the dialect the slides are written in.
  const brand = (post.brand_id ? await getBrandForAccount(c.env.DB, accountId, post.brand_id) : null) ?? await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand — complete onboarding first" }, 400);
  const { plan } = await planLimits(c.env, accountId);
  const period = currentPeriod(Date.now());
  if (!withinLimit(await getUsage(c.env.DB, accountId, period), plan.limits.generationsPerMonth))
    return c.json({ error: "monthly generation limit reached — upgrade your plan", upgrade: true }, 402);
  const facts = await listFacts(c.env.DB, accountId, brand.id);
  try {
    const slides = await planCarousel({ brandContext: assembleBrainContext(brand.name, facts, brand.language), platform: post.platform, body: post.body }, makeModelFn(c.env));
    await incrUsage(c.env.DB, accountId, period, 1);
    return c.json({ slides });
  } catch {
    return c.json({ error: "could not write the slides — please try again" }, 502);
  }
});
const CAROUSEL_STYLES = ["cobalt", "light", "dark"];
const MAX_SLIDE_BYTES = 1.5 * 1024 * 1024; // a 1080x1350 JPEG slide is ~300-600 KB
const MAX_SLIDES = 10; // Instagram's carousel limit
const MAX_CAROUSEL_BYTES = MAX_SLIDES * MAX_SLIDE_BYTES + 64 * 1024;
/**
 * The slides the browser drew, as one multipart form: `style`, `slides` (JSON
 * [{title, body}]) and a JPEG per slide as slide0..slideN. Trusted for nothing:
 * each file must be a JPEG by its own bytes (Instagram and the PDF both need
 * JPEG), and the words are clamped as if a model had written them.
 */
studioRoutes.post("/posts/:id/carousel", requireRole("editor"), rateLimit({ limit: 40, windowSec: 86400, keyFn: (c) => `carousel:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const tooBig = () => c.json({ error: `the slides are over ${Math.round(MAX_CAROUSEL_BYTES / 1048576)} MB together` }, 413);
  if (Number(c.req.header("content-length") ?? 0) > MAX_CAROUSEL_BYTES) return tooBig();
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to make a carousel" }, 409);
  if (!isHandoff(post.platform)) return c.json({ error: `mrkd posts ${platformName(post.platform)} itself and cannot send a carousel there \u2014 carousels are for Instagram, LinkedIn, Facebook and other hand-post channels` }, 409);
  const raw = await readCapped(c.req.raw, MAX_CAROUSEL_BYTES);
  if (!raw) return tooBig();
  const form = await new Request("https://form.invalid/", { method: "POST", headers: { "content-type": c.req.header("content-type") ?? "" }, body: raw }).formData().catch(() => null);
  if (!form) return c.json({ error: "send the slides as a form" }, 400);
  let words: any;
  try { words = JSON.parse(String(form.get("slides") ?? "")); } catch { words = null; }
  if (!Array.isArray(words) || words.length < 2 || words.length > MAX_SLIDES) return c.json({ error: `a carousel is 2 to ${MAX_SLIDES} slides` }, 400);
  const slides = words.map(cleanSlide);
  if (slides.some((s) => !s.title)) return c.json({ error: "every slide needs a heading" }, 400);
  const files: Uint8Array[] = [];
  for (let i = 0; i < slides.length; i++) {
    const f = form.get(`slide${i}`);
    if (!f || typeof f === "string") return c.json({ error: `slide ${i + 1} has no image` }, 400);
    if (f.size > MAX_SLIDE_BYTES) return c.json({ error: `slide ${i + 1} is over ${MAX_SLIDE_BYTES / 1048576} MB` }, 413);
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (sniffImageType(bytes) !== "image/jpeg") return c.json({ error: `slide ${i + 1} is not a JPEG` }, 415);
    files.push(bytes);
  }
  const style = CAROUSEL_STYLES.includes(String(form.get("style"))) ? String(form.get("style")) : CAROUSEL_STYLES[0];
  // New names every time, as with a reel: a duplicate shares these keys, and the
  // media sweep removes the old files once no post's carousel lists them.
  const stamp = Date.now();
  const keys = files.map((_, i) => `${accountId}/${id}-c${stamp}-${i + 1}.jpg`);
  for (let i = 0; i < files.length; i++) await c.env.MEDIA.put(keys[i], files[i], { httpMetadata: { contentType: "image/jpeg" } });
  const carousel = { style, slides: slides.map((s, i) => ({ ...s, key: keys[i] })), at: stamp, fp: carouselFingerprint(post) };
  if (!(await setCarousel(c.env.DB, accountId, id, JSON.stringify(carousel)))) {
    // Published between the read and the write: what went out stays the record.
    await deleteMediaKeys(c.env.MEDIA, accountId, keys).catch(() => {});
    return c.json({ error: "this post is live; duplicate it to make a carousel" }, 409);
  }
  const userId = c.get("userId");
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.carousel_made",
    entity_type: "post",
    entity_id: id,
    summary: `Carousel of ${slides.length} slides made in browser`,
    meta: { slides: slides.length, style, bytes: files.reduce((n, f) => n + f.byteLength, 0) }
  });
  const unapprove = await unapproveForMedia(c.env, accountId, userId, post, "Made a carousel", "carousel");
  return c.json({ ok: true, carousel, status: unapprove ? "draft" : post.status });
});
/** A post's carousel as stored, or null when it has none or the JSON is unusable. */
export function readCarousel(post): { style: string; slides: { title: string; body: string; key: string }[]; fp?: string } | null {
  try {
    const c = post?.carousel ? JSON.parse(post.carousel) : null;
    return c && Array.isArray(c.slides) && c.slides.length ? c : null;
  } catch {
    return null;
  }
}
/**
 * What a carousel was made from: the post's words and the picture it draws on
 * (the plain one, as src/ui/carousel.ts does). FNV-1a: a change check, not security.
 */
export function carouselFingerprint(post): string {
  const s = `${post?.body ?? ""}\n${post?.image_plain_key || post?.image_key || ""}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, "0");
}
/** The words or image changed after the slides were saved. Carousels from before the fingerprint never say so. */
export function carouselStale(post): boolean {
  const fp = readCarousel(post)?.fp;
  return !!fp && fp !== carouselFingerprint(post);
}
/** An approval is of what was approved, media included -- same rule as an edit to the words. */
async function unapproveForMedia(env: Env, accountId, userId, post, what: string, reason: string) {
  if (!["approved", "ready", "scheduled"].includes(post.status)) return false;
  await revertToDraft(env.DB, accountId, post.id);
  await auditAsUser(env.DB, accountId, userId, {
    action: "post.unapproved_by_edit",
    entity_type: "post",
    entity_id: post.id,
    summary: `${what} for ${/^[aeiou]/.test(post.status) ? "an" : "a"} ${post.status} post; it went back to draft for review`,
    meta: { from: post.status, reason }
  });
  return true;
}
/**
 * A 3-8 word hook for a branded image, in the post's language. Without a
 * model, or when it answers in the wrong script, the post's first sentence.
 */
studioRoutes.post("/posts/:id/headline", requireRole("editor"), rateLimit({ limit: 200, windowSec: 86400, keyFn: (c) => `hl:${c.get("accountId")}` }), aiQuota, async (c) => {
  const post = await getPost(c.env.DB, c.get("accountId"), c.req.param("id"));
  if (!post) return c.json({ error: "not found" }, 404);
  const arabic = (s) => /[؀-ۿ]/.test(s);
  let headline = "";
  try {
    headline = clampHeadline(await makeModelFn(c.env)(
      "You write the headline printed on a social media image. Reply with the headline only: 3 to 8 words, no hashtags, no emoji, no quotes. Write it in the same language as the post; Arabic stays Arabic.",
      `Post:\n${String(post.body ?? "").slice(0, 1200)}`
    ));
  } catch {
    // ponytail: falls through to the post's own words; a plain hook beats an error.
  }
  const ai = !!headline && arabic(headline) === arabic(String(post.body ?? ""));
  return c.json({ headline: ai ? headline : headlineFromBody(post.body), ai });
});
/**
 * A branded image the browser drew (src/ui/branded.ts): the post's plain AI
 * image with a headline, logo and brand colours. It becomes the post's image;
 * the plain one is kept in image_plain_key to go back to. Bytes are sniffed.
 */
studioRoutes.post("/posts/:id/branded-image", requireRole("editor"), rateLimit({ limit: 60, windowSec: 86400, keyFn: (c) => `brimg:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  if (Number(c.req.header("content-length") ?? 0) > MAX_BRANDED_BYTES) return c.json({ error: "the image is over 8 MB" }, 413);
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to change its image" }, 409);
  if (!post.image_key) return c.json({ error: "make an image first — the branded image is drawn on it" }, 400);
  const bytes = await readCapped(c.req.raw, MAX_BRANDED_BYTES);
  if (!bytes) return c.json({ error: "the image is over 8 MB" }, 413);
  const type = sniffImageType(bytes);
  if (!type) return c.json({ error: "that is not a PNG, JPEG or WebP image" }, 415);
  // A new name every time (a duplicate shares keys); the sweep removes the old one.
  const key = `${accountId}/${id}-b${Date.now()}.${type === "image/png" ? "png" : type === "image/webp" ? "webp" : "jpg"}`;
  const plain = post.image_plain_key ?? post.image_key;
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: type } });
  if (!(await setBrandedImage(c.env.DB, accountId, id, key, plain))) return c.json({ error: "this post is live; duplicate it to change its image" }, 409);
  const userId = c.get("userId");
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.branded_image",
    entity_type: "post",
    entity_id: id,
    summary: "Branded image made in browser",
    meta: { bytes: bytes.byteLength, type }
  });
  const unapprove = await unapproveForMedia(c.env, accountId, userId, post, "Made a branded image", "branded_image");
  return c.json({ ok: true, image_key: key, image_plain_key: plain, status: unapprove ? "draft" : post.status });
});
/** Back to the plain AI image. The branded file stays until the sweep finds nothing pointing at it. */
studioRoutes.delete("/posts/:id/branded-image", requireRole("editor"), workflowLimit, async (c) => {
  const accountId = c.get("accountId");
  const id = c.req.param("id");
  const post = await getPost(c.env.DB, accountId, id);
  if (!post) return c.json({ error: "not found" }, 404);
  if (post.status === "published") return c.json({ error: "this post is live; duplicate it to change its image" }, 409);
  if (!post.image_plain_key) return c.json({ error: "this post already has its plain image" }, 409);
  if (!(await revertBrandedImage(c.env.DB, accountId, id))) return c.json({ error: "this post already has its plain image" }, 409);
  const userId = c.get("userId");
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "post.branded_image_removed",
    entity_type: "post",
    entity_id: id,
    summary: "Went back to the plain image",
    meta: { from: post.image_key, to: post.image_plain_key }
  });
  const unapprove = await unapproveForMedia(c.env, accountId, userId, post, "Went back to the plain image", "branded_image");
  return c.json({ ok: true, image_key: post.image_plain_key, status: unapprove ? "draft" : post.status });
});
// Dates this account's market plans around, for the calendar: a year ahead.
studioRoutes.get("/occasions", requireRole("viewer"), async (c) => {
  const now = Date.now();
  const market = await accountMarket(c.env.DB, c.get("accountId"));
  return c.json({ market, occasions: occasionsBetween(now - 31 * 86400000, now + 366 * 86400000, market) });
});
studioRoutes.get("/calendar", requireRole("viewer"), async (c) => {
  const posts = await listPosts(c.env.DB, c.get("accountId"));
  // Which channels a person posts by hand for this account: LinkedIn,
  // Facebook and Instagram only when not connected, the rest always.
  const conns = new Map<string, any>();
  for (const p of ["linkedin", "facebook", "instagram"]) conns.set(p, await resolveConnection(c.env, c.get("accountId"), p).catch(() => null));
  const byHand = (post) => needsHand(post.platform, conns.get(post.platform) ?? null, Date.now(), post);
  const items = posts.filter((p) => p.scheduled_at != null || p.published_at != null).map((p) => ({
    id: p.id,
    when: p.published_at ?? p.scheduled_at,
    // published date wins if present
    status: p.status,
    platform: p.platform,
    snippet: (p.body ?? "").slice(0, 60),
    // Only the COUNT, so the grid can mark a post that is mid-backoff — still
    // `scheduled`, but already failing — instead of painting it as healthy. The error
    // text, the attempt budget and the Retry control stay on the studio row; widening
    // this payload to carry them would put a third-party error string on a surface
    // that has no room to show it.
    publish_attempts: p.publish_attempts ?? 0,
    hand: byHand(p)
  }));
  return c.json({ items });
});
/**
 * The inverse of /export: a CSV with platform, body and optionally goal.
 * Everything lands as a draft -- an import is not a way around approval --
 * and a row that cannot be used is reported by number, not silently dropped.
 */
var IMPORT_MAX_ROWS = 500;
var IMPORT_MAX_BODY = 10000;
var IMPORT_MAX_BYTES = 1024 * 1024;
studioRoutes.post("/import", requireRole("editor"), rateLimit({ limit: 20, windowSec: 3600, keyFn: (c) => `import:${c.get("accountId")}` }), async (c) => {
  const accountId = c.get("accountId");
  // Refused before the body is read: D1 is shared by every tenant, and an
  // unbounded file is memory and rows taken from all of them.
  if (Number(c.req.header("content-length") ?? 0) > IMPORT_MAX_BYTES) return c.json({ error: "file is over 1 MB \u2014 split it" }, 413);
  const ct = c.req.header("content-type") ?? "";
  const csv = ct.includes("application/json") ? String((await c.req.json().catch(() => ({}))).csv ?? "") : await c.req.text();
  if (csv.length > IMPORT_MAX_BYTES) return c.json({ error: "file is over 1 MB \u2014 split it" }, 413);
  if (!csv.trim()) return c.json({ error: "empty file" }, 400);
  const rows = csvObjects(csv, IMPORT_MAX_ROWS + 1);
  if (rows.length === 0) return c.json({ error: "no rows under the header \u2014 expected columns: platform, body, goal" }, 400);
  if (rows.length > IMPORT_MAX_ROWS) return c.json({ error: `too many rows: ${rows.length}; the limit is ${IMPORT_MAX_ROWS} per file` }, 400);
  const brand = await resolveActiveBrand(c.env.DB, accountId);
  if (!brand) return c.json({ error: "no brand \u2014 complete onboarding first" }, 400);

  const skipped: { row: number; reason: string }[] = [];
  const groups = new Map<string, { platform: string; goal: string; bodies: string[] }>();
  rows.forEach((r, i) => {
    const row = i + 2; // 1-based, after the header
    const platform = (r.platform ?? "").toLowerCase();
    // Undo the export's formula guard, so a round trip returns what went out.
    const body = (r.body ?? "").replace(/^'(?=[=+\-@\t\r])/, "");
    if (!GENERATABLE_PLATFORMS.includes(platform)) return skipped.push({ row, reason: `unknown platform "${r.platform ?? ""}"` });
    if (!body) return skipped.push({ row, reason: "empty body" });
    if (body.length > IMPORT_MAX_BODY) return skipped.push({ row, reason: `body is ${body.length} characters; the limit is ${IMPORT_MAX_BODY}` });
    const goal = (r.goal ?? "").slice(0, 200) || "imported";
    const key = `${platform}\u0000${goal}`;
    if (!groups.has(key)) groups.set(key, { platform, goal, bodies: [] });
    groups.get(key)!.bodies.push(body);
  });
  let imported = 0;
  for (const g of groups.values()) {
    await insertDrafts(c.env.DB, accountId, brand.id, g.platform, g.goal, g.bodies, "draft");
    imported += g.bodies.length;
  }
  if (imported > 0) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "posts.imported",
      entity_type: "brand",
      entity_id: brand.id,
      summary: `Imported ${imported} post${imported === 1 ? "" : "s"} from CSV as drafts`,
      meta: { imported, skipped: skipped.length }
    });
  }
  return c.json({ ok: true, imported, skipped });
});
studioRoutes.get("/export", requireRole("viewer"), async (c) => {
  const posts = (await listPosts(c.env.DB, c.get("accountId"))).filter((p) => p.status === "approved" || p.status === "ready");
  const esc = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = ["platform,goal,status,body", ...posts.map((p) => [p.platform, p.goal, p.status, p.body].map(esc).join(","))];
  return new Response(rows.join("\n"), {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="posts.csv"' }
  });
});
