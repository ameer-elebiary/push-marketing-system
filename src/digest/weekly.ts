import type { Env } from "../types";
import { listAudience } from "../db/audience";
import { resolveActiveBrand } from "../db/brands";
import { listMetrics } from "../db/metrics";
import { listPosts } from "../db/posts";
import { WEEKLY_CYCLE_KEY, runAccountCycleTick } from "./cycle";
import { sendEmail } from "../email/send";
import { audienceByPlatform } from "../measure/audience";
import { summarize, summarizeByPost } from "../measure/roi";
import { PRODUCT_NAME } from "../brand/identity";

// src/digest/weekly.ts
async function buildDigest(env: Env, accountId, accountName) {
  const metrics = await listMetrics(env.DB, accountId);
  const roi = summarize(metrics);
  const posts = await listPosts(env.DB, accountId);
  const byPost = summarizeByPost(metrics).sort((a, b) => b.revenue_cents - a.revenue_cents);
  const topId = byPost[0]?.post_id;
  const topPostRow = topId ? posts.find((p) => p.id === topId) : void 0;
  const topPost = topPostRow && byPost[0] ? { body: topPostRow.body.slice(0, 140), revenueCents: byPost[0].revenue_cents } : null;
  const brand = await resolveActiveBrand(env.DB, accountId);
  const aud = brand ? await listAudience(env.DB, accountId, brand.id) : [];
  const totalFollowers = audienceByPlatform(aud).reduce((a, p) => a + p.followers, 0);
  return {
    accountName,
    revenueCents: roi.revenue_cents,
    spendCents: roi.spend_cents,
    profitCents: roi.profit_cents,
    roiPct: roi.roi_pct,
    totalFollowers,
    topPost
  };
}
function digestEmail(d, appUrl) {
  const money = (c) => "$" + (c / 100).toFixed(2);
  const roi = d.roiPct == null ? "\u2014" : Math.round(d.roiPct) + "%";
  const subject = `Your week on ${PRODUCT_NAME} \u2014 ${money(d.revenueCents)} revenue, ${roi} ROI`;
  const top = d.topPost ? `<p><b>Top post</b> (${money(d.topPost.revenueCents)}): ${escapeHtml2(d.topPost.body)}</p>` : "";
  const html = `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">Your week \u2014 ${escapeHtml2(d.accountName)}</div>
    <div style="padding:20px">
      <p><b>Revenue:</b> ${money(d.revenueCents)} &nbsp; <b>Spend:</b> ${money(d.spendCents)} &nbsp; <b>Profit:</b> ${money(d.profitCents)} &nbsp; <b>ROI:</b> ${roi}</p>
      <p><b>Followers:</b> ${d.totalFollowers.toLocaleString()}</p>
      ${top}
      <p><a href="${appUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open your dashboard</a></p>
    </div>
    <div style="padding:12px 20px;color:#889;font-size:12px">${PRODUCT_NAME} \u2014 a PUSH company.</div>
  </div>`;
  const text = `Your week \u2014 ${d.accountName}. Revenue ${money(d.revenueCents)}, Profit ${money(d.profitCents)}, ROI ${roi}, Followers ${d.totalFollowers}. ${appUrl}`;
  return { subject, html, text };
}
function escapeHtml2(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var WEEKLY_BATCH = 25;
async function weeklyTick(env, appOrigin, open) {
  let emailed = 0;
  const tick = await runAccountCycleTick(env, {
    key: WEEKLY_CYCLE_KEY,
    job: "weekly",
    batch: WEEKLY_BATCH,
    open,
    meta: () => ({ emailed }),
    handle: async (a) => {
      const d = await buildDigest(env, a.accountId, a.name);
      const tpl = digestEmail(d, appOrigin + "/dashboard");
      const res = await sendEmail(env, { to: a.ownerEmail, subject: tpl.subject, html: tpl.html, text: tpl.text });
      if (res.sent) emailed++;
    }
  });
  return {
    processed: tick.processed,
    emailed,
    complete: tick.complete,
    ran: tick.ran,
    carriedOver: tick.carriedOver
  };
}
export async function runWeeklyDigest(env, appOrigin) {
  return await weeklyTick(env, appOrigin, true);
}
export async function drainWeeklyDigest(env, appOrigin) {
  return await weeklyTick(env, appOrigin, false);
}
