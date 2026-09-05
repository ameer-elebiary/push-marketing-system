import type { Env } from "../types";
import type { ResendResult } from "../types";

// src/email/send.ts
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
        ...msg.text ? { text: msg.text } : {}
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
