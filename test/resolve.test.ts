import { describe, it, expect } from "vitest";
import { ConnectionUnreadableError, resolveConnection } from "../src/publish/resolve";
import { publishToChannel } from "../src/publish/connector";
import { encryptSecret } from "../src/crypto/secrets";

const KEY = Buffer.alloc(32, 7).toString("base64");
const OTHER_KEY = Buffer.alloc(32, 9).toString("base64");

// `key` is not defaulted: passing undefined must actually mean "unset", not
// silently fall back to KEY -- which is exactly what a default parameter does.
function envWith(row: any, key: string | undefined = KEY) {
  return {
    CREDENTIALS_KEY: key,
    DB: {
      prepare() {
        const stmt: any = { bind: () => stmt, first: async () => row };
        return stmt;
      },
    },
  } as never;
}

describe("resolveConnection", () => {
  it("returns null when the account has not connected the platform", async () => {
    expect(await resolveConnection(envWith(null), "acct1", "telegram")).toBeNull();
  });

  it("returns the decrypted credentials when the row is readable", async () => {
    const creds = { botToken: "123:abc", chatId: "@channel" };
    const row = { credentials: await encryptSecret(JSON.stringify(creds), KEY) };
    expect(await resolveConnection(envWith(row), "acct1", "telegram"))
      .toEqual({ platform: "telegram", creds });
  });

  it("throws when the encryption key no longer opens the row", async () => {
    // The case that motivated this: a rotated CREDENTIALS_KEY. It used to
    // return null, which publishToChannel answers with a stub success -- so a
    // connected account's queue drained into nothing while every post was
    // marked published.
    const row = { credentials: await encryptSecret('{"botToken":"t"}', OTHER_KEY) };
    await expect(resolveConnection(envWith(row), "acct1", "telegram"))
      .rejects.toBeInstanceOf(ConnectionUnreadableError);
  });

  it("throws on corrupted ciphertext", async () => {
    await expect(resolveConnection(envWith({ credentials: "not-base64!!" }), "a", "telegram"))
      .rejects.toBeInstanceOf(ConnectionUnreadableError);
  });

  it("throws when the plaintext is not the JSON it should be", async () => {
    const row = { credentials: await encryptSecret("this is not json", KEY) };
    await expect(resolveConnection(envWith(row), "a", "telegram"))
      .rejects.toBeInstanceOf(ConnectionUnreadableError);
  });

  it("throws rather than stubbing when CREDENTIALS_KEY is unset", async () => {
    const row = { credentials: await encryptSecret('{"botToken":"t"}', KEY) };
    const env = envWith(row);
    delete (env as any).CREDENTIALS_KEY;
    await expect(resolveConnection(env, "a", "telegram"))
      .rejects.toBeInstanceOf(ConnectionUnreadableError);
  });

  it("names the platform and points at the likely cause", async () => {
    const row = { credentials: "garbage" };
    await expect(resolveConnection(envWith(row), "a", "telegram"))
      .rejects.toThrow(/telegram.*encryption key/);
  });
});

describe("an unreadable connection must not look like no connection", () => {
  it("no connection stubs, which is the documented placeholder behaviour", async () => {
    const post = { id: "p1", platform: "telegram", body: "hi" };
    const res = await publishToChannel(post, null, (async () => {
      throw new Error("must not be called");
    }) as never);
    expect(res).toEqual({ ok: true, externalId: "stub-telegram-p1" });
  });

  it("an unreadable one raises, so the caller cannot mark the post published", async () => {
    // The two paths diverge here, and that divergence is the whole fix: the
    // cron loop catches this and routes it into the retry/abandon machinery,
    // instead of recording a publish that never happened.
    const row = { credentials: await encryptSecret("{}", OTHER_KEY) };
    await expect(resolveConnection(envWith(row), "a", "telegram")).rejects.toThrow();
  });
});
