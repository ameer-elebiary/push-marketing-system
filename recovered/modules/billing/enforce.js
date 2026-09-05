// src/billing/enforce.ts
async function planLimits(env, accountId) {
  const billing = await getAccountBilling(env.DB, accountId);
  return { plan: planFor(billing.plan), billing };
}
__name(planLimits, "planLimits");
