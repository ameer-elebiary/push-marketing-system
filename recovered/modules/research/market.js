// src/research/market.ts
async function fetchSource(url, fetchImpl = fetch) {
  const clean = validateUrl(url);
  const res = await fetchImpl(clean, { headers: { "user-agent": "PUSH-Marketing-System-Bot/1.0" }, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error("redirects not allowed");
  if (!res.ok) throw new Error("fetch failed");
  return { url: clean, text: htmlToText(await res.text()).slice(0, 4e3) };
}
__name(fetchSource, "fetchSource");
async function synthesizeMarket(topic, sources, model) {
  const numbered = sources.map((s, i) => `[Source ${i + 1}] ${s.url}
${s.text}`).join("\n\n---\n\n");
  const system = `You are a market research analyst. Use ONLY the provided sources. NEVER invent market sizes, growth rates, or statistics not present in the sources \u2014 if a number isn't in the sources, say "not stated in sources". Every figure or key claim in your output MUST cite the source it came from by its URL. Output ONLY a JSON object with keys: topic (string), overview (string), size_and_growth (string), trends (string[]), segments (string[]), opportunities (string[]), citations (array of {claim, source} where source is a source URL). No commentary.`;
  const user = `Topic: ${topic}

Sources:
${numbered}

Return the JSON market report now, citing sources for every number/claim.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject3(raw2);
  if (!obj) throw new Error("could not parse market report");
  return sanitize2(topic, obj, sources.map((s) => s.url));
}
__name(synthesizeMarket, "synthesizeMarket");
async function marketFromSources(topic, urls, model, fetchImpl = fetch) {
  const sources = [];
  for (const u of urls.slice(0, 6)) {
    try {
      sources.push(await fetchSource(u, fetchImpl));
    } catch {
    }
  }
  if (sources.length === 0) throw new Error("no readable sources");
  return synthesizeMarket(topic, sources, model);
}
__name(marketFromSources, "marketFromSources");
function extractJsonObject3(text) {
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
__name(extractJsonObject3, "extractJsonObject");
function sanitize2(topic, o, sourceUrls) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 1500) : "", "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 12).map((x) => x.slice(0, 400)) : [], "arr");
  const cites = Array.isArray(o.citations) ? o.citations.filter((c) => c && typeof c.claim === "string" && typeof c.source === "string").slice(0, 20).map((c) => ({ claim: c.claim.slice(0, 400), source: c.source.slice(0, 400) })) : [];
  return {
    topic,
    overview: str(o.overview),
    size_and_growth: str(o.size_and_growth) || "not stated in sources",
    trends: arr(o.trends),
    segments: arr(o.segments),
    opportunities: arr(o.opportunities),
    citations: cites,
    sources: sourceUrls
  };
}
__name(sanitize2, "sanitize");
