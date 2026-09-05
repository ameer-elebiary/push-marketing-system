// src/publish/connector.ts
async function telegramPublish(creds, text, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(`https://api.telegram.org/bot${creds.botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: creds.chatId, text })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return { ok: false, error: data.description ?? `telegram ${res.status}` };
    return { ok: true, externalId: `tg-${data.result?.message_id ?? "?"}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "telegram error" };
  }
}
__name(telegramPublish, "telegramPublish");
async function publishToChannel(post, decryptedCreds, fetchImpl = fetch) {
  if (decryptedCreds && decryptedCreds.platform === "telegram") {
    return telegramPublish(decryptedCreds.creds, post.body, fetchImpl);
  }
  return { ok: true, externalId: `stub-${post.platform}-${post.id}` };
}
__name(publishToChannel, "publishToChannel");
