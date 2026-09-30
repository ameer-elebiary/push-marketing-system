import { describe, it, expect } from "vitest";
import * as pages from "../src/ui/pages";
import * as legal from "../src/ui/legal";
import { HqPage } from "../src/ui/hq";
import { PublicDashboardPage } from "../src/ui/dashboard-public";
import { PublicReport } from "../src/ui/report";
import { ClientReviewPage } from "../src/ui/client-review";

// Every page ships its behaviour as inline <script> text inside a JS template
// literal in the TSX. Escapes are processed on the way out, so a "\n" meant
// for the browser arrives as a raw line break and "\'" as a bare quote -- and
// one stray character silently kills every button on the page. The studio
// shipped exactly that: a title attribute reading "post's" took down /app.
// API tests cannot see it; only parsing the rendered script can.

const RENDERS: Record<string, () => unknown> = {
  Landing: () => pages.Landing({}),
  Pricing: () => pages.Pricing({}),
  AppShell: () => pages.AppShell({}),
  Dashboard: () => pages.Dashboard({}),
  Calendar: () => pages.Calendar({}),
  Team: () => pages.Team({}),
  Settings: () => pages.Settings({}),
  Join: () => pages.Join({}),
  Login: () => pages.Login({}),
  Forgot: () => pages.Forgot({}),
  Reset: () => pages.Reset({}),
  Research: () => pages.Research({}),
  Campaigns: () => pages.Campaigns({}),
  Queue: () => pages.Queue({}),
  Notifications: () => pages.Notifications({}),
  Audit: () => pages.Audit({}),
  UnsubscribeConfirm: () => pages.UnsubscribePage({ ok: true, kind: "weekly", confirm: true }),
  UnsubscribeDone: () => pages.UnsubscribePage({ ok: true, kind: "approval" }),
  UnsubscribeBad: () => pages.UnsubscribePage({ ok: false }),
  LegalIndex: () => legal.LegalIndex({}),
  Terms: () => legal.Terms({}),
  Privacy: () => legal.Privacy({}),
  Dpa: () => legal.Dpa({}),
  Hq: () => HqPage(),
  PublicDashboard: () => PublicDashboardPage({ token: "t", branding: null } as any),
  ClientReview: () => ClientReviewPage({ token: "t", name: "N", posts: [{ id: "p", platform: "instagram", body: "b", status: "pending_review" }], answers: {}, sent: "p" }),
  PublicReport: () => PublicReport({ kind: "roi", title: "T", createdAt: 0, data: {}, branding: null } as any),
};

function inlineScripts(html: string) {
  // Data blocks (JSON-LD) are not code: they are checked as JSON instead, below.
  return [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
}

describe("every page's inline scripts parse", () => {
  for (const [name, render] of Object.entries(RENDERS)) {
    it(name, async () => {
      const html = String(await (render() as any));
      expect(html.length, `${name} rendered nothing`).toBeGreaterThan(100);
      const scripts = inlineScripts(html);
      scripts.forEach((src, i) => {
        try {
          // Parse only; nothing runs.
          new Function(src);
        } catch (e) {
          const line = Number(/<anonymous>:(\d+)/.exec(String((e as Error).stack))?.[1] ?? 0);
          const around = src.split("\n").slice(Math.max(0, line - 3), line + 1).join("\n");
          throw new Error(`${name} script #${i}: ${(e as Error).message}\n${around.slice(0, 600)}`);
        }
      });
    });
  }
});

describe("structured data", () => {
  it("the landing's JSON-LD is valid JSON with the real plans", async () => {
    const html = String(await pages.Landing({}));
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(m).toBeTruthy();
    const d = JSON.parse(m![1]);
    expect(d["@type"]).toBe("SoftwareApplication");
    expect(d.offers.map((o: any) => o.price)).toEqual(["0", "29", "79", "179"]);
  });
});
