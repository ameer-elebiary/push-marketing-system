import type { Env } from "../types";
import { recordFollowers } from "../db/audience";
import { auditAsUser } from "../db/audit-actor";
import { addFact, createBrand } from "../db/brands";
import { recordMetric } from "../db/metrics";
import { insertDrafts, listPosts, markPublished, setStatus } from "../db/posts";
import { saveReport } from "../db/research";
import { setActiveBrand } from "../db/settings";

// src/demo/seed.ts
export async function seedDemo(env: Env, accountId, userId) {
  const now = Date.now();
  const brand = await createBrand(env.DB, accountId, "Demo \u2014 Nimbus Coffee");
  await addFact(env.DB, accountId, brand.id, "voice", "warm, witty, effortless \u2014 never corporate");
  await addFact(env.DB, accountId, brand.id, "audience", "urban 22\u201335 remote workers & cafe regulars");
  await addFact(env.DB, accountId, brand.id, "offer", "single-origin subscription, cozy co-working cafe");
  await addFact(env.DB, accountId, brand.id, "dont", "never discount below 15%; no politics");
  await setActiveBrand(env.DB, accountId, brand.id);
  const igBodies = [
    "Weekend plans? Start them here \u2615 New single-origin just dropped.",
    "Your laptop + our Wi-Fi + a flat white = productive bliss."
  ];
  const liBodies = ["We roast Monday, it's on your desk Wednesday. That's the whole pitch."];
  const ttBodies = ["POV: you found the cafe that actually lets you stay all day."];
  await insertDrafts(env.DB, accountId, brand.id, "instagram", "drive weekend footfall", igBodies);
  await insertDrafts(env.DB, accountId, brand.id, "linkedin", "grow the subscription", liBodies);
  await insertDrafts(env.DB, accountId, brand.id, "tiktok", "brand awareness", ttBodies);
  const seededPosts = igBodies.length + liBodies.length + ttBodies.length;
  const posts = await listPosts(env.DB, accountId);
  let approvedCount = 0;
  let publishedCount = 0;
  const seedMetric = async (idx, impressions, clicks, spendC, revC, publish, likes = 0, comments = 0, shares = 0) => {
    const p = posts[idx];
    if (!p) return;
    await setStatus(env.DB, accountId, p.id, "approved");
    approvedCount++;
    if (publish) {
      await markPublished(env.DB, accountId, p.id, now);
      publishedCount++;
    }
    await recordMetric(env.DB, accountId, p.id, { impressions, clicks, spend_cents: spendC, revenue_cents: revC, likes, comments, shares });
  };
  await seedMetric(0, 8200, 410, 4e3, 26e3, true, 540, 96, 120);
  await seedMetric(1, 5400, 190, 3e3, 9e3, true, 210, 34, 41);
  await seedMetric(2, 12e3, 250, 8e3, 6e3, true, 180, 22, 15);
  await seedMetric(3, 3e3, 300, 1500, 21e3, false, 620, 140, 210);
  for (const [plat, a, b] of [["instagram", 4200, 4880], ["tiktok", 9100, 10450], ["linkedin", 1300, 1520]]) {
    await recordFollowers(env.DB, accountId, brand.id, plat, a);
    await recordFollowers(env.DB, accountId, brand.id, plat, b);
  }
  const strategy = {
    positioning_summary: "Nimbus is the neighborhood cafe that doubles as your favorite desk \u2014 cozy, unhurried, quietly excellent coffee.",
    pillars: [{ theme: "The third place", why: "Own 'work-friendly cafe' in the city" }, { theme: "Bean stories", why: "Justify premium via origin + craft" }, { theme: "Regulars & rituals", why: "Community drives retention" }],
    cadence: [{ platform: "instagram", frequency: "4\xD7/week", formats: ["reels", "carousels"] }, { platform: "tiktok", frequency: "3\xD7/week", formats: ["POV", "behind-the-bar"] }],
    angles_by_persona: [{ persona: "Remote worker", angles: ["all-day desk", "reliable wifi", "the 3pm reset"] }],
    starter_calendar: [{ week: 1, platform: "instagram", pillar: "The third place", idea: "A day at Nimbus, hour by hour", goal: "show it's the best place to work all day" }]
  };
  await saveReport(env.DB, accountId, brand.id, "strategy", "Content strategy \u2014 Nimbus Coffee", JSON.stringify({ demo: true }), JSON.stringify(strategy));
  await auditAsUser(env.DB, accountId, userId, {
    action: "demo.seeded",
    entity_type: "account",
    entity_id: accountId,
    summary: "Loaded demo data into this account (demo posts were approved/published by the seeder, not by a reviewer)",
    meta: {
      brand_id: brand.id,
      brand_name: brand.name,
      posts: seededPosts,
      approved: approvedCount,
      published: publishedCount,
      reports: 1
    }
  });
  return { brandId: brand.id };
}
