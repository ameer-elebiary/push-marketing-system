import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { migrationSql, testD1 } from "./helpers/d1";

// Migration 0010 moves every user's tenant and role into memberships and drops
// them from users. It runs once, against production, so it is tested against
// the real schema of 0001-0009 with realistic rows, the way wrangler applies it:
// one file, all or nothing.

const BEFORE = "0009_metrics_sync.sql";
const UP = migrationSql("0010_memberships.sql");
const DOWN = readFileSync(new URL("../tools/down-0010_memberships.sql", import.meta.url), "utf8");

function oldWorld() {
  const db = testD1({ upTo: BEFORE });
  db.sqlite.exec(`
    INSERT INTO accounts (id, name, created_at) VALUES ('A', 'Acme', 1), ('B', 'Bravo', 2);
    INSERT INTO users (id, account_id, email, password_hash, created_at, role) VALUES
      ('u1', 'A', 'owner-a@x.com', 'h1', 10, 'owner'),
      ('u2', 'A', 'ed@x.com',      'h2', 11, 'editor'),
      ('u3', 'B', 'owner-b@x.com', 'h3', 12, 'owner'),
      ('u4', 'B', 'viewer@x.com',  'h4', 13, 'viewer');
    INSERT INTO sessions (id, user_id, account_id, expires_at) VALUES ('s1', 'u1', 'A', 9e12), ('s4', 'u4', 'B', 9e12);
    INSERT INTO password_resets (id, token_hash, user_id, account_id, created_at, expires_at) VALUES ('r2', 't', 'u2', 'A', 1, 9e12);
  `);
  return db;
}
const apply = (db: any, sql: string) => db.sqlite.exec(`BEGIN;\n${sql}\nCOMMIT;`);
const cols = (db: any, t: string) => (db.sqlite.prepare("SELECT name FROM pragma_table_info(?)").all(t) as any[]).map((c) => c.name);
const invariantBroken = (db: any) => db.sqlite.prepare(
  "SELECT u.id FROM users u WHERE NOT EXISTS (SELECT 1 FROM memberships m WHERE m.user_id = u.id AND m.account_id = u.default_account_id)"
).all();

