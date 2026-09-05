// src/strategy/plan.ts
async function buildStrategy(brandContext, winners, notes, model) {
  const winnersBlock = winners.length ? `Posts that already performed well (make the strategy lean into what works):
${winners.map((w, i) => `- ${w}`).join("\n")}` : "(no performance data yet)";
  const system = `You are a senior content strategist. From the brand context, its winning posts, and optional notes, produce a concrete content strategy for THIS brand. Ground it in the brand's stated audience/voice/offers \u2014 do not contradict them. Output ONLY a JSON object:
{ "positioning_summary": string,
  "pillars": [ { "theme": string, "why": string } ],
  "cadence": [ { "platform": string, "frequency": string, "formats": string[] } ],
  "angles_by_persona": [ { "persona": string, "angles": string[] } ],
  "starter_calendar": [ { "week": number, "platform": string, "pillar": string, "idea": string, "goal": string } ] }
The "goal" in each calendar item is a short, ready-to-use content goal (one line) that could be handed to a post generator. No commentary.`;
  const user = `Brand context:
${brandContext}

${winnersBlock}

Notes: ${notes || "(none)"}

Return the strategy JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject6(raw2);
  if (!obj) throw new Error("could not parse strategy");
  return sanitize3(obj);
}
__name(buildStrategy, "buildStrategy");
function extractJsonObject6(text) {
  const start = text.indexOf("{");
  if (start === -1) return null;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}
__name(extractJsonObject6, "extractJsonObject");
function sanitize3(o) {
  const str = /* @__PURE__ */ __name((v, n) => typeof v === "string" ? v.slice(0, n) : "", "str");
  const arr = /* @__PURE__ */ __name((v, max, len) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, max).map((x) => x.slice(0, len)) : [], "arr");
  const pillars = Array.isArray(o.pillars) ? o.pillars.filter((p) => p && typeof p === "object").slice(0, 8).map((p) => ({ theme: str(p.theme, 300), why: str(p.why, 300) })) : [];
  const cadence = Array.isArray(o.cadence) ? o.cadence.filter((c) => c && typeof c === "object").slice(0, 10).map((c) => ({ platform: str(c.platform, 120), frequency: str(c.frequency, 120), formats: arr(c.formats, 6, 80) })) : [];
  const angles = Array.isArray(o.angles_by_persona) ? o.angles_by_persona.filter((a) => a && typeof a === "object").slice(0, 8).map((a) => ({ persona: str(a.persona, 120), angles: arr(a.angles, 8, 200) })) : [];
  const calendar = Array.isArray(o.starter_calendar) ? o.starter_calendar.filter((c) => c && typeof c === "object").slice(0, 16).map((c) => ({
    week: typeof c.week === "number" && isFinite(c.week) ? c.week : 0,
    platform: str(c.platform, 120),
    pillar: str(c.pillar, 120),
    idea: str(c.idea, 300),
    goal: str(c.goal, 200)
  })) : [];
  return {
    positioning_summary: str(o.positioning_summary, 1500),
    pillars,
    cadence,
    angles_by_persona: angles,
    starter_calendar: calendar
  };
}
__name(sanitize3, "sanitize");
