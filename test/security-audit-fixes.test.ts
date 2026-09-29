import { describe, it, expect, vi } from "vitest";
import { verifyStripeSignature } from "../src/billing/stripe";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";

vi.setConfig({ testTimeout: 30_000 });

async function sign(secret: string, t: number, payload: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

describe("Stripe webhook signature", () => {
  it("refuses an old (replayed) event and accepts any v1 while a secret rolls", async () => {
    const now = 1_800_000_000_000, t = now / 1000, body = '{"id":"evt_1"}';
    const good = await sign("whsec_a", t, body);
    expect(await verifyStripeSignature(body, `t=${t},v1=${good}`, "whsec_a", now)).toBe(true);
    expect(await verifyStripeSignature(body, `t=${t - 3600},v1=${await sign("whsec_a", t - 3600, body)}`, "whsec_a", now)).toBe(false);
    expect(await verifyStripeSignature(body, `t=${t},v1=${"0".repeat(64)},v1=${good}`, "whsec_a", now)).toBe(true);
    expect(await verifyStripeSignature(body, `t=${t},v1=${good}`, "whsec_other", now)).toBe(false);
  });
});

describe("AI allowance", () => {
  it("reading a screenshot counts against the monthly allowance, and stops at it", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const brand = await createBrand(w.db, a.accountId, "Acme");
    await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", ["x"]);
    const post = w.db.sqlite.prepare("SELECT id FROM posts WHERE account_id = ?").get(a.accountId) as any;
    Object.assign(w.env, { ANTHROPIC_API_KEY: "k" });
    vi.stubGlobal("fetch", (async () => Response.json({ content: [{ type: "text", text: '{"likes":3}' }] })) as any);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const send = () => { const fd = new FormData(); fd.append("image", new Blob([png], { type: "image/png" }), "s.png");
      return w.app.request(`https://app.test/api/metrics/${post.id}/read-screenshot`, { method: "POST", body: fd, headers: { cookie: `sid=${a.b.sid}` } }, w.env); };
    expect((await send()).status).toBe(200);
    const used = () => (w.db.sqlite.prepare("SELECT SUM(generations) AS n FROM usage WHERE account_id = ?").get(a.accountId) as any)?.n ?? 0;
    expect(used()).toBe(1);
    w.db.sqlite.prepare("UPDATE usage SET generations = 100000 WHERE account_id = ?").run(a.accountId);
    expect((await send()).status).toBe(402);
    vi.unstubAllGlobals();
  });
});
