#!/usr/bin/env node
/**
 * Generate logo concepts with Gemini's image models ("nano banana").
 *
 * The app already talks to this API for post images (src/ai/image-gemini.ts);
 * this is the same call from the command line, so one free AI Studio key does
 * both jobs.
 *
 *   GEMINI_API_KEY=... node tools/logo.mjs --n 4 --out .logos
 *   node tools/logo.mjs --ref /tmp/ph_accent_360.png --n 4
 *
 * Reference images matter more than a long prompt. These models take an image
 * as input and hold onto its style — feeding the PUSH Holding mark asks for a
 * sibling to it, which no amount of describing gets you.
 *
 * --prompt reads a file so the brief can be edited without touching this.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const URL_BASE = "https://generativelanguage.googleapis.com/v1beta/interactions";
const DEFAULT_MODEL = "gemini-3.1-flash-image";   // Flash has a free tier; Pro does not.

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
}

/** Fall back to .dev.vars so the key lives in one place. */
function apiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    const line = readFileSync(new URL("../.dev.vars", import.meta.url), "utf8")
      .split("\n").find((l) => l.startsWith("GEMINI_API_KEY="));
    if (line) return line.slice("GEMINI_API_KEY=".length).trim();
  } catch {}
  return null;
}

/** Same defensive walk as src/ai/image-gemini.ts: find any base64 image. */
function extractImages(payload, out = []) {
  if (!payload || typeof payload !== "object") return out;
  if (Array.isArray(payload)) {
    for (const item of payload) extractImages(item, out);
    return out;
  }
  const inline = payload.inlineData ?? payload.inline_data;
  if (inline?.data) out.push(inline.data);
  else {
    const mime = payload.mime_type ?? payload.mimeType ?? "";
    if ((payload.type === "image" || String(mime).startsWith("image/")) && typeof payload.data === "string") {
      out.push(payload.data);
    }
  }
  for (const v of Object.values(payload)) extractImages(v, out);
  return out;
}

async function generate(key, model, prompt, refs) {
  const input = [{ type: "text", text: prompt }];
  for (const ref of refs) {
    input.push({
      type: "image",
      mime_type: ref.endsWith(".jpg") || ref.endsWith(".jpeg") ? "image/jpeg" : "image/png",
      data: readFileSync(ref).toString("base64"),
    });
  }
  const res = await fetch(URL_BASE, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ model, input }),
  });
  if (!res.ok) {
    throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  return extractImages(await res.json());
}

const key = apiKey();
if (!key) {
  console.error(
    "No GEMINI_API_KEY.\n" +
    "  Get a free one at https://aistudio.google.com/apikey, then either:\n" +
    "    export GEMINI_API_KEY=...\n" +
    "  or add GEMINI_API_KEY=... to .dev.vars (which also switches the app's\n" +
    "  post-image generation over to Gemini).",
  );
  process.exit(1);
}

const n = Number(arg("n", 4));
const outDir = arg("out", ".logos");
const model = arg("model", DEFAULT_MODEL);
const promptFile = arg("prompt", null);
const refs = process.argv.filter((a, i) => process.argv[i - 1] === "--ref");

const prompt = promptFile
  ? readFileSync(promptFile, "utf8")
  : readFileSync(new URL("./logo-brief.txt", import.meta.url), "utf8");

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

console.log(`model: ${model}\nvariations: ${n}${refs.length ? `\nreferences: ${refs.join(", ")}` : ""}\n`);

let saved = 0;
for (let i = 1; i <= n; i++) {
  try {
    const images = await generate(key, model, prompt, refs);
    if (!images.length) {
      console.log(`  ${i}. no image returned`);
      continue;
    }
    for (const [j, b64] of images.entries()) {
      const path = join(outDir, `logo-${String(i).padStart(2, "0")}${j ? `-${j}` : ""}.png`);
      writeFileSync(path, Buffer.from(b64, "base64"));
      console.log(`  ${i}. ${path}`);
      saved++;
    }
  } catch (e) {
    console.log(`  ${i}. ${e.message}`);
  }
}
console.log(`\n${saved} image${saved === 1 ? "" : "s"} in ${outDir}/`);
