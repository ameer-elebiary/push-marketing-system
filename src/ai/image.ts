import type { Env } from "../types";
import { DEFAULT_GEMINI_IMAGE_MODEL, generateImageGemini } from "./image-gemini";
import { generateImageSelfHosted } from "./selfhosted";

// src/ai/image.ts

/**
 * Workers AI. On Cloudflare's free daily allocation, so this is the default.
 *
 * Models differ in both directions. FLUX.2 takes multipart form data, the rest
 * take JSON. Some answer `{ image: base64 }`, others (Phoenix, SDXL) the bytes
 * as a stream -- reading only `image` made those look like failures.
 */
export async function generateImage(ai, model, prompt) {
  let input: any = { prompt };
  if (/flux-2/.test(model)) {
    const form = new FormData();
    form.set("prompt", prompt);
    form.set("width", "1024");
    form.set("height", "1024");
    const r = new Response(form);
    input = { multipart: { body: r.body, contentType: r.headers.get("content-type") } };
  }
  const res = await ai.run(model, input);
  let bytes: Uint8Array | null = null;
  if (typeof res?.image === "string") {
    const binary = atob(res.image);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  } else if (res instanceof ReadableStream || res instanceof ArrayBuffer || ArrayBuffer.isView(res)) {
    bytes = new Uint8Array(await new Response(res as BodyInit).arrayBuffer());
  }
  if (!bytes?.length) throw new Error("no image returned");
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
  let hosted;
  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.length > 0) {
    const model = env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL;
    // fetchImpl is threaded rather than defaulted inside generateImageGemini so
    // a test can prove the routing without calling Google. It used to have no
    // seam here, so the one test covering this reached the live API on every
    // run -- and failed whenever the network disagreed.
    hosted = (prompt) => generateImageGemini(env.GEMINI_API_KEY, model, prompt, fetchImpl);
  } else {
    hosted = (prompt) => generateImage(env.AI, env.WORKERS_AI_IMAGE_MODEL, prompt);
  }
  // Your own model wins when one is configured -- that is the point of running
  // it -- but it is one machine, and machines sleep. When it fails the image
  // still gets made, by the provider that would have run without it.
  // ponytail: no health cache; a down server costs one failed call per image.
  if (env.IMAGE_ENDPOINT) {
    return async (prompt) => {
      try {
        return await generateImageSelfHosted(env.IMAGE_ENDPOINT!, env.SELF_HOSTED_TOKEN, prompt, fetchImpl);
      } catch {
        return hosted(prompt);
      }
    };
  }
  return hosted;
}
