import { normalizeCents } from "../approval/budget";
import { normalizePolicy } from "../approval/policy";
import { PRODUCT_NAME } from "../brand/identity";
import { isMarket, marketForCurrency } from "../brain/occasions";

// src/db/settings.ts
var DEFAULT_BRAND_NAME = PRODUCT_NAME;
var DEFAULT_ACCENT = "#0071E3";
export async function getSettings(db, accountId) {
  const row = await db.prepare("SELECT * FROM settings WHERE account_id = ?").bind(accountId).first();
  const policy = normalizePolicy({
    approvals_required: row?.approvals_required ?? void 0,
    allow_self_approve: row ? row.allow_self_approve !== 0 : void 0
  });
  return {
    account_id: accountId,
    social_requires_approval: row ? row.social_requires_approval === 1 : true,
    approvals_required: policy.approvals_required,
    allow_self_approve: policy.allow_self_approve,
    // A MISSING OR CORRUPT VALUE MUST READ AS 0, i.e. as "budget approval off" — the
    // same direction every other default here degrades in, and the one that cannot
    // freeze an account's campaigns because of a bad row.
    budget_approval_cents: normalizeCents(row?.budget_approval_cents ?? 0),
    active_brand_id: row?.active_brand_id ?? null,
    wl_brand_name: row?.wl_brand_name ?? null,
    wl_accent: row?.wl_accent ?? null,
    wl_logo_key: row?.wl_logo_key ?? null,
    // Off unless explicitly turned on: tagging rewrites the links a customer's
    // audience clicks, which is their call rather than a default to inherit.
    utm_enabled: row?.utm_enabled === 1,
    utm_medium: row?.utm_medium || "social",
    link_tracking: row?.link_tracking === 1,
    currency: row?.currency || "USD",
    // null until someone picks one; until then occasions follow the currency.
    market: isMarket(row?.market) ? row.market : null,
    market_effective: isMarket(row?.market) ? row.market : marketForCurrency(row?.currency || "USD")
  };
}
export async function setCurrency(db, accountId, currency: string) {
  await db.prepare(`INSERT INTO settings (account_id) VALUES (?) ON CONFLICT(account_id) DO NOTHING`).bind(accountId).run();
  await db.prepare("UPDATE settings SET currency = ? WHERE account_id = ?").bind(currency, accountId).run();
}
/** null goes back to following the reporting currency. */
export async function setMarket(db, accountId, market: string | null) {
  await db.prepare(`INSERT INTO settings (account_id) VALUES (?) ON CONFLICT(account_id) DO NOTHING`).bind(accountId).run();
  await db.prepare("UPDATE settings SET market = ? WHERE account_id = ?").bind(market, accountId).run();
}
export async function setLinkTracking(db, accountId, enabled: boolean) {
  await db.prepare(`INSERT INTO settings (account_id) VALUES (?) ON CONFLICT(account_id) DO NOTHING`).bind(accountId).run();
  await db.prepare("UPDATE settings SET link_tracking = ? WHERE account_id = ?").bind(enabled ? 1 : 0, accountId).run();
}
export async function setUtm(db, accountId, { enabled, medium }) {
  const sets = [];
  const vals = [];
  if (enabled !== void 0) { sets.push("utm_enabled = ?"); vals.push(enabled ? 1 : 0); }
  if (medium !== void 0) { sets.push("utm_medium = ?"); vals.push(medium); }
  if (sets.length === 0) return;
  await db.prepare(
    `INSERT INTO settings (account_id) VALUES (?) ON CONFLICT(account_id) DO NOTHING`
  ).bind(accountId).run();
  await db.prepare(`UPDATE settings SET ${sets.join(", ")} WHERE account_id = ?`)
    .bind(...vals, accountId).run();
}
export async function setWhiteLabel(db, accountId, fields) {
  const sets = [];
  const binds = [];
  if ("brand_name" in fields) {
    sets.push("wl_brand_name = ?");
    binds.push(fields.brand_name ?? null);
  }
  if ("accent" in fields) {
    sets.push("wl_accent = ?");
    binds.push(fields.accent ?? null);
  }
  if ("logo_key" in fields) {
    sets.push("wl_logo_key = ?");
    binds.push(fields.logo_key ?? null);
  }
  if (!sets.length) return;
  binds.push(accountId);
  await db.prepare(`UPDATE settings SET ${sets.join(", ")} WHERE account_id = ?`).bind(...binds).run();
}
export async function getBranding(db, accountId) {
  const s = await getSettings(db, accountId);
  const name = s.wl_brand_name && s.wl_brand_name.trim() ? s.wl_brand_name.trim() : DEFAULT_BRAND_NAME;
  const accent = s.wl_accent && /^#[0-9a-fA-F]{6}$/.test(s.wl_accent) ? s.wl_accent : DEFAULT_ACCENT;
  const logoUrl = s.wl_logo_key ? "/wl-logo/" + accountId : null;
  const whiteLabeled = !!(s.wl_brand_name && s.wl_brand_name.trim());
  return { name, accent, logoUrl, whiteLabeled };
}
export async function getWhiteLabelLogoKey(db, accountId) {
  const r = await db.prepare("SELECT wl_logo_key FROM settings WHERE account_id = ?").bind(accountId).first();
  return r?.wl_logo_key ?? null;
}
export async function getApprovalPolicy(db, accountId) {
  const s = await getSettings(db, accountId);
  return normalizePolicy({ approvals_required: s.approvals_required, allow_self_approve: s.allow_self_approve });
}
export async function setApprovalPolicy(db, accountId, fields) {
  const sets = [];
  const binds = [];
  if (fields.approvals_required !== void 0) {
    sets.push("approvals_required = ?");
    binds.push(normalizePolicy({ approvals_required: fields.approvals_required }).approvals_required);
  }
  if (fields.allow_self_approve !== void 0) {
    sets.push("allow_self_approve = ?");
    binds.push(fields.allow_self_approve ? 1 : 0);
  }
  if (!sets.length) return;
  binds.push(accountId);
  await db.prepare(`UPDATE settings SET ${sets.join(", ")} WHERE account_id = ?`).bind(...binds).run();
}
export async function getBudgetThreshold(db, accountId) {
  return (await getSettings(db, accountId)).budget_approval_cents;
}
export async function setBudgetThreshold(db, accountId, cents) {
  await db.prepare("UPDATE settings SET budget_approval_cents = ? WHERE account_id = ?").bind(normalizeCents(cents), accountId).run();
}
export async function setSocialApproval(db, accountId, required) {
  await db.prepare("UPDATE settings SET social_requires_approval = ? WHERE account_id = ?").bind(required ? 1 : 0, accountId).run();
}
export async function setActiveBrand(db, accountId, brandId) {
  await db.prepare("UPDATE settings SET active_brand_id = ? WHERE account_id = ?").bind(brandId, accountId).run();
}
export async function setDashboardToken(db, accountId, token) {
  await db.prepare("UPDATE settings SET dashboard_token = ? WHERE account_id = ?").bind(token, accountId).run();
}
export async function getDashboardToken(db, accountId) {
  const r = await db.prepare("SELECT dashboard_token FROM settings WHERE account_id = ?").bind(accountId).first();
  return r?.dashboard_token ?? null;
}
export async function setCalendarToken(db, accountId, token) {
  await db.prepare("UPDATE settings SET calendar_token = ? WHERE account_id = ?").bind(token, accountId).run();
}
export async function getCalendarToken(db, accountId) {
  const r = await db.prepare("SELECT calendar_token FROM settings WHERE account_id = ?").bind(accountId).first();
  return r?.calendar_token ?? null;
}
export async function getAccountByCalendarToken(db, token) {
  if (!token) return null;
  const r = await db.prepare("SELECT account_id FROM settings WHERE calendar_token = ?").bind(token).first();
  return r?.account_id ?? null;
}
export async function getAccountByDashboardToken(db, token) {
  if (!token) return null;
  const r = await db.prepare("SELECT account_id FROM settings WHERE dashboard_token = ?").bind(token).first();
  return r?.account_id ?? null;
}
