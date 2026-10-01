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
  /** Gemini "nano banana" image model. Flash models have a free tier; Pro does not. */
  GEMINI_IMAGE_MODEL?: string;
  /** Your own image model, behind a URL. See src/ai/selfhosted.ts for the contract. */
  IMAGE_ENDPOINT?: string;
  /** Bearer token the self-hosted server checks. A secret, not a var. */
  SELF_HOSTED_TOKEN?: string;
  /** Your own video model (Wan, LTX-Video), behind a URL. See src/ai/video.ts. */
  VIDEO_ENDPOINT?: string;
  /** "veo" turns on Google Veo video (paid per second) with GEMINI_API_KEY. */
  VIDEO_PROVIDER?: string;
  /** Veo model id; setting it also turns Veo on. Default veo-3.1-fast-generate-preview. */
  GEMINI_VIDEO_MODEL?: string;
  EMAIL_FROM?: string;

  // --- secrets (wrangler secret put). All optional: the code degrades rather
  // than throwing when one is unset, and several features are meant to stay off
  // until their key is provided.
  ANTHROPIC_API_KEY?: string;
  /** When set, image generation goes to Gemini instead of Workers AI. */
  GEMINI_API_KEY?: string;
  RESEND_API_KEY?: string;
  /** AES-GCM key wrapping stored channel credentials. */
  CREDENTIALS_KEY?: string;
  /** A LinkedIn app with "Sign In with LinkedIn using OpenID Connect" and "Share on LinkedIn". */
  LINKEDIN_CLIENT_ID?: string;
  LINKEDIN_CLIENT_SECRET?: string;
  /** A reviewed Meta app (docs/meta-setup.md). Both set = Facebook & Instagram can be connected. */
  META_APP_ID?: string;
  META_APP_SECRET?: string;
  /** Optional Facebook Login for Business configuration id; replaces the scope list. */
  META_CONFIG_ID?: string;
  /** "stripe" | "paddle". Unset (or that provider's keys missing) = billing off. docs/billing-setup.md */
  BILLING_PROVIDER?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** "1" turns on Stripe Tax in checkout. Needs Stripe Tax set up first, or checkout fails. */
  STRIPE_AUTOMATIC_TAX?: string;
  // Price ids per plan and interval: <PROVIDER>_PRICE_<PLAN>_<MONTHLY|ANNUAL>, read by
  // priceIdFor() in src/billing/plans.ts.
  STRIPE_PRICE_STARTER_MONTHLY?: string;
  STRIPE_PRICE_STARTER_ANNUAL?: string;
  STRIPE_PRICE_PRO_MONTHLY?: string;
  STRIPE_PRICE_PRO_ANNUAL?: string;
  STRIPE_PRICE_AGENCY_MONTHLY?: string;
  STRIPE_PRICE_AGENCY_ANNUAL?: string;
  /** Legacy two-plan price ids, still mapped (old Starter -> starter, old $99 Pro -> agency). */
  STRIPE_PRICE_STARTER?: string;
  STRIPE_PRICE_PRO?: string;
  PADDLE_API_KEY?: string;
  /** Client-side token for Paddle.js on /billing/pay (public, starts test_ or live_). */
  PADDLE_CLIENT_TOKEN?: string;
  PADDLE_WEBHOOK_SECRET?: string;
  /** "sandbox" talks to sandbox-api.paddle.com; anything else is live. */
  PADDLE_ENV?: string;
  PADDLE_PRICE_STARTER_MONTHLY?: string;
  PADDLE_PRICE_STARTER_ANNUAL?: string;
  PADDLE_PRICE_PRO_MONTHLY?: string;
  PADDLE_PRICE_PRO_ANNUAL?: string;
  PADDLE_PRICE_AGENCY_MONTHLY?: string;
  PADDLE_PRICE_AGENCY_ANNUAL?: string;
  SEARCH_API_KEY?: string;
  HF_API_KEY?: string;
  HF_API_SECRET?: string;
  /** Gates /hq and /api/hq. When unset those endpoints answer 503, not 401. */
  OPERATOR_KEY?: string;
  SCROLL_ADMIN_KEY?: string;
  ERROR_WEBHOOK_URL?: string;
  /** TypeSafe AI key for POST /api/jev/content-check. Unset means the route answers 503. */
  TYPESAFE_API_KEY?: string;
  /** Published at /.well-known/security.txt. Unset means the route 404s. */
  SECURITY_CONTACT?: string;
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
export type PlanKey = "free" | "starter" | "pro" | "agency";
export type Platform =
  | "instagram" | "linkedin" | "tiktok" | "facebook" | "x" | "threads" | "telegram" | "whatsapp";
export type PostStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "ready"
  | "rejected"
  | "scheduled"
  | "published"
  | "failed";

/** Account settings that affect publishing. */
export interface PublishSettings {
  utm_enabled: boolean;
  link_tracking: boolean;
  utm_medium: string;
}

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
  paddle_customer_id?: string | null;
  paddle_subscription_id?: string | null;
  billing_synced_at?: number | null;
}

/** An identity: one email, one password (migration 0010). No tenant, no role. */
export interface User {
  id: string;
  /** Where login lands: the last account used. Always one of the user's memberships. */
  default_account_id: string;
  email: string;
  password_hash: string;
  created_at: number;
}

/** A person's seat in one account, and their role there. */
export interface Membership {
  user_id: string;
  account_id: string;
  role: Role;
  created_at: number;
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
  /** Description of the generated image, for platforms that require alt text. */
  image_alt: string | null;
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

// --- external API wire formats ---------------------------------------------
// `Response.json()` is typed `Promise<unknown>`, so every field read off a
// third-party response errors. These describe only the fields this code
// actually touches, which doubles as a record of what each integration depends
// on. They are not the providers' full schemas.

/** POST https://api.anthropic.com/v1/messages */
export interface AnthropicMessage {
  content: Array<{ type: string; text?: string }>;
}

/** Stripe checkout session / billing portal session. */
export interface StripeSession {
  url?: string;
}

/** POST https://api.telegram.org/bot<token>/sendMessage */
export interface TelegramSendResult {
  ok: boolean;
  description?: string;
  result?: { message_id?: number };
}

/** POST /xrpc/com.atproto.server.createSession */
export interface BlueskySession {
  accessJwt?: string;
  did?: string;
}

/** POST /xrpc/com.atproto.repo.createRecord */
export interface BlueskyRecord {
  uri?: string;
}

/** POST https://api.resend.com/emails */
export interface ResendResult {
  id?: string;
}

/** Higgsfield image-to-video. Only the fields src/publish/videogen.ts reads. */
export interface HiggsfieldUpload {
  public_url?: string;
  upload_url?: string;
}

export interface HiggsfieldSubmit {
  request_id?: string;
  id?: string;
  status_url?: string;
}

export interface HiggsfieldStatus {
  /** The API has used both spellings; videogen.ts accepts either. */
  status?: string;
  state?: string;
  [key: string]: unknown;
}
