// src/publish/resolve.ts
async function resolveConnection(env, accountId, platform) {
  const conn = await getConnection(env.DB, accountId, platform);
  if (!conn) return null;
  try {
    const creds = JSON.parse(await decryptSecret(conn.credentials, env.CREDENTIALS_KEY));
    return { platform, creds };
  } catch {
    return null;
  }
}
__name(resolveConnection, "resolveConnection");
