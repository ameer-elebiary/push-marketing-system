import { describe, it, expect } from "vitest";
import { checkPublishable } from "../src/publish/publishable";

// The gap this closes: the composer counts what was typed, but what goes out is
// the body after campaign tagging. A post can pass the counter and still be
// refused at publish, five retries and an abandon notification later.

function env({ utm = 1, campaign = null as any } = {}) {
  return {
    DB: {
      prepare(sql: string) {
        const stmt: any = {
          bind: () => stmt,
          async first() {
            if (sql.includes("FROM settings")) return { utm_enabled: utm, utm_medium: "social", approvals_required: 1, allow_self_approve: 1 };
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
  id: "p1", account_id: "a1", platform: "bluesky", body: "short", image_key: null, campaign_id: null, ...over,
});

describe("checkPublishable", () => {
  it("passes a post comfortably inside the limit", async () => {
    expect(await checkPublishable(env(), post())).toEqual({ ok: true });
  });

  it("refuses one that is over on its own", async () => {
    const res = await checkPublishable(env({ utm: 0 }), post({ body: "x".repeat(301) }));
    expect(res.ok).toBe(false);
    expect(res.error).toContain("bluesky");
    expect(res.limit).toBe(300);
  });

  it("catches the post that only goes over once tags are added", async () => {
    // 290 characters plus a link: fine as typed, over 300 once tagged. This is
    // the whole reason the check runs on the prepared body.
    const body = "y".repeat(250) + " https://acme.com/sale";
    expect((await checkPublishable(env({ utm: 0 }), post({ body }))).ok).toBe(true);

    const res = await checkPublishable(env({ utm: 1 }), post({ body }));
    expect(res.ok).toBe(false);
    expect(res.added).toBeGreaterThan(0);
    expect(res.error).toContain("campaign tags add");
  });

  it("uses the tighter caption limit when the post carries an image", async () => {
    // Telegram allows 4096 in a message but 1024 in a caption.
    const body = "z".repeat(1500);
    expect((await checkPublishable(env({ utm: 0 }), post({ platform: "telegram", body }))).ok).toBe(true);
    const withImage = await checkPublishable(env({ utm: 0 }), post({ platform: "telegram", body, image_key: "a/p1.jpg" }));
    expect(withImage.ok).toBe(false);
    expect(withImage.limit).toBe(1024);
  });

  it("counts graphemes where the platform does", async () => {
    // 300 flags is 1200 UTF-16 units but 300 characters to Bluesky.
    const res = await checkPublishable(env({ utm: 0 }), post({ body: "🇪🇬".repeat(300) }));
    expect(res.ok).toBe(true);
  });

  it("allows anything on a platform with no known limit", async () => {
    expect(await checkPublishable(env(), post({ platform: "myspace", body: "x".repeat(9999) }))).toEqual({ ok: true });
  });
});
