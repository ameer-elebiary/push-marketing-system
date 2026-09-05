import { describe, it, expect } from "vitest";
import { securityHeaders, securityTxt } from "../src/mw/security";

/** Minimal Hono-shaped context: the middleware only touches c.res.headers. */
function ctx() {
  return { res: { headers: new Headers() } } as any;
}

async function headersFor() {
  const c = ctx();
  await securityHeaders(c, async () => {});
  return c.res.headers;
}

describe("securityHeaders", () => {
  it("sets the headers on every response", async () => {
    const h = await headersFor();
    for (const name of [
      "content-security-policy",
      "strict-transport-security",
      "x-content-type-options",
      "x-frame-options",
      "referrer-policy",
      "permissions-policy",
    ]) {
      expect(h.get(name), name).toBeTruthy();
    }
  });

  it("refuses framing in both the modern and legacy header", async () => {
    // Clickjacking defence has to hold for browsers that honour only one.
    const h = await headersFor();
    expect(h.get("content-security-policy")).toContain("frame-ancestors 'none'");
    expect(h.get("x-frame-options")).toBe("DENY");
  });

  it("keeps the CSP directives that stop injected content reaching elsewhere", async () => {
    const csp = (await headersFor()).get("content-security-policy")!;
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
  });

  it("allows inline script but never a remote origin", async () => {
    // 'unsafe-inline' is load-bearing: the client bundle is inlined into the
    // page as UI_JS. What must not creep in is a remote host or 'unsafe-eval'.
    const csp = (await headersFor()).get("content-security-policy")!;
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toContain("unsafe-eval");
    expect(csp).not.toMatch(/script-src[^;]*https?:\/\//);
  });

  it("sets HSTS for two years including subdomains", async () => {
    const hsts = (await headersFor()).get("strict-transport-security")!;
    expect(Number(hsts.match(/max-age=(\d+)/)![1])).toBeGreaterThanOrEqual(31_536_000);
    expect(hsts).toContain("includeSubDomains");
  });

  it("does not leak the full URL to other origins", async () => {
    expect((await headersFor()).get("referrer-policy")).toBe("strict-origin-when-cross-origin");
  });

  it("runs after the handler, so it overwrites rather than being overwritten", async () => {
    const c = ctx();
    await securityHeaders(c, async () => {
      c.res.headers.set("X-Frame-Options", "ALLOWALL");
    });
    expect(c.res.headers.get("x-frame-options")).toBe("DENY");
  });
});

describe("securityTxt", () => {
  it("publishes nothing when no contact is configured", () => {
    // A file saying "[SECURITY CONTACT EMAIL]" tells a researcher nothing and
    // advertises that the site is unfinished. Production served exactly that.
    for (const unset of [undefined, null, "", "   ", 42]) {
      expect(securityTxt(unset as never), String(unset)).toBeNull();
    }
  });

  it("turns a bare address into a mailto URI", () => {
    expect(securityTxt("security@example.com")).toContain("Contact: mailto:security@example.com");
  });

  it("leaves an explicit mailto: or https: URI alone", () => {
    expect(securityTxt("mailto:s@example.com")).toContain("Contact: mailto:s@example.com");
    expect(securityTxt("https://example.com/report")).toContain("Contact: https://example.com/report");
  });

  it("carries an Expires a year out, as RFC 9116 requires", () => {
    const now = Date.UTC(2026, 0, 1);
    const body = securityTxt("s@example.com", now)!;
    const expires = new Date(body.match(/^Expires: (.+)$/m)![1]).getTime();
    expect(expires).toBeGreaterThan(now);
    expect(expires - now).toBeLessThanOrEqual(366 * 86_400_000);
  });

  it("never emits a placeholder", () => {
    const body = securityTxt("s@example.com")!;
    expect(body).not.toContain("[");
  });
});
