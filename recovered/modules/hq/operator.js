// src/hq/operator.ts
function timingSafeEqual2(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
__name(timingSafeEqual2, "timingSafeEqual");
function checkOperator(c) {
  const expected = c.env.OPERATOR_KEY;
  if (!expected) return { ok: false, status: 503 };
  const provided = c.req.header("x-operator-key") ?? c.req.query("key") ?? "";
  if (!timingSafeEqual2(provided, expected)) return { ok: false, status: 401 };
  return { ok: true };
}
__name(checkOperator, "checkOperator");
