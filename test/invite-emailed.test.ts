import { describe, it, expect, vi, afterEach } from "vitest";
import { testWorld } from "./helpers/app";
import * as pages from "../src/ui/pages";

vi.setConfig({ testTimeout: 30_000 });
afterEach(() => vi.unstubAllGlobals());

// The inviter is told whether the invite email really went, so nobody waits
// for an email that never left.
describe("invite email", () => {
  it("says emailed only when it was, and whether mail is set up at all", async () => {
    const w = testWorld();
    const a = await w.signup("acme");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro' WHERE id = ?").run(a.accountId);
    const none = await a.b.req("POST", "/api/team/invite", { email: "one@example.com", role: "editor" });
    expect(none.json).toMatchObject({ emailed: false, email_set_up: false });

    Object.assign(w.env, { RESEND_API_KEY: "re_test", EMAIL_FROM: "mrkd <hi@app.test>" });
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 200 }));
    const ok = await a.b.req("POST", "/api/team/invite", { email: "two@example.com", role: "editor" });
    expect(ok.json).toMatchObject({ emailed: true, email_set_up: true });

    vi.stubGlobal("fetch", async () => new Response("nope", { status: 500 }));
    const failed = await a.b.req("POST", "/api/team/invite", { email: "three@example.com", role: "editor" });
    expect(failed.json).toMatchObject({ emailed: false, email_set_up: true });
  });

  it("the Team page picks the words from that answer", async () => {
    const html = String(await (pages.Team({}) as any));
    expect(html).toContain("'We emailed the invite to '+d.email");
    expect(html).toContain("'We could not email the invite.");
    expect(html).toContain("'Email is not set up on this server");
  });
});
