// src/export/account-export.ts
var EXPORT_ROW_CAP = 5e4;
type ExportPolicy = { mode: "all" } | { mode: "columns"; columns: string[] };
var EXPORT_TABLE_POLICIES: Record<string, ExportPolicy> = {
  // Non-sensitive account content — exported in full.
  metrics: { mode: "all" },
  corrections: { mode: "all" },
  post_comments: { mode: "all" },
  post_approvals: { mode: "all" },
  entity_approvals: { mode: "all" },
  scroll_pushes: { mode: "all" },
  posts: { mode: "all" },
  campaigns: { mode: "all" },
  recurring_jobs: { mode: "all" },
  audience_stats: { mode: "all" },
  brand_facts: { mode: "all" },
  brands: { mode: "all" },
  usage: { mode: "all" },
  notifications: { mode: "all" },
  notify_prefs: { mode: "all" },
  // Tables with a credential/token/hash column — explicit allowlist, secret column dropped.
  research_reports: { mode: "columns", columns: ["id", "account_id", "brand_id", "kind", "title", "input", "content", "created_at"] },
  // excludes share_token
  connections: { mode: "columns", columns: ["id", "account_id", "platform", "created_at"] },
  // excludes credentials
  users: { mode: "columns", columns: ["id", "account_id", "email", "role", "created_at"] },
  // excludes password_hash
  settings: { mode: "columns", columns: ["account_id", "social_requires_approval", "active_brand_id", "wl_brand_name", "wl_accent", "wl_logo_key", "approvals_required", "allow_self_approve", "budget_approval_cents"] },
  // excludes dashboard_token
  // Extra (non-cascade) table — the account's own audit trail. `meta` is a JSON string, kept
  // verbatim; audit meta never carries a credential by construction (docs/DATA-RETENTION.md §2).
  audit_log: { mode: "columns", columns: ["seq", "id", "account_id", "actor_user_id", "actor_email", "actor_role", "action", "entity_type", "entity_id", "summary", "meta", "created_at"] }
};
export async function assembleAccountExport(db, accountId, opts: Record<string, any> = {}) {
  const now = opts.now ?? Date.now();
  const rowCap = Math.max(1, Math.trunc(opts.rowCap ?? EXPORT_ROW_CAP));
  const account = await db.prepare(
    "SELECT id, name, created_at, plan, plan_status FROM accounts WHERE id = ?"
  ).bind(accountId).first();
  const tables = {};
  const truncated = [];
  for (const [table, policy] of Object.entries(EXPORT_TABLE_POLICIES)) {
    const cols = policy.mode === "all" ? "*" : policy.columns.join(", ");
    const { results } = await db.prepare(
      `SELECT ${cols} FROM ${table} WHERE account_id = ? ORDER BY rowid DESC LIMIT ?`
    ).bind(accountId, rowCap + 1).all();
    if (results.length > rowCap) {
      truncated.push(table);
      tables[table] = results.slice(0, rowCap);
    } else {
      tables[table] = results;
    }
  }
  return {
    format: "push-account-export",
    format_version: 1,
    account: account ?? null,
    exported_at: now,
    row_cap: rowCap,
    truncated,
    tables
  };
}
