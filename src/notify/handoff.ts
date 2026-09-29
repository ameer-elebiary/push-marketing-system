import type { Env } from "../types";
import { atLeast } from "../auth/roles";
import { listMembers } from "../db/accounts";
import { handoffDueEmail } from "../email/templates";
import { sendEmailBatch } from "../email/send";
import { unsubscribeHeaders, unsubscribeUrl } from "./unsubscribe";

/**
 * Email "Time to post on Instagram" to everyone who can post it and has not
 * turned post reminders off. The in-app bell only reaches people who are
 * logged in; a post due at 9am needs to reach a phone.
 */
export async function emailHandoffDue(env: Env, post, snippet: string, fullText?: string) {
  return sendEmailBatch(env, await handoffEmails(env, post, snippet, fullText));
}
/** The reminder emails for one post, one per person, not yet sent. */
export async function handoffEmails(env: Env, post, snippet: string, fullText?: string) {
  if (!env.RESEND_API_KEY || !env.APP_ORIGIN) return [];
  const origin = env.APP_ORIGIN.replace(/\/$/, "");
  const members = await listMembers(env.DB, post.account_id);
  const { results } = await env.DB.prepare(
    "SELECT user_id FROM notify_prefs WHERE account_id = ? AND post_reminders = 0"
  ).bind(post.account_id).all();
  const off = new Set((results || []).map((r: any) => r.user_id));
  const out: any[] = [];
  // Assigned to someone still on the team: only them. Otherwise approvers.
  const assignee = post.assignee_id ? members.find((m) => m.id === post.assignee_id && atLeast(m.role, "editor")) : null;
  for (const m of members) {
    if (assignee ? m.id !== assignee.id : !atLeast(m.role, "approver")) continue;
    if (off.has(m.id) || !m.email) continue;
    const unsub = await unsubscribeUrl(origin, env.CREDENTIALS_KEY, "reminders", post.account_id, m.id);
    const tpl = handoffDueEmail({ platform: post.platform, snippet: fullText || snippet, full: !!fullText, postUrl: `${origin}/app#post-${encodeURIComponent(post.id)}`, unsubUrl: unsub });
    out.push({ to: m.email, subject: tpl.subject, html: tpl.html, text: tpl.text, headers: unsubscribeHeaders(unsub) });
  }
  return out;
}
