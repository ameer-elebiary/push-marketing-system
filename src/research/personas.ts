import { extractJsonObject } from "../ai/json";

// src/research/personas.ts
export async function generatePersonas(brandContext, notes, model) {
  const system = `You are an audience strategist. Using the brand context (and optional notes), produce 2-4 realistic buyer personas for THIS brand. Base them on the brand's stated audience/voice/offers \u2014 do not contradict them. Output ONLY a JSON object { "personas": [ { "name": string (a short persona label like "Busy Cafe Owner"), "snapshot": string (age/role/context, 1-2 sentences), "goals": string[], "pains": string[], "channels": string[] (where they spend time), "hooks": string[] (messaging angles that resonate) } ] }. No commentary.`;
  const user = `Brand context:
${brandContext}

Notes: ${notes || "(none)"}

Return the personas JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject(raw2);
  if (!obj || !Array.isArray(obj.personas)) throw new Error("could not parse personas");
  return { personas: sanitizePersonas(obj.personas) };
}
function sanitizePersonas(list) {
  const str = (v) => typeof v === "string" ? v.slice(0, 500) : "";
  const arr = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 8).map((x) => x.slice(0, 200)) : [];
  return list.filter((p) => p && typeof p === "object").slice(0, 4).map((p) => ({
    name: str(p.name),
    snapshot: str(p.snapshot),
    goals: arr(p.goals),
    pains: arr(p.pains),
    channels: arr(p.channels),
    hooks: arr(p.hooks)
  }));
}
