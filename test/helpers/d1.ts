import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";

// A real SQLite database behind the slice of the D1 API this app calls:
// prepare().bind().first()/all()/run(), and batch() as one transaction.
//
// The fakes elsewhere in test/ pattern-match SQL strings, so they cannot see a
// wrong JOIN, a missing column or a foreign key that fires. Tenancy and the
// memberships migration live or die on exactly those, so their tests run the
// real statements against the real schema. Keep this literal: every place it
// is kinder than D1 is a place a green test can lie.

const MIGRATIONS = new URL("../../migrations/", import.meta.url);

export type TestD1 = D1Database & { sqlite: DatabaseSync };

/** Migration file names, in the order wrangler applies them. */
export function migrationFiles() {
  return readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort();
}

export function migrationSql(file: string) {
  return readFileSync(new URL(file, MIGRATIONS), "utf8");
}

/**
 * An in-memory database with foreign keys on (D1 enforces them) and every
 * migration applied -- or only those up to and including `upTo`.
 */
export function testD1(opts: { upTo?: string } = {}): TestD1 {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  for (const f of migrationFiles()) {
    if (opts.upTo && f > opts.upTo) break;
    sqlite.exec(migrationSql(f));
  }
  return wrap(sqlite);
}

function toSqlite(v: unknown) {
  // D1 refuses undefined outright. Binding it is a bug, so fail the way D1 does.
  if (v === undefined) throw new Error("D1_TYPE_ERROR: Type 'undefined' not supported");
  if (typeof v === "boolean") return v ? 1 : 0;
  return v as any;
}

function wrap(sqlite: DatabaseSync): TestD1 {
  const exec = (sql: string, args: any[]) => {
    const r = sqlite.prepare(sql).run(...args);
    return { success: true, results: [], meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
  };
  const statement = (sql: string, args: any[] = []): any => ({
    sql,
    args,
    bind: (...next: unknown[]) => statement(sql, next.map(toSqlite)),
    async first(col?: string) {
      const row: any = sqlite.prepare(sql).get(...args);
      if (!row) return null;
      return col ? row[col] ?? null : { ...row };
    },
    async all() {
      const rows = sqlite.prepare(sql).all(...args).map((r: any) => ({ ...r }));
      return { success: true, results: rows, meta: {} };
    },
    async run() {
      return exec(sql, args);
    },
  });
  return {
    sqlite,
    prepare: (sql: string) => statement(sql),
    async batch(stmts: any[]) {
      // D1 runs a batch as one transaction: all of it lands, or none of it.
      sqlite.exec("BEGIN");
      try {
        const out = stmts.map((s) => exec(s.sql, s.args));
        sqlite.exec("COMMIT");
        return out;
      } catch (e) {
        sqlite.exec("ROLLBACK");
        throw e;
      }
    },
    async exec(sql: string) {
      sqlite.exec(sql);
      return { count: 0, duration: 0 };
    },
  } as any;
}

/** Every table with an account_id column in the schema as applied -- not as first written. */
export function accountScopedTables(db: TestD1) {
  const tables = db.sqlite
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    .all() as Array<{ name: string }>;
  return tables
    .map((t) => t.name)
    .filter((t) => (db.sqlite.prepare("SELECT name FROM pragma_table_info(?)").all(t) as Array<{ name: string }>)
      .some((c) => c.name === "account_id"));
}
