import { planLimits } from "../billing/enforce";
import { CURRENCIES, accountCurrency, isCurrency } from "../measure/currency";
import type { AppEnv } from "../types";
import { Hono } from "hono";
import { MAX_BUDGET_CENTS, formatCents, isCentsInput } from "../approval/budget";
import { MAX_APPROVALS_REQUIRED } from "../approval/policy";
import { requireAuth } from "../auth/middleware";
import { requireRole } from "../auth/roles";
import { auditAsUser } from "../db/audit-actor";
import { setUtm, getSettings, setApprovalPolicy, setBudgetThreshold, setSocialApproval, setLinkTracking, setCurrency, setMarket } from "../db/settings";
import { MARKETS, isMarket } from "../brain/occasions";

// src/routes/settings.ts
export var settingsRoutes = new Hono<AppEnv>();
settingsRoutes.use("*", requireAuth);
settingsRoutes.get("/", async (c) => c.json(await getSettings(c.env.DB, c.get("accountId"))));
function readThreshold(raw2) {
  if (raw2 === void 0) return { ok: true, value: void 0 };
  if (typeof raw2 !== "number" || !Number.isInteger(raw2) || raw2 < 1 || raw2 > MAX_APPROVALS_REQUIRED) return { ok: false };
  return { ok: true, value: raw2 };
}
function readBudgetThreshold(raw2) {
  if (raw2 === void 0) return { ok: true, value: void 0 };
  if (!isCentsInput(raw2)) return { ok: false };
  return { ok: true, value: raw2 };
}
settingsRoutes.patch("/", requireRole("admin"), async (c) => {
  const accountId = c.get("accountId");
  const payload = await c.req.json().catch(() => null);
  if (payload === null || typeof payload !== "object" || Array.isArray(payload))
    return c.json({ error: "invalid JSON body" }, 400);
  const body = payload;
  const threshold = readThreshold(body.approvals_required);
  if (!threshold.ok)
    return c.json({ error: `approvals_required must be 1 or ${MAX_APPROVALS_REQUIRED}` }, 400);
  if (body.allow_self_approve !== void 0 && typeof body.allow_self_approve !== "boolean")
    return c.json({ error: "allow_self_approve must be true or false" }, 400);
  const selfApprove = body.allow_self_approve;
  const budget = readBudgetThreshold(body.budget_approval_cents);
  if (!budget.ok)
    return c.json({ error: `budget_approval_cents must be a whole number of cents between 0 and ${MAX_BUDGET_CENTS}` }, 400);
  if (body.utm_enabled !== void 0 && typeof body.utm_enabled !== "boolean")
    return c.json({ error: "utm_enabled must be true or false" }, 400);
  if (body.link_tracking !== void 0 && typeof body.link_tracking !== "boolean")
    return c.json({ error: "link_tracking must be true or false" }, 400);
  // utm_medium lands in a URL, so keep it to the characters analytics tools
  // group on cleanly rather than letting anything through.
  let utmMedium;
  if (body.utm_medium !== void 0) {
    const raw = String(body.utm_medium ?? "").trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9_-]{0,29}$/.test(raw))
      return c.json({ error: "utm_medium must be 1-30 characters: letters, digits, - or _" }, 400);
    utmMedium = raw;
  }
  if (body.currency !== void 0 && !isCurrency(body.currency))
    return c.json({ error: `currency must be one of ${CURRENCIES.join(", ")}` }, 400);
  // "" or null: follow the reporting currency again.
  if (body.market === "") body.market = null;
  if (body.market !== void 0 && body.market !== null && !isMarket(body.market))
    return c.json({ error: `market must be one of ${Object.keys(MARKETS).join(", ")}` }, 400);
  const before = await getSettings(c.env.DB, accountId).catch(() => null);
  // Relabels every figure; it does not convert them. Recorded so the audit trail
  // explains why last month's numbers changed their symbol.
  if (body.currency !== void 0 && before?.currency !== body.currency) {
    await setCurrency(c.env.DB, accountId, body.currency);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.currency_changed", entity_type: "account", entity_id: accountId,
      summary: `Reporting currency ${before?.currency ?? "USD"} \u2192 ${body.currency} (figures relabelled, not converted)`,
      meta: { from: before?.currency ?? null, to: body.currency }
    });
  }
  // Which holidays and occasions the account sees. Picked, it no longer
  // follows the currency; null makes it follow again.
  if (body.market !== void 0 && (before?.market ?? null) !== body.market) {
    await setMarket(c.env.DB, accountId, body.market);
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.market_changed", entity_type: "account", entity_id: accountId,
      summary: body.market ? `Market for occasions set to ${MARKETS[body.market]}` : "Market for occasions follows the reporting currency again",
      meta: { from: before?.market ?? null, to: body.market }
    });
  }
  const dialSent = body.social_requires_approval !== void 0;
  const to = !!body.social_requires_approval;
  if (dialSent) await setSocialApproval(c.env.DB, accountId, to);
  if (threshold.value !== void 0 || selfApprove !== void 0)
    await setApprovalPolicy(c.env.DB, accountId, { approvals_required: threshold.value, allow_self_approve: selfApprove });
  if (budget.value !== void 0) await setBudgetThreshold(c.env.DB, accountId, budget.value);
  if (body.utm_enabled !== void 0 || utmMedium !== void 0)
    await setUtm(c.env.DB, accountId, { enabled: body.utm_enabled, medium: utmMedium });
  if (body.link_tracking !== void 0) {
    // Short links live on mrkd's own domain. On a free, unverified signup
    // they are a redirect service for anyone -- one phishing link could get
    // the domain blocklisted for every customer and the login page with it.
    if (body.link_tracking) {
      const { billing } = await planLimits(c.env, accountId);
      if (!billing?.plan || billing.plan === "free")
        return c.json({ error: "click tracking is on paid plans \u2014 upgrade to turn it on", upgrade: true }, 402);
    }
    await setLinkTracking(c.env.DB, accountId, body.link_tracking);
  }
  const from = before?.social_requires_approval;
  if (dialSent && from !== to) {
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.approval_changed",
      entity_type: "account",
      entity_id: accountId,
      summary: to ? "Turned ON the approval requirement for social posts" : "Turned OFF the approval requirement for social posts",
      meta: { from: from ?? null, to }
    });
  }
  const movedThreshold = threshold.value !== void 0 && before?.approvals_required !== threshold.value;
  const movedSelf = selfApprove !== void 0 && before?.allow_self_approve !== selfApprove;
  if (movedThreshold || movedSelf) {
    const parts = [];
    if (movedThreshold) parts.push(`sign-off now needs ${threshold.value} approval${threshold.value === 1 ? "" : "s"}`);
    if (movedSelf) parts.push(selfApprove ? "authors may approve their own posts" : "authors may no longer approve their own posts");
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.approval_policy_changed",
      entity_type: "account",
      entity_id: accountId,
      summary: `Changed the approval policy \u2014 ${parts.join("; ")}`,
      meta: {
        ...movedThreshold ? { approvals_required: { from: before?.approvals_required ?? null, to: threshold.value } } : {},
        ...movedSelf ? { allow_self_approve: { from: before?.allow_self_approve ?? null, to: selfApprove } } : {}
      }
    });
  }
  const movedBudget = budget.value !== void 0 && before?.budget_approval_cents !== budget.value;
  if (movedBudget) {
    const wasOn = !!before?.budget_approval_cents;
    const nowOn = budget.value > 0;
    await auditAsUser(c.env.DB, accountId, c.get("userId"), {
      action: "settings.budget_approval_changed",
      entity_type: "account",
      entity_id: accountId,
      summary: nowOn ? `Campaign budgets above ${formatCents(budget.value, await accountCurrency(c.env.DB, accountId))} now need approval` : "Turned OFF budget approval for campaigns",
      meta: { from: before?.budget_approval_cents ?? null, to: budget.value, was_enabled: wasOn, is_enabled: nowOn }
    });
  }
  return c.json(await getSettings(c.env.DB, accountId));
});
