import { describe, it, expect } from "vitest";
import { preparePost } from "../src/publish/prepare";
import { CODE_LEN } from "../src/publish/tracking";

// Tracking rewrites what the audience clicks, so it is pinned closely: the
// real mode allocates codes, the two check modes must never write.

const ORIGIN = "https://mrkd.pushholding.com";

// `origin: null` means "no APP_ORIGIN". undefined would silently take the
// default -- which is exactly what a destructuring default does.
function env({ utm = 1, track = 1, origin = ORIGIN as string | null } = {}) {
  const inserts: any[] = [];
  const codes = new Map<string, string>();
  const DB = {
    inserts,
    prepare(sql: string) {
      return {
        bind: (...args: any[]) => ({
          async first() {
            if (sql.includes("FROM settings")) return { utm_enabled: utm, utm_medium: "social", link_tracking: track };
            if (sql.startsWith("SELECT code FROM tracked_links")) {
              const c = codes.get(`${args[0]}|${args[1]}`);
              return c ? { code: c } : null;
            }
            return null;
          },
          async run() {
            if (sql.startsWith("INSERT INTO tracked_links")) {
              inserts.push(args);
              codes.set(`${args[2]}|${args[3]}`, args[0]);
            }
            return { meta: { changes: 1 } };
          },
          async all() { return { results: [] }; },
        }),
      };
    },
  };
  return { APP_ORIGIN: origin ?? undefined, DB } as any;
}

const post = (body = "Sale on https://acme.com/sale. Also https://acme.com/new!") =>
  ({ id: "p1", account_id: "a1", platform: "bluesky", body, campaign_id: null });

const SHORT = new RegExp(`${ORIGIN}/l/[A-Za-z0-9]{${CODE_LEN}}`, "g");

describe("preparePost with click tracking", () => {
  it("track: every link becomes a short link, punctuation stays outside", async () => {
    const e = env();
    const out = await preparePost(e, post());
    expect(out.body.match(SHORT)).toHaveLength(2);
    expect(out.body).toMatch(/\/l\/\w+\. Also/);
    expect(out.body.endsWith("!")).toBe(true);
    expect(out.body).not.toContain("acme.com");
  });

  it("track: the short link points at the tagged URL, so analytics still see the source", async () => {
    const e = env();
    await preparePost(e, post("Go https://acme.com/sale"));
    expect(e.DB.inserts[0][3]).toContain("utm_source=bluesky");
  });

  it("track: a second publish reuses the codes instead of splitting the count", async () => {
    const e = env();
    const a = await preparePost(e, post());
    const b = await preparePost(e, post());
    expect(a.body).toBe(b.body);
    expect(e.DB.inserts).toHaveLength(2);
  });

  it("placeholder: same length as the real thing, and writes nothing", async () => {
    const e = env();
    const real = await preparePost(env(), post());
    const ph = await preparePost(e, post(), { links: "placeholder" });
    expect(ph.body.length).toBe(real.body.length);
    expect(e.DB.inserts).toHaveLength(0);
  });

  it("none: the destinations, tagged, untracked, and writes nothing", async () => {
    const e = env();
    const out = await preparePost(e, post(), { links: "none" });
    expect(out.body).toContain("https://acme.com/sale?utm_source=bluesky");
    expect(e.DB.inserts).toHaveLength(0);
  });

  it("leaves a link that is already a mrkd short link alone", async () => {
    const e = env();
    const out = await preparePost(e, post(`Read ${ORIGIN}/l/Abcd2345 now`));
    expect(out.body).toContain(`${ORIGIN}/l/Abcd2345`);
    expect(e.DB.inserts).toHaveLength(0);
  });

  it("does nothing when tracking is off, or when there is no origin to build links on", async () => {
    for (const e of [env({ track: 0 }), env({ origin: null })]) {
      const out = await preparePost(e, post());
      expect(out.body).not.toMatch(SHORT);
      expect(e.DB.inserts).toHaveLength(0);
    }
  });
});
