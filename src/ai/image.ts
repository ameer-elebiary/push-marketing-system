import type { Env } from "../types";
import { DEFAULT_GEMINI_IMAGE_MODEL, generateImageGemini } from "./image-gemini";

// src/ai/image.ts

/** Workers AI. On Cloudflare's free daily allocation, so this is the default. */
export async function generateImage(ai, model, prompt) {
  const res = await ai.run(model, { prompt });
  const b64 = res?.image;
  if (!b64) throw new Error("no image returned");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Pick an image generator for this environment, the same way makeModelFn picks
 * a text one: a configured provider wins, otherwise fall back to Workers AI.
 *
 * Workers AI stays the default deliberately. It costs nothing on Cloudflare's
 * free allocation, so an account with no keys set still generates images
 * rather than erroring.
 */
export function makeImageFn(env: Env, fetchImpl = fetch) {
  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.length > 0) {
    const model = env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL;
    // fetchImpl is threaded rather than defaulted inside generateImageGemini so
    // a test can prove the routing without calling Google. It used to have no
    // seam here, so the one test covering this reached the live API on every
    // run -- and failed whenever the network disagreed.
    return (prompt) => generateImageGemini(env.GEMINI_API_KEY, model, prompt, fetchImpl);
  }
  return (prompt) => generateImage(env.AI, env.WORKERS_AI_IMAGE_MODEL, prompt);
}
