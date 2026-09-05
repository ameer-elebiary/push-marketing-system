// src/brain/assembler.ts
var LABELS = {
  voice: "VOICE",
  audience: "AUDIENCE",
  offer: "OFFERS",
  do: "DO",
  dont: "DONT",
  sample: "SAMPLE POSTS"
};
var ORDER = ["voice", "audience", "offer", "do", "dont", "sample"];
function assembleBrainContext(brandName, facts) {
  const lines = [`Brand: ${brandName}`, ""];
  for (const kind of ORDER) {
    const items = facts.filter((f) => f.kind === kind);
    if (items.length === 0) continue;
    lines.push(`${LABELS[kind]}:`);
    for (const it of items) lines.push(`- ${it.content}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
__name(assembleBrainContext, "assembleBrainContext");
function assembleLearnings(corrections, approvedBodies, performers = []) {
  const lines = [];
  const recentCorrections = corrections.slice(-5);
  if (recentCorrections.length > 0) {
    lines.push("STYLE CORRECTIONS (the human rewrote the first into the second \u2014 prefer the second style, avoid the first):");
    for (const c of recentCorrections) {
      lines.push(`- BEFORE: ${truncate(c.before)}`);
      lines.push(`  AFTER: ${truncate(c.after)}`);
    }
    lines.push("");
  }
  const top = performers.slice(0, 5);
  if (top.length > 0) {
    lines.push("PROVEN PERFORMERS (these posts made real money \u2014 study what works and make more like them):");
    for (const p of top) {
      const roi = p.roi_pct == null ? "n/a" : `${Math.round(p.roi_pct)}%`;
      lines.push(`- ($${(p.revenue_cents / 100).toFixed(0)} revenue, ${roi} ROI) ${truncate(p.body)}`);
    }
    lines.push("");
  }
  const winners = approvedBodies.slice(0, 5);
  if (winners.length > 0) {
    lines.push("APPROVED WINNERS (the human approved these \u2014 make new posts in this spirit):");
    for (const w of winners) lines.push(`- ${truncate(w)}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
__name(assembleLearnings, "assembleLearnings");
function truncate(s, n = 240) {
  return s.length > n ? s.slice(0, n) + "\u2026" : s;
}
__name(truncate, "truncate");
