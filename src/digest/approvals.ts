import { atLeast } from "../auth/roles";
import { listMembers } from "../db/accounts";
import { listApprovalDigestOptOuts } from "../db/notifications";
import { listPendingReview } from "../db/posts";
import { APPROVAL_CYCLE_KEY, runAccountCycleTick } from "./cycle";
import { sendEmail } from "../email/send";
import { unsubscribeHeaders, unsubscribeUrl } from "../notify/unsubscribe";
import { snippet } from "../notify/workflow";
import { CREDIT_LINE, PARENT_NAME, PRODUCT_NAME } from "../brand/identity";

// src/digest/approvals.ts
var MAX_EXAMPLES = 3;
var SNIPPET_CHARS2 = 90;
function snippet2(body) {
  const trimmed = (body ?? "").trim();
  const points = [...trimmed];
  return points.length > SNIPPET_CHARS2 ? points.slice(0, SNIPPET_CHARS2).join("") + "\u2026" : trimmed;
}
async function buildApprovalDigest(db, accountId, accountName, nowMs2) {
  const pending = await listPendingReview(db, accountId);
  if (pending.length === 0) return null;
  const waitOf = (p) => Math.max(0, nowMs2 - (p.submitted_at ?? p.created_at));
  return {
    accountId,
    accountName,
    pending: pending.length,
    oldestWaitMs: waitOf(pending[0]),
    examples: pending.slice(0, MAX_EXAMPLES).map((p) => ({
      platform: p.platform,
      snippet: snippet2(p.body),
      waitMs: waitOf(p)
    }))
  };
}
function humanWait(ms) {
  const minutes = Math.floor(ms / 6e4);
  if (minutes < 60) return `${Math.max(1, minutes)} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}
function approvalDigestEmail(d, queueUrl, unsubUrl = null) {
  const noun = d.pending === 1 ? "post is" : "posts are";
  const subject = `${d.pending} ${noun} waiting for your review`;
  const oldest = humanWait(d.oldestWaitMs);
  const rows = d.examples.map((e) => `
    <li style="margin:0 0 10px">
      <b>${escapeHtml3(e.platform)}</b> <span style="color:#889">\xB7 waiting ${escapeHtml3(humanWait(e.waitMs))}</span><br>
      <span style="color:#445">${escapeHtml3(e.snippet)}</span>
    </li>`).join("");
  const more = d.pending > d.examples.length ? `<p style="color:#667">\u2026and ${d.pending - d.examples.length} more.</p>` : "";
  const html = `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">Review queue \u2014 ${escapeHtml3(d.accountName)}</div>
    <div style="padding:20px">
      <h1 style="margin:0 0 12px;font-size:20px">${d.pending} ${noun} waiting for you</h1>
      <p>The longest has been waiting <b>${escapeHtml3(oldest)}</b>.</p>
      <ul style="padding-left:18px;margin:0 0 16px">${rows}</ul>
      ${more}
      <p><a href="${queueUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the review queue</a></p>
      <p style="color:#889;font-size:12px">Don't want these? ${unsubUrl ? `<a href="${unsubUrl}" style="color:#889">Unsubscribe</a> \u2014 one click, no login.` : "Turn them off in Settings \u2192 Notifications."}</p>
    </div>
    <div style="padding:12px 20px;color:#889;font-size:12px">${PRODUCT_NAME} \u2014 ${CREDIT_LINE} ${PARENT_NAME}</div>
  </div>`;
  const text = `${d.pending} ${noun} waiting for your review in ${d.accountName}. The longest has been waiting ${oldest}. Open the queue: ${queueUrl}`;
  return { subject, html, text };
}
function escapeHtml3(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var APPROVAL_BATCH = 100;
async function approvalTick(env, appOrigin, nowMs2, open) {
  const run = {
    accountsScanned: 0,
    accountsWithQueue: 0,
    recipients: [],
    optedOut: 0,
    emailed: 0,
    complete: true,
    ran: false,
    carriedOver: 0
  };
  const queueUrl = appOrigin + "/queue";
  const tick = await runAccountCycleTick(env, {
    key: APPROVAL_CYCLE_KEY,
    job: "approvals",
    batch: APPROVAL_BATCH,
    open,
    now: nowMs2,
    meta: () => ({
      accounts_with_queue: run.accountsWithQueue,
      recipients: run.recipients.length,
      opted_out: run.optedOut,
      emailed: run.emailed
    }),
    handle: async (a) => {
      const digest = await buildApprovalDigest(env.DB, a.accountId, a.name, nowMs2);
      if (!digest) return;
      run.accountsWithQueue++;
      const members = await listMembers(env.DB, a.accountId);
      const optOuts = await listApprovalDigestOptOuts(env.DB, a.accountId);
      for (const m of members) {
        if (!atLeast(m.role, "approver")) continue;
        if (optOuts.has(m.id)) {
          run.optedOut++;
          continue;
        }
        run.recipients.push({ accountId: a.accountId, userId: m.id, email: m.email });
        // Per recipient, because the link names who it turns off.
        const unsub = await unsubscribeUrl(appOrigin, env.CREDENTIALS_KEY, "approval", a.accountId, m.id);
        const tpl = approvalDigestEmail(digest, queueUrl, unsub);
        const res = await sendEmail(env, {
          to: m.email, subject: tpl.subject, html: tpl.html, text: tpl.text, headers: unsubscribeHeaders(unsub),
        });
        if (res.sent) run.emailed++;
      }
    }
  });
  run.accountsScanned = tick.processed;
  run.complete = tick.complete;
  run.ran = tick.ran;
  run.carriedOver = tick.carriedOver;
  return run;
}
export async function runApprovalDigest(env, appOrigin, nowMs2 = Date.now()) {
  return await approvalTick(env, appOrigin, nowMs2, true);
}
export async function drainApprovalDigest(env, appOrigin, nowMs2 = Date.now()) {
  return await approvalTick(env, appOrigin, nowMs2, false);
}
