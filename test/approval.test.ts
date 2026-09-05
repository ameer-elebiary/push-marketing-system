import { describe, it, expect } from "vitest";
import {
  MAX_APPROVALS_REQUIRED,
  approvalProgress,
  evaluateCast,
  normalizePolicy,
} from "../src/approval/policy";
import {
  MAX_BUDGET_CENTS,
  evaluateBudgetChange,
  formatCents,
  isCentsInput,
  normalizeCents,
} from "../src/approval/budget";

const post = (over = {}) => ({ id: "p1", submitted_by: "alice", status: "pending_review", ...over });
const cast = (user_id: string, decision = "approved") => ({ user_id, decision });

describe("normalizePolicy", () => {
  it("defaults to one approval, self-approval allowed", () => {
    expect(normalizePolicy(undefined)).toEqual({ approvals_required: 1, allow_self_approve: true });
  });

  it("clamps into 1..MAX rather than trusting stored values", () => {
    expect(normalizePolicy({ approvals_required: 0 }).approvals_required).toBe(1);
    expect(normalizePolicy({ approvals_required: -5 }).approvals_required).toBe(1);
    expect(normalizePolicy({ approvals_required: 99 }).approvals_required).toBe(MAX_APPROVALS_REQUIRED);
    expect(normalizePolicy({ approvals_required: 1.9 }).approvals_required).toBe(1);
  });

  it("falls back to the default when the stored value is not a number", () => {
    for (const bad of [null, "2", NaN, Infinity, {}]) {
      expect(normalizePolicy({ approvals_required: bad }).approvals_required).toBe(1);
    }
  });

  it("treats an absent allow_self_approve as allowed, but respects false", () => {
    expect(normalizePolicy({}).allow_self_approve).toBe(true);
    expect(normalizePolicy({ allow_self_approve: false }).allow_self_approve).toBe(false);
    expect(normalizePolicy({ allow_self_approve: 0 }).allow_self_approve).toBe(false);
  });
});

describe("approvalProgress", () => {
  it("counts each approver once, however many times they cast", () => {
    const p = approvalProgress([cast("bob"), cast("bob"), cast("carol")], { approvals_required: 2 });
    expect(p.have).toBe(2);
    expect(p.approvers).toEqual(["bob", "carol"]);
    expect(p.complete).toBe(true);
  });

  it("ignores rejections and casts with no user", () => {
    const p = approvalProgress(
      [cast("bob", "rejected"), { user_id: null, decision: "approved" }],
      { approvals_required: 1 },
    );
    expect(p.have).toBe(0);
    expect(p.remaining).toBe(1);
    expect(p.complete).toBe(false);
  });

  it("never reports negative remaining once over-approved", () => {
    expect(approvalProgress([cast("a"), cast("b")], { approvals_required: 1 }).remaining).toBe(0);
  });
});

