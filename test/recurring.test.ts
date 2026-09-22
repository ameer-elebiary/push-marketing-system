import { describe, it, expect } from "vitest";
import { CADENCE_MS, createJob, deleteJob, getJob, listDueJobs, markJobRan, setJobActive } from "../src/db/recurring";

function fakeDb() {
  const jobs: any[] = [];
  const db: any = {
    prepare(sql: string) {
      const stmt: any = {
        _sql: sql,
        _args: [] as any[],
        bind(...args: any[]) { stmt._args = args; return stmt; },
        async first() {
          return (await stmt.all()).results[0] ?? null;
        },
        async all() {
          const table = stmt._sql.match(/FROM (\w+)/)?.[1];
          if (!table) return { results: [] };
          if (table !== "recurring_jobs") return { results: [] };
          let out = [...jobs];
          const hasId = stmt._sql.includes("WHERE id = ?");
          const hasAccount = stmt._sql.match(/account_id\s*=\s*\?/);
          const hasActive = stmt._sql.includes("active = 1");
          if (hasActive) out = out.filter((j: any) => j.active === 1);
          if (hasId) {
            const id = stmt._args[0];
            out = out.filter((j: any) => j.id === id);
          }
          if (hasAccount) {
            const accountIdx = hasId ? 1 : 0;
            const accountId = stmt._args[accountIdx];
            out = out.filter((j: any) => j.account_id === accountId);
          }
          if (stmt._sql.includes("next_run_at <= ?")) {
            const nextIdx = hasId ? 1 : 0;
            const nowMs2 = stmt._args[nextIdx];
            out = out.filter((j: any) => j.next_run_at <= nowMs2);
          }
          if (stmt._sql.includes("ORDER BY next_run_at")) {
            out.sort((a: any, b: any) => a.next_run_at - b.next_run_at);
          }
          if (stmt._sql.includes("ORDER BY created_at DESC")) {
            out.sort((a: any, b: any) => b.created_at - a.created_at);
          }
          if (stmt._sql.includes("LIMIT ?")) {
            out = out.slice(0, stmt._args[stmt._args.length - 1]);
          }
          return { results: out };
        },
        async run() {
          const args = stmt._args;
          if (sql.startsWith("INSERT INTO recurring_jobs")) {
            const j = {
              id: args[0],
              account_id: args[1],
              brand_id: args[2],
              platform: args[3],
              goal: args[4],
              count: args[5],
              cadence: args[6],
              active: 1,
              next_run_at: args[7],
              last_run_at: null,
              created_at: args[8],
            };
            jobs.push(j);
            return { meta: { changes: 1 } };
          }
          if (sql.startsWith("UPDATE recurring_jobs SET active = ?")) {
            const id = args[1];
            for (const j of jobs) {
              if (j.id === id) {
                j.active = args[0] ? 1 : 0;
                return { meta: { changes: 1 } };
              }
            }
            return { meta: { changes: 0 } };
          }
          if (sql.startsWith("UPDATE recurring_jobs SET last_run_at = ?")) {
            const id = args[2];
            for (const j of jobs) {
              if (j.id === id) {
                j.last_run_at = args[0];
                j.next_run_at = args[1];
                return { meta: { changes: 1 } };
              }
            }
            return { meta: { changes: 0 } };
          }
          if (sql.startsWith("DELETE FROM recurring_jobs")) {
            const id = args[0];
            const i = jobs.findIndex((x) => x.id === id);
            if (i >= 0) {
              jobs.splice(i, 1);
              return { meta: { changes: 1 } };
            }
            return { meta: { changes: 0 } };
          }
          return { meta: { changes: 0 } };
        },
      };
      return stmt;
    },
    get jobs() { return jobs; },
  };
  return db;
}

const NOW = 1_000_000;
const LATER = NOW + 100;

describe("recurring db", () => {
  it("stores and lists jobs", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: NOW });
    expect(j.id).toBeTruthy();
    expect(j.active).toBe(1);
    expect(j.cadence).toBe("weekly");
    expect(j.next_run_at).toBe(NOW);
    const list = await listDueJobs(db, LATER);
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(j.id);
  });

  it("does not list inactive jobs as due", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: NOW });
    await setJobActive(db, "a1", j.id, false);
    const list = await listDueJobs(db, LATER);
    expect(list).toHaveLength(0);
  });

  it("does not list jobs whose next_run_at is in the future", async () => {
    const db = fakeDb();
    await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: LATER });
    const list = await listDueJobs(db, NOW);
    expect(list).toHaveLength(0);
  });

  it("sorts due jobs by next_run_at", async () => {
    const db = fakeDb();
    await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "later", count: 1, cadence: "weekly", next_run_at: LATER });
    await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "earlier", count: 1, cadence: "daily", next_run_at: NOW });
    const list = await listDueJobs(db, LATER);
    expect(list.map((j) => j.goal)).toEqual(["earlier", "later"]);
  });

  it("returns at most 50 due jobs", async () => {
    const db = fakeDb();
    for (let i = 0; i < 55; i++) {
      await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: `g${i}`, count: 1, cadence: "daily", next_run_at: NOW });
    }
    const list = await listDueJobs(db, LATER);
    expect(list).toHaveLength(50);
  });

  it("marks a job ran and advances its next_run_at by cadence", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: NOW });
    await markJobRan(db, j.id, NOW, NOW + CADENCE_MS.weekly);
    const updated = await getJob(db, "a1", j.id);
    expect(updated.last_run_at).toBe(NOW);
    expect(updated.next_run_at).toBe(NOW + CADENCE_MS.weekly);
  });

  it("marks a daily job with the daily cadence", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "daily", count: 1, cadence: "daily", next_run_at: NOW });
    await markJobRan(db, j.id, NOW, NOW + CADENCE_MS.daily);
    const updated = await getJob(db, "a1", j.id);
    expect(updated.next_run_at).toBe(NOW + CADENCE_MS.daily);
  });

  it("deletes a job", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: NOW });
    await deleteJob(db, "a1", j.id);
    expect(await getJob(db, "a1", j.id)).toBeNull();
  });

  it("toggle active works both ways", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: NOW });
    await setJobActive(db, "a1", j.id, false);
    expect((await getJob(db, "a1", j.id))?.active).toBe(0);
    await setJobActive(db, "a1", j.id, true);
    expect((await getJob(db, "a1", j.id))?.active).toBe(1);
  });

  it("getJob scopes by account", async () => {
    const db = fakeDb();
    const j = await createJob(db, "a1", { brand_id: "b1", platform: "telegram", goal: "weekly", count: 3, cadence: "weekly", next_run_at: NOW });
    expect(await getJob(db, "a2", j.id)).toBeNull();
    expect((await getJob(db, "a1", j.id))?.id).toBe(j.id);
  });
});
