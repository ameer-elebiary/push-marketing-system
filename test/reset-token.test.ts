import { describe, it, expect } from "vitest";
import { mintResetToken, parseResetToken, resetTokenMatches, sha256Hex } from "../src/auth/reset-token";

// A password reset token is a bearer credential for someone's account. The
// split design matters: the selector is stored in the clear so the row can be
// found, and only the hash of the whole token is stored, so a database read
// does not hand out working reset links.

describe("mintResetToken", () => {
  it("produces a prefixed selector.verifier token", async () => {
    const { token, selector } = await mintResetToken();
    expect(token.startsWith("prst_")).toBe(true);
    expect(token.slice("prst_".length).split(".")).toHaveLength(2);
    expect(token).toContain(selector);
  });

  it("stores the hash of the token, never the token", async () => {
    const { token, hash } = await mintResetToken();
    expect(hash).toBe(await sha256Hex(token));
    expect(hash).not.toContain(token);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("does not let the stored selector reconstruct the token", async () => {
    // The selector is stored in the clear. It must not be enough on its own.
    const { token, selector } = await mintResetToken();
    expect(token.length).toBeGreaterThan(selector.length + 20);
  });

  it("is unpredictable across mints", async () => {
    const tokens = new Set<string>();
    const selectors = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const t = await mintResetToken();
      tokens.add(t.token);
      selectors.add(t.selector);
    }
    expect(tokens.size).toBe(50);
    expect(selectors.size).toBe(50);
  });

  it("uses url-safe characters, so a token survives being emailed as a link", async () => {
    for (let i = 0; i < 20; i++) {
      const { token } = await mintResetToken();
      expect(token).toMatch(/^prst_[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
      expect(encodeURIComponent(token)).toBe(token);
    }
  });
});

describe("parseResetToken", () => {
  it("accepts a freshly minted token", async () => {
    const { token, selector } = await mintResetToken();
    expect(parseResetToken(token)).toEqual({ selector, token });
  });

  it("rejects anything that is not a well-formed token", () => {
    const bad = [
      "", "prst_", "prst_onlyselector", "noprefix.abc",
      "prst_a.b.c",                      // too many segments
      "prst_a b.c",                      // whitespace
      "prst_a/b.c", "prst_a+b.c",        // non url-safe
      "prst_.abc", "prst_abc.",          // empty segment
      "PRST_abc.def",                    // wrong case prefix
    ];
    for (const raw of bad) {
      expect(parseResetToken(raw), JSON.stringify(raw)).toBeNull();
    }
  });

  it("rejects a non-string without throwing", () => {
    for (const bad of [null, undefined, 42, {}, []]) {
      expect(parseResetToken(bad as never)).toBeNull();
    }
  });

  it("refuses a selector carrying SQL or path characters", () => {
    // The selector goes straight into a lookup; the charset check is the
    // reason nothing downstream has to sanitise it again.
    for (const raw of ["prst_a'or'1.b", "prst_../../etc.b", "prst_a%00.b"]) {
      expect(parseResetToken(raw), raw).toBeNull();
    }
  });
});

describe("resetTokenMatches", () => {
  it("matches the token it was minted from", async () => {
    const { token, hash } = await mintResetToken();
    expect(await resetTokenMatches(token, hash)).toBe(true);
  });

  it("rejects a different token", async () => {
    const a = await mintResetToken();
    const b = await mintResetToken();
    expect(await resetTokenMatches(a.token, b.hash)).toBe(false);
  });

  it("rejects when no row was found, without short-circuiting the hash work", async () => {
    // The caller passes null when the selector matched nothing. Comparing
    // against a dummy hash anyway keeps the timing of a miss and a wrong
    // token indistinguishable, so the selector cannot be probed for existence.
    const { token } = await mintResetToken();
    expect(await resetTokenMatches(token, null)).toBe(false);
  });

  it("rejects a token that differs only in its last character", async () => {
    const { token, hash } = await mintResetToken();
    const tweaked = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
    expect(await resetTokenMatches(tweaked, hash)).toBe(false);
  });

  it("rejects a stored hash of the wrong length", async () => {
    const { token } = await mintResetToken();
    expect(await resetTokenMatches(token, "abc")).toBe(false);
    expect(await resetTokenMatches(token, "")).toBe(false);
  });
});
