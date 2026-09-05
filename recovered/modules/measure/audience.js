// src/measure/audience.ts
function audienceByPlatform(stats) {
  const byPlat = /* @__PURE__ */ new Map();
  for (const s of stats) {
    const arr = byPlat.get(s.platform) ?? [];
    arr.push(s);
    byPlat.set(s.platform, arr);
  }
  const out = [];
  for (const [platform, arr] of byPlat) {
    const sorted = [...arr].sort((a, b) => b.recorded_at - a.recorded_at);
    const latest = sorted[0];
    const prev = sorted[1];
    out.push({ platform, followers: latest.followers, change: prev ? latest.followers - prev.followers : null, recorded_at: latest.recorded_at });
  }
  return out.sort((a, b) => b.followers - a.followers);
}
__name(audienceByPlatform, "audienceByPlatform");
