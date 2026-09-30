import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import * as pages from "../src/ui/pages";

vi.setConfig({ testTimeout: 30_000 });

describe("saving the brand form", () => {
  it("edits the loaded brand instead of adding a second one", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    const made = await a.b.req("POST", "/api/brand", { name: "Acme", voice: "warm", audience: "Cairo", donts: ["no discounts"] });
    expect(made.status).toBe(200);
    const id = made.json.brandId;
    const saved = await a.b.req("PATCH", `/api/brand/${id}`, { name: "Acme Coffee", voice: "bold", audience: "Giza", dont: "no slang" });
    expect(saved.status).toBe(200);
    const brands = w.db.sqlite.prepare("SELECT name FROM brands WHERE account_id = ?").all(a.accountId) as any[];
    expect(brands.map((b) => b.name)).toEqual(["Acme Coffee"]);
    const facts = (await a.b.req("GET", "/api/brand")).json.facts.map((f: any) => [f.kind, f.content]);
    expect(facts).toEqual([["voice", "bold"], ["audience", "Giza"], ["dont", "no slang"]]);
    // A field left empty keeps what the brand already had.
    await a.b.req("PATCH", `/api/brand/${id}`, { name: "Acme Coffee", voice: "", audience: "Alex" });
    const after = (await a.b.req("GET", "/api/brand")).json.facts.map((f: any) => f.content);
    expect(after).toEqual(["bold", "Alex", "no slang"]);
  });

  it("the studio saves with PATCH when a brand is loaded", async () => {
    const html = String(await (pages.AppShell({}) as any));
    const save = html.slice(html.indexOf("async function saveBrand"), html.indexOf("function openSetup"));
    expect(save).toContain("if(activeBrandId){");
    expect(save).toContain("'/api/brand/'+encodeURIComponent(activeBrandId),{method:'PATCH'");
  });
});
