import { planLimits } from "./enforce";
import { withinLimit } from "./plans";
import { currentPeriod, getUsage, incrUsage } from "./usage";

/**
 * Every paid model call counts against the plan's monthly AI allowance, not
 * only post generation: research, site import and screenshot reading used to
 * be free per account, so free signups could spend the Claude budget at will.
 * Refused before the call when the allowance is used up; counted after a call
 * that succeeded.
 */
export async function aiQuota(c, next) {
  const accountId = c.get("accountId");
  const { plan } = await planLimits(c.env, accountId);
  const period = currentPeriod(Date.now());
  const used = await getUsage(c.env.DB, accountId, period);
  if (!withinLimit(used, plan.limits.generationsPerMonth)) {
    return c.json({ error: "monthly AI limit reached — upgrade your plan", upgrade: true }, 402);
  }
  await next();
  if (c.res && c.res.status < 400) await incrUsage(c.env.DB, accountId, period, 1).catch(() => {});
}
