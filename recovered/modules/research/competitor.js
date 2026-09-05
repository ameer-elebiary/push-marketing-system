// src/research/competitor.ts
async function analyzeCompetitor(url, model, fetchImpl = fetch) {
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
  const obj = extractJsonObject2(raw2);
  if (!obj) throw new Error("could not parse analysis");
  return sanitize(obj);
}
__name(analyzeCompetitor, "analyzeCompetitor");
function extractJsonObject2(text) {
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
__name(extractJsonObject2, "extractJsonObject");
function sanitize(o) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 800) : "", "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 10).map((x) => x.slice(0, 300)) : [], "arr");
  return { name: str(o.name) || "Competitor", positioning: str(o.positioning), offerings: arr(o.offerings), strengths: arr(o.strengths), weaknesses: arr(o.weaknesses), opportunities_for_us: arr(o.opportunities_for_us) };
}
__name(sanitize, "sanitize");
