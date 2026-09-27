import { isCurrency } from "../measure/currency";
// src/approval/budget.ts
export var MAX_BUDGET_CENTS = 1e12;
export function normalizeCents(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return n === Infinity ? MAX_BUDGET_CENTS : 0;
  const t = Math.trunc(n);
  if (t <= 0) return 0;
  return Math.min(t, MAX_BUDGET_CENTS);
}
export function isCentsInput(v) {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= MAX_BUDGET_CENTS;
}
export function evaluateBudgetChange(input) {
  const from = normalizeCents(input.current);
  const amount = normalizeCents(input.requested);
  const threshold = normalizeCents(input.threshold);
  if (amount === from) return { effect: "none", amount, from };
  if (amount < from) return { effect: "apply", amount, from };
  if (threshold <= 0) return { effect: "apply", amount, from };
  return { effect: amount > threshold ? "review" : "apply", amount, from };
}
// Budgets always show both decimals, in the account's reporting currency.
export function formatCents(cents, currency = "USD") {
  const n = normalizeCents(cents);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: isCurrency(currency) ? currency : "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n / 100);
}
