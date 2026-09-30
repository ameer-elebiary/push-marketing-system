import { describe, it, expect } from "vitest";
import { testWorld } from "./helpers/app";
import { getSettings } from "../src/db/settings";

// A new signup from Cairo should not start in USD / Global. Cloudflare tells
// the Worker the country on request.cf; the test fakes that object.
describe("signup starts in the signer's currency and market", () => {
  async function signupFrom(country: string | undefined, name: string) {
    const w = testWorld();
    const req = new Request("https://app.test/auth/signup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ accountName: name, email: `${name}@example.com`, password: "password-" + name }),
    });
    if (country) Object.defineProperty(req, "cf", { value: { country } });
    const res = await w.app.fetch(req, w.env);
    expect(res.status).toBe(200);
    const acct = (w.db.sqlite.prepare("SELECT account_id FROM memberships").get() as any).account_id;
    const s = await getSettings(w.env.DB, acct);
    return [s.currency, s.market];
  }

  it("maps each wave-1 country; others stay USD / no market", async () => {
    expect(await signupFrom("EG", "eg")).toEqual(["EGP", null]);
    expect(await signupFrom("SA", "sa")).toEqual(["SAR", null]);
    expect(await signupFrom("AE", "ae")).toEqual(["AED", null]);
    expect(await signupFrom("QA", "qa")).toEqual(["QAR", null]);
    expect(await signupFrom("KW", "kw")).toEqual(["USD", "gulf"]);
    expect(await signupFrom("OM", "om")).toEqual(["USD", "gulf"]);
    expect(await signupFrom("BH", "bh")).toEqual(["USD", "gulf"]);
    expect(await signupFrom("US", "us")).toEqual(["USD", null]);
    expect(await signupFrom(undefined, "none")).toEqual(["USD", null]);
  });
});
