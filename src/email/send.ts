import type { Env } from "../types";
import type { ResendResult } from "../types";

// src/email/send.ts
/**
 * Many at once through Resend's batch endpoint (up to 100 a call): one request
 * instead of one per person, so a 9am burst of reminders is not throttled into
 * silence. Returns how many Resend accepted.
 */
export async function sendEmailBatch(env: Env, msgs: any[], fetchImpl = fetch) {
  if (!env.RESEND_API_KEY || !msgs.length) return 0;
  let sent = 0;
  for (let i = 0; i < msgs.length; i += 100) {
    const chunk = msgs.slice(i, i + 100).map((m) => ({
      from: env.EMAIL_FROM, to: [m.to], subject: m.subject, html: m.html,
      ...(m.text ? { text: m.text } : {}), ...(m.headers ? { headers: m.headers } : {}),
    }));
    try {
      const res = await fetchImpl("https://api.resend.com/emails/batch", {
        method: "POST",
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify(chunk),
      });
      if (res.ok) sent += chunk.length;
    } catch {
    }
  }
  return sent;
}
export async function sendEmail(env: Env, msg, fetchImpl = fetch) {
  if (!env.RESEND_API_KEY) return { sent: false, skipped: true };
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { "authorization": `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [msg.to],
        subject: msg.subject,
        html: msg.html,
        ...msg.text ? { text: msg.text } : {},
        // List-Unsubscribe and friends. Mail clients surface these as their own
        // unsubscribe button, and the big providers rank senders that set them.
        ...msg.headers ? { headers: msg.headers } : {}
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      return { sent: false, error: `resend ${res.status}: ${body.slice(0, 200)}` };
    }
    const data = await res.json<ResendResult>().catch(() => ({}) as ResendResult);
    return { sent: true, id: data.id };
  } catch (e) {
    return { sent: false, error: e instanceof Error ? e.message : "email error" };
  }
}
