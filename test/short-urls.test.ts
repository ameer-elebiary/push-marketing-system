import { describe, it, expect } from "vitest";
import app from "../src/index";
import { testWorld } from "./helpers/app";

// People type /signup or /roi by habit. They must land somewhere, not on a 404.
describe("habit URLs", () => {
  it("redirect to the right page", async () => {
    const w = testWorld();
    const ctx: any = { waitUntil() {}, passThroughOnException() {} };
    const go = async (path: string) => {
      const r: Response = await (app as any).fetch(new Request(`https://app.test${path}`), w.env, ctx);
      return [r.status, r.headers.get("location")];
    };
    expect(await go("/signup")).toEqual([302, "/#start"]);
    expect(await go("/register")).toEqual([302, "/#start"]);
    expect(await go("/roi")).toEqual([302, "/dashboard"]);
    expect((await go("/login"))[0]).toBe(200);
  });
});