describe("0010_memberships", () => {
  it("gives every user exactly their old seat and role, and keeps every id", () => {
    const db = oldWorld();
    apply(db, UP);
    expect(db.sqlite.prepare("SELECT user_id, account_id, role, created_at FROM memberships ORDER BY user_id").all()).toEqual([
      { user_id: "u1", account_id: "A", role: "owner", created_at: 10 },
      { user_id: "u2", account_id: "A", role: "editor", created_at: 11 },
      { user_id: "u3", account_id: "B", role: "owner", created_at: 12 },
      { user_id: "u4", account_id: "B", role: "viewer", created_at: 13 },
    ]);
    expect(db.sqlite.prepare("SELECT id, default_account_id, email, password_hash FROM users ORDER BY id").all()).toEqual([
      { id: "u1", default_account_id: "A", email: "owner-a@x.com", password_hash: "h1" },
      { id: "u2", default_account_id: "A", email: "ed@x.com", password_hash: "h2" },
      { id: "u3", default_account_id: "B", email: "owner-b@x.com", password_hash: "h3" },
      { id: "u4", default_account_id: "B", email: "viewer@x.com", password_hash: "h4" },
    ]);
    expect(cols(db, "users")).not.toContain("role");
    expect(cols(db, "users")).not.toContain("account_id");
    expect(invariantBroken(db)).toEqual([]);
    expect(db.sqlite.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
    // Sessions and resets survive untouched: nobody is logged out by the deploy.
    expect(db.sqlite.prepare("SELECT COUNT(*) AS n FROM sessions").get()).toEqual({ n: 2 });
  });

  it("still enforces the foreign key on the renamed column", () => {
    const db = oldWorld();
    apply(db, UP);
    expect(() => db.sqlite.exec("UPDATE users SET default_account_id = 'nope' WHERE id = 'u1'")).toThrow(/FOREIGN KEY/);
  });

  it("makes a stale read of users.role or users.account_id fail loudly", () => {
    const db = oldWorld();
    apply(db, UP);
    expect(() => db.sqlite.prepare("SELECT role FROM users").all()).toThrow(/no such column/);
    expect(() => db.sqlite.prepare("SELECT * FROM users WHERE account_id = 'A'").all()).toThrow(/no such column/);
  });

  it("aborts as a whole, schema untouched, on a role it does not know", () => {
    const db = oldWorld();
    db.sqlite.exec("INSERT INTO users (id, account_id, email, password_hash, created_at, role) VALUES ('u9', 'A', 'odd@x.com', 'h', 1, 'Owner')");
    expect(() => apply(db, UP)).toThrow(/CHECK/);
    db.sqlite.exec("ROLLBACK");
    expect(cols(db, "users")).toContain("role");
    expect(db.sqlite.prepare("SELECT name FROM sqlite_master WHERE name = 'memberships'").get()).toBeUndefined();
  });

  it("aborts as a whole on a user whose account is already gone", () => {
    const db = oldWorld();
    db.sqlite.exec("PRAGMA foreign_keys = OFF; INSERT INTO users (id, account_id, email, password_hash, created_at, role) VALUES ('u8', 'GONE', 'ghost@x.com', 'h', 1, 'editor'); PRAGMA foreign_keys = ON;");
    expect(() => apply(db, UP)).toThrow(/FOREIGN KEY/);
    db.sqlite.exec("ROLLBACK");
    expect(cols(db, "users")).toContain("account_id");
  });
});

describe("tools/down-0010_memberships.sql", () => {
  it("restores the old columns and kills any session the old code would over-privilege", () => {
    const db = oldWorld();
    apply(db, UP);
    // After the forward migration, u1 (owner of A) became a viewer in B and has a session there.
    db.sqlite.exec(`
      INSERT INTO memberships (user_id, account_id, role, created_at) VALUES ('u1', 'B', 'viewer', 20);
      INSERT INTO sessions (id, user_id, account_id, expires_at) VALUES ('s1b', 'u1', 'B', 9e12);
    `);
    apply(db, DOWN);
    expect(cols(db, "users")).toEqual(expect.arrayContaining(["account_id", "role"]));
    expect(db.sqlite.prepare("SELECT id, account_id, role FROM users ORDER BY id").all()).toEqual([
      { id: "u1", account_id: "A", role: "owner" },
      { id: "u2", account_id: "A", role: "editor" },
      { id: "u3", account_id: "B", role: "owner" },
      { id: "u4", account_id: "B", role: "viewer" },
    ]);
    // Old code would have read u1's home role (owner) inside B. That session must be gone.
    const left = db.sqlite.prepare("SELECT s.id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.account_id <> u.account_id").all();
    expect(left).toEqual([]);
    expect(db.sqlite.prepare("SELECT id FROM sessions ORDER BY id").all()).toEqual([{ id: "s1" }, { id: "s4" }]);
    expect(db.sqlite.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
  });

  it("leaves nothing that stops the OLD account delete, and keeps a copy of the seats", () => {
    const db = oldWorld();
    apply(db, UP);
    // u1's home is A, and they also sit in B: the case where a leftover
    // memberships table would make B's delete trip its foreign key.
    db.sqlite.exec("INSERT INTO memberships (user_id, account_id, role, created_at) VALUES ('u1', 'B', 'viewer', 20)");
    apply(db, DOWN);
    expect(db.sqlite.prepare("SELECT name FROM sqlite_master WHERE name = 'memberships'").get()).toBeUndefined();
    expect(db.sqlite.prepare("SELECT COUNT(*) AS n FROM memberships_0010_backup").get()).toEqual({ n: 5 });

    // deleteAccountCascade as it was before 0010 (git show ad0b2be:src/db/accounts.ts).
    const PRE_0010 = ["metrics", "tracked_links", "corrections", "post_comments", "post_approvals", "entity_approvals",
      "scroll_pushes", "posts", "campaigns", "recurring_jobs", "audience_stats", "research_reports", "brand_facts",
      "brands", "connections", "usage", "notifications", "notify_prefs", "sessions", "password_resets", "settings", "users"];
    apply(db, [...PRE_0010.map((t) => `DELETE FROM ${t} WHERE account_id = 'B';`), "DELETE FROM accounts WHERE id = 'B';"].join("\n"));
    expect(db.sqlite.prepare("SELECT id FROM accounts").all()).toEqual([{ id: "A" }]);
    expect(db.sqlite.prepare("SELECT id FROM users ORDER BY id").all()).toEqual([{ id: "u1" }, { id: "u2" }]);
  });
});
