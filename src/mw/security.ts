import { PRODUCT_NAME } from "../brand/identity";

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
export var securityHeaders = async (c, next) => {
  await next();
  const h = c.res.headers;
  // A route that set its own (media: a sandbox) keeps it; it is stricter.
  if (!h.has("Content-Security-Policy")) h.set("Content-Security-Policy", CSP);
  h.set("Strict-Transport-Security", HSTS);
  h.set("X-Content-Type-Options", "nosniff");
  h.set("X-Frame-Options", "DENY");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // Same rule: the Paddle pay page sets its own to let the checkout use payment APIs.
  if (!h.has("Permissions-Policy")) h.set("Permissions-Policy", PERMISSIONS_POLICY);
};
/**
 * RFC 9116 security.txt, or null when there is no contact to publish.
 *
 * This used to hard-code `mailto:[SECURITY CONTACT EMAIL]` and production
 * served it verbatim -- so the one file whose entire purpose is telling a
 * researcher where to send a vulnerability told them nowhere, while advertising
 * that the site was unfinished. A missing file is the honest answer: set the
 * SECURITY_CONTACT var and the route starts serving.
 */
export function securityTxt(contact, now = Date.now()) {
  const value = typeof contact === "string" ? contact.trim() : "";
  if (!value) return null;
  // Accept a bare address or an explicit mailto:/https: URI.
  const uri = /^(mailto:|https:)/i.test(value) ? value : `mailto:${value}`;
  const expires = new Date(now + 365 * 24 * 60 * 60 * 1e3).toISOString();
  return [
    `# ${PRODUCT_NAME} \u2014 security contact (RFC 9116)`,
    `Contact: ${uri}`,
    `Expires: ${expires}`,
    "Preferred-Languages: en, ar",
    ""
  ].join("\n");
}
