import { describe, it, expect } from "vitest";
import { checkRate } from "../src/mw/ratelimit";

/** A KV stand-in that honours expirationTtl against a clock the test controls. */
function fakeKv(clock: { now: number }) {
  const store = new Map<string, { value: string; expiresAt: number }>();
  return {
    store,
    puts: [] as Array<{ key: string; ttl: number }>,
    async get(key: string) {
      const row = store.get(key);
      if (!row) return null;
      if (row.expiresAt <= clock.now) {
        store.delete(key);
        return null;
      }
      return row.value;
    },
    async put(key: string, value: string, opts?: { expirationTtl?: number }) {
      const ttl = opts?.expirationTtl ?? 60;
      // Cloudflare KV rejects a TTL under 60 seconds; a fake that accepted one
      // would hide a real deploy-time failure.
      expect(ttl, "expirationTtl must be >= 60").toBeGreaterThanOrEqual(60);
      this.puts.push({ key, ttl });
      store.set(key, { value, expiresAt: clock.now + ttl * 1000 });
    },
    async delete(key: string) { store.delete(key); },
  };
}

const HOUR = 3_600_000;
const DAY = 86_400_000;

describe("checkRate", () => {
  it("allows up to the limit and then refuses", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    for (let i = 0; i < 3; i++) {
      expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).ok, `call ${i}`).toBe(true);
    }
    const over = await checkRate(kv, "k", 3, 900, 1, clock.now);
    expect(over.ok).toBe(false);
    expect(over.remaining).toBe(0);
  });

  it("reports how many calls are left", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).remaining).toBe(2);
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).remaining).toBe(1);
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).remaining).toBe(0);
  });

  it("charges a multi-unit call against the budget in one go", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    expect((await checkRate(kv, "k", 10, 900, 6, clock.now)).ok).toBe(true);
    // 6 spent, 4 left: a call for 5 must not squeeze through.
    expect((await checkRate(kv, "k", 10, 900, 5, clock.now)).ok).toBe(false);
    expect((await checkRate(kv, "k", 10, 900, 4, clock.now)).ok).toBe(true);
  });

  it("treats a nonsense cost as a single unit", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    for (const cost of [0, -5, NaN, Infinity]) {
      expect((await checkRate(kv, `c${cost}`, 1, 900, cost as number, clock.now)).ok).toBe(true);
      expect((await checkRate(kv, `c${cost}`, 1, 900, cost as number, clock.now)).ok).toBe(false);
    }
  });

  it("starts a fresh window once the old one has elapsed", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    for (let i = 0; i < 3; i++) await checkRate(kv, "k", 3, 900, 1, clock.now);
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).ok).toBe(false);

    clock.now += 901_000;
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).ok).toBe(true);
  });

  it("does not extend the window just because the caller kept calling", async () => {
    // The bug this pins: putting with a full expirationTtl on every success
    // slid the window forward each time, so a client who kept using the product
    // never got a fresh budget. With a 60/day AI limit that turned "60 per day"
    // into "60 ever, as long as you come back within 24 hours".
    const clock = { now: 0 };
    const kv = fakeKv(clock);

    // One call every 6 hours for two days: 8 calls, never more than 4 in any
    // single 24-hour window, against a limit of 5.
    let allowed = 0;
    for (let i = 0; i < 8; i++) {
      if ((await checkRate(kv, "ai:acct", 5, 86_400, 1, clock.now)).ok) allowed++;
      clock.now += 6 * HOUR;
    }
    expect(allowed).toBe(8);
  });

  it("gives a Retry-After of the time actually left, not the whole window", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    await checkRate(kv, "k", 1, 900, 1, clock.now);
    clock.now += 800_000;                       // 800s into a 900s window
    const over = await checkRate(kv, "k", 1, 900, 1, clock.now);
    expect(over.ok).toBe(false);
    expect(over.retryAfter).toBeLessThanOrEqual(100);
    expect(over.retryAfter).toBeGreaterThan(0);
  });

  it("keeps counting a legacy plain-integer value rather than resetting it", async () => {
    // Keys written before the window start was recorded are still live in KV.
    // Treating them as zero would hand every current client a fresh budget.
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    kv.store.set("k", { value: "3", expiresAt: clock.now + 900_000 });
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).ok).toBe(false);
  });

  it("survives a corrupt stored value by starting over", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    kv.store.set("k", { value: "{not json", expiresAt: clock.now + 900_000 });
    expect((await checkRate(kv, "k", 3, 900, 1, clock.now)).ok).toBe(true);
  });

  it("never asks KV for a TTL below its 60 second floor", async () => {
    const clock = { now: 0 };
    const kv = fakeKv(clock);
    await checkRate(kv, "k", 5, 90, 1, clock.now);
    clock.now += 85_000;                        // only 5s of the window remain
    await checkRate(kv, "k", 5, 90, 1, clock.now);
    expect(kv.puts.every((p) => p.ttl >= 60)).toBe(true);
  });
});
