import { describe, it, expect, vi, afterEach } from "vitest";
import { createHmac } from "node:crypto";
import { testWorld } from "./helpers/app";
import { testD1, migrationSql } from "./helpers/d1";
import { verifyPaddleSignature, paddleSubscriptionToBilling } from "../src/billing/paddle";
import { verifyStripeSignature, stripeSubscriptionToBilling } from "../src/billing/stripe";
import { PLANS, planForPrice, priceEnvName } from "../src/billing/plans";
import { billingProvider } from "../src/billing/state";

vi.setConfig({ testTimeout: 60_000 });
afterEach(() => vi.unstubAllGlobals());

const PADDLE_SECRET = "pdl_ntfset_test";
const STRIPE_SECRET = "whsec_test";
const now = () => Math.floor(Date.now() / 1000);
const hmac = (secret: string, msg: string) => createHmac("sha256", secret).update(msg).digest("hex");
const paddleSig = (body: string, ts = now(), secret = PADDLE_SECRET) => `ts=${ts};h1=${hmac(secret, `${ts}:${body}`)}`;
const stripeSig = (body: string, t = now(), secret = STRIPE_SECRET) => `t=${t},v1=${hmac(secret, `${t}.${body}`)}`;

const PRICES = {
  PADDLE_PRICE_STARTER_MONTHLY: "pri_starter_m",
  PADDLE_PRICE_PRO_MONTHLY: "pri_pro_m",
  PADDLE_PRICE_PRO_ANNUAL: "pri_pro_y",
  PADDLE_PRICE_AGENCY_MONTHLY: "pri_agency_m",
  STRIPE_PRICE_STARTER_MONTHLY: "price_starter_m",
  STRIPE_PRICE_PRO_MONTHLY: "price_pro_m",
  STRIPE_PRICE_AGENCY_ANNUAL: "price_agency_y",
};

