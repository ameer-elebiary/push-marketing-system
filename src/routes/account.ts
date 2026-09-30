import type { AppEnv } from "../types";
import { sniffImageType } from "../ai/selfhosted";
import { encryptSecret } from "../crypto/secrets";
import { accountCurrency } from "../measure/currency";
import { Hono } from "hono";
import { requireAuth } from "../auth/middleware";
import { hashPassword, verifyPassword, MIN_PASSWORD_LENGTH } from "../auth/password";
import { requireRole } from "../auth/roles";
import { deleteAccountCascade, dropOrphanSamples, findUserById, getAccountBilling, listUserAccounts, updatePassword } from "../db/accounts";
import { recordAudit } from "../db/audit";
import { auditAsUser, resolveActor } from "../db/audit-actor";
import { deleteMediaKeys, sweepAccountMedia } from "../db/media";
import { getCalendarToken, getDashboardToken, getSettings, getWhiteLabelLogoKey, setCalendarToken, setDashboardToken, setWhiteLabel } from "../db/settings";
import { sendEmail } from "../email/send";
import { assembleAccountExport } from "../export/account-export";
import { rateLimit } from "../mw/ratelimit";
import { PRODUCT_NAME } from "../brand/identity";
import { salesTokenHash } from "../measure/sales";

