import type { Env } from "../types";
import { atLeast } from "../auth/roles";
import { findMember, listMembers } from "../db/accounts";
import { getNotifyPrefs, notify } from "../db/notifications";
import { unsubscribeHeaders, unsubscribeUrl } from "./unsubscribe";
import { sendEmail } from "../email/send";
import { approvalEmail, platformName, rejectionEmail } from "../email/templates";

// src/notify/workflow.ts
var SNIPPET_CHARS = 140;
export function snippet(body) {
  if (typeof body !== "string") return null;
  const trimmed = body.trim();
  if (!trimmed) return null;
  const points = [...trimmed];
  return points.length > SNIPPET_CHARS ? points.slice(0, SNIPPET_CHARS).join("") + "\u2026" : trimmed;
}
export async function notifyDecision(env: Env, accountId, actorUserId, post, decision, note, opts: Record<string, any> = {}) {
  try {
    const recipient = post.submitted_by ?? null;
    if (!recipient || recipient === actorUserId) return;
    const rejected = decision === "rejected";
    await notify(env.DB, {
      account_id: accountId,
      user_id: recipient,
      kind: rejected ? "post.rejected" : "post.approved",
      entity_type: "post",
      entity_id: post.id,
      title: `Your ${platformName(post.platform)} post was ${decision}`,
      // The rejection note is the whole point of this notification. When there is no
      // note, fall back to a glimpse of the post so the row still identifies itself.
      body: note ?? snippet(post.body)
    });
    if (opts.email === false) return;
    // A member of THIS account, not merely a person who exists. Someone removed
    // from the team used to vanish with their user row; now they may still
    // exist through another account, and must not keep getting this one's mail.
    const user = await findMember(env.DB, accountId, recipient).catch(() => null);
    if (!user?.email) return;
    if (!(await getNotifyPrefs(env.DB, accountId, recipient)).decision_emails) return;
    const appUrl = `${env.APP_ORIGIN}/app#post-${post.id}`;
    const unsubUrl = env.APP_ORIGIN ? await unsubscribeUrl(env.APP_ORIGIN.replace(/\/$/, ""), env.CREDENTIALS_KEY, "decisions", accountId, recipient) : null;
    const tpl = rejected ? rejectionEmail({ platform: post.platform, note: note ?? null, appUrl, unsubUrl }) : approvalEmail({ platform: post.platform, note: note ?? null, appUrl, unsubUrl });
    await sendEmail(env, { to: user.email, subject: tpl.subject, html: tpl.html, text: tpl.text, headers: unsubscribeHeaders(unsubUrl) });
  } catch {
  }
}
export async function notifyComment(env: Env, accountId, actorUserId, post, commentBody, priorCommenterIds) {
  try {
    const recipients = new Set();
    if (post.submitted_by) recipients.add(post.submitted_by);
    for (const id of priorCommenterIds) if (id) recipients.add(id);
    recipients.delete(actorUserId);
    if (recipients.size === 0) return;
    const body = snippet(commentBody);
    for (const userId of recipients) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: userId,
        kind: "post.commented",
        entity_type: "post",
        entity_id: post.id,
        title: `New comment on a ${platformName(post.platform)} post`,
        body
      });
    }
  } catch {
  }
}
export async function notifyApprovalNeeded(env: Env, accountId, actorUserId, post, progress, alreadyCastUserIds = []) {
  try {
    const cast = new Set(alreadyCastUserIds.filter((id) => !!id));
    cast.add(actorUserId);
    const members = await listMembers(env.DB, accountId);
    const remaining = members.filter((m) => !cast.has(m.id) && atLeast(m.role, "approver"));
    if (remaining.length === 0) return;
    const body = snippet(post.body);
    for (const m of remaining) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "post.approval_needed",
        entity_type: "post",
        entity_id: post.id,
        title: `A ${platformName(post.platform)} post has ${progress.have} of ${progress.need} approvals \u2014 it needs yours`,
        body
      });
    }
  } catch {
  }
}
export async function notifyPublishAbandoned(env: Env, accountId, post, detail) {
  try {
    const recipients = new Set();
    if (post.submitted_by) recipients.add(post.submitted_by);
    const members = await listMembers(env.DB, accountId).catch(() => []);
    for (const m of members) if (atLeast(m.role, "admin")) recipients.add(m.id);
    if (recipients.size === 0) return;
    for (const userId of recipients) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: userId,
        kind: "post.publish_abandoned",
        entity_type: "post",
        entity_id: post.id,
        title: `Your ${platformName(post.platform)} post could not be published`,
        // `detail.error` is already sanitised by src/publish/failure.ts before it is
        // written anywhere. It is repeated here because "it failed" without "why" sends
        // the reader hunting, and the why is usually the whole fix ("Unauthorized" =
        // reconnect the channel).
        body: `Gave up after ${detail.attempts} attempts: ${detail.error}`
      });
    }
  } catch {
  }
}
export async function notifySubmitted(env: Env, accountId, actorUserId, post) {
  try {
    const members = await listMembers(env.DB, accountId);
    const reviewers = members.filter((m) => m.id !== actorUserId && atLeast(m.role, "approver"));
    const body = snippet(post.body);
    for (const m of reviewers) {
      await notify(env.DB, {
        account_id: accountId,
        user_id: m.id,
        kind: "post.submitted",
        entity_type: "post",
        entity_id: post.id,
        title: `A ${platformName(post.platform)} post is waiting for your review`,
        body
      });
    }
  } catch {
  }
}
