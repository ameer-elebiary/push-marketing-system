import type { Env } from "../types";
import type { HiggsfieldStatus, HiggsfieldSubmit, HiggsfieldUpload } from "../types";

// src/publish/videogen.ts
var HF_BASE = "https://platform.higgsfield.ai";
var MOTION_PROMPT = "Subtle cinematic product motion, gentle zoom and light sweep, social media promo, no text.";
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function findVideoUrl(node) {
  const urls = [];
  const walk = (n) => {
    if (n == null) return;
    if (typeof n === "string") {
      if (/^https?:\/\//i.test(n)) urls.push(n);
      return;
    }
    if (Array.isArray(n)) {
      for (const v of n) walk(v);
      return;
    }
    if (typeof n === "object") {
      for (const v of Object.values(n)) walk(v);
    }
  };
  walk(node);
  if (urls.length === 0) return null;
  return urls.find((u) => u.toLowerCase().includes(".mp4")) ?? urls.find((u) => u.toLowerCase().includes("video")) ?? null;
}
export async function imageToVideo(env: Env, imageBytes, fetchImpl = fetch, opts: Record<string, any> = {}) {
  if (!env.HF_API_KEY || !env.HF_API_SECRET) return null;
  const AUTH = `Key ${env.HF_API_KEY}:${env.HF_API_SECRET}`;
  const attempts = opts.attempts ?? 8;
  const delayMs = opts.delayMs ?? 2500;
  try {
    const upRes = await fetchImpl(`${HF_BASE}/files/generate-upload-url`, {
      method: "POST",
      headers: { Authorization: AUTH, "content-type": "application/json" },
      body: JSON.stringify({ content_type: "image/jpeg" })
    });
    if (!upRes.ok) return null;
    const up = await upRes.json<HiggsfieldUpload>().catch(() => null);
    const publicUrl = up?.public_url;
    const uploadUrl = up?.upload_url;
    if (!publicUrl || !uploadUrl) return null;
    const putRes = await fetchImpl(uploadUrl, {
      method: "PUT",
      headers: { "content-type": "image/jpeg" },
      body: imageBytes
    });
    if (!putRes.ok) return null;
    const subRes = await fetchImpl(`${HF_BASE}/v1/image2video/dop`, {
      method: "POST",
      headers: { Authorization: AUTH, "content-type": "application/json" },
      body: JSON.stringify({
        params: {
          model: "dop-turbo",
          prompt: MOTION_PROMPT,
          input_images: [{ type: "image_url", image_url: publicUrl }]
        }
      })
    });
    if (!subRes.ok) return null;
    const sub = await subRes.json<HiggsfieldSubmit>().catch(() => null);
    if (!sub) return null;
    const requestId = sub.request_id ?? sub.id;
    const statusUrl = sub.status_url ?? (requestId ? `${HF_BASE}/requests/${requestId}/status` : null);
    if (!statusUrl) return null;
    for (let i = 0; i < attempts; i++) {
      const stRes = await fetchImpl(statusUrl, { headers: { Authorization: AUTH } });
      if (stRes.ok) {
        const st = await stRes.json<HiggsfieldStatus>().catch(() => null);
        const state = String(st?.status ?? st?.state ?? "").toLowerCase();
        if (/(fail|error|cancel|reject)/.test(state)) return null;
        if (/(done|complet|success|succeed|finish|ready)/.test(state)) {
          const videoUrl = findVideoUrl(st);
          if (!videoUrl) return null;
          const vidRes = await fetchImpl(videoUrl);
          if (!vidRes.ok) return null;
          return new Uint8Array(await vidRes.arrayBuffer());
        }
      }
      if (i < attempts - 1) await sleep(delayMs);
    }
    return null;
  } catch {
    return null;
  }
}
