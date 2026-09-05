import { htmlToText, validateUrl } from "../brain/importer";
import { extractJsonObject } from "../ai/json";

// src/research/competitor.ts
export async function analyzeCompetitor(url, model, fetchImpl = fetch) {
  const clean = validateUrl(url);
  const res = await fetchImpl(clean, { headers: { "user-agent": "PUSH-Marketing-System-Bot/1.0" }, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error("redirects not allowed");
  if (!res.ok) throw new Error("fetch failed");
  const text = htmlToText(await res.text()).slice(0, 8e3);
  const system = `You are a competitive-strategy analyst. Analyze ONLY the provided website text \u2014 do NOT invent facts, traffic numbers, revenue, or follower counts you cannot see in the text. If something isn't evident, say so or leave it general. Output ONLY a JSON object with keys: name (string), positioning (string), offerings (string[]), strengths (string[]), weaknesses (string[]), opportunities_for_us (string[] \u2014 concrete gaps a competitor could exploit). No commentary.`;
  const user = `Competitor website text:
${text}

Return the JSON competitive analysis now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject(raw2);
  if (!obj) throw new Error("could not parse analysis");
  return sanitize(obj);
}
function sanitize(o) {
  const str = (v) => typeof v === "string" ? v.slice(0, 800) : "";
  const arr = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 10).map((x) => x.slice(0, 300)) : [];
  return { name: str(o.name) || "Competitor", positioning: str(o.positioning), offerings: arr(o.offerings), strengths: arr(o.strengths), weaknesses: arr(o.weaknesses), opportunities_for_us: arr(o.opportunities_for_us) };
}
