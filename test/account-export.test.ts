import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { assembleAccountExport } from "../src/export/account-export";

// The export hands a customer a JSON file of their own data. The risk is not
// that it misses something -- it is that it includes a stored credential.
// Rather than assert against a copy of the policy table, these tests read the
// real schema and the real SQL the export issues, so a column added later
// cannot quietly slip into the file.

const SCHEMA = readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8");

/** table -> column names, parsed out of the baseline migration. */
function schemaTables() {
  const out = new Map<string, string[]>();
  const re = /CREATE TABLE (\w+) \(([\s\S]*?)\n?\);/g;
  for (let m = re.exec(SCHEMA); m; m = re.exec(SCHEMA)) {
    const cols: string[] = [];
    for (const line of m[2].split(",")) {
      const name = line.trim().split(/\s+/)[0];
      if (/^[a-z_]+$/.test(name) && !["PRIMARY", "FOREIGN", "UNIQUE", "CHECK"].includes(name)) {
        cols.push(name);
      }
    }
    out.set(m[1], cols);
  }
  return out;
}

/**
 * Columns that must never leave the system. `*_key` is deliberately NOT a
 * secret pattern here: image_key and wl_logo_key are R2 object paths, and the
 * media routes already scope them to the caller's account.
 */
const SECRET = /(credential|password|secret|token|hash|api_key|access_key|signature)/;

function secretColumns() {
  const found: Array<[string, string]> = [];
  for (const [table, cols] of schemaTables()) {
    for (const c of cols) if (SECRET.test(c)) found.push([table, c]);
  }
  return found;
}

/** Records every SQL string the export issues. */
function recordingDb() {
  const sql: string[] = [];
  return {
    sql,
    prepare(text: string) {
      sql.push(text);
      const stmt: any = {
        bind() { return stmt; },
        async first() { return { id: "acct1", name: "Acme", created_at: 1, plan: "free", plan_status: "active" }; },
        async all() { return { results: [] }; },
        async run() { return { success: true }; },
      };
      return stmt;
    },
  };
}

describe("the schema still has secrets worth protecting", () => {
  it("finds the columns this test exists to keep out", () => {
    // If this ever comes back empty the detection has broken, and every
    // assertion below would pass for the wrong reason.
    const cols = secretColumns().map(([t, c]) => `${t}.${c}`);
    expect(cols).toContain("users.password_hash");
    expect(cols).toContain("connections.credentials");
    expect(cols).toContain("password_resets.token_hash");
    expect(cols).toContain("settings.dashboard_token");
    expect(cols).toContain("research_reports.share_token");
  });
});

describe("assembleAccountExport", () => {
  it("never names a secret column in any statement it issues", async () => {
    const db = recordingDb();
    await assembleAccountExport(db as never, "acct1");
    const all = db.sql.join("\n");
    for (const [table, col] of secretColumns()) {
      expect(all, `${table}.${col} appears in the export SQL`).not.toContain(col);
    }
  });

  it("uses an explicit column list for every table holding a secret", async () => {
    // `SELECT *` on such a table would pick the secret up the moment the
    // schema changes, so those tables must be allowlisted by column.
    const db = recordingDb();
    await assembleAccountExport(db as never, "acct1");
    const risky = new Set(secretColumns().map(([t]) => t));
    for (const statement of db.sql) {
      const m = statement.match(/^SELECT (.+?) FROM (\w+) /);
      if (!m) continue;
      if (risky.has(m[2])) expect(m[1], m[2]).not.toBe("*");
    }
  });

  it("scopes every table read to the requesting account", async () => {
    const db = recordingDb();
    await assembleAccountExport(db as never, "acct1");
    for (const statement of db.sql) {
      if (statement.includes("FROM accounts")) continue;   // keyed by id
      expect(statement, statement.slice(0, 60)).toContain("account_id = ?");
    }
  });

  it("caps rows per table and says which tables were cut", async () => {
    const db: any = {
      prepare(text: string) {
        const stmt: any = {
          bind() { return stmt; },
          async first() { return { id: "acct1" }; },
          async all() {
            if (!text.includes("FROM posts")) return { results: [] };
            return { results: Array.from({ length: 5 }, (_, i) => ({ id: i })) };
          },
          async run() { return { success: true }; },
        };
        return stmt;
      },
    };
    const out = await assembleAccountExport(db, "acct1", { rowCap: 3 });
    expect(out.tables.posts).toHaveLength(3);
    expect(out.truncated).toContain("posts");
    expect(out.truncated).not.toContain("brands");
  });

  it("stamps a format and version so a reader can tell what it is holding", async () => {
    const out = await assembleAccountExport(recordingDb() as never, "acct1", { now: 1234 });
    expect(out.format).toBe("push-account-export");
    expect(out.format_version).toBe(1);
    expect(out.exported_at).toBe(1234);
  });

  it("returns a null account rather than throwing when there is no such row", async () => {
    const db: any = {
      prepare() {
        const stmt: any = {
          bind() { return stmt; },
          async first() { return null; },
          async all() { return { results: [] }; },
        };
        return stmt;
      },
    };
    const out = await assembleAccountExport(db, "missing");
    expect(out.account).toBeNull();
  });
});
