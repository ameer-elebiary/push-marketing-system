import { describe, it, expect, vi } from "vitest";
import { formatMoney, isCurrency } from "../src/measure/currency";
import { testWorld } from "./helpers/app";
import { settingsRoutes } from "../src/routes/settings";

vi.setConfig({ testTimeout: 30_000 });

describe("reporting currency", () => {
  it("formats in the account's currency, minor units only under 100", () => {
    expect(formatMoney(103000, "USD")).toBe("$1,030");
    expect(formatMoney(1550, "USD")).toBe("$15.50");
    expect(formatMoney(103000, "EGP")).toBe("E£1,030");
    expect(formatMoney(-2000, "EUR")).toBe("-€20");
    expect(formatMoney(5000, "XYZ")).toBe("$50");
  });
  it("accepts only two-decimal currencies", () => {
    expect(isCurrency("SAR")).toBe(true);
    expect(isCurrency("KWD")).toBe(false);
  });
  it("is set by an admin, validated, and reported on /api/account", async () => {
    const w = testWorld();
    w.app.route("/api/settings", settingsRoutes);
    const a = await w.signup("acme");
    expect((await a.b.req("PATCH", "/api/settings", { currency: "KWD" })).status).toBe(400);
    expect((await a.b.req("PATCH", "/api/settings", { currency: "SAR" })).status).toBe(200);
    expect((await a.b.req("GET", "/api/account")).json.currency).toBe("SAR");
  });
});
