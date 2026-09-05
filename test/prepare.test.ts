import { describe, it, expect } from "vitest";
import { preparePost } from "../src/publish/prepare";

// preparePost is the seam between an approved post and what actually gets sent.

function env({ utm = 1, medium = "social", campaign = null as any } = {}) {
  return {
    DB: {
      prepare(sql: string) {
        const stmt: any = {
          bind: () => stmt,
          async first() {
            if (sql.includes("FROM settings")) {
              return { utm_enabled: utm, utm_medium: medium, approvals_required: 1, allow_self_approve: 1 };
            }
            if (sql.includes("FROM campaigns")) return campaign;
            return null;
          },
          async all() { return { results: [] }; },
        };
        return stmt;
      },
    },
  } as never;
}

const post = (over = {}) => ({
  id: "p1", account_id: "a1", platform: "bluesky",
  body: "Weekend sale https://acme.com/sale", campaign_id: null, ...over,
});

describe("preparePost", () => {
  it("tags the links when the account has it on", async () => {
    const out = await preparePost(env(), post());
    expect(out.body).toContain("utm_source=bluesky");
    expect(out.body).toContain("utm_medium=social");
  });

  it("returns the post untouched when tagging is off", async () => {
    const p = post();
    expect(await preparePost(env({ utm: 0 }), p)).toBe(p);
  });

  it("returns the same object when there is nothing to tag", async () => {
    // Identity, not just equality: the common case must not allocate a copy.
    const p = post({ body: "No links in this one" });
    expect(await preparePost(env(), p)).toBe(p);
  });

  it("uses the campaign name for utm_campaign", async () => {
    const out = await preparePost(
      env({ campaign: { id: "c1", name: "Summer Sale 2026" } }),
      post({ campaign_id: "c1" }),
    );
    expect(out.body).toContain("utm_campaign=summer-sale-2026");
  });

  it("publishes without utm_campaign if the campaign was deleted", async () => {
    // A missing campaign is not a reason to fail a publish.
    const out = await preparePost(env({ campaign: null }), post({ campaign_id: "gone" }));
    expect(out.body).toContain("utm_source=bluesky");
    expect(out.body).not.toContain("utm_campaign");
  });

  it("honours a custom medium", async () => {
    const out = await preparePost(env({ medium: "internal" }), post({ platform: "slack" }));
    expect(out.body).toContain("utm_medium=internal");
    expect(out.body).toContain("utm_source=slack");
  });

  it("never mutates the post it was given", async () => {
    const p = post();
    const before = p.body;
    await preparePost(env(), p);
    expect(p.body).toBe(before);
  });
});