describe("evaluateCast", () => {
  it("lets anyone reject, including the author", () => {
    const v = evaluateCast({
      policy: { allow_self_approve: false },
      post: post(),
      actorUserId: "alice",
      casts: [],
      decision: "rejected",
    });
    expect(v).toEqual({ allowed: true, decision: "rejected", effect: "reject" });
  });

  it("blocks self-approval when the account forbids it", () => {
    const v = evaluateCast({
      policy: { allow_self_approve: false },
      post: post({ submitted_by: "alice" }),
      actorUserId: "alice",
      casts: [],
      decision: "approved",
    });
    expect(v.allowed).toBe(false);
    expect(v.reason).toBe("self_approval");
  });

  it("allows self-approval when the account permits it", () => {
    const v = evaluateCast({
      policy: { allow_self_approve: true },
      post: post({ submitted_by: "alice" }),
      actorUserId: "alice",
      casts: [],
      decision: "approved",
    });
    expect(v.allowed).toBe(true);
  });

  it("does not block a cron-submitted post, which has no submitter", () => {
    // Recurring and cron posts land in pending_review with submitted_by NULL.
    // A null submitter must not compare equal to a null-ish actor id.
    const v = evaluateCast({
      policy: { allow_self_approve: false },
      post: post({ submitted_by: null }),
      actorUserId: "alice",
      casts: [],
      decision: "approved",
    });
    expect(v.allowed).toBe(true);
  });

  it("refuses a second approval from the same person", () => {
    const v = evaluateCast({
      policy: { approvals_required: 2 },
      post: post(),
      actorUserId: "bob",
      casts: [cast("bob")],
      decision: "approved",
    });
    expect(v.allowed).toBe(false);
    expect(v.reason).toBe("already_approved");
  });

  it("reports partial until the required count is reached", () => {
    const first = evaluateCast({
      policy: { approvals_required: 2 },
      post: post(),
      actorUserId: "bob",
      casts: [],
      decision: "approved",
    });
    expect(first.effect).toBe("partial");
    expect(first.remaining).toBe(1);

    const second = evaluateCast({
      policy: { approvals_required: 2 },
      post: post(),
      actorUserId: "carol",
      casts: [cast("bob")],
      decision: "approved",
    });
    expect(second.effect).toBe("complete");
    expect(second.remaining).toBe(0);
  });

  it("names the entity in the refusal so budget reviews do not say 'post'", () => {
    const v = evaluateCast({
      entity: "budget",
      policy: { allow_self_approve: false },
      post: post(),
      actorUserId: "alice",
      casts: [],
      decision: "approved",
    });
    expect(v.message).toContain("budget");
    expect(v.message).not.toContain("post");
  });
});

describe("normalizeCents", () => {
  it("floors toward zero and rejects negatives", () => {
    expect(normalizeCents(1999.9)).toBe(1999);
    expect(normalizeCents(-1)).toBe(0);
    expect(normalizeCents("2500")).toBe(2500);
  });

  it("maps junk to zero rather than NaN", () => {
    for (const bad of [NaN, "abc", null, undefined, {}, -Infinity]) {
      expect(normalizeCents(bad), String(bad)).toBe(0);
    }
  });

  it("caps at the maximum instead of overflowing", () => {
    expect(normalizeCents(Infinity)).toBe(MAX_BUDGET_CENTS);
    expect(normalizeCents(MAX_BUDGET_CENTS * 10)).toBe(MAX_BUDGET_CENTS);
  });
});

describe("isCentsInput", () => {
  it("accepts only safe non-negative integers in range", () => {
    expect(isCentsInput(0)).toBe(true);
    expect(isCentsInput(2500)).toBe(true);
    expect(isCentsInput(-1)).toBe(false);
    expect(isCentsInput(1.5)).toBe(false);
    expect(isCentsInput("2500")).toBe(false);
    expect(isCentsInput(Number.MAX_SAFE_INTEGER)).toBe(false);
  });
});

describe("evaluateBudgetChange", () => {
  const change = (current: number, requested: number, threshold: number) =>
    evaluateBudgetChange({ current, requested, threshold }).effect;

  it("does nothing when the amount is unchanged", () => {
    expect(change(5000, 5000, 1000)).toBe("none");
  });

  it("applies a decrease without review -- spending less is never the risk", () => {
    expect(change(5000, 1000, 100)).toBe("apply");
  });

  it("applies any increase when no threshold is set", () => {
    expect(change(0, 10_000_000, 0)).toBe("apply");
  });

  it("sends an increase over the threshold to review, and one at it straight through", () => {
    expect(change(0, 5001, 5000)).toBe("review");
    expect(change(0, 5000, 5000)).toBe("apply");
  });
});

describe("formatCents", () => {
  it("renders whole and fractional dollars with a thousands separator", () => {
    expect(formatCents(0)).toBe("$0.00");
    expect(formatCents(2500)).toBe("$25.00");
    expect(formatCents(123456)).toBe("$1,234.56");
  });

  it("shows junk as $0.00 rather than $NaN", () => {
    expect(formatCents(NaN)).toBe("$0.00");
    expect(formatCents(undefined)).toBe("$0.00");
  });
});
