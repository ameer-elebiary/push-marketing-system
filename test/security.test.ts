import { describe, it, expect } from "vitest";
import { credentialsKeyProblem, decryptSecret, encryptSecret } from "../src/crypto/secrets";
import { MIN_PASSWORD_LENGTH, hashPassword, timingSafeEqual, verifyPassword } from "../src/auth/password";
import { publishToChannel } from "../src/publish/connector";

// A 32-byte AES-GCM key, base64. Test-only: it protects nothing.
const KEY = Buffer.alloc(32, 7).toString("base64");
const OTHER_KEY = Buffer.alloc(32, 9).toString("base64");

describe("encryptSecret / decryptSecret", () => {
  it("round-trips a channel credential", async () => {
    const secret = JSON.stringify({ botToken: "123:abc", chatId: "@channel" });
    expect(await decryptSecret(await encryptSecret(secret, KEY), KEY)).toBe(secret);
  });

  it("round-trips unicode and empty strings", async () => {
    for (const s of ["", "café — 日本語 🎉"]) {
      expect(await decryptSecret(await encryptSecret(s, KEY), KEY)).toBe(s);
    }
  });

  it("never returns the plaintext in the ciphertext", async () => {
    const enc = await encryptSecret("hunter2-the-bot-token", KEY);
    expect(enc).not.toContain("hunter2");
  });

  it("uses a fresh IV, so the same input never encrypts alike", async () => {
    // A reused IV under AES-GCM is a key-recovery bug, not a cosmetic one.
    const a = await encryptSecret("same input", KEY);
    const b = await encryptSecret("same input", KEY);
    expect(a).not.toBe(b);
    expect(await decryptSecret(a, KEY)).toBe(await decryptSecret(b, KEY));
  });

  it("fails rather than returning garbage under the wrong key", async () => {
    const enc = await encryptSecret("secret", KEY);
    await expect(decryptSecret(enc, OTHER_KEY)).rejects.toThrow();
  });

  it("fails on tampered ciphertext -- GCM must authenticate, not just decrypt", async () => {
    const enc = await encryptSecret("secret value here", KEY);
    const bytes = Buffer.from(enc, "base64");
    bytes[bytes.length - 1] ^= 0xff;
    await expect(decryptSecret(bytes.toString("base64"), KEY)).rejects.toThrow();
  });
});

describe("hashPassword / verifyPassword", () => {
  it("accepts the right password", async () => {
    const stored = await hashPassword("correct horse battery staple");
    expect(await verifyPassword("correct horse battery staple", stored)).toBe(true);
  });

  it("rejects a wrong password, including a near miss", async () => {
    const stored = await hashPassword("correct horse battery staple");
    expect(await verifyPassword("correct horse battery stapl", stored)).toBe(false);
    expect(await verifyPassword("", stored)).toBe(false);
  });

  it("salts, so the same password hashes differently every time", async () => {
    const a = await hashPassword("same password");
    const b = await hashPassword("same password");
    expect(a).not.toBe(b);
    expect(await verifyPassword("same password", a)).toBe(true);
    expect(await verifyPassword("same password", b)).toBe(true);
  });

  it("stores scheme and iteration count so the cost can be raised later", async () => {
    const [scheme, iters] = (await hashPassword("x")).split("$");
    expect(scheme).toBe("pbkdf2");
    expect(Number(iters)).toBeGreaterThanOrEqual(100_000);
  });

  it("never stores the password itself", async () => {
    expect(await hashPassword("plaintext-password")).not.toContain("plaintext-password");
  });

  it("returns false for a stored value in an unknown format", async () => {
    // The pbkdf2$-prefixed ones matter most: they get past the scheme check,
    // so a malformed salt reaches atob() and used to throw -- turning a bad
    // row into a 500 on /auth/login rather than a clean rejection.
    const bad = [
      "", "notahash", "bcrypt$10$abc",
      "pbkdf2$only$three", "pbkdf2$100000$!!!not-base64!!!$abc",
      "pbkdf2$$$", "pbkdf2$abc$c2FsdA==$aGFzaA==", "pbkdf2$-1$c2FsdA==$aGFzaA==",
    ];
    for (const stored of bad) {
      expect(await verifyPassword("x", stored), stored).toBe(false);
    }
    for (const stored of [null, undefined]) {
      expect(await verifyPassword("x", stored as never), String(stored)).toBe(false);
    }
  });

  it("requires at least MIN_PASSWORD_LENGTH characters at the callers", () => {
    expect(MIN_PASSWORD_LENGTH).toBeGreaterThanOrEqual(6);
  });
});

