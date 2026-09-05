// src/digest/approvals.ts
var MAX_EXAMPLES = 3;
var SNIPPET_CHARS2 = 90;
function snippet2(body) {
  const trimmed = (body ?? "").trim();
  const points = [...trimmed];
  return points.length > SNIPPET_CHARS2 ? points.slice(0, SNIPPET_CHARS2).join("") + "\u2026" : trimmed;
}
__name(snippet2, "snippet");
async function buildApprovalDigest(db, accountId, accountName, nowMs2) {
  const pending = await listPendingReview(db, accountId);
  if (pending.length === 0) return null;
  const waitOf = /* @__PURE__ */ __name((p) => Math.max(0, nowMs2 - (p.submitted_at ?? p.created_at)), "waitOf");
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
__name(buildApprovalDigest, "buildApprovalDigest");
function humanWait(ms) {
  const minutes = Math.floor(ms / 6e4);
  if (minutes < 60) return `${Math.max(1, minutes)} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}
__name(humanWait, "humanWait");
function approvalDigestEmail(d, queueUrl) {
  const noun = d.pending === 1 ? "post is" : "posts are";
  const subject = `${d.pending} ${noun} waiting for your review`;
  const oldest = humanWait(d.oldestWaitMs);
  const rows = d.examples.map((e) => `
    <li style="margin:0 0 10px">
      <b>${escapeHtml3(e.platform)}</b> <span style="color:#889">\xB7 waiting ${escapeHtml3(humanWait(e.waitMs))}</span><br>
      <span style="color:#445">${escapeHtml3(e.snippet)}</span>
    </li>`).join("");
  const more = d.pending > d.examples.length ? `<p style="color:#667">\u2026and ${d.pending - d.examples.length} more.</p>` : "";
  const html2 = `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">Review queue \u2014 ${escapeHtml3(d.accountName)}</div>
    <div style="padding:20px">
      <h1 style="margin:0 0 12px;font-size:20px">${d.pending} ${noun} waiting for you</h1>
      <p>The longest has been waiting <b>${escapeHtml3(oldest)}</b>.</p>
      <ul style="padding-left:18px;margin:0 0 16px">${rows}</ul>
      ${more}
      <p><a href="${queueUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the review queue</a></p>
      <p style="color:#889;font-size:12px">Don't want these? Turn them off in Settings \u2192 Notifications.</p>
    </div>
    <div style="padding:12px 20px;color:#889;font-size:12px">PUSH Marketing System \u2014 a PUSH company.</div>
  </div>`;
  const text = `${d.pending} ${noun} waiting for your review in ${d.accountName}. The longest has been waiting ${oldest}. Open the queue: ${queueUrl}`;
  return { subject, html: html2, text };
}
__name(approvalDigestEmail, "approvalDigestEmail");
function escapeHtml3(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
__name(escapeHtml3, "escapeHtml");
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
    meta: /* @__PURE__ */ __name(() => ({
      accounts_with_queue: run.accountsWithQueue,
      recipients: run.recipients.length,
      opted_out: run.optedOut,
      emailed: run.emailed
    }), "meta"),
    handle: /* @__PURE__ */ __name(async (a) => {
      const digest = await buildApprovalDigest(env.DB, a.accountId, a.name, nowMs2);
      if (!digest) return;
      run.accountsWithQueue++;
      const members = await listMembers(env.DB, a.accountId);
      const optOuts = await listApprovalDigestOptOuts(env.DB, a.accountId);
      const tpl = approvalDigestEmail(digest, queueUrl);
      for (const m of members) {
        if (!atLeast(m.role, "approver")) continue;
        if (optOuts.has(m.id)) {
          run.optedOut++;
          continue;
        }
        run.recipients.push({ accountId: a.accountId, userId: m.id, email: m.email });
        const res = await sendEmail(env, { to: m.email, subject: tpl.subject, html: tpl.html, text: tpl.text });
        if (res.sent) run.emailed++;
      }
    }, "handle")
  });
  run.accountsScanned = tick.processed;
  run.complete = tick.complete;
  run.ran = tick.ran;
  run.carriedOver = tick.carriedOver;
  return run;
}
__name(approvalTick, "approvalTick");
async function runApprovalDigest(env, appOrigin, nowMs2 = Date.now()) {
  return await approvalTick(env, appOrigin, nowMs2, true);
}
__name(runApprovalDigest, "runApprovalDigest");
async function drainApprovalDigest(env, appOrigin, nowMs2 = Date.now()) {
  return await approvalTick(env, appOrigin, nowMs2, false);
}
__name(drainApprovalDigest, "drainApprovalDigest");
