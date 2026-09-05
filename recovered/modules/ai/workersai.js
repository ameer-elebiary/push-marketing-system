// src/ai/workersai.ts
async function callWorkersAI(ai, model, system, user) {
  const res = await ai.run(model, {
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    max_tokens: 1024
  });
  const out = res?.response;
  if (typeof out === "string") return out;
  if (out === void 0 || out === null) return "";
  return JSON.stringify(out);
}
__name(callWorkersAI, "callWorkersAI");
