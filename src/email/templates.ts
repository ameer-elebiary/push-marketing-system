import { CREDIT_LINE, PARENT_NAME, PRODUCT_NAME } from "../brand/identity";

// src/email/templates.ts
export function inviteEmail(opts) {
  const subject = `You've been invited to ${opts.accountName} on ${PRODUCT_NAME}`;
  const html = wrap(`
    ${emailTitle("You're invited")}
    <p>You've been added as <b>${escapeHtml(opts.role)}</b> to <b>${escapeHtml(opts.accountName)}</b> on ${PRODUCT_NAME}.</p>
    <p>${opts.existing ? `Log in to ${PRODUCT_NAME} with this email address, then accept. Your password does not change.` : "Set your password and join:"}</p>
    ${emailButton(opts.inviteUrl, "Accept the invite")}
    <p style="color:#636B7A">This link works once and expires in 7 days.</p>
  `);
  const text = `You've been invited to ${opts.accountName} as ${opts.role}.${opts.existing ? " Log in with this email address, then accept." : ""} Accept: ${opts.inviteUrl} (works once, expires in 7 days).`;
  return { subject, html, text };
}
export function welcomeEmail(opts) {
  const subject = `Welcome to ${PRODUCT_NAME}`;
  const html = wrap(`
    ${emailTitle(`Welcome, ${escapeHtml(opts.accountName)}`)}
    <p>Your workspace is ready. Paste your website and ${PRODUCT_NAME} drafts your brand's voice and audience in about 30 seconds. Then it writes your posts, gets them approved and published, and shows what each one earned.</p>
    ${emailButton(opts.appUrl, "Open your Studio")}
    <p style="color:#636B7A">Want to look around first? Open Help, then Sample workspace: a finished brand with its posts, approvals and numbers.</p>
  `);
  const text = `Welcome to ${PRODUCT_NAME}. Open your studio: ${opts.appUrl}`;
  return { subject, html, text };
}
// Sent at signup, before ownership is proved: it must carry NO text the signer
// chose (no account name), or anyone could mail anyone a branded message.
export function confirmEmail(opts: { verifyUrl: string; expiresHours: number }) {
  const subject = `Confirm your email for ${PRODUCT_NAME}`;
  const html = wrap(`
    ${emailTitle("Confirm your email")}
    <p>Someone signed up for ${PRODUCT_NAME} with this email address. If that was you, confirm it:</p>
    ${emailButton(opts.verifyUrl, "Confirm my email")}
    <p style="color:#636B7A">This link works once and expires in ${opts.expiresHours} hours.</p>
    <p style="color:#636B7A">If you didn't sign up, ignore this email.</p>
  `);
  const text = `Confirm your email for ${PRODUCT_NAME}: ${opts.verifyUrl}

This link works once and expires in ${opts.expiresHours} hours.

If you didn't sign up, ignore this email.`;
  return { subject, html, text };
}
export function passwordResetEmail(opts) {
  const mins = Math.max(1, Math.round(Number(opts.expiresMinutes) || 0));
  const subject = `Reset your ${PRODUCT_NAME} password`;
  const html = wrap(`
    ${emailTitle("Reset your password")}
    <p>Someone asked for a password reset on your ${PRODUCT_NAME} account. If that was you, set a new password here:</p>
    ${emailButton(opts.resetUrl, "Set a new password")}
    <p style="color:#636B7A">This link works once and expires in ${mins} minutes.</p>
    <p style="color:#636B7A">If you didn't ask for this, ignore this email \u2014 nothing has changed, and your password stays exactly as it is.</p>
  `);
  const text = `Reset your ${PRODUCT_NAME} password: ${opts.resetUrl}

This link works once and expires in ${mins} minutes.

If you didn't ask for this, ignore this email \u2014 nothing has changed and your password stays exactly as it is.`;
  return { subject, html, text };
}
// Approved/rejected emails can be turned off on their own, like the others.
function decisionFooter(unsubUrl?: string | null) {
  return { footerNote: unsubUrl ? `Don’t want these? <a href="${unsubUrl}" style="color:#636B7A">Stop approve and reject emails</a>. The app still tells you.` : undefined };
}
function decisionTextFooter(unsubUrl?: string | null) {
  return unsubUrl ? `\n\nStop approve and reject emails: ${unsubUrl}` : "";
}
export function rejectionEmail(opts) {
  const subject = `Your ${platformName(opts.platform)} post was rejected`;
  const note = opts.note ? emailNote(opts.note, "bad") : `<p style="color:#636B7A">No note was left with the rejection.</p>`;
  const html = wrap(`
    ${emailTitle(`Your ${escapeHtml(platformName(opts.platform))} post was rejected`)}
    <p>A reviewer sent this one back. Here's what they said:</p>
    ${note}
    <p>Edit it and submit it again whenever you're ready.</p>
    ${emailButton(opts.appUrl, "Open the post")}
  `, decisionFooter(opts.unsubUrl));
  const text = `Your ${platformName(opts.platform)} post was rejected.${opts.note ? ` Note: ${opts.note}` : ""} Edit and resubmit: ${opts.appUrl}${decisionTextFooter(opts.unsubUrl)}`;
  return { subject, html, text };
}
export function approvalEmail(opts) {
  const subject = `Your ${platformName(opts.platform)} post was approved`;
  const note = opts.note ? emailNote(opts.note, "ok") : "";
  const html = wrap(`
    ${emailTitle(`Your ${escapeHtml(platformName(opts.platform))} post was approved`)}
    <p>It's cleared review and is ready to go out.</p>
    ${note}
    ${emailButton(opts.appUrl, "Open the post")}
  `, decisionFooter(opts.unsubUrl));
  const text = `Your ${platformName(opts.platform)} post was approved.${opts.note ? ` Note: ${opts.note}` : ""} ${opts.appUrl}${decisionTextFooter(opts.unsubUrl)}`;
  return { subject, html, text };
}
export function handoffDueEmail(opts: { platform: string; snippet: string; full?: boolean; postUrl: string; unsubUrl?: string | null }) {
  const name = platformName(opts.platform);
  const subject = `Time to post on ${name}`;
  const html = emailFrame(`
    ${emailTitle(`Time to post on ${escapeHtml(name)}`)}
    <p>A scheduled ${escapeHtml(name)} post is due. ${opts.platform === "linkedin" ? "LinkedIn is not connected to mrkd" : `mrkd cannot post to ${escapeHtml(name)} for you yet`}, so it has the final words, links and image ready to copy.</p>
    ${opts.full ? `<p style="margin:0 0 6px;color:#636B7A;font-size:13px">The post, ready to copy:</p>` : ""}
    ${emailNote(opts.snippet)}
    ${emailButton(opts.postUrl, "Open the post")}
    <p style="color:#636B7A">After you post it, press “I posted it” so its results count.</p>
  `, { footerNote: opts.unsubUrl ? `Don’t want these? <a href="${opts.unsubUrl}" style="color:#636B7A">Stop post reminders</a>.` : undefined });
  const text = `Time to post on ${name}.\n\n${opts.snippet}\n\nOpen the post: ${opts.postUrl}\nAfter you post it, press "I posted it" so its results count.${opts.unsubUrl ? `\n\nStop post reminders: ${opts.unsubUrl}` : ""}`;
  return { subject, html, text };
}
// Channel slugs are data; people read names.
var PLATFORM_NAMES = { telegram: "Telegram", bluesky: "Bluesky", mastodon: "Mastodon", discord: "Discord", slack: "Slack",
  instagram: "Instagram", linkedin: "LinkedIn", facebook: "Facebook", tiktok: "TikTok", x: "X", threads: "Threads", whatsapp: "WhatsApp" };
