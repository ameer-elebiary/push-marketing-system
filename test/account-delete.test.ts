import { describe, it, expect } from "vitest";
import { createAccountWithUser, deleteAccountCascade } from "../src/db/accounts";
import { createBrand } from "../src/db/brands";
import { recordMetric } from "../src/db/metrics";
import { notify } from "../src/db/notifications";
import { insertDrafts } from "../src/db/posts";
import { createSession } from "../src/db/sessions";
import { accountScopedTables as appliedAccountScopedTables, testD1 } from "./helpers/d1";

// "Delete my account" has to actually delete it. The failure mode is not a
// crash -- it is a table added later that nobody remembers to add to the
// cascade, quietly leaving a deleted tenant's rows behind. So rather than
// assert against a copy of the list, this reads the real schema: every
// migration applied, so a table or column added after the baseline counts.

/** Every table that has an account_id column, per the applied migrations. */
function accountScopedTables() {
  return appliedAccountScopedTables(testD1());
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
    // Every statement must be one of these exact shapes: an account-scoped table
    // keyed on account_id; the accounts row keyed on its id; or the people whose
    // every seat is in this account (migration 0010: users carry no account_id).
    // A table deleted "WHERE id = ?" would take the row whose id happens to equal
    // the account id -- so only accounts may use that.
    // A seat in a sample workspace (0011) does not count as a seat elsewhere.
    const REAL_SEAT = "account_id NOT IN \\(SELECT id FROM accounts WHERE is_sample = 1\\)";
    const ONLY_HERE = `\\(SELECT user_id FROM memberships WHERE account_id = \\?1 AND user_id NOT IN \\(SELECT user_id FROM memberships WHERE account_id <> \\?1 AND ${REAL_SEAT}\\)\\)`;
    const shapes = [
      /^DELETE FROM (?!accounts )\w+ WHERE account_id = \?$/,
      /^DELETE FROM accounts WHERE id = \?$/,
      new RegExp(`^DELETE FROM (sessions|password_resets) WHERE user_id IN ${ONLY_HERE}$`),
      new RegExp(`^DELETE FROM users WHERE id IN ${ONLY_HERE}$`),
      // Their seats in their own sample workspaces, which go with them.
      new RegExp(`^DELETE FROM memberships WHERE user_id IN ${ONLY_HERE} AND account_id <> \\?1$`),
      new RegExp(`^UPDATE users SET default_account_id = \\(SELECT account_id FROM memberships WHERE user_id = users\\.id AND account_id <> \\?1 AND ${REAL_SEAT} ORDER BY created_at, account_id LIMIT 1\\) WHERE default_account_id = \\?1$`),
    ];
    for (const s of db.statements) {
      expect(shapes.some((re) => re.test(s)), s).toBe(true);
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

describe("deleteAccountCascade on the real schema", () => {
  // The recording DB above proves which statements are issued. It cannot see
  // a statement that errors -- a dropped column, a foreign key that fires --
  // and one error aborts the whole batch, so the account silently survives.
  async function tenant(db: any, name: string) {
    const { account, user } = await createAccountWithUser(db, name, `${name}@example.com`, "h");
    await createSession(db, user.id, account.id);
    const brand = await createBrand(db, account.id, `${name} brand`);
    const [postId] = await insertDrafts(db, account.id, brand.id, "x", "g", ["hello"]);
    await recordMetric(db, account.id, postId, { impressions: 1 });
    await notify(db, { account_id: account.id, user_id: user.id, kind: "k", entity_type: "post", entity_id: postId, title: "t" });
    return { account, user };
  }
  function rowsFor(db: any, accountId: string) {
    const out: Record<string, number> = {};
    for (const t of accountScopedTables()) {
      if (t in RETAINED) continue;
      const n = (db.sqlite.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE account_id = ?`).get(accountId) as any).n;
      if (n) out[t] = n;
    }
    return out;
  }

  it("commits, leaves nothing of the tenant, and touches no one else", async () => {
    const db = testD1();
    const a = await tenant(db, "a");
    const b = await tenant(db, "b");
    const before = rowsFor(db, b.account.id);
    expect(Object.keys(before).length).toBeGreaterThan(5);

    await deleteAccountCascade(db, a.account.id);

    expect(rowsFor(db, a.account.id)).toEqual({});
    expect(db.sqlite.prepare("SELECT id FROM accounts WHERE id = ?").get(a.account.id)).toBeUndefined();
    expect(rowsFor(db, b.account.id)).toEqual(before);
    expect(db.sqlite.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
  });
});
