import type { Env } from "../types";
import { planFor } from "./plans";
import { getAccountBilling } from "../db/accounts";

// src/billing/enforce.ts
export async function planLimits(env: Env, accountId) {
  const billing = await getAccountBilling(env.DB, accountId);
  return { plan: planFor(billing.plan), billing };
}