export function platformName(p) {
  return Object.prototype.hasOwnProperty.call(PLATFORM_NAMES, p) ? PLATFORM_NAMES[p] : String(p ?? "");
}
export function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
// One look for every email, in the product's language: white page, the name in
// cobalt, one cobalt button, graphite text. Mail clients cannot load the product
// font or the shard, so the frame keeps to system fonts and plain blocks.
var INK = "#0B0D12", INK2 = "#394050", INK3 = "#636B7A", COBALT = "#0071E3", LINE = "#E3E6EB";
export function emailButton(url, label) {
  return `<p style="margin:22px 0"><a href="${url}" style="display:inline-block;background:${COBALT};color:#ffffff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:10px">${label}</a></p>`;
}
// A quoted note (a reviewer's words): a tinted block, no side stripe.
export function emailNote(text, tone = "neutral") {
  const bg = tone === "bad" ? "#FCEBEE" : tone === "ok" ? "#E7F4EC" : "#F4F5F7";
  return `<p dir="auto" style="background:${bg};border-radius:10px;padding:12px 14px;margin:0 0 16px;white-space:pre-wrap;color:${INK}">${escapeHtml(text)}</p>`;
}
export function emailFrame(inner, opts: { context?: string; footerNote?: string } = {}) {
  return `<div style="background:#F4F5F7;padding:24px 12px">
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;max-width:540px;margin:0 auto;background:#ffffff;border-radius:14px;border:1px solid ${LINE};color:${INK2};font-size:15px;line-height:1.55">
    <div style="padding:20px 24px 0;font-weight:800;font-size:18px;letter-spacing:-0.02em;color:${COBALT}">${PRODUCT_NAME}${opts.context ? `<span style="color:${INK3};font-weight:600;font-size:13px;letter-spacing:0"> &middot; ${escapeHtml(opts.context)}</span>` : ""}</div>
    <div style="padding:12px 24px 22px">${inner}</div>
    ${opts.footerNote ? `<div style="padding:0 24px 16px;color:${INK3};font-size:12.5px">${opts.footerNote}</div>` : ""}
    <div style="padding:14px 24px;border-top:1px solid ${LINE};color:${INK3};font-size:12px">${PRODUCT_NAME} &middot; ${CREDIT_LINE} ${PARENT_NAME}</div>
  </div>
</div>`;
}
export function emailTitle(text) {
  return `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;letter-spacing:-0.02em;color:${INK}">${text}</h1>`;
}
function wrap(inner, opts: { footerNote?: string } = {}) {
  return emailFrame(inner, opts);
}