/** A world with billing wired for one provider (or none). */
async function world(provider: "stripe" | "paddle" | null) {
  const w = testWorld();
  Object.assign(w.env, PRICES, {
    PADDLE_API_KEY: "pdl_key", PADDLE_CLIENT_TOKEN: "test_tok", PADDLE_WEBHOOK_SECRET: PADDLE_SECRET, PADDLE_ENV: "sandbox",
    STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: STRIPE_SECRET,
  });
  if (provider) w.env.BILLING_PROVIDER = provider;
  const a = await w.signup("acme");
  const q = (sql: string, ...args: any[]) => w.db.sqlite.prepare(sql).get(...args) as any;
  const acct = () => q("SELECT plan, plan_status, stripe_customer_id, stripe_subscription_id, paddle_customer_id, paddle_subscription_id FROM accounts WHERE id = ?", a.accountId);
  const audits = (action: string) => (q("SELECT COUNT(*) n FROM audit_log WHERE account_id = ? AND action = ?", a.accountId, action)).n;
  const post = async (path: string, body: any, headers: Record<string, string>) => {
    const raw = JSON.stringify(body);
    const res = await w.app.request(`https://app.test${path}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: raw }, w.env);
    return { status: res.status, json: await res.json().catch(() => null) };
  };
  const paddle = (event: any, sig?: string) => {
    const raw = JSON.stringify(event);
    return post("/api/billing/paddle/webhook", event, { "paddle-signature": sig ?? paddleSig(raw) });
  };
  const stripe = (event: any, sig?: string) => {
    const raw = JSON.stringify(event);
    return post("/api/billing/webhook", event, { "stripe-signature": sig ?? stripeSig(raw) });
  };
  const recordCheckout = (provider: string, ref: string) =>
    w.db.sqlite.prepare("INSERT INTO billing_checkouts (provider, ref, account_id, plan, created_at) VALUES (?, ?, ?, ?, ?)").run(provider, ref, a.accountId, "pro", Date.now());
  return { w, a, q, acct, audits, paddle, stripe, recordCheckout };
}

let seq = 0;
const iso = (offsetSec = 0) => new Date(Date.now() + offsetSec * 1000).toISOString();
function paddleEvent(type: string, sub: any, occurred = iso()) {
  return { event_id: `evt_${++seq}`, event_type: type, occurred_at: occurred, notification_id: `ntf_${seq}`, data: sub };
}
function paddleSub(over: any = {}) {
  return { id: "sub_1", status: "active", customer_id: "ctm_1", transaction_id: "txn_1", items: [{ price: { id: "pri_pro_m" } }], scheduled_change: null, ...over };
}
function stripeEvent(type: string, object: any, created = now()) {
  return { id: `evt_s${++seq}`, type, created, data: { object } };
}

describe("Paddle webhook signature (developer.paddle.com/webhooks/signature-verification)", () => {
  const body = '{"event_id":"evt_x"}';
  it("accepts a good signature, rejects a wrong secret, a stale timestamp and junk", async () => {
    const t = now();
    expect(await verifyPaddleSignature(body, paddleSig(body, t), PADDLE_SECRET)).toBe(true);
    expect(await verifyPaddleSignature(body, paddleSig(body, t, "other"), PADDLE_SECRET)).toBe(false);
    expect(await verifyPaddleSignature(body + " ", paddleSig(body, t), PADDLE_SECRET)).toBe(false);
    expect(await verifyPaddleSignature(body, paddleSig(body, t - 3600), PADDLE_SECRET)).toBe(false);
    expect(await verifyPaddleSignature(body, paddleSig(body, t + 3600), PADDLE_SECRET)).toBe(false);
    expect(await verifyPaddleSignature(body, null, PADDLE_SECRET)).toBe(false);
    expect(await verifyPaddleSignature(body, `h1=${hmac(PADDLE_SECRET, `${t}:${body}`)}`, PADDLE_SECRET)).toBe(false);
    // Stripe's separator must not pass for Paddle.
    expect(await verifyPaddleSignature(body, `ts=${t};h1=${hmac(PADDLE_SECRET, `${t}.${body}`)}`, PADDLE_SECRET)).toBe(false);
  });
  it("accepts any matching h1 while a secret is rotated", async () => {
    const t = now();
    const good = hmac(PADDLE_SECRET, `${t}:${body}`);
    expect(await verifyPaddleSignature(body, `ts=${t};h1=${"0".repeat(64)};h1=${good}`, PADDLE_SECRET)).toBe(true);
  });
});

describe("Stripe webhook signature", () => {
  const body = '{"id":"evt_x"}';
  it("accepts good, rejects bad and stale", async () => {
    const t = now();
    expect(await verifyStripeSignature(body, stripeSig(body, t), STRIPE_SECRET)).toBe(true);
    expect(await verifyStripeSignature(body, stripeSig(body, t, "whsec_other"), STRIPE_SECRET)).toBe(false);
    expect(await verifyStripeSignature(body, stripeSig(body, t - 3600), STRIPE_SECRET)).toBe(false);
  });
});

describe("provider off", () => {
  it("is off unless BILLING_PROVIDER names a provider whose keys are set", () => {
    expect(billingProvider({} as any)).toBe(null);
    expect(billingProvider({ STRIPE_SECRET_KEY: "sk" } as any)).toBe(null);
    expect(billingProvider({ BILLING_PROVIDER: "stripe" } as any)).toBe(null);
    expect(billingProvider({ BILLING_PROVIDER: "stripe", STRIPE_SECRET_KEY: "sk" } as any)).toBe("stripe");
    expect(billingProvider({ BILLING_PROVIDER: "paddle", PADDLE_API_KEY: "k" } as any)).toBe(null);
    expect(billingProvider({ BILLING_PROVIDER: "Paddle", PADDLE_API_KEY: "k", PADDLE_CLIENT_TOKEN: "t" } as any)).toBe("paddle");
    expect(billingProvider({ BILLING_PROVIDER: "paypal", STRIPE_SECRET_KEY: "sk" } as any)).toBe(null);
  });

  it("status says not configured, checkout/change/portal answer 503, nothing is called", async () => {
    const { a } = await world(null);
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const st = await a.b.req("GET", "/api/billing/status");
    expect(st.json.configured).toBe(false);
    expect(st.json.plans.map((p: any) => p.key)).toEqual(["free", "starter", "pro", "agency"]);
    expect((await a.b.req("POST", "/api/billing/checkout", { plan: "pro" })).status).toBe(503);
    expect((await a.b.req("POST", "/api/billing/change", { plan: "pro" })).status).toBe(503);
    expect((await a.b.req("POST", "/api/billing/portal")).status).toBe(503);
    expect(f).not.toHaveBeenCalled();
  });

  it("webhooks without their secret answer 503", async () => {
    const { w, paddle, stripe } = await world(null);
    delete w.env.PADDLE_WEBHOOK_SECRET;
    delete w.env.STRIPE_WEBHOOK_SECRET;
    expect((await paddle(paddleEvent("subscription.created", paddleSub()))).status).toBe(503);
    expect((await stripe(stripeEvent("customer.subscription.updated", {}))).status).toBe(503);
  });
});

describe("Paddle checkout", () => {
  it("prices come from env, never from the client, and the transaction is recorded for binding", async () => {
    const { a, q } = await world("paddle");
    const f = vi.fn(async (_url: string, init: any) => new Response(JSON.stringify({ data: { id: "txn_9", checkout: { url: "https://app.test/billing/pay?_ptxn=txn_9" } } }), { status: 201 }));
    vi.stubGlobal("fetch", f);
    const r = await a.b.req("POST", "/api/billing/checkout", { plan: "pro", interval: "annual", priceId: "pri_evil", price: 1 });
    expect(r.status).toBe(200);
    expect(r.json.url).toContain("_ptxn=txn_9");
    const [url, init] = f.mock.calls[0];
    expect(url).toBe("https://sandbox-api.paddle.com/transactions");
    const sent = JSON.parse(init.body);
    expect(sent.items).toEqual([{ price_id: "pri_pro_y", quantity: 1 }]);
    expect(sent.custom_data).toEqual({ account_id: a.accountId });
    expect(sent.checkout.url).toBe("https://app.test/billing/pay");
    expect(q("SELECT account_id FROM billing_checkouts WHERE provider = 'paddle' AND ref = 'txn_9'").account_id).toBe(a.accountId);
  });

  it("refuses an unknown plan, an unpriced interval, and a second subscription", async () => {
    const { a, w } = await world("paddle");
    vi.stubGlobal("fetch", vi.fn());
    expect((await a.b.req("POST", "/api/billing/checkout", { plan: "enterprise" })).status).toBe(400);
    expect((await a.b.req("POST", "/api/billing/checkout", { plan: "free" })).status).toBe(400);
    expect((await a.b.req("POST", "/api/billing/checkout", { plan: "starter", interval: "annual" })).status).toBe(503);
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro', plan_status = 'active', paddle_subscription_id = 'sub_1' WHERE id = ?").run(a.accountId);
    const r = await a.b.req("POST", "/api/billing/checkout", { plan: "agency" });
    expect(r.status).toBe(409);
    expect(r.json.change).toBe(true);
  });
});

describe("Paddle events map to plans", () => {
  it("created binds through the recorded transaction; updates, past_due and cancel follow", async () => {
    const { acct, paddle, recordCheckout } = await world("paddle");
    recordCheckout("paddle", "txn_1");
    expect((await paddle(paddleEvent("subscription.created", paddleSub(), iso(-50)))).status).toBe(200);
    expect(acct()).toMatchObject({ plan: "pro", plan_status: "active", paddle_customer_id: "ctm_1", paddle_subscription_id: "sub_1" });

    await paddle(paddleEvent("subscription.updated", paddleSub({ items: [{ price: { id: "pri_agency_m" } }] }), iso(-40)));
    expect(acct()).toMatchObject({ plan: "agency", plan_status: "active" });

    await paddle(paddleEvent("subscription.past_due", paddleSub({ status: "past_due", items: [{ price: { id: "pri_agency_m" } }] }), iso(-30)));
    expect(acct()).toMatchObject({ plan: "agency", plan_status: "past_due" });

    await paddle(paddleEvent("subscription.updated", paddleSub({ scheduled_change: { action: "cancel", effective_at: iso(86400) }, items: [{ price: { id: "pri_agency_m" } }] }), iso(-20)));
    expect(acct()).toMatchObject({ plan: "agency", plan_status: "canceling" });

    await paddle(paddleEvent("subscription.canceled", paddleSub({ status: "canceled" }), iso(-10)));
    expect(acct()).toMatchObject({ plan: "free", plan_status: "canceled" });
  });

  it("ignores a subscription this server never started a checkout for", async () => {
    const { acct, paddle, a } = await world("paddle");
    // custom_data naming the account is not proof: anyone can type an id.
    const r = await paddle(paddleEvent("subscription.created", paddleSub({ transaction_id: "txn_elsewhere", custom_data: { account_id: a.accountId } })));
    expect(r.status).toBe(200);
    expect(acct()).toMatchObject({ plan: "free", paddle_subscription_id: null });
  });

  it("a price nobody configured never grants a paid plan", () => {
    // A paying subscription on an unknown price throws (webhook 500, provider retries) instead of granting or stripping a plan.
    expect(() => paddleSubscriptionToBilling({} as any, paddleSub({ items: [{ price: { id: "pri_pro_m" } }] }))).toThrow(/not set/);
    expect(() => stripeSubscriptionToBilling({} as any, { status: "active", items: { data: [{ price: { id: "price_x" } }] } })).toThrow(/not set/);
    expect(stripeSubscriptionToBilling(PRICES as any, { status: "unpaid", items: { data: [{ price: { id: "price_pro_m" } }] } })).toEqual({ plan: "free", status: "past_due" });
    expect(paddleSubscriptionToBilling(PRICES as any, paddleSub({ status: "paused" }))).toEqual({ plan: "free", status: "paused" });
    expect(paddleSubscriptionToBilling(PRICES as any, paddleSub({ status: "trialing" }))).toEqual({ plan: "pro", status: "active" });
  });

  it("rejects a bad signature without touching the plan", async () => {
    const { acct, paddle, recordCheckout } = await world("paddle");
    recordCheckout("paddle", "txn_1");
    const ev = paddleEvent("subscription.created", paddleSub());
    expect((await paddle(ev, paddleSig(JSON.stringify(ev), now(), "wrong"))).status).toBe(400);
    expect((await paddle(ev, paddleSig(JSON.stringify(ev), now() - 3600))).status).toBe(400);
    expect(acct().plan).toBe("free");
  });
});

describe("idempotency and ordering", () => {
  it("the same Paddle event twice changes the plan once and audits once", async () => {
    const { acct, audits, paddle, recordCheckout } = await world("paddle");
    recordCheckout("paddle", "txn_1");
    const ev = paddleEvent("subscription.created", paddleSub());
    expect((await paddle(ev)).json).toEqual({ received: true });
    expect((await paddle(ev)).json).toEqual({ received: true, duplicate: true });
    expect(acct().plan).toBe("pro");
    expect(audits("plan.changed")).toBe(1);
  });

  it("an older event arriving late cannot roll a cancellation back", async () => {
    const { acct, paddle, recordCheckout } = await world("paddle");
    recordCheckout("paddle", "txn_1");
    await paddle(paddleEvent("subscription.created", paddleSub(), iso(-60)));
    await paddle(paddleEvent("subscription.canceled", paddleSub({ status: "canceled" }), iso(-10)));
    await paddle(paddleEvent("subscription.updated", paddleSub(), iso(-30)));
    expect(acct()).toMatchObject({ plan: "free", plan_status: "canceled" });
  });

  it("a handler failure forgets the event, so the provider's retry is processed", async () => {
    const { acct, stripe, recordCheckout } = await world("stripe");
    recordCheckout("stripe", "cs_1");
    const ev = stripeEvent("checkout.session.completed", { id: "cs_1", customer: "cus_1", subscription: "sub_s1", client_reference_id: "x" });
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 500 })));
    expect((await stripe(ev)).status).toBe(500);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ id: "sub_s1", status: "active", items: { data: [{ id: "si_1", price: { id: "price_pro_m" } }] } }))));
    expect((await stripe(ev)).status).toBe(200);
    expect(acct()).toMatchObject({ plan: "pro", plan_status: "active", stripe_customer_id: "cus_1", stripe_subscription_id: "sub_s1" });
  });
});

describe("Stripe events map to plans", () => {
  async function bound() {
    const x = await world("stripe");
    x.recordCheckout("stripe", "cs_1");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ id: "sub_s1", status: "active", items: { data: [{ id: "si_1", price: { id: "price_starter_m" } }] } }))));
    await x.stripe(stripeEvent("checkout.session.completed", { id: "cs_1", customer: "cus_1", subscription: "sub_s1" }, now() - 100));
    return x;
  }

  it("checkout completed reads the subscription and sets the plan", async () => {
    const { acct } = await bound();
    expect(acct()).toMatchObject({ plan: "starter", plan_status: "active" });
  });

  it("updates, payment failure and deletion follow the bound subscription only", async () => {
    const { acct, stripe } = await bound();
    const sub = (over: any) => ({ id: "sub_s1", customer: "cus_1", status: "active", items: { data: [{ price: { id: "price_agency_y" } }] }, ...over });
    await stripe(stripeEvent("customer.subscription.updated", sub({}), now() - 90));
    expect(acct()).toMatchObject({ plan: "agency", plan_status: "active" });
    await stripe(stripeEvent("invoice.payment_failed", { customer: "cus_1", subscription: "sub_s1" }, now() - 80));
    expect(acct()).toMatchObject({ plan: "agency", plan_status: "past_due" });
    // An old subscription of the same customer ending must not downgrade.
    await stripe(stripeEvent("customer.subscription.deleted", sub({ id: "sub_old" }), now() - 70));
    expect(acct().plan).toBe("agency");
    await stripe(stripeEvent("customer.subscription.updated", sub({ cancel_at_period_end: true }), now() - 60));
    expect(acct()).toMatchObject({ plan: "agency", plan_status: "canceling" });
    await stripe(stripeEvent("customer.subscription.deleted", sub({ status: "canceled" }), now() - 50));
    expect(acct()).toMatchObject({ plan: "free", plan_status: "canceled" });
  });

  it("a checkout session this server did not create binds nothing", async () => {
    const { acct, stripe, a } = await world("stripe");
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    await stripe(stripeEvent("checkout.session.completed", { id: "cs_foreign", customer: "cus_x", subscription: "sub_x", client_reference_id: a.accountId }));
    expect(acct()).toMatchObject({ plan: "free", stripe_customer_id: null });
    expect(f).not.toHaveBeenCalled();
  });

  it("the same Stripe event twice is handled once", async () => {
    const { acct, audits, stripe } = await bound();
    const ev = stripeEvent("customer.subscription.updated", { id: "sub_s1", customer: "cus_1", status: "active", items: { data: [{ price: { id: "price_pro_m" } }] } });
    await stripe(ev);
    expect((await stripe(ev)).json.duplicate).toBe(true);
    expect(acct().plan).toBe("pro");
    expect(audits("plan.changed")).toBe(2); // free -> starter at checkout, starter -> pro once
  });

  it("plan change asks Stripe to switch the one subscription item, with a derived idempotency key", async () => {
    const { a } = await bound();
    const f = vi.fn(async (url: string, _init: any) => new Response(JSON.stringify(url.endsWith("/subscriptions/sub_s1") ? { id: "sub_s1", items: { data: [{ id: "si_1" }] } } : {})));
    vi.stubGlobal("fetch", f);
    const r = await a.b.req("POST", "/api/billing/change", { plan: "pro", interval: "monthly" });
    expect(r.status).toBe(200);
    const post = f.mock.calls.find(([, init]) => init.method === "POST")!;
    const form = new URLSearchParams(post[1].body);
    expect(form.get("items[0][id]")).toBe("si_1");
    expect(form.get("items[0][price]")).toBe("price_pro_m");
    expect(post[1].headers["idempotency-key"]).toMatch(/^change-sub_s1-price_pro_m-\d+$/);
    // A declining card must not get the bigger plan (Stripe's default is allow_incomplete).
    expect(form.get("payment_behavior")).toBe("error_if_incomplete");
    // Checkout is refused while subscribed: that would bill twice.
    expect((await a.b.req("POST", "/api/billing/checkout", { plan: "agency", interval: "annual" })).status).toBe(409);
  });
});

describe("old plans", () => {
  it("migration 0026 moves the old $99 Pro to Agency and leaves the rest", () => {
    const db = testD1({ upTo: "0025_client_review.sql" });
    const ins = db.sqlite.prepare("INSERT INTO accounts (id, name, created_at, plan) VALUES (?, ?, ?, ?)");
    ins.run("a1", "A", 1, "pro");
    ins.run("a2", "B", 1, "starter");
    ins.run("a3", "C", 1, "free");
    db.sqlite.exec(migrationSql("0026_billing_providers.sql"));
    const plan = (id: string) => (db.sqlite.prepare("SELECT plan FROM accounts WHERE id = ?").get(id) as any).plan;
    expect([plan("a1"), plan("a2"), plan("a3")]).toEqual(["agency", "starter", "free"]);
  });

  it("legacy Stripe price ids still grant a paid plan; unknown ids grant nothing", () => {
    const env: any = { STRIPE_PRICE_PRO: "price_old_pro", STRIPE_PRICE_STARTER: "price_old_starter", ...PRICES };
    expect(planForPrice(env, "stripe", "price_old_pro")).toBe("agency");
    expect(planForPrice(env, "stripe", "price_old_starter")).toBe("starter");
    expect(planForPrice(env, "paddle", "price_old_pro")).toBe(null);
    expect(planForPrice(env, "stripe", "price_nope")).toBe(null);
    expect(planForPrice(env, "stripe", undefined)).toBe(null);
    expect(stripeSubscriptionToBilling(env, { status: "active", items: { data: [{ price: { id: "price_old_pro" } }] } })).toEqual({ plan: "agency", status: "active" });
  });

  it("every stored plan key resolves and the env names are predictable", () => {
    for (const k of ["free", "starter", "pro", "agency"]) expect(PLANS[k as keyof typeof PLANS].key).toBe(k);
    expect(priceEnvName("paddle", "agency", "annual")).toBe("PADDLE_PRICE_AGENCY_ANNUAL");
  });
});

describe("account deletion", () => {
  it("refuses while a subscription is still charging", async () => {
    const { a, w } = await world("paddle");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro', plan_status = 'active', paddle_subscription_id = 'sub_1' WHERE id = ?").run(a.accountId);
    const r = await a.b.req("DELETE", "/api/account", { accountId: a.accountId });
    expect(r.status).toBe(409);
    expect(r.json.cancelFirst).toBe(true);
  });
});

describe("pay page and public plans", () => {
  it("/billing/pay loads Paddle.js under its own CSP, with the token escaped", async () => {
    const { paddlePayPage } = await import("../src/routes/billing");
    const { Hono } = await import("hono");
    const app = new Hono();
    app.get("/billing/pay", paddlePayPage as any);
    const res = await app.request("https://app.test/billing/pay?_ptxn=txn_1", {}, { PADDLE_CLIENT_TOKEN: "test_</script>", PADDLE_ENV: "sandbox", APP_ORIGIN: "https://app.test" });
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-security-policy")).toContain("https://cdn.paddle.com");
    expect(html).toContain('Paddle.Environment.set("sandbox")');
    expect(html).not.toContain("test_</script>");
    const off = await app.request("https://app.test/billing/pay", {}, {});
    expect(off.status).toBe(503);
  });
});

describe("review fixes", () => {
  it("an unknown price on a paying subscription answers 500, keeps the plan, and the retry works once configured", async () => {
    const { w, a, acct, stripe } = await world("stripe");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro', plan_status = 'active', stripe_customer_id = 'cus_1', stripe_subscription_id = 'sub_s1' WHERE id = ?").run(a.accountId);
    const ev = stripeEvent("customer.subscription.updated", { id: "sub_s1", customer: "cus_1", status: "active", items: { data: [{ price: { id: "price_renamed" } }] } });
    expect((await stripe(ev)).status).toBe(500);
    expect(acct()).toMatchObject({ plan: "pro", plan_status: "active" });
    w.env.STRIPE_PRICE_AGENCY_MONTHLY = "price_renamed";
    expect((await stripe(ev)).status).toBe(200);
    expect(acct().plan).toBe("agency");
  });

  it("an event is marked done only after its handler finished", async () => {
    const { q, stripe, recordCheckout } = await world("stripe");
    recordCheckout("stripe", "cs_1");
    const ev = stripeEvent("checkout.session.completed", { id: "cs_1", customer: "cus_1", subscription: "sub_s1" });
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 500 })));
    expect((await stripe(ev)).status).toBe(500);
    expect(q("SELECT COUNT(*) n FROM billing_events WHERE event_id = ?", ev.id).n).toBe(0);
  });

  it("after switching to Paddle, a Stripe payer still counts as subscribed, cannot buy twice, and gets Stripe's portal", async () => {
    const { a, w } = await world("paddle");
    w.db.sqlite.prepare("UPDATE accounts SET plan = 'pro', plan_status = 'active', stripe_customer_id = 'cus_1', stripe_subscription_id = 'sub_s1' WHERE id = ?").run(a.accountId);
    const f = vi.fn(async (url: string) => new Response(JSON.stringify(url.includes("stripe.com") ? { url: "https://billing.stripe.com/p/x" } : {})));
    vi.stubGlobal("fetch", f);
    const st = await a.b.req("GET", "/api/billing/status");
    expect(st.json).toMatchObject({ provider: "paddle", subscribed: true, subscriptionProvider: "stripe" });
    expect((await a.b.req("POST", "/api/billing/checkout", { plan: "agency" })).status).toBe(409);
    expect((await a.b.req("POST", "/api/billing/change", { plan: "agency" })).status).toBe(409);
    const p = await a.b.req("POST", "/api/billing/portal", {});
    expect(p.json.url).toContain("billing.stripe.com");
    expect(f.mock.calls.every(([u]) => String(u).includes("stripe.com"))).toBe(true);
  });
});
