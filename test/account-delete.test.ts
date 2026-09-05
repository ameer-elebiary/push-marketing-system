import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { deleteAccountCascade } from "../src/db/accounts";

// "Delete my account" has to actually delete it. The failure mode is not a
// crash -- it is a table added later that nobody remembers to add to the
// cascade, quietly leaving a deleted tenant's rows behind. So rather than
// assert against a copy of the list, this reads the real schema.

const SCHEMA = readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8");

/** Every table that has an account_id column, per the baseline migration. */
function accountScopedTables() {
  const out: string[] = [];
  const re = /CREATE TABLE (\w+) \(([\s\S]*?)\n?\);/g;
  for (let m = re.exec(SCHEMA); m; m = re.exec(SCHEMA)) {
    if (/\baccount_id\b/.test(m[2])) out.push(m[1]);
  }
  return out;
}

/**
 * Tables that hold account_id and are deliberately NOT cascaded. Each needs a
 * reason, because the default has to be deletion.
 */
const RETAINED: Record<string, string> = {
  audit_log:
    "append-only by trigger (migration 0001) -- a DELETE raises and would abort the " +
    "whole batch, taking the real deletion with it",
  error_log:
    "global ring buffer capped at 500 rows and pruned on every write, so a deleted " +
    "account's rows age out on their own",
};

/** Records the DELETEs that deleteAccountCascade actually issues. */
function recordingDb() {
  const statements: string[] = [];
  return {
    statements,
    prepare(sql: string) {
      statements.push(sql);
      const stmt: any = { bind: () => stmt };
      return stmt;
    },
    async batch(stmts: any[]) {
      return stmts.map(() => ({ meta: { changes: 1 } }));
    },
  };
}

function deletedTables(statements: string[]) {
  return statements
    .map((s) => s.match(/^DELETE FROM (\w+) /)?.[1])
    .filter(Boolean) as string[];
}

describe("deleteAccountCascade", () => {
  it("deletes from every account-scoped table, or names why not", async () => {
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    const deleted = new Set(deletedTables(db.statements));

    const missed = accountScopedTables().filter((t) => !deleted.has(t) && !(t in RETAINED));
    expect(
      missed,
      `these tables carry account_id but survive deletion: ${missed.join(", ")}. ` +
      "Add them to ACCOUNT_SCOPED_TABLES, or to RETAINED here with a reason.",
    ).toEqual([]);
  });

  it("does not try to delete from the append-only audit log", async () => {
    // The triggers raise on DELETE, so including it would abort the batch and
    // the account would not be deleted at all.
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    expect(deletedTables(db.statements)).not.toContain("audit_log");
  });

  it("removes the account row itself, last", async () => {
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    expect(db.statements.at(-1)).toBe("DELETE FROM accounts WHERE id = ?");
  });

  it("clears sessions, so an open tab cannot outlive the account", async () => {
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    expect(deletedTables(db.statements)).toContain("sessions");
  });

  it("clears the tables holding other people's words about a person", async () => {
    // Comments, approval casts and notifications carry free-text review
    // feedback naming individuals; those must not outlive the account.
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    const deleted = deletedTables(db.statements);
    for (const t of ["post_comments", "post_approvals", "entity_approvals", "notifications"]) {
      expect(deleted, t).toContain(t);
    }
  });

  it("clears stored channel credentials", async () => {
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    expect(deletedTables(db.statements)).toContain("connections");
  });

  it("scopes every delete to the one account", async () => {
    const db = recordingDb();
    await deleteAccountCascade(db as never, "acct1");
    for (const s of db.statements) {
      expect(s, s).toMatch(/WHERE (account_id|id) = \?$/);
    }
  });

  it("issues the whole cascade as one batch", async () => {
    // A partial delete leaves a half-erased tenant; it has to be all or nothing.
    let batched = 0;
    const db: any = {
      prepare() { const s: any = { bind: () => s }; return s; },
      async batch(stmts: any[]) { batched = stmts.length; return stmts.map(() => ({})); },
    };
    await deleteAccountCascade(db, "acct1");
    expect(batched).toBeGreaterThan(10);
  });
});
