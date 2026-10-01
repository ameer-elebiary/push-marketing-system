import type { Env } from "../types";
import { recordFollowers } from "../db/audience";
import { auditAsUser } from "../db/audit-actor";
import { addFact, createBrand } from "../db/brands";
import { recordMetric, setEnteredResults } from "../db/metrics";
import { insertDrafts, listPosts, markPublished, schedulePost, setStatus } from "../db/posts";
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
  // Only channels mrkd really publishes to may show a Live post, and only a
  // Live post may carry revenue: the demo must not show what the product can't do.
  const tgBodies = [
    "Weekend plans? Start them here \u2615 New single-origin just dropped.",
    "Your laptop + our Wi-Fi + a flat white = productive bliss."
  ];
  const bsBodies = ["We roast Monday, it's on your desk Wednesday. That's the whole pitch."];
  const mdBodies = ["POV: you found the cafe that actually lets you stay all day."];
  // Instagram is posted by hand: one already posted (its reach typed in by the
  // team, no revenue claimed), one scheduled for tomorrow that mrkd will remind
  // about. Shows the hand-posting flow without pretending mrkd posted it.
  const igBodies = [
    "Latte art Friday. Tag us in yours and we'll share our favourite.",
    "Sunday slow pour: the V60 class is back, 11am. Ten seats."
  ];
  await insertDrafts(env.DB, accountId, brand.id, "instagram", "community", igBodies);
  await insertDrafts(env.DB, accountId, brand.id, "telegram", "drive weekend footfall", tgBodies);
  await insertDrafts(env.DB, accountId, brand.id, "bluesky", "grow the subscription", bsBodies);
  await insertDrafts(env.DB, accountId, brand.id, "mastodon", "brand awareness", mdBodies);
  const seededPosts = tgBodies.length + bsBodies.length + mdBodies.length + igBodies.length;
  const posts = await listPosts(env.DB, accountId);
  const byBody = (body) => posts.find((p) => p.brand_id === brand.id && p.body === body);
  let approvedCount = 0;
  let publishedCount = 0;
  const approve = async (body) => {
    const p = byBody(body);
    if (p) { await setStatus(env.DB, accountId, p.id, "approved"); approvedCount++; }
    return p;
  };
  // Out on different days, results arriving over the days after (most on the
  // first), so the ROI chart shows a month, not one spike on seeding day.
  const SHARE = [0.55, 0.3, 0.15];
  const publishWith = async (body, daysAgo, impressions, clicks, spendC, revC, likes, comments, shares) => {
    const p = await approve(body);
    if (!p) return;
    const out = now - daysAgo * 86400000;
    await markPublished(env.DB, accountId, p.id, out);
    publishedCount++;
    const part = (v, i) => i < SHARE.length - 1 ? Math.round(v * SHARE[i]) : v - SHARE.slice(0, -1).reduce((a, f) => a + Math.round(v * f), 0);
    for (let i = 0; i < SHARE.length; i++) {
      await recordMetric(env.DB, accountId, p.id, {
        impressions: part(impressions, i), clicks: part(clicks, i), spend_cents: i === 0 ? spendC : 0, revenue_cents: part(revC, i),
        likes: part(likes, i), comments: part(comments, i), shares: part(shares, i),
      }, Math.min(now, out + (i * 2 + 1) * 3600000 * 12));
    }
  };
  await publishWith(tgBodies[0], 21, 8200, 410, 4e3, 26e3, 540, 96, 120);
  await publishWith(tgBodies[1], 12, 5400, 190, 3e3, 9e3, 210, 34, 41);
  await publishWith(bsBodies[0], 5, 12e3, 250, 8e3, 6e3, 180, 22, 15);
  // Approved, not yet out: no numbers until it runs.
  await approve(mdBodies[0]);
  const igDone = await approve(igBodies[0]);
  if (igDone) {
    await markPublished(env.DB, accountId, igDone.id, now - 4 * 86400000);
    publishedCount++;
    await setEnteredResults(env.DB, accountId, igDone.id, { impressions: 3100, likes: 260, comments: 41, shares: 12 }, now - 3 * 86400000);
  }
  const igNext = await approve(igBodies[1]);
  if (igNext) {
    const t = new Date(now + 86400000); t.setUTCHours(8, 0, 0, 0);
    await schedulePost(env.DB, accountId, igNext.id, t.getTime());
  }
  for (const [plat, a, b] of [["telegram", 4200, 4880], ["bluesky", 9100, 10450], ["mastodon", 1300, 1520]]) {
    await recordFollowers(env.DB, accountId, brand.id, plat, a);
    await recordFollowers(env.DB, accountId, brand.id, plat, b);
  }
  const strategy = {
    positioning_summary: "Nimbus is the neighborhood cafe that doubles as your favorite desk \u2014 cozy, unhurried, quietly excellent coffee.",
    pillars: [{ theme: "The third place", why: "Own 'work-friendly cafe' in the city" }, { theme: "Bean stories", why: "Justify premium via origin + craft" }, { theme: "Regulars & rituals", why: "Community drives retention" }],
    cadence: [{ platform: "telegram", frequency: "4\xD7/week", formats: ["photo + caption", "polls"] }, { platform: "bluesky", frequency: "3\xD7/week", formats: ["short posts", "threads"] }],
    angles_by_persona: [{ persona: "Remote worker", angles: ["all-day desk", "reliable wifi", "the 3pm reset"] }],
    starter_calendar: [{ week: 1, platform: "telegram", pillar: "The third place", idea: "A day at Nimbus, hour by hour", goal: "show it's the best place to work all day" }]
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
