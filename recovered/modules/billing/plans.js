// src/billing/plans.ts
var PLANS = {
  free: { key: "free", name: "Free", priceLabel: "$0", limits: { brands: 1, generationsPerMonth: 30, members: 1, connections: 1 } },
  starter: { key: "starter", name: "Starter", priceLabel: "$29/mo", limits: { brands: 3, generationsPerMonth: 300, members: 3, connections: 3 } },
  pro: { key: "pro", name: "Pro", priceLabel: "$99/mo", limits: { brands: -1, generationsPerMonth: 2e3, members: 10, connections: -1 } }
};
function planFor(key) {
  return PLANS[key ?? "free"] ?? PLANS.free;
}
__name(planFor, "planFor");
function withinLimit(used, limit) {
  return limit === -1 || used < limit;
}
__name(withinLimit, "withinLimit");
