import { describe, it, expect } from "vitest";
import {
  MAX_PUBLISH_ATTEMPTS,
  redactKnown,
  backoffMs,
  shouldAbandon,
  sanitizeError,
  scrubSecrets,
} from "../src/publish/failure";

// Redaction is the highest-stakes pure function in the system. Its output goes
// into `audit_log`, which migration 0001 makes append-only with triggers -- a
// credential that lands there can never be deleted. These tests pin the shapes
// that must never survive.
describe("scrubSecrets", () => {
  it("removes a Telegram bot token", () => {
    const out = scrubSecrets("failed calling bot123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw");
    expect(out).not.toContain("AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw");
    expect(out).toContain("[redacted]");
  });

  it("keeps a URL host but drops the path where keys hide", () => {
    const out = scrubSecrets("POST https://api.telegram.org/bot99:SECRETTOKENVALUE/sendMessage failed");
    expect(out).toContain("api.telegram.org");
    expect(out).not.toContain("SECRETTOKENVALUE");
  });

  it("drops a query string carrying an api key", () => {
    const out = scrubSecrets("GET https://example.com/v1/post?api_key=abcd1234efgh5678ijkl");
    expect(out).not.toContain("abcd1234efgh5678ijkl");
  });

  it("redacts bearer and basic authorization values", () => {
    expect(scrubSecrets("Authorization: Bearer sk-live-0123456789abcdef"))
      .not.toContain("sk-live-0123456789abcdef");
    expect(scrubSecrets("basic dXNlcjpwYXNzd29yZDEyMzQ1"))
      .not.toContain("dXNlcjpwYXNzd29yZDEyMzQ1");
  });

  it("redacts anything that names itself a secret", () => {
    for (const key of ["token", "secret", "password", "api_key", "access-key", "signature"]) {
      const out = scrubSecrets(key + "=hunter2hunter2hunter2");
      expect(out, key).not.toContain("hunter2hunter2hunter2");
    }
  });

  it("catches an unlabelled high-entropy run", () => {
    const out = scrubSecrets("rejected: aB3xY7zQ9mN2pL5kR8tW4vC6");
    expect(out).not.toContain("aB3xY7zQ9mN2pL5kR8tW4vC6");
  });

  it("leaves ordinary prose alone", () => {
    for (const msg of ["Unauthorized", "channel not found", "Bad Request: chat not found"]) {
      expect(scrubSecrets(msg)).toBe(msg);
    }
  });
});

describe("sanitizeError", () => {
  it("describes an empty or whitespace error rather than returning nothing", () => {
    for (const input of ["", "   ", null, undefined, 42, {}]) {
      expect(sanitizeError(input as never)).toBe("publish failed (no error detail)");
    }
  });

  it("reads the message off an Error", () => {
    expect(sanitizeError(new Error("channel not found"))).toBe("channel not found");
  });

  it("collapses control characters and whitespace", () => {
    expect(sanitizeError("bad\n\trequest here")).toBe("bad request here");
  });

  it("truncates to 200 characters with an ellipsis", () => {
    const out = sanitizeError("x".repeat(500));
    expect(out).toHaveLength(200);
    expect(out.endsWith("…")).toBe(true);
  });

  it("redacts before truncating, so a token cannot survive in the tail", () => {
    const out = sanitizeError("y".repeat(150) + " token=abcd1234efgh5678ijkl");
    expect(out).not.toContain("abcd1234efgh5678ijkl");
  });
});

describe("publish retry schedule", () => {
  it("backs off 5, 15, 45 then 135 minutes", () => {
    expect([1, 2, 3, 4].map(backoffMs)).toEqual([5, 15, 45, 135].map((m) => m * 60_000));
  });

  it("holds at the last step rather than returning undefined", () => {
    expect(backoffMs(9)).toBe(135 * 60_000);
  });

  it("never returns a negative or NaN delay", () => {
    for (const a of [0, -1, 1.7, NaN]) {
      const ms = backoffMs(a);
      expect(Number.isFinite(ms), String(a)).toBe(true);
      expect(ms).toBeGreaterThan(0);
    }
  });

  it("gives up only at the attempt cap", () => {
    expect(shouldAbandon(MAX_PUBLISH_ATTEMPTS - 1)).toBe(false);
    expect(shouldAbandon(MAX_PUBLISH_ATTEMPTS)).toBe(true);
  });
});

describe("redactKnown", () => {
  it("catches a secret the pattern scrubber cannot see", () => {
    // scrubSecrets recognises a secret by shape, so a short, low-entropy token
    // in prose slips through. At a connector we know the exact value.
    const token = "tok_abc123";
    expect(scrubSecrets(`bad token ${token}`)).toContain(token);
    expect(redactKnown(`bad token ${token}`, token)).not.toContain(token);
  });

  it("still applies the pattern scrubber underneath", () => {
    const out = redactKnown("Authorization: Bearer sk-live-0123456789abcdef", "unrelated-value");
    expect(out).not.toContain("sk-live-0123456789abcdef");
  });

  it("removes every occurrence, not just the first", () => {
    const out = redactKnown("tok_abc123 then tok_abc123 again", "tok_abc123");
    expect(out).not.toContain("tok_abc123");
  });

  it("ignores a value too short to redact safely", () => {
    // Blanking a 3-character secret would blank half the message and leave the
    // operator with nothing to read.
    expect(redactKnown("channel not found", "not")).toBe("channel not found");
  });

  it("tolerates undefined secrets and input", () => {
    expect(redactKnown("plain message", undefined as never, null as never)).toBe("plain message");
    expect(redactKnown(undefined as never, "secret-value")).toBe("");
  });
});
