import type { AnthropicMessage } from "../types";

// src/ai/claude.ts
export async function callClaude(p) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": p.apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: p.model,
      max_tokens: p.maxTokens ?? 2e3,
      system: p.system,
      messages: [{ role: "user", content: p.user }]
    })
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${await res.text()}`);
  const data = await res.json<AnthropicMessage>();
  return data.content.filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
}
