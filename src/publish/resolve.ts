import type { Env } from "../types";
import { decryptSecret } from "../crypto/secrets";
import { getConnection } from "../db/connections";

// src/publish/resolve.ts
/**
 * Thrown when a connection row exists but its credentials cannot be read.
 *
 * This has to be distinguishable from "no connection configured". Both used to
 * return null, and a null connection was answered with a fake success -- so a
 * rotated CREDENTIALS_KEY or a corrupted ciphertext marked the post published
 * without anything being sent. A null connection is now refused outright, but
 * the two still must not be conflated: "reconnect Telegram" is the wrong thing
 * to tell someone whose Telegram connection is intact and whose key moved.
 */
export class ConnectionUnreadableError extends Error {
  constructor(platform) {
    super(`stored credentials for ${platform} could not be read — the encryption key may have changed`);
    this.name = "ConnectionUnreadableError";
  }
}

/**
 * The decrypted connection for a platform, or null when the account has not
 * connected one. Throws ConnectionUnreadableError if a row exists but will not
 * decrypt or parse, so the caller fails loudly instead of silently stubbing.
 */
export async function resolveConnection(env: Env, accountId, platform) {
  const conn = await getConnection(env.DB, accountId, platform);
  if (!conn) return null;
  try {
    const creds = JSON.parse(await decryptSecret(conn.credentials, env.CREDENTIALS_KEY));
    return { platform, creds };
  } catch {
    throw new ConnectionUnreadableError(platform);
  }
}
