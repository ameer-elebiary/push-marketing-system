// src/approval/budget.ts
var MAX_BUDGET_CENTS = 1e12;
function normalizeCents(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return n === Infinity ? MAX_BUDGET_CENTS : 0;
  const t = Math.trunc(n);
  if (t <= 0) return 0;
  return Math.min(t, MAX_BUDGET_CENTS);
}
__name(normalizeCents, "normalizeCents");
function isCentsInput(v) {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= MAX_BUDGET_CENTS;
}
__name(isCentsInput, "isCentsInput");
function evaluateBudgetChange(input2) {
  const from = normalizeCents(input2.current);
  const amount = normalizeCents(input2.requested);
  const threshold = normalizeCents(input2.threshold);
  if (amount === from) return { effect: "none", amount, from };
  if (amount < from) return { effect: "apply", amount, from };
  if (threshold <= 0) return { effect: "apply", amount, from };
  return { effect: amount > threshold ? "review" : "apply", amount, from };
}
__name(evaluateBudgetChange, "evaluateBudgetChange");
function formatCents(cents) {
  const n = normalizeCents(cents);
  return "$" + (n / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
__name(formatCents, "formatCents");
