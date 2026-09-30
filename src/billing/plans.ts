import type { Env, PlanKey } from "../types";

// src/billing/plans.ts
//
// ─── OWNER DECISIONS: prices and limits ─────────────────────────────────────
// The ONE place plan numbers live. The pricing page, Settings > Plan & billing,
// /api/plans and every limit check read from here. Source: docs/pricing-memo.md
// section 1 (27 Sept 2026). Change a number here and it changes everywhere.
//
// Prices are display only. What a customer is actually charged is the price
// object in the Stripe or Paddle dashboard; keep the two in step
// (docs/billing-setup.md). Amounts are integer US cents. -1 means unlimited.
//
// Still open (see docs/billing-setup.md, "Open decisions"):
//   - Agency "then $10 per extra brand": not sold yet; Agency stops at 15.
//   - Egypt EGP prices (memo section 3): not wired; Paddle can do it with
//     country price overrides, Stripe needs separate prices.
//   - Founding offer (40% off, first 50): a coupon/discount in the dashboard.
const PLAN_TABLE = {
  free: { name: "Free", monthlyCents: 0, annualMonthlyCents: 0,
    limits: { brands: 1, generationsPerMonth: 30, members: 1, connections: 2 } },
  starter: { name: "Starter", monthlyCents: 2900, annualMonthlyCents: 2400,
    limits: { brands: 2, generationsPerMonth: 300, members: 3, connections: -1 } },
  pro: { name: "Pro", monthlyCents: 7900, annualMonthlyCents: 6600,
    limits: { brands: 5, generationsPerMonth: 1200, members: 10, connections: -1 } },
  // 150 drafts per brand, pooled: 15 x 150.
  agency: { name: "Agency", monthlyCents: 17900, annualMonthlyCents: 14900,
    limits: { brands: 15, generationsPerMonth: 2250, members: -1, connections: -1 } },
};
// Both pegged to the dollar, so shown next to the USD price (memo section 3).
export const PEGS = { SAR: 3.75, AED: 3.6725 };
// ────────────────────────────────────────────────────────────────────────────

export type Interval = "monthly" | "annual";
export const INTERVALS: Interval[] = ["monthly", "annual"];
export const PAID_PLANS: PlanKey[] = ["starter", "pro", "agency"];

const usd = (cents: number) => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);

export var PLANS: Record<PlanKey, any> = Object.fromEntries(
  Object.entries(PLAN_TABLE).map(([key, p]) => [key, {
    key,
    name: p.name,
    monthlyCents: p.monthlyCents,
    annualMonthlyCents: p.annualMonthlyCents,
    priceLabel: p.monthlyCents ? `${usd(p.monthlyCents)}/mo` : "$0",
    annualLabel: p.annualMonthlyCents ? `${usd(p.annualMonthlyCents)}/mo billed yearly` : "",
    localLabel: p.monthlyCents
      ? `about SAR ${Math.round(p.monthlyCents / 100 * PEGS.SAR)} or AED ${Math.round(p.monthlyCents / 100 * PEGS.AED)}`
      : "",
    limits: p.limits,
  }]),
) as any;

export function planFor(key) {
  return PLANS[key ?? "free"] ?? PLANS.free;
}
export function withinLimit(used, limit) {
  return limit === -1 || used < limit;
}

export type Provider = "stripe" | "paddle";

/** e.g. STRIPE_PRICE_PRO_MONTHLY, PADDLE_PRICE_AGENCY_ANNUAL. */
export function priceEnvName(provider: Provider, plan: PlanKey, interval: Interval) {
  return `${provider}_PRICE_${plan}_${interval}`.toUpperCase();
}

/**
 * Price ids from before the four-tier plans, still honoured so nobody who pays
 * on one loses their plan. The old $99 Pro (unlimited brands, 2,000 drafts)
 * maps to Agency, the only new tier that takes nothing away from it; the old
 * Starter keeps its name. Migration 0026 moves stored `pro` rows the same way.
 */
const LEGACY_PRICES: Array<[keyof Env, PlanKey]> = [
  ["STRIPE_PRICE_PRO", "agency"],
  ["STRIPE_PRICE_STARTER", "starter"],
];

/** The provider's price id for a plan, or undefined when the owner has not set it. */
export function priceIdFor(env: Env, provider: Provider, plan: PlanKey, interval: Interval): string | undefined {
  const v = (env as any)[priceEnvName(provider, plan, interval)];
  return typeof v === "string" && v ? v : undefined;
}

/**
 * Which plan a price id pays for. Only ids configured in env count, so a price
 * the owner never mapped can never grant a plan. null = unknown price.
 */
export function planForPrice(env: Env, provider: Provider, priceId: unknown): PlanKey | null {
  if (typeof priceId !== "string" || !priceId) return null;
  for (const plan of PAID_PLANS) {
    for (const interval of INTERVALS) {
      if (priceIdFor(env, provider, plan, interval) === priceId) return plan;
    }
  }
  if (provider === "stripe") {
    for (const [name, plan] of LEGACY_PRICES) if ((env as any)[name] === priceId) return plan;
  }
  return null;
}
