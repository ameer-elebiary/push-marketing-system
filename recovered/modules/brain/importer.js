// src/brain/importer.ts
async function importBrandFromUrl(url, model, fetchImpl = fetch) {
  const clean = validateUrl(url);
  const res = await fetchImpl(clean, { headers: { "user-agent": "PUSH-Marketing-System-Bot/1.0" }, redirect: "manual" });
  if (res.status >= 300 && res.status < 400) throw new Error("redirects not allowed");
  if (!res.ok) throw new Error("fetch failed");
  const html2 = await res.text();
  const text = htmlToText(html2).slice(0, 6e3);
  const system = `You extract a brand profile from website text. Output ONLY a JSON object with keys: name (string), voice (string describing tone), audience (string), offers (array of short strings), donts (array of short strings the brand should avoid). No commentary.`;
  const user = `Website text:
${text}

Return the JSON brand profile now.`;
  const raw2 = await model(system, user);
  const obj = extractJsonObject(raw2);
  if (!obj) throw new Error("could not parse brand profile");
  return sanitizeProposal(obj);
}
__name(importBrandFromUrl, "importBrandFromUrl");
function validateUrl(url) {
  let u;
  try {
    u = new URL(url.trim());
  } catch {
    throw new Error("invalid url");
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("url must be http(s)");
  if (u.username || u.password) throw new Error("credentials not allowed in url");
  let host = u.hostname.toLowerCase();
  if (host.endsWith(".")) host = host.slice(0, -1);
  const bare = host.replace(/^\[/, "").replace(/\]$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || bare === "::1" || bare === "0.0.0.0" || bare === "0000:0000:0000:0000:0000:0000:0000:0001" || /^127\./.test(bare) || /^10\./.test(bare) || /^192\.168\./.test(bare) || /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(bare) || /^169\.254\./.test(bare) || /^fe80:/i.test(bare) || /^fc/i.test(bare) || /^fd/i.test(bare)) throw new Error("url host not allowed");
  return u.toString();
}
__name(validateUrl, "validateUrl");
function htmlToText(html2) {
  return html2.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/\s+/g, " ").trim();
}
__name(htmlToText, "htmlToText");
function extractJsonObject(text) {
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
__name(extractJsonObject, "extractJsonObject");
function sanitizeProposal(o) {
  const str = /* @__PURE__ */ __name((v) => typeof v === "string" ? v.slice(0, 500) : void 0, "str");
  const arr = /* @__PURE__ */ __name((v) => Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 8).map((x) => x.slice(0, 200)) : void 0, "arr");
  return { name: str(o.name), voice: str(o.voice), audience: str(o.audience), offers: arr(o.offers), donts: arr(o.donts) };
}
__name(sanitizeProposal, "sanitizeProposal");