describe("timingSafeEqual", () => {
  it("compares by value", () => {
    expect(timingSafeEqual("abc", "abc")).toBe(true);
    expect(timingSafeEqual("abc", "abd")).toBe(false);
    expect(timingSafeEqual("abc", "abcd")).toBe(false);
    expect(timingSafeEqual("", "")).toBe(true);
  });
});

describe("publishToChannel", () => {
  const post = { id: "p1", platform: "telegram", body: "hello world" };

  it("posts to Telegram and returns the message id", async () => {
    let seen: any = null;
    const fetchImpl = async (url: string, init: any) => {
      seen = { url, body: JSON.parse(init.body) };
      return { ok: true, json: async () => ({ ok: true, result: { message_id: 42 } }) } as any;
    };
    const res = await publishToChannel(
      post, { platform: "telegram", creds: { botToken: "123:abc", chatId: "@c" } }, fetchImpl,
    );
    expect(res).toEqual({ ok: true, externalId: "tg-42" });
    expect(seen.url).toContain("/bot123:abc/sendMessage");
    expect(seen.body).toEqual({ chat_id: "@c", text: "hello world" });
  });

  it("surfaces Telegram's own description on failure", async () => {
    const fetchImpl = async () =>
      ({ ok: false, status: 400, json: async () => ({ ok: false, description: "chat not found" }) }) as any;
    const res = await publishToChannel(
      post, { platform: "telegram", creds: { botToken: "t", chatId: "c" } }, fetchImpl,
    );
    expect(res.ok).toBe(false);
    expect(res.error).toBe("chat not found");
  });

  it("turns a thrown network error into a failed result, not an exception", async () => {
    const fetchImpl = async () => { throw new Error("connection reset"); };
    const res = await publishToChannel(
      post, { platform: "telegram", creds: { botToken: "t", chatId: "c" } }, fetchImpl,
    );
    expect(res).toEqual({ ok: false, error: "connection reset" });
  });

  it("refuses the platforms that need app review, and never claims they sent", async () => {
    // These have no connector. Answering `ok` here marked the post published
    // and wrote "Published to instagram" into an append-only audit log while
    // nothing left the building.
    for (const platform of ["instagram", "facebook", "linkedin", "x", "tiktok", "threads"]) {
      const res = await publishToChannel({ ...post, platform }, null, (async () => {
        throw new Error("must not be called");
      }) as any);
      expect(res.ok, platform).toBe(false);
      expect(res.permanent, platform).toBe(true);
      expect(res.externalId, platform).toBeUndefined();
      expect(res.error, platform).toMatch(/not available yet/);
    }
  });

  it("refuses a platform with no connector even when credentials are supplied", async () => {
    const res = await publishToChannel(
      { ...post, platform: "instagram" },
      { platform: "instagram", creds: { botToken: "t", chatId: "c" } },
      (async () => { throw new Error("must not be called"); }) as any,
    );
    expect(res.ok).toBe(false);
    expect(res.externalId).toBeUndefined();
  });
});

describe("credentialsKeyProblem", () => {
  it("accepts the AES key sizes", () => {
    for (const bytes of [16, 24, 32]) {
      expect(credentialsKeyProblem(Buffer.alloc(bytes, 1).toString("base64")), String(bytes)).toBeNull();
    }
  });

  it("says the secret is missing rather than failing inside WebCrypto", () => {
    for (const unset of [undefined, null, ""]) {
      expect(credentialsKeyProblem(unset as never)).toContain("CREDENTIALS_KEY");
    }
  });

  it("names the actual size when the key is the wrong length", () => {
    // The case that produced an opaque 500: a 29-byte key reads as 232 bits.
    const problem = credentialsKeyProblem(Buffer.alloc(29, 1).toString("base64"));
    expect(problem).toContain("29 bytes");
    expect(problem).toContain("16, 24 or 32");
  });

  it("rejects something that is not base64 at all", () => {
    expect(credentialsKeyProblem("!!!not base64!!!")).toContain("base64");
  });
});
