import { describe, it, expect } from "vitest";
import { AppShell } from "../src/ui/pages";
import { needsHand, hasConnector } from "../src/publish/connector";
import { GENERATABLE_PLATFORMS } from "../src/publish/limits";

// Studio said Telegram, LinkedIn and friends were posted "automatically" even
// with nothing connected. The labels now come from the account's connections,
// by the same rule the scheduler uses (needsHand). The page's own functions are
// pulled out of the rendered script and run here.
async function studio() {
  const html = String(await AppShell({}));
  const block = /var CH_LIVE=[\s\S]*?(?=\n\s*var __rpTouched)/.exec(html)![0];
  const fns = new Function(block + "\nreturn { channelMode, channelNote, repurposeDefaults };")();
  return { html, ...fns } as { html: string; channelMode: Function; channelNote: Function; repurposeDefaults: Function };
}

describe("studio channel labels", () => {
  it("say who posts, exactly as needsHand() decides", async () => {
    const { channelMode } = await studio();
    const now = Date.now();
    for (const p of GENERATABLE_PLATFORMS) {
      const states = [
        { conns: [], conn: null },
        { conns: [{ platform: p }], conn: { creds: {} } },
        { conns: [{ platform: p, expires_at: now + 86400000 }], conn: { creds: { expiresAt: now + 86400000 } } },
        { conns: [{ platform: p, expires_at: now - 1 }], conn: { creds: { expiresAt: now - 1 } } },
      ];
      for (const s of states) {
        const mode = channelMode(p, s.conns, now);
        expect(mode === "hand", `${p} ${JSON.stringify(s.conns)}`).toBe(needsHand(p, s.conn, now));
        // mrkd posts it itself only with a connector and a live connection.
        const expired = !!s.conn && Number(s.conn.creds.expiresAt) > 0 && Number(s.conn.creds.expiresAt) <= now;
        expect(mode === "auto", `${p} auto`).toBe(hasConnector(p) && !!s.conn && !expired);
      }
    }
    expect(channelMode("telegram", [], now)).toBe("connect");
    expect(channelMode("linkedin", [], now)).toBe("hand");
  });

  it("render the nothing-connected state until the connections load", async () => {
    const { html } = await studio();
    expect(html).toContain("Telegram — connect it first");
    expect(html).toContain("LinkedIn — you post it");
    const checked = [...html.matchAll(/<input type="checkbox" value="([a-z]+)" checked/g)].map((m) => m[1]).sort();
    expect(checked).toEqual(["facebook", "instagram"]);
  });

  it("Repurpose starts on the connected channels, else Instagram and Facebook", async () => {
    const { repurposeDefaults } = await studio();
    const now = Date.now();
    const all = ["instagram", "facebook", "linkedin", "telegram", "bluesky"];
    expect(repurposeDefaults(all, [], now)).toEqual(["instagram", "facebook"]);
    expect(repurposeDefaults(all, [{ platform: "telegram" }, { platform: "bluesky" }], now)).toEqual(["telegram", "bluesky"]);
    expect(repurposeDefaults(all, [{ platform: "linkedin", expires_at: now - 1 }], now)).toEqual(["instagram", "facebook"]);
  });
});
