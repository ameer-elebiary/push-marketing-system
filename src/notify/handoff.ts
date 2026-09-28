import type { Env } from "../types";
import { atLeast } from "../auth/roles";
import { listMembers } from "../db/accounts";
import { handoffDueEmail } from "../email/templates";
import { sendEmail } from "../email/send";
import { unsubscribeHeaders, unsubscribeUrl } from "./unsubscribe";

/**
 * Email "Time to post on Instagram" to everyone who can post it and has not
 * turned post reminders off. The in-app bell only reaches people who are
 * logged in; a post due at 9am needs to reach a phone.
 */
export async function emailHandoffDue(env: Env, post, snippet: string) {
  if (!env.RESEND_API_KEY || !env.APP_ORIGIN) return 0;
  const origin = env.APP_ORIGIN.replace(/\/$/, "");
  const members = await listMembers(env.DB, post.account_id);
  const { results } = await env.DB.prepare(
    "SELECT user_id FROM notify_prefs WHERE account_id = ? AND post_reminders = 0"
  ).bind(post.account_id).all();
  const off = new Set((results || []).map((r: any) => r.user_id));
  let sent = 0;
  for (const m of members) {
    if (!atLeast(m.role, "approver") || off.has(m.id) || !m.email) continue;
    const unsub = await unsubscribeUrl(origin, env.CREDENTIALS_KEY, "reminders", post.account_id, m.id);
    const tpl = handoffDueEmail({ platform: post.platform, snippet, postUrl: `${origin}/app#post-${encodeURIComponent(post.id)}`, unsubUrl: unsub });
    const res = await sendEmail(env, { to: m.email, subject: tpl.subject, html: tpl.html, text: tpl.text, headers: unsubscribeHeaders(unsub) });
    if (res.sent) sent++;
  }
  return sent;
}
