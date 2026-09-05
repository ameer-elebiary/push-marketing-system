// src/mw/security.ts
var CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'"
].join("; ");
var HSTS = "max-age=63072000; includeSubDomains; preload";
var PERMISSIONS_POLICY = "camera=(), microphone=(), geolocation=(), payment=(), usb=()";
var securityHeaders = /* @__PURE__ */ __name(async (c, next) => {
  await next();
  const h = c.res.headers;
  h.set("Content-Security-Policy", CSP);
  h.set("Strict-Transport-Security", HSTS);
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("Permissions-Policy", PERMISSIONS_POLICY);
}, "securityHeaders");
function securityTxt(now = Date.now()) {
  const expires = new Date(now + 365 * 24 * 60 * 60 * 1e3).toISOString();
  return [
    "# PUSH Marketing System \u2014 security contact (RFC 9116)",
    "Contact: mailto:[SECURITY CONTACT EMAIL]",
    `Expires: ${expires}`,
    "Preferred-Languages: en, ar",
    ""
  ].join("\n");
}
__name(securityTxt, "securityTxt");
