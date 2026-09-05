// src/research/personas.ts
async function generatePersonas(brandContext, notes, model) {
  const system = `You are an audience strategist. Using the brand context (and optional notes), produce 2-4 realistic buyer personas for THIS brand. Base them on the brand's stated audience/voice/offers \u2014 do not contradict them. Output ONLY a JSON object { "personas": [ { "name": string (a short persona label like "Busy Cafe Owner"), "snapshot": string (age/role/context, 1-2 sentences), "goals": string[], "pains": string[], "channels": string[] (where they spend time), "hooks": string[] (messaging angles that resonate) } ] }. No commentary.`;
  const user = `Brand context:
${brandContext}

Notes: ${notes || "(none)"}

Return the personas JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject4(raw2);
  if (!obj || !Array.isArray(obj.personas)) throw new Error("could not parse personas");
  return { personas: sanitizePersonas(obj.personas) };
}
__name(generatePersonas, "generatePersonas");
function extractJsonObject4(text) {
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
__name(extractJsonObject4, "extractJsonObject");
function sanitizePersonas(list) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 500) : "", "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 8).map((x) => x.slice(0, 200)) : [], "arr");
  return list.filter((p) => p && typeof p === "object").slice(0, 4).map((p) => ({
    name: str(p.name),
    snapshot: str(p.snapshot),
    goals: arr(p.goals),
    pains: arr(p.pains),
    channels: arr(p.channels),
    hooks: arr(p.hooks)
  }));
}
__name(sanitizePersonas, "sanitizePersonas");
