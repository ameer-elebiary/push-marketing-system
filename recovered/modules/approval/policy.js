// src/approval/policy.ts
var MAX_APPROVALS_REQUIRED = 2;
var DEFAULT_POLICY = { approvals_required: 1, allow_self_approve: true };
function normalizePolicy(raw2) {
  const n = raw2?.approvals_required;
  const required = typeof n === "number" && Number.isFinite(n) ? Math.min(Math.max(Math.floor(n), 1), MAX_APPROVALS_REQUIRED) : DEFAULT_POLICY.approvals_required;
  return {
    approvals_required: required,
    allow_self_approve: raw2?.allow_self_approve === void 0 ? DEFAULT_POLICY.allow_self_approve : !!raw2.allow_self_approve
  };
}
__name(normalizePolicy, "normalizePolicy");
function countApprovals(casts) {
  const users = /* @__PURE__ */ new Set();
  for (const c of casts) if (c.decision === "approved" && c.user_id) users.add(c.user_id);
  return users.size;
}
__name(countApprovals, "countApprovals");
function hasApproved(casts, userId) {
  return casts.some((c) => c.decision === "approved" && c.user_id === userId);
}
__name(hasApproved, "hasApproved");
function approvalProgress(casts, policy) {
  const p = normalizePolicy(policy);
  const approvers = [];
  for (const c of casts) {
    if (c.decision === "approved" && c.user_id && !approvers.includes(c.user_id)) approvers.push(c.user_id);
  }
  const have = approvers.length;
  return {
    have,
    need: p.approvals_required,
    remaining: Math.max(0, p.approvals_required - have),
    approvers,
    complete: have >= p.approvals_required
  };
}
__name(approvalProgress, "approvalProgress");
function evaluateCast(input2) {
  const policy = normalizePolicy(input2.policy);
  const { post, actorUserId, casts, decision } = input2;
  const noun = input2.entity === "budget" ? "budget" : "post";
  if (decision === "rejected") return { allowed: true, decision: "rejected", effect: "reject" };
  if (!policy.allow_self_approve && post.submitted_by && post.submitted_by === actorUserId) {
    return {
      allowed: false,
      reason: "self_approval",
      message: `you cannot approve your own ${noun} \u2014 this account requires a different approver`
    };
  }
  if (hasApproved(casts, actorUserId)) {
    return {
      allowed: false,
      reason: "already_approved",
      message: `you have already approved this ${noun} \u2014 it needs a different approver`
    };
  }
  const have = countApprovals(casts) + 1;
  const need = policy.approvals_required;
  return {
    allowed: true,
    decision: "approved",
    effect: have >= need ? "complete" : "partial",
    have,
    need,
    remaining: Math.max(0, need - have)
  };
}
__name(evaluateCast, "evaluateCast");
