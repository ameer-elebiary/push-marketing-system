/**
 * Shared types for the Worker.
 *
 * These did not survive compilation -- the deployed bundle is plain JS with no
 * sourcemap, so every annotation was lost. This file reintroduces them from the
 * bindings the code actually reads and the shapes the D1 queries actually
 * return. Types are erased by esbuild, so adding them cannot change the
 * deployed output; `tools/parity.py` still proves that after every change.
 */

/** Bindings and vars declared in wrangler.jsonc, plus the secrets. */
export interface Env {
  // --- bindings
  DB: D1Database;
  MEDIA: R2Bucket;
  /** Auth rate limits, team invite tokens, digest cycle cursor. */
  RL: KVNamespace;
  AI: Ai;
  /** Service binding to the `scroll-feed` worker. Absent in some environments. */
  SCROLL?: Fetcher;

  // --- vars
  APP_ORIGIN: string;
  ANTHROPIC_MODEL?: string;
  WORKERS_AI_MODEL?: string;
  WORKERS_AI_IMAGE_MODEL?: string;
  EMAIL_FROM?: string;

  // --- secrets (wrangler secret put). All optional: the code degrades rather
  // than throwing when one is unset, and several features are meant to stay off
  // until their key is provided.
  ANTHROPIC_API_KEY?: string;
  RESEND_API_KEY?: string;
  /** AES-GCM key wrapping stored channel credentials. */
  CREDENTIALS_KEY?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_PRICE_STARTER?: string;
  STRIPE_PRICE_PRO?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  SEARCH_API_KEY?: string;
  HF_API_KEY?: string;
  HF_API_SECRET?: string;
  /** Gates /hq and /api/hq. When unset those endpoints answer 503, not 401. */
  OPERATOR_KEY?: string;
  SCROLL_ADMIN_KEY?: string;
  ERROR_WEBHOOK_URL?: string;
}

/** Set by requireAuth/requirePage, read by every route behind them. */
export interface Vars {
  accountId: string;
  userId: string;
  role: Role;
}

/** The Hono generic every router in this app is built with. */
export type AppEnv = { Bindings: Env; Variables: Vars };

/** Ordered least- to most-privileged; `rank()` in src/auth/roles.ts indexes this. */
export type Role = "viewer" | "editor" | "approver" | "admin" | "owner";
export type PlanKey = "free" | "starter" | "pro";
export type Platform =
  | "instagram" | "linkedin" | "tiktok" | "facebook" | "x" | "threads" | "telegram";
export type PostStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "ready"
  | "rejected"
  | "scheduled"
  | "published"
  | "failed";

export type Decision = "approved" | "rejected";
export type BudgetStatus = "pending_review" | "approved" | "rejected";

// --- row shapes ------------------------------------------------------------
// Mirrors migrations/0001_init.sql. Columns added by later ALTERs are optional
// only where the column is genuinely nullable in the schema.

export interface Account {
  id: string;
  name: string;
  created_at: number;
  plan: PlanKey;
  plan_status: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
}

export interface User {
  id: string;
  account_id: string;
  email: string;
  password_hash: string;
  created_at: number;
  role: Role;
}

export interface Brand {
  id: string;
  account_id: string;
  name: string;
  created_at: number;
}

export interface Post {
  id: string;
  account_id: string;
  brand_id: string;
  platform: Platform;
  goal: string;
  body: string;
  status: PostStatus;
  created_at: number;
  scheduled_at: number | null;
  published_at: number | null;
  image_key: string | null;
  campaign_id: string | null;
  submitted_at: number | null;
  /** NULL for cron and recurring posts: the system submitted them, not a person. */
  submitted_by: string | null;
  reviewed_at: number | null;
  reviewed_by: string | null;
  review_note: string | null;
  review_decision: Decision | null;
  /** Publish retry state; see src/publish/failure.ts. */
  publish_attempts: number;
  publish_last_error: string | null;
  publish_next_attempt_at: number | null;
  publish_failed_at: number | null;
}

export interface Campaign {
  id: string;
  account_id: string;
  brand_id: string | null;
  name: string;
  goal: string | null;
  budget_cents: number;
  starts_at: number | null;
  ends_at: number | null;
  created_at: number;
  pending_budget_cents: number | null;
  budget_status: BudgetStatus | null;
  budget_submitted_by: string | null;
  budget_submitted_at: number | null;
  budget_reviewed_by: string | null;
  budget_reviewed_at: number | null;
  budget_review_note: string | null;
}

export interface Connection {
  id: string;
  account_id: string;
  platform: Platform;
  /** AES-GCM ciphertext. Never log or return this. */
  credentials: string;
  created_at: number;
}

/** A connection after decryptSecret; the shape varies by platform. */
export interface ResolvedConnection {
  platform: Platform;
  creds: Record<string, unknown>;
}

export interface PublishResult {
  ok: boolean;
  externalId?: string;
  error?: string;
}
