import type { Env } from "../types";

// src/hq/scroll.ts
export async function scrollStats(env: Env) {
  if (!env.SCROLL || !env.SCROLL_ADMIN_KEY) return null;
  try {
    const res = await env.SCROLL.fetch(
      "https://scroll-feed.primeunityholding.workers.dev/api/admin/roi",
      { headers: { "x-admin-key": env.SCROLL_ADMIN_KEY } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
