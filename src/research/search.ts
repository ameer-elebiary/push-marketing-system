import type { Env } from "../types";
import { snippet } from "../notify/workflow";

// src/research/search.ts
export async function webSearch(env: Env, query, max = 5, fetchImpl = fetch) {
  if (!env.SEARCH_API_KEY) return null;
  try {
    const res = await fetchImpl("https://api.tavily.com/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ api_key: env.SEARCH_API_KEY, query, max_results: max, search_depth: "basic" })
    });
    if (!res.ok) return null;
    const data = await res.json<{ results?: Array<{ url: string; title: string; content?: string }> }>();
    return (data.results ?? []).slice(0, max).map((r) => ({ url: r.url, title: r.title, snippet: r.content ?? "" }));
  } catch {
    return null;
  }
}
