// src/ai/workersai.ts

/**
 * One chat call to Workers AI, returning the reply text.
 *
 * Models answer in two shapes: the older `{ response }`, and the
 * OpenAI-style `{ choices: [{ message: { content } }] }` the newer ones use
 * (Llama 3.3/4, Gemma 4, gpt-oss). Reading only `response` made every post
 * generation fail once the old default was retired (2026-05-30). A reasoning
 * model can spend the whole budget thinking and return empty content, so an
 * empty answer is an error, never an empty post list.
 */
export async function callWorkersAI(ai, model, system, user) {
  const res = await ai.run(model, {
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    // Arabic costs far more tokens per word than English; 1024 cut posts off.
    max_tokens: 4096
  });
  const out = res?.response ?? res?.choices?.[0]?.message?.content;
  if (typeof out === "string" && out.trim()) return out;
  if (out !== void 0 && out !== null && typeof out !== "string") return JSON.stringify(out);
  throw new Error(`Workers AI ${model} returned no text`);
}