// src/routes/account.ts
export var accountRoutes = new Hono<AppEnv>();
accountRoutes.use("*", requireAuth);
accountRoutes.get("/", async (c) => {
  const user = await findUserById(c.env.DB, c.get("userId"));
  const acct = await c.env.DB.prepare("SELECT id,name,is_sample FROM accounts WHERE id = ?").bind(c.get("accountId")).first();
  // role is the one in THIS account (from the session's membership). accounts
  // feeds the switcher: every account this person can move to.
  const accounts = await listUserAccounts(c.env.DB, c.get("userId"));
  return c.json({ account: acct, accountId: c.get("accountId"), userId: c.get("userId"), email: user?.email, verified: !!user?.email_verified_at, role: c.get("role"), sample: !!acct?.is_sample, currency: await accountCurrency(c.env.DB, c.get("accountId")), accounts });
});
accountRoutes.get("/export", requireRole("owner"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  const doc = await assembleAccountExport(c.env.DB, accountId, { now: Date.now() });
  await auditAsUser(c.env.DB, accountId, userId, {
    action: "account.exported",
    entity_type: "account",
    entity_id: accountId,
    // Only counts and table names — never a row, an email or a token. This records the FACT
    // of the export, mirroring how the rest of the trail treats sensitive operations.
    summary: "Exported all account data",
    meta: { tables: Object.keys(doc.tables).length, truncated: doc.truncated, row_cap: doc.row_cap }
  });
  const date = new Date(doc.exported_at).toISOString().slice(0, 10);
  const filename = `push-export-${accountId}-${date}.json`;
  return new Response(JSON.stringify(doc, null, 2), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`
    }
  });
});
accountRoutes.post("/password", rateLimit({ limit: 10, windowSec: 900, keyFn: (c) => "pw:" + c.get("userId") }), async (c) => {
  const { oldPassword, newPassword } = await c.req.json();
  if (typeof newPassword !== "string" || newPassword.length < MIN_PASSWORD_LENGTH) return c.json({ error: `new password must be at least ${MIN_PASSWORD_LENGTH} characters` }, 400);
  const user = await findUserById(c.env.DB, c.get("userId"));
  if (!user || !await verifyPassword(String(oldPassword ?? ""), user.password_hash))
    return c.json({ error: "current password is wrong" }, 403);
  await updatePassword(c.env.DB, user.id, await hashPassword(newPassword));
  await auditAsUser(c.env.DB, c.get("accountId"), user.id, {
    action: "user.password_changed",
    entity_type: "user",
    entity_id: user.id,
    summary: "Changed their password"
  });
  return c.json({ ok: true });
});
accountRoutes.post("/test-email", requireRole("admin"), async (c) => {
  const user = await findUserById(c.env.DB, c.get("userId"));
  if (!user) return c.json({ error: "no user" }, 400);
  const res = await sendEmail(c.env, { to: user.email, subject: `${PRODUCT_NAME} \u2014 test email`, html: "<p>It works. Your email is configured correctly.</p>", text: "It works." });
  return c.json(res);
});
accountRoutes.post("/dashboard-share", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  let token = await getDashboardToken(c.env.DB, accountId);
  if (!token) {
    token = crypto.randomUUID().replace(/-/g, "");
    await setDashboardToken(c.env.DB, accountId, token);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "dashboard_share.created",
      entity_type: "account",
      entity_id: accountId,
      summary: "Created a public client-dashboard link (anyone with it can read this account's metrics)"
    });
  }
  return c.json({ token, url: new URL(c.req.url).origin + "/d/" + token });
});
// The calendar feed. Same shape as the dashboard link: a token in settings,
// created on demand, revoked by nulling it. The URL ends in .ics because
// Google Calendar's "from URL" importer keys on the extension.
var calendarUrl = (c, token) => new URL(c.req.url).origin + "/cal/" + token + ".ics";
accountRoutes.get("/calendar-feed", requireRole("admin"), async (c) => {
  const token = await getCalendarToken(c.env.DB, c.get("accountId"));
  return c.json({ url: token ? calendarUrl(c, token) : null });
});
accountRoutes.post("/calendar-feed", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  let token = await getCalendarToken(c.env.DB, accountId);
  if (!token) {
    token = crypto.randomUUID().replace(/-/g, "");
    await setCalendarToken(c.env.DB, accountId, token);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "calendar_feed.created",
      entity_type: "account",
      entity_id: accountId,
      summary: "Created a calendar feed link (anyone with it can read this account's posts and schedule)"
    });
  }
  return c.json({ token, url: calendarUrl(c, token) });
});
accountRoutes.delete("/calendar-feed", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const existing = await getCalendarToken(c.env.DB, accountId).catch(() => null);
  await setCalendarToken(c.env.DB, accountId, null);
  if (existing) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "calendar_feed.revoked",
      entity_type: "account",
      entity_id: accountId,
      summary: "Revoked the calendar feed link"
    });
  }
  return c.json({ ok: true });
});
// The sales webhook. Only the hash is stored, so the URL can be shown once: when
// it is made (or replaced). GET says only whether one exists.
accountRoutes.get("/sales-webhook", requireRole("admin"), async (c) => {
  const r = await c.env.DB.prepare("SELECT sales_token_hash, sales_signing_secret_enc FROM settings WHERE account_id = ?").bind(c.get("accountId")).first();
  return c.json({ enabled: !!r?.sales_token_hash, signed: !!r?.sales_signing_secret_enc });
});
// The store's signing secret. Write-only: it is encrypted at rest and never sent back.
accountRoutes.put("/sales-webhook/secret", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const body = await c.req.json().catch(() => ({}));
  const secret = typeof body?.secret === "string" ? body.secret.trim() : "";
  if (secret.length < 16 || secret.length > 256) return c.json({ error: "paste the store's signing secret (16 to 256 characters)" }, 400);
  if (!c.env.CREDENTIALS_KEY) return c.json({ error: "secret storage is not configured (CREDENTIALS_KEY)" }, 503);
  await c.env.DB.prepare("UPDATE settings SET sales_signing_secret_enc = ? WHERE account_id = ?").bind(await encryptSecret(secret, c.env.CREDENTIALS_KEY), accountId).run();
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "sales_webhook.signing_set", entity_type: "account", entity_id: accountId, summary: "Set the store's webhook signing secret (unsigned sales are now refused)"
  });
  return c.json({ ok: true, signed: true });
});
accountRoutes.delete("/sales-webhook/secret", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  await c.env.DB.prepare("UPDATE settings SET sales_signing_secret_enc = NULL WHERE account_id = ?").bind(accountId).run();
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "sales_webhook.signing_removed", entity_type: "account", entity_id: accountId, summary: "Removed the webhook signing secret (the URL alone is accepted again)"
  });
  return c.json({ ok: true, signed: false });
});
accountRoutes.post("/sales-webhook", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  const had = await c.env.DB.prepare("SELECT sales_token_hash FROM settings WHERE account_id = ?").bind(accountId).first();
  await c.env.DB.prepare("UPDATE settings SET sales_token_hash = ? WHERE account_id = ?").bind(await salesTokenHash(token), accountId).run();
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: had?.sales_token_hash ? "sales_webhook.replaced" : "sales_webhook.created",
    entity_type: "account",
    entity_id: accountId,
    summary: had?.sales_token_hash ? "Replaced the sales webhook URL (the old one stopped working)" : "Created a sales webhook URL (a store can report orders to it)"
  });
  const origin = c.env.APP_ORIGIN || new URL(c.req.url).origin;
  return c.json({ url: `${origin}/hooks/sales/${token}` });
});
accountRoutes.delete("/sales-webhook", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  await c.env.DB.prepare("UPDATE settings SET sales_token_hash = NULL, sales_signing_secret_enc = NULL WHERE account_id = ?").bind(accountId).run();
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "sales_webhook.revoked", entity_type: "account", entity_id: accountId, summary: "Turned off the sales webhook"
  });
  return c.json({ ok: true });
});
accountRoutes.delete("/dashboard-share", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const existing = await getDashboardToken(c.env.DB, accountId).catch(() => null);
  await setDashboardToken(c.env.DB, accountId, null);
  if (existing) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "dashboard_share.revoked",
      entity_type: "account",
      entity_id: accountId,
      summary: "Revoked the public client-dashboard link"
    });
  }
  return c.json({ ok: true });
});
accountRoutes.delete("/", requireRole("owner"), async (c) => {
  const accountId = c.get("accountId");
  const userId = c.get("userId");
  // The one irreversible action gets a hard gate, not just the X-Account-Id
  // check: the caller must name the account, and it must be the session's.
  // A person who owns two accounts must never delete the other one because a
  // tab was stale or a switch happened in between.
  const body = await c.req.json().catch(() => ({}));
  if (body?.accountId !== accountId) return c.json({ error: "confirm which account to delete: accountId must match the account you are in" }, 400);
  // Deleting the account would not stop the card being charged: the provider
  // keeps billing a subscription nobody can see or cancel any more.
  const billing = await getAccountBilling(c.env.DB, accountId);
  if ((billing.stripe_subscription_id || billing.paddle_subscription_id) && billing.plan !== "free" &&
      (billing.plan_status === "active" || billing.plan_status === "past_due")) {
    return c.json({ error: "cancel your subscription first (Settings → Plan & billing → Manage subscription), then delete the account", cancelFirst: true }, 409);
  }
  const actor = await resolveActor(c.env.DB, userId, accountId);
  const logoKey = await getWhiteLabelLogoKey(c.env.DB, accountId);
  const sweep = await sweepAccountMedia(c.env.MEDIA, accountId);
  const logoDeleted = logoKey ? await deleteMediaKeys(c.env.MEDIA, accountId, [logoKey]) : 0;
  await deleteAccountCascade(c.env.DB, accountId);
  // The people who went with it take their sample workspaces with them.
  await dropOrphanSamples(c.env.DB);
  await recordAudit(c.env.DB, {
    account_id: accountId,
    ...actor,
    action: "account.deleted",
    entity_type: "account",
    entity_id: accountId,
    summary: "Deleted the account and all of its data",
    meta: { media_deleted: sweep.deleted + logoDeleted, media_complete: sweep.complete }
  });
  return c.json({ ok: true });
});
export var whitelabelRoutes = new Hono<AppEnv>();
whitelabelRoutes.use("*", requireAuth);
var HEX = /^#[0-9a-fA-F]{6}$/;
whitelabelRoutes.get("/", requireRole("viewer"), async (c) => {
  const accountId = c.get("accountId");
  const s = await getSettings(c.env.DB, accountId);
  return c.json({
    account_id: accountId,
    brand_name: s.wl_brand_name ?? "",
    accent: s.wl_accent ?? "",
    has_logo: !!s.wl_logo_key
  });
});
whitelabelRoutes.post("/", requireRole("admin"), async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const fields: { brand_name?: string | null; accent?: string | null; logo_key?: string | null } = {};
  if ("brand_name" in body) {
    if (body.brand_name == null || String(body.brand_name).trim() === "") {
      fields.brand_name = null;
    } else {
      const name = String(body.brand_name).trim();
      if (name.length > 60) return c.json({ error: "brand name too long (max 60)" }, 400);
      fields.brand_name = name;
    }
  }
  if ("accent" in body) {
    if (body.accent == null || String(body.accent).trim() === "") {
      fields.accent = null;
    } else {
      const accent = String(body.accent).trim();
      if (!HEX.test(accent)) return c.json({ error: "accent must be a hex color like #0071E3" }, 400);
      fields.accent = accent;
    }
  }
  const accountId = c.get("accountId");
  await setWhiteLabel(c.env.DB, accountId, fields);
  const changed = Object.keys(fields);
  if (changed.length > 0) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "whitelabel.changed",
      entity_type: "account",
      entity_id: accountId,
      summary: `Changed white-label branding (${changed.join(", ")})`,
      meta: { changed, ...fields }
    });
  }
  return c.json({ ok: true });
});
whitelabelRoutes.post("/logo", requireRole("admin"), async (c) => {
  const form2 = await c.req.formData().catch(() => null);
  const file = form2?.get("logo");
  if (!file || typeof file === "string") return c.json({ error: "provide a logo image file" }, 400);
  const buf = await file.arrayBuffer();
  if (buf.byteLength > 1024 * 1024) return c.json({ error: "logo too large (max 1MB)" }, 400);
  // The type comes from the bytes, never from the upload's claim: an SVG
  // "logo" is a script on this origin for anyone who opens its link.
  const type = sniffImageType(new Uint8Array(buf));
  if (!type) return c.json({ error: "the logo must be a PNG, JPEG or WebP image" }, 400);
  const accountId = c.get("accountId");
  const key = `wl/${accountId}.png`;
  const previous = await getWhiteLabelLogoKey(c.env.DB, accountId).catch(() => null);
  await c.env.MEDIA.put(key, buf, { httpMetadata: { contentType: type } });
  await setWhiteLabel(c.env.DB, accountId, { logo_key: key });
  if (previous && previous !== key) {
    await deleteMediaKeys(c.env.MEDIA, accountId, [previous]).catch(() => 0);
  }
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "whitelabel.changed",
    entity_type: "account",
    entity_id: accountId,
    summary: "Uploaded a new white-label logo",
    meta: { changed: ["logo_key"] }
  });
  return c.json({ ok: true });
});
whitelabelRoutes.delete("/logo", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const key = await getWhiteLabelLogoKey(c.env.DB, accountId).catch(() => null);
  await setWhiteLabel(c.env.DB, accountId, { logo_key: null });
  if (key) await deleteMediaKeys(c.env.MEDIA, accountId, [key]).catch(() => 0);
  await auditAsUser(c.env.DB, accountId, c.get("userId"), {
    action: "whitelabel.changed",
    entity_type: "account",
    entity_id: accountId,
    summary: "Removed the white-label logo",
    meta: { changed: ["logo_key"] }
  });
  return c.json({ ok: true });
});
