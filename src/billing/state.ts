import type { Env } from "../types";
import type { Provider } from "./plans";
import { getAccountBilling, setAccountPlanAt } from "../db/accounts";
import { auditAsSystem } from "../db/audit-actor";

// src/billing/state.ts — what both providers share: which one is on, event
// dedupe, checkout binding, and the one place a webhook changes a plan.

/**
 * The provider new checkouts go to, or null for "billing off". Off unless
 * BILLING_PROVIDER names one AND its keys are set, so a half-configured
 * provider shows "billing isn't turned on" instead of a broken checkout.
 * Webhooks do not depend on this: each runs when its own secret is set, so
 * switching provider never strands the other one's subscribers.
 */
export function billingProvider(env: Env): Provider | null {
  const want = String(env.BILLING_PROVIDER ?? "").trim().toLowerCase();
  if (want === "stripe" && env.STRIPE_SECRET_KEY) return "stripe";
  if (want === "paddle" && env.PADDLE_API_KEY && env.PADDLE_CLIENT_TOKEN) return "paddle";
  return null;
}

/** Was this event handled to the end before? */
export async function eventDone(db, provider: Provider, eventId: string) {
  return !!(await db.prepare("SELECT 1 AS x FROM billing_events WHERE provider = ? AND event_id = ?").bind(provider, eventId).first());
}

/**
 * Record an event as handled. Written only AFTER the handler finished, so a
 * Worker killed mid-handler (CPU limit, deploy) leaves no row and the
 * provider's retry is processed. Handlers apply whole, time-guarded state, so
 * two concurrent deliveries both running is harmless.
 */
export async function markEventDone(db, provider: Provider, eventId: string, now = Date.now()) {
  await db.prepare("INSERT OR IGNORE INTO billing_events (provider, event_id, received_at) VALUES (?, ?, ?)")
    .bind(provider, eventId, now).run();
}

export async function recordCheckout(db, provider: Provider, ref: string, accountId: string, plan: string, now = Date.now()) {
  await db.prepare("INSERT OR REPLACE INTO billing_checkouts (provider, ref, account_id, plan, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(provider, ref, accountId, plan, now).run();
}

/** The account that started this checkout, or null when this server never did. */
export async function checkoutAccount(db, provider: Provider, ref: unknown): Promise<string | null> {
  if (typeof ref !== "string" || !ref) return null;
  const r = await db.prepare("SELECT account_id FROM billing_checkouts WHERE provider = ? AND ref = ?").bind(provider, ref).first();
  return r?.account_id ?? null;
}

function statusAction(status) {
  switch (status) {
    case "past_due":
      return "plan.past_due";
    case "canceling":
      return "plan.canceling";
    case "canceled":
      return "plan.canceled";
    case "active":
      return "plan.renewed";
    default:
      return "plan.status_changed";
  }
}

/**
 * Apply a plan from a provider event that happened at `at` (ms). An event older
 * than the last one applied is dropped (out-of-order delivery). Audits only a
 * real change, so a repeated event never writes a second "plan.changed".
 */
export async function applyPlan(db, accountId, plan, status, at: number, provider: Provider) {
  const before = await getAccountBilling(db, accountId).catch(() => null);
  const written = await setAccountPlanAt(db, accountId, plan, status, at);
  if (!written) return false;
  const samePlan = before?.plan === plan;
  const sameStatus = before?.plan_status === status;
  if (samePlan && sameStatus) return true;
  const fromPlan = before?.plan ?? "unknown";
  const fromStatus = before?.plan_status ?? "unknown";
  const action = samePlan ? statusAction(status) : "plan.changed";
  const summary = samePlan ? `Subscription ${fromStatus} → ${status} (plan ${plan})` : `Plan changed from ${fromPlan} to ${plan}`;
  await auditAsSystem(db, accountId, {
    action,
    entity_type: "account",
    entity_id: accountId,
    summary,
    // `from`/`to` are the plan keys (kept for existing readers); status fields are additive.
    meta: { from: fromPlan, to: plan, from_status: fromStatus, status, provider }
  });
  return true;
}
