import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import * as pages from "../src/ui/pages";

vi.setConfig({ testTimeout: 30_000 });

const html = async (page: () => unknown) => String(await (page() as any));
const between = (s: string, from: string, to: string) => s.slice(s.indexOf(from), s.indexOf(to, s.indexOf(from)));

describe("controls a role cannot use", () => {
  it("the server refuses them with a plain reason", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    await createBrand(w.db, a.accountId, "Acme");
    const ed = await w.member("eddie", a.accountId, "editor");
    for (const [method, path, body] of [
      ["PATCH", "/api/settings", { social_requires_approval: false }],
      ["PATCH", "/api/settings", { utm_enabled: true }],
      ["PUT", "/api/brand/bio", { slug: "acme-coffee" }],
      ["POST", "/api/connections/discord", { webhookUrl: "https://discord.com/api/webhooks/1/x" }],
      ["DELETE", "/api/connections/discord", undefined],
    ] as const) {
      const r = await ed.b.req(method, path, body);
      expect(r.status, `${method} ${path}`).toBe(403);
      expect(r.json.error).toBe("your role cannot do this");
    }
    // The owner can.
    expect((await a.b.req("PATCH", "/api/settings", { social_requires_approval: false })).status).toBe(200);
  });

  it("Settings hides admin-only controls until the role says admin", async () => {
    const s = await html(pages.Settings);
    expect(s).toContain("body:not(.pm-admin) .set-body .adm{display:none !important}");
    for (const id of ["utmCard", "trackCard", "bioCard"]) expect(s).toMatch(new RegExp(`id="${id}"[^>]*class="card adm"|class="card adm"[^>]*id="${id}"`));
    const channels = between(s, 'id="s-channels"', 'id="s-brands"');
    expect(channels).toMatch(/<div class="adm">[\s\S]*Connect LinkedIn[\s\S]*Connect Telegram[\s\S]*Connect Scroll/);
    expect(s).toContain("connCheck adm");
    expect(s).toContain("connDel adm");
    expect(s).toContain("document.body.classList.toggle('pm-admin',a.role==='admin'||a.role==='owner')");
    // The approval switch lives here, and a refusal is shown, not swallowed.
    const save = between(s, "async function saveRequireApproval", "msg.textContent=el.checked");
    expect(save).toContain("if(!r.ok){");
  });

  it("the studio no longer edits approval rules; it links to Settings", async () => {
    const s = await html(pages.AppShell);
    expect(s).not.toContain('id="approvalToggle"');
    expect(s).not.toContain("function savePolicy");
    expect(s).toContain('href="/settings#s-approvals"');
  });

  it("the weekly digest choice shows for the owner only, who is the one it goes to", async () => {
    const s = await html(pages.Settings);
    expect(s).toMatch(/<label id="n_weeklyRow" style="display:none;/);
    expect(s).toContain("if(a.role==='owner') document.getElementById('n_weeklyRow').style.display='flex';");
    expect(s).toMatch(/<label id="n_approvalRow" style="display:none;/);
  });
});
