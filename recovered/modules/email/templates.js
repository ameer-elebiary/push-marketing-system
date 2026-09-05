// src/email/templates.ts
function inviteEmail(opts) {
  const subject = `You've been invited to ${opts.accountName} on PUSH Marketing System`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">You're invited</h1>
    <p>You've been added as <b>${escapeHtml(opts.role)}</b> to <b>${escapeHtml(opts.accountName)}</b> on PUSH Marketing System.</p>
    <p>Set your password and join:</p>
    <p><a href="${opts.inviteUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Accept invite</a></p>
    <p style="color:#667">This link works once and expires in 7 days.</p>
  `);
  const text = `You've been invited to ${opts.accountName} as ${opts.role}. Accept: ${opts.inviteUrl} (works once, expires in 7 days).`;
  return { subject, html: html2, text };
}
__name(inviteEmail, "inviteEmail");
function welcomeEmail(opts) {
  const subject = `Welcome to PUSH Marketing System`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Welcome, ${escapeHtml(opts.accountName)}</h1>
    <p>Your marketing department is ready. Teach it your brand (or import from your website), and it will write, publish, and prove the ROI.</p>
    <p><a href="${opts.appUrl}" style="display:inline-block;background:#1B2A44;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open your studio</a></p>
  `);
  const text = `Welcome to PUSH Marketing System. Open your studio: ${opts.appUrl}`;
  return { subject, html: html2, text };
}
__name(welcomeEmail, "welcomeEmail");
function passwordResetEmail(opts) {
  const mins = Math.max(1, Math.round(Number(opts.expiresMinutes) || 0));
  const subject = `Reset your PUSH Marketing System password`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Reset your password</h1>
    <p>Someone asked for a password reset on your PUSH Marketing System account. If that was you, set a new password here:</p>
    <p><a href="${opts.resetUrl}" style="display:inline-block;background:#1B2A44;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Set a new password</a></p>
    <p style="color:#667">This link works once and expires in ${mins} minutes.</p>
    <p style="color:#667">If you didn't ask for this, ignore this email \u2014 nothing has changed, and your password stays exactly as it is.</p>
  `);
  const text = `Reset your PUSH Marketing System password: ${opts.resetUrl}

This link works once and expires in ${mins} minutes.

If you didn't ask for this, ignore this email \u2014 nothing has changed and your password stays exactly as it is.`;
  return { subject, html: html2, text };
}
__name(passwordResetEmail, "passwordResetEmail");
function rejectionEmail(opts) {
  const subject = `Your ${opts.platform} post was rejected`;
  const note = opts.note ? `<p style="background:#faf0f1;border-left:3px solid #A6404E;border-radius:0 10px 10px 0;padding:12px 14px;margin:0 0 16px;white-space:pre-wrap">${escapeHtml(opts.note)}</p>` : `<p style="color:#667">No note was left with the rejection.</p>`;
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Your ${escapeHtml(opts.platform)} post was rejected</h1>
    <p>A reviewer sent this one back. Here's what they said:</p>
    ${note}
    <p>Edit it and submit it again whenever you're ready.</p>
    <p><a href="${opts.appUrl}" style="display:inline-block;background:#1B2A44;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the post</a></p>
  `);
  const text = `Your ${opts.platform} post was rejected.${opts.note ? ` Note: ${opts.note}` : ""} Edit and resubmit: ${opts.appUrl}`;
  return { subject, html: html2, text };
}
__name(rejectionEmail, "rejectionEmail");
function approvalEmail(opts) {
  const subject = `Your ${opts.platform} post was approved`;
  const note = opts.note ? `<p style="background:#f1f7f2;border-left:3px solid #2e7d32;border-radius:0 10px 10px 0;padding:12px 14px;margin:0 0 16px;white-space:pre-wrap">${escapeHtml(opts.note)}</p>` : "";
  const html2 = wrap(`
    <h1 style="margin:0 0 12px">Your ${escapeHtml(opts.platform)} post was approved</h1>
    <p>It's cleared review and is ready to go out.</p>
    ${note}
    <p><a href="${opts.appUrl}" style="display:inline-block;background:#E0703C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px">Open the post</a></p>
  `);
  const text = `Your ${opts.platform} post was approved.${opts.note ? ` Note: ${opts.note}` : ""} ${opts.appUrl}`;
  return { subject, html: html2, text };
}
__name(approvalEmail, "approvalEmail");
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
__name(escapeHtml, "escapeHtml");
function wrap(inner) {
  return `<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0f1729">
    <div style="background:#1B2A44;color:#fff;padding:16px 20px;border-radius:0 0 14px 14px;font-weight:700">PUSH Marketing System</div>
    <div style="padding:20px">${inner}</div>
    <div style="padding:12px 20px;color:#889;font-size:12px">PUSH Marketing System \u2014 a PUSH company.</div>
  </div>`;
}
__name(wrap, "wrap");
