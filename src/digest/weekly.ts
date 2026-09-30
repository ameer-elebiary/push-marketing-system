import type { Env } from "../types";
import { accountCurrency, formatMoney } from "../measure/currency";
import { listAudience } from "../db/audience";
import { resolveActiveBrand } from "../db/brands";
import { listMetrics } from "../db/metrics";
import { listPosts, todayFor } from "../db/posts";
import { SYNC_PLATFORMS } from "../measure/sync";
import { OCCASION_LOOKAHEAD_DAYS, accountMarket, occasionsBetween } from "../brain/occasions";
import { WEEKLY_CYCLE_KEY, runAccountCycleTick } from "./cycle";
import { sendEmail } from "../email/send";
import { audienceByPlatform } from "../measure/audience";
import { summarize, summarizeByPost } from "../measure/roi";
import { PRODUCT_NAME } from "../brand/identity";
import { emailButton, emailFrame, emailTitle, escapeHtml } from "../email/templates";
import { getNotifyPrefs } from "../db/notifications";
import { unsubscribeHeaders, unsubscribeUrl } from "../notify/unsubscribe";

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
  // What is waiting on the team, so the owner hears it before it goes stale.
  const waiting = await todayFor(env.DB, accountId, { autoSynced: SYNC_PLATFORMS });
  const currency = await accountCurrency(env.DB, accountId);
  // The next occasion within the lookahead, so the owner plans for it this week.
  const now = Date.now();
  const occ = occasionsBetween(now, now + OCCASION_LOOKAHEAD_DAYS * 86400000, await accountMarket(env.DB, accountId))[0] ?? null;
  return {
    nextOccasion: occ ? { name: occ.name, date: occ.date, expected: !!occ.expected, days: Math.max(0, Math.round((Date.parse(occ.date + "T00:00:00Z") - now) / 86400000)) } : null,
    handCount: waiting.handCount,
    resultsCount: waiting.results,
    accountName,
    currency,
    // Revenue the store reported itself (sales webhook rows), not typed in.
    storeRevenueCents: metrics.reduce((a, m) => a + (String(m.id ?? "").startsWith("so:") ? Number(m.revenue_cents) || 0 : 0), 0),
    revenueCents: roi.revenue_cents,
    spendCents: roi.spend_cents,
    profitCents: roi.profit_cents,
    roiPct: roi.roi_pct,
    totalFollowers,
    topPost
  };
}
function digestEmail(d, appUrl, unsubUrl = null) {
  // Whole dollars with separators, cents only under $100: the app's own format.
  const money = (c) => formatMoney(c, d.currency);
  const roi = d.roiPct == null ? "\u2014" : Math.round(d.roiPct).toLocaleString("en-US") + "%";
  const subject = `Your week on ${PRODUCT_NAME}: ${money(d.revenueCents)} earned, ${roi} return`;
  const cell = (k, v, color = "#0B0D12") => `<td style="padding:10px 12px;background:#F4F5F7;border-radius:10px"><div style="font-size:12.5px;color:#636B7A;font-weight:600">${k}</div><div style="font-size:20px;font-weight:700;color:${color}">${v}</div></td>`;
  const top = d.topPost ? `<p style="margin:18px 0 6px;font-weight:600;color:#0B0D12">Top post, ${money(d.topPost.revenueCents)}</p><p style="margin:0;background:#F4F5F7;border-radius:10px;padding:12px 14px">${escapeHtml(d.topPost.body)}</p>` : "";
  const html = emailFrame(`
    ${emailTitle(`Your posts made ${money(d.revenueCents)} this week.`)}
    <table role="presentation" cellspacing="6" cellpadding="0" style="width:100%;margin:0 -6px"><tr>
      ${cell("Spend", money(d.spendCents))}${cell("Profit", money(d.profitCents), d.profitCents < 0 ? "#C8102E" : "#0B0D12")}${cell("Return", roi, "#0057B8")}
    </tr></table>
    ${d.storeRevenueCents > 0 ? `<p style="margin:14px 0 0">${money(d.storeRevenueCents)} of it came from orders your store reported, matched to the posts that brought the buyers.</p>` : ""}
    <p style="margin:14px 0 0">Followers across your channels: <b style="color:#0B0D12">${d.totalFollowers.toLocaleString("en-US")}</b></p>
    ${top}
    ${d.handCount || d.resultsCount ? `<p style="margin:18px 0 0;color:#9C5000">${[
      d.handCount ? `${d.handCount} ${d.handCount === 1 ? "post is" : "posts are"} due and still to be posted by hand.` : "",
      d.resultsCount ? `${d.resultsCount} published ${d.resultsCount === 1 ? "post has" : "posts have"} no results yet, so this week's figures leave them out.` : "",
    ].filter(Boolean).join(" ")}</p>` : ""}
    ${d.nextOccasion ? `<p style="margin:14px 0 0">Coming up: <b style="color:#0B0D12">${escapeHtml(d.nextOccasion.name)}</b> ${d.nextOccasion.days <= 1 ? "this week" : `in ${d.nextOccasion.days} days`}${d.nextOccasion.expected ? " (expected date)" : ""}. Plan posts for it from Studio.</p>` : ""}
    ${emailButton(appUrl, "Open ROI")}`, {
    context: d.accountName,
    footerNote: unsubUrl ? `Don't want this every week? <a href="${unsubUrl}" style="color:#636B7A">Unsubscribe</a>. One click, no login.` : ""
  });
  const text = `Your week on ${PRODUCT_NAME} (${d.accountName}): ${money(d.revenueCents)} earned on ${money(d.spendCents)} spend, profit ${money(d.profitCents)}, return ${roi}. Followers ${d.totalFollowers}.${d.handCount ? ` ${d.handCount} to post by hand.` : ""}${d.resultsCount ? ` ${d.resultsCount} without results.` : ""} ${appUrl}${unsubUrl ? `\n\nUnsubscribe: ${unsubUrl}` : ""}`;
  return { subject, html, text };
}
var WEEKLY_BATCH = 25;
async function weeklyTick(env, appOrigin, open) {
  let emailed = 0;
  let optedOut = 0;
  const tick = await runAccountCycleTick(env, {
    key: WEEKLY_CYCLE_KEY,
    job: "weekly",
    batch: WEEKLY_BATCH,
    open,
    meta: () => ({ emailed, optedOut }),
    handle: async (a) => {
      // This went out to every owner unconditionally until 0004 added the
      // preference. Checked before the digest is built, since building it is
      // the expensive part.
      const prefs = await getNotifyPrefs(env.DB, a.accountId, a.ownerId);
      if (!prefs.weekly_digest) { optedOut++; return; }
      const d = await buildDigest(env, a.accountId, a.name);
      const unsub = await unsubscribeUrl(appOrigin, env.CREDENTIALS_KEY, "weekly", a.accountId, a.ownerId);
      const tpl = digestEmail(d, appOrigin + "/dashboard", unsub);
      const res = await sendEmail(env, {
        to: a.ownerEmail, subject: tpl.subject, html: tpl.html, text: tpl.text, headers: unsubscribeHeaders(unsub),
      });
      if (res.sent) emailed++;
    }
  });
  return {
    processed: tick.processed,
    emailed,
    optedOut,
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
