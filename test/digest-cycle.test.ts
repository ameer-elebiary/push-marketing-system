import { describe, it, expect } from "vitest";
import { APPROVAL_CYCLE_KEY, runAccountCycleTick } from "../src/digest/cycle";

// The digests walk every account across several cron ticks, holding a keyset
// cursor in KV between them. The invariant worth defending is coverage: each
// account handled exactly once per cycle. Skipping one means a customer
// silently stops receiving their digest; repeating one means they are emailed
// twice.

/** An in-memory stand-in that honours the real keyset query's contract. */
function fakeDb(accounts: Array<{ accountId: string; createdAt: number }>) {
  const audits: any[] = [];
  const rows = accounts.map((a) => ({ ...a, name: a.accountId, ownerEmail: `${a.accountId}@x.test` }));
  const db: any = {
    audits,
    prepare(sql: string) {
      const stmt: any = {
        _args: [] as any[],
        bind(...args: any[]) { stmt._args = args; return stmt; },
        async first() { return null; },
        async run() {
          if (sql.startsWith("INSERT INTO audit_log")) audits.push(stmt._args);
          return { success: true };
        },
        async all() {
          if (!sql.includes("FROM accounts")) return { results: [] };
          // binds are [limit] on the first page, [createdAt, createdAt, id, limit] after
          const args = stmt._args;
          const limit = args[args.length - 1];
          let out = [...rows].sort((a, b) =>
            a.createdAt - b.createdAt || (a.accountId < b.accountId ? -1 : 1));
          if (args.length === 4) {
            const [createdAt, , id] = args;
            out = out.filter((r) =>
              r.createdAt > createdAt || (r.createdAt === createdAt && r.accountId > id));
          }
          return { results: out.slice(0, limit) };
        },
      };
      return stmt;
    },
  };
  return db;
}

function fakeKv() {
  const store = new Map<string, string>();
  return {
    store,
    async get(k: string) { return store.get(k) ?? null; },
    async put(k: string, v: string) { store.set(k, v); },
    async delete(k: string) { store.delete(k); },
  };
}

const accounts = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ accountId: `a${String(i).padStart(3, "0")}`, createdAt: 1000 + i }));

/** Run ticks until the cycle closes; returns every account handled, in order. */
async function runCycle(n: number, batch: number, kv = fakeKv()) {
  const db = fakeDb(accounts(n));
  const handled: string[] = [];
  const env = { DB: db, RL: kv } as never;
  let ticks = 0;
  for (;;) {
    const res = await runAccountCycleTick(env, {
      key: APPROVAL_CYCLE_KEY,
      job: "approvals",
      batch,
      open: ticks === 0,
      handle: async (a: any) => { handled.push(a.accountId); },
    });
    ticks++;
    if (res.complete) return { handled, ticks, kv, db };
    if (ticks > 50) throw new Error("cycle did not terminate");
  }
}

describe("runAccountCycleTick", () => {
  it("does nothing when no cycle is open", async () => {
    const kv = fakeKv();
    const handled: string[] = [];
    const res = await runAccountCycleTick({ DB: fakeDb(accounts(5)), RL: kv } as never, {
      key: APPROVAL_CYCLE_KEY, job: "approvals", batch: 2, open: false,
      handle: async (a: any) => { handled.push(a.accountId); },
    });
    expect(res.ran).toBe(false);
    expect(handled).toEqual([]);
    expect(kv.store.size).toBe(0);
  });

  it("covers every account exactly once across ticks", async () => {
    const { handled } = await runCycle(25, 10);
    expect(handled).toHaveLength(25);
    expect(new Set(handled).size).toBe(25);
    expect(handled).toEqual([...handled].sort());
  });

  it("covers everyone whatever the batch size divides into", async () => {
    for (const [n, batch] of [[25, 10], [30, 10], [1, 10], [10, 1], [7, 3]]) {
      const { handled } = await runCycle(n, batch);
      expect(new Set(handled).size, `${n}/${batch}`).toBe(n);
    }
  });

  it("asks one extra time when the last page is exactly full", async () => {
    // A full page never claims completion: it cannot know it was the last.
    const exact = await runCycle(30, 10);
    expect(exact.ticks).toBe(4);        // 10, 10, 10, then an empty confirming tick
    const short = await runCycle(25, 10);
    expect(short.ticks).toBe(3);        // 10, 10, 5 -- the short page closes it
  });

  it("clears the cursor once the cycle completes", async () => {
    const { kv } = await runCycle(25, 10);
    expect(kv.store.has(APPROVAL_CYCLE_KEY)).toBe(false);
  });

  it("keeps a cursor in KV while the cycle is still open", async () => {
    const kv = fakeKv();
    await runAccountCycleTick({ DB: fakeDb(accounts(25)), RL: kv } as never, {
      key: APPROVAL_CYCLE_KEY, job: "approvals", batch: 10, open: true, handle: async () => {},
    });
    expect(kv.store.has(APPROVAL_CYCLE_KEY)).toBe(true);
    expect(JSON.parse(kv.store.get(APPROVAL_CYCLE_KEY)!).cursor).toBeTruthy();
  });

  it("carries over rather than restarting when a new cycle opens mid-flight", async () => {
    // The weekly opener fires while last week's walk is still draining. It must
    // not reset the cursor and re-email everyone already covered.
    const kv = fakeKv();
    const db = fakeDb(accounts(25));
    const handled: string[] = [];
    const opts = (open: boolean) => ({
      key: APPROVAL_CYCLE_KEY, job: "approvals", batch: 10, open,
      handle: async (a: any) => { handled.push(a.accountId); },
    });
    await runAccountCycleTick({ DB: db, RL: kv } as never, opts(true));
    const second = await runAccountCycleTick({ DB: db, RL: kv } as never, opts(true));
    expect(second.carriedOver).toBe(1);
    expect(new Set(handled).size).toBe(handled.length);   // nobody handled twice
  });

  it("records coverage in the audit log every tick", async () => {
    const { db, ticks } = await runCycle(25, 10);
    const coverage = db.audits.filter((a: any[]) => a.includes("digest.coverage"));
    expect(coverage).toHaveLength(ticks);
    expect(coverage.at(-1)!.some((v: any) => String(v).includes("complete"))).toBe(true);
  });

  it("still processes accounts when KV is unavailable", async () => {
    // Without KV there is no cursor, so a cycle cannot span ticks -- but the
    // first batch must still go out rather than the job failing outright.
    const broken = {
      async get() { throw new Error("kv down"); },
      async put() { throw new Error("kv down"); },
      async delete() { throw new Error("kv down"); },
    };
    const handled: string[] = [];
    const res = await runAccountCycleTick({ DB: fakeDb(accounts(25)), RL: broken } as never, {
      key: APPROVAL_CYCLE_KEY, job: "approvals", batch: 10, open: true,
      handle: async (a: any) => { handled.push(a.accountId); },
    });
    expect(res.ran).toBe(true);
    expect(handled).toHaveLength(10);
  });

  it("recovers from a corrupt cursor by starting the cycle over", async () => {
    const kv = fakeKv();
    kv.store.set(APPROVAL_CYCLE_KEY, "{not json");
    const handled: string[] = [];
    const res = await runAccountCycleTick({ DB: fakeDb(accounts(5)), RL: kv } as never, {
      key: APPROVAL_CYCLE_KEY, job: "approvals", batch: 10, open: true,
      handle: async (a: any) => { handled.push(a.accountId); },
    });
    expect(res.ran).toBe(true);
    expect(handled).toHaveLength(5);
  });
});
