import { safeHttpUrl } from "./url";
import { extractJsonObject } from "../ai/json";

// src/research/benchmark.ts
export async function buildBenchmark(topic, own, sources, model) {
  const numbered = sources.length ? sources.map((s, i) => `[Source ${i + 1}] ${s.url}
${s.text}`).join("\n\n---\n\n") : "(no sources provided)";
  const system = `You are a marketing analyst producing a benchmark. You are given the CLIENT'S OWN real numbers and optional industry sources. Compare the client's metrics to industry norms. CRITICAL: a "typical"/industry figure may ONLY be stated as grounded (grounded:true, with its source URL) if it appears in the provided sources. If no source supports an industry figure, either omit that row OR mark grounded:false and label the typical value clearly as "estimate \u2014 no source". Never fabricate a sourced number. Output ONLY JSON { "summary": string, "rows": [ { "metric": string, "yours": string, "typical": string, "verdict": string (e.g. "above average"/"below"/"on par"), "grounded": boolean, "source": string (url, only if grounded), "note": string } ] }. No commentary.`;
  const ownStr = JSON.stringify(own);
  const user = `Topic/industry: ${topic}
Client's own numbers: ${ownStr}
Industry sources:
${numbered}

Return the benchmark JSON now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject(raw2);
  if (!obj || !Array.isArray(obj.rows)) throw new Error("could not parse benchmark");
  return sanitizeBenchmark(obj);
}
function sanitizeBenchmark(o) {
  const str = (v) => typeof v === "string" ? v.slice(0, 400) : "";
  const rows = (Array.isArray(o.rows) ? o.rows : []).filter((r) => r && typeof r === "object").slice(0, 15).map((r) => {
    const grounded = r.grounded === true;
    const row = {
      metric: str(r.metric),
      yours: str(r.yours),
      typical: str(r.typical),
      verdict: str(r.verdict),
      grounded
    } as { metric: string; yours: string; typical: string; verdict: string; grounded: boolean; source?: string; note?: string };
    const src = safeHttpUrl(r.source);
    if (grounded && src) row.source = src.slice(0, 400);
    if (typeof r.note === "string" && r.note) row.note = r.note.slice(0, 400);
    return row;
  });
  return { summary: str(o.summary), rows };
}
