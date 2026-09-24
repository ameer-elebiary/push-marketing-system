import { describe, it, expect } from "vitest";
import { publishToChannel, TELEGRAM_CAPTION_MAX } from "../src/publish/connector";
import { MEDIA_LIMITS, loadPostMedia, mediaFitsPlatform } from "../src/publish/media";

// The studio has always generated images into R2 and shown them in the
// composer, but publishing only ever sent post.body -- so every image was
// dropped on the way out. These cover the path that closes that, and the
// fallbacks that keep the copy going out when the image cannot.

const IMG = { bytes: new Uint8Array([1, 2, 3, 4]), contentType: "image/jpeg", alt: "A flat lay of coffee beans" };
const post = (over = {}) => ({ id: "p1", platform: "telegram", body: "hello", image_key: null, ...over });
const okJson = (body: any) => ({ ok: true, status: 200, json: async () => body, text: async () => "" }) as any;

function envWithObject(obj: any) {
  return { MEDIA: { async get() { return obj; }, async head(k: string) { const o: any = await (this as any).get(k); if (!o) return null; const b = await o.arrayBuffer(); return { size: b.byteLength, httpMetadata: o.httpMetadata }; } } } as never;
}

describe("loadPostMedia", () => {
  it("returns nothing for a post with no image", async () => {
    expect(await loadPostMedia(envWithObject(null), post())).toBeNull();
  });

  it("reads the bytes and the stored content type", async () => {
    const media = await loadPostMedia(
      envWithObject({ arrayBuffer: async () => new Uint8Array([9, 8]).buffer, httpMetadata: { contentType: "image/png" } }),
      post({ image_key: "acct/p1.jpg", image_alt: "A flat lay of coffee beans" }),
    );
    expect(Array.from(media!.bytes)).toEqual([9, 8]);
    expect(media!.contentType).toBe("image/png");
    expect(media!.alt).toBe("A flat lay of coffee beans");
  });

  it("defaults the content type when R2 has none recorded", async () => {
    const media = await loadPostMedia(
      envWithObject({ arrayBuffer: async () => new Uint8Array([1]).buffer, httpMetadata: undefined }),
      post({ image_key: "acct/p1.jpg" }),
    );
    expect(media!.contentType).toBe("image/jpeg");
  });

  it("returns null rather than failing when the object is gone", async () => {
    // The media sweep or a deletion can outrun a scheduled post. Losing the
    // image is acceptable; losing the post is not.
    expect(await loadPostMedia(envWithObject(null), post({ image_key: "acct/gone.jpg" }))).toBeNull();
    expect(await loadPostMedia(
      { MEDIA: { async get() { throw new Error("r2 down"); }, async head() { throw new Error("r2 down"); } } } as never,
      post({ image_key: "acct/p1.jpg" }),
    )).toBeNull();
  });

  it("treats a zero-byte object as no image", async () => {
    expect(await loadPostMedia(
      envWithObject({ arrayBuffer: async () => new ArrayBuffer(0), httpMetadata: {} }),
      post({ image_key: "acct/p1.jpg" }),
    )).toBeNull();
  });
});

describe("mediaFitsPlatform", () => {
  it("knows each platform's ceiling", () => {
    expect(MEDIA_LIMITS.bluesky).toBeLessThan(MEDIA_LIMITS.discord);
    expect(MEDIA_LIMITS.discord).toBeLessThan(MEDIA_LIMITS.telegram);
  });

  it("refuses an image over the platform limit", () => {
    const big = { bytes: new Uint8Array(MEDIA_LIMITS.bluesky + 1), contentType: "image/jpeg", alt: null };
    expect(mediaFitsPlatform(big, "bluesky")).toBe(false);
    expect(mediaFitsPlatform(big, "telegram")).toBe(true);
  });

  it("says no for a platform that takes no attachment, and for no image", () => {
    expect(mediaFitsPlatform(IMG, "slack")).toBe(false);
    expect(mediaFitsPlatform(null, "telegram")).toBe(false);
  });
});

describe("publishing with an image", () => {
  it("sends a Telegram post as a photo with the copy as caption", async () => {
    let seen: any = null;
    const res = await publishToChannel(post(), { platform: "telegram", creds: { botToken: "t", chatId: "@c" } },
      (async (url, init) => { seen = { url, form: init.body }; return okJson({ ok: true, result: { message_id: 7 } }); }) as never,
      IMG);
    expect(seen.url).toContain("/sendPhoto");
    expect(seen.form.get("caption")).toBe("hello");
    expect(seen.form.get("chat_id")).toBe("@c");
    expect(seen.form.get("photo")).toBeInstanceOf(Blob);
    expect(res.ok).toBe(true);
  });

  it("falls back to a text message when the copy is too long to be a caption", async () => {
    // Telegram allows 4096 in a message but only 1024 in a caption. The words
    // are the part that must survive; the image is the part that can go.
    let url = "";
    await publishToChannel(post({ body: "x".repeat(TELEGRAM_CAPTION_MAX + 1) }),
      { platform: "telegram", creds: { botToken: "t", chatId: "c" } },
      (async (u) => { url = u; return okJson({ ok: true, result: { message_id: 1 } }); }) as never,
      IMG);
    expect(url).toContain("/sendMessage");
  });

  it("sends a Discord post as multipart with payload_json alongside the file", async () => {
    let init: any = null;
    await publishToChannel(post({ platform: "discord" }),
      { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/a" } },
      (async (_u, i) => { init = i; return okJson({}); }) as never, IMG);
    expect(init.body).toBeInstanceOf(FormData);
    expect(JSON.parse(init.body.get("payload_json"))).toEqual({ content: "hello" });
    expect(init.body.get("files[0]")).toBeInstanceOf(Blob);
    // fetch must set content-type itself so the multipart boundary matches.
    expect(init.headers?.["content-type"]).toBeUndefined();
  });

  it("uploads a blob to Bluesky and embeds it in the record", async () => {
    const calls: any[] = [];
    await publishToChannel(post({ platform: "bluesky" }),
      { platform: "bluesky", creds: { identifier: "a.bsky.social", appPassword: "p" } },
      (async (url, init) => {
        calls.push({ url, init });
        if (url.includes("createSession")) return okJson({ accessJwt: "j", did: "d" });
        if (url.includes("uploadBlob")) return okJson({ blob: { $type: "blob", ref: { $link: "x" } } });
        return okJson({ uri: "at://done" });
      }) as never, IMG);

    const upload = calls.find((c) => c.url.includes("uploadBlob"));
    expect(upload.init.headers["content-type"]).toBe("image/jpeg");
    expect(upload.init.body).toBe(IMG.bytes);

    const record = JSON.parse(calls.at(-1)!.init.body).record;
    expect(record.embed.$type).toBe("app.bsky.embed.images");
    expect(record.embed.images[0].image).toEqual({ $type: "blob", ref: { $link: "x" } });
    // A description of the image, not the marketing copy next to it.
    expect(record.embed.images[0].alt).toBe("A flat lay of coffee beans");
  });

  it("still posts the text when the Bluesky blob upload fails", async () => {
    const res = await publishToChannel(post({ platform: "bluesky" }),
      { platform: "bluesky", creds: { identifier: "a", appPassword: "p" } },
      (async (url) => {
        if (url.includes("createSession")) return okJson({ accessJwt: "j", did: "d" });
        if (url.includes("uploadBlob")) return { ok: false, status: 413, text: async () => "too big" } as any;
        return okJson({ uri: "at://text-only" });
      }) as never, IMG);
    expect(res.ok).toBe(true);
    expect(res.externalId).toBe("at://text-only");
    // The post went, the image did not, and the result says so. This used to
    // come back indistinguishable from a post that carried its image.
    expect(res.mediaNote).toMatch(/upload to Bluesky failed/);
  });

  it("drops an oversized image rather than failing the post", async () => {
    const huge = { bytes: new Uint8Array(MEDIA_LIMITS.bluesky + 1), contentType: "image/jpeg", alt: null };
    let uploaded = false;
    const res = await publishToChannel(post({ platform: "bluesky" }),
      { platform: "bluesky", creds: { identifier: "a", appPassword: "p" } },
      (async (url) => {
        if (url.includes("createSession")) return okJson({ accessJwt: "j", did: "d" });
        if (url.includes("uploadBlob")) { uploaded = true; return okJson({ blob: {} }); }
        return okJson({ uri: "at://text-only" });
      }) as never, huge);
    expect(uploaded).toBe(false);
    expect(res.ok).toBe(true);
  });

  it("sends Slack as text even when the post has an image", async () => {
    // An incoming webhook cannot upload; making the asset public to work
    // around that is not a trade to take silently.
    let init: any = null;
    await publishToChannel(post({ platform: "slack" }),
      { platform: "slack", creds: { webhookUrl: "https://hooks.slack.com/services/T/B/x" } },
      (async (_u, i) => { init = i; return okJson({}); }) as never, IMG);
    expect(JSON.parse(init.body)).toEqual({ text: "hello" });
  });

  it("keeps sending plain messages when a post has no image at all", async () => {
    let url = "";
    await publishToChannel(post(), { platform: "telegram", creds: { botToken: "t", chatId: "c" } },
      (async (u) => { url = u; return okJson({ ok: true, result: { message_id: 1 } }); }) as never, null);
    expect(url).toContain("/sendMessage");
  });

  // Every one of these dropped the image without a word. The post published,
  // the queue showed a tick, and the picture stayed behind.
  describe("says so when the image does not go", () => {
    const tg = { platform: "telegram", creds: { botToken: "t", chatId: "c" } };
    const tgOk = (async () => okJson({ ok: true, result: { message_id: 1 } })) as never;

    it("telegram: copy too long for a caption", async () => {
      const res = await publishToChannel(post({ body: "x".repeat(TELEGRAM_CAPTION_MAX + 1) }), tg, tgOk, IMG);
      expect(res.mediaNote).toMatch(/caption allows 1024/);
    });

    it("telegram: nothing to say when the image went", async () => {
      const res = await publishToChannel(post(), tg, tgOk, IMG);
      expect(res.mediaNote).toBeUndefined();
    });

    it("discord: over the size cap, with both sizes named", async () => {
      const big = { bytes: new Uint8Array(MEDIA_LIMITS.discord + 1), contentType: "image/jpeg", alt: null };
      const res = await publishToChannel(post({ platform: "discord" }),
        { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/x" } },
        (async () => okJson({})) as never, big);
      expect(res.mediaNote).toMatch(/8\.00 MB; discord allows 8\.00 MB/);
    });

    it("bluesky: over the cap says 976 KB, so the author knows the number", async () => {
      const huge = { bytes: new Uint8Array(MEDIA_LIMITS.bluesky + 1), contentType: "image/jpeg", alt: null };
      const res = await publishToChannel(post({ platform: "bluesky" }),
        { platform: "bluesky", creds: { identifier: "a", appPassword: "p" } },
        (async (url) => url.includes("createSession") ? okJson({ accessJwt: "j", did: "d" }) : okJson({ uri: "at://t" })) as never, huge);
      expect(res.mediaNote).toMatch(/bluesky allows 976 KB/);
    });

    it("mastodon: upload failure is named as such, not as a size problem", async () => {
      const res = await publishToChannel(post({ platform: "mastodon" }),
        { platform: "mastodon", creds: { instanceUrl: "https://m.example", accessToken: "tok" } },
        (async (url) => url.includes("/media") ? ({ ok: false, status: 500, text: async () => "" } as any) : okJson({ id: "1" })) as never, IMG);
      expect(res.mediaNote).toMatch(/upload to Mastodon failed/);
    });

    it("slack: a webhook cannot carry an image, and the result admits it", async () => {
      const res = await publishToChannel(post({ platform: "slack" }),
        { platform: "slack", creds: { webhookUrl: "https://hooks.slack.com/services/T/B/x" } },
        (async () => okJson({})) as never, IMG);
      expect(res.ok).toBe(true);
      expect(res.mediaNote).toMatch(/slack cannot carry an image/);
    });

    it("slack: no note when there was no image to lose", async () => {
      const res = await publishToChannel(post({ platform: "slack" }),
        { platform: "slack", creds: { webhookUrl: "https://hooks.slack.com/services/T/B/x" } },
        (async () => okJson({})) as never, null);
      expect(res.mediaNote).toBeUndefined();
    });
  });
});

describe("discord refusing the attachment", () => {
  it("sends the text on a 413 and says the file was refused, instead of failing the post", async () => {
    const calls: string[] = [];
    const res = await publishToChannel(post({ platform: "discord" }),
      { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/x" } },
      (async (_u: string, init: any) => {
        const multipart = init.body instanceof FormData;
        calls.push(multipart ? "file" : "text");
        return multipart ? ({ ok: false, status: 413, text: async () => "request entity too large" } as any) : okJson({});
      }) as never, IMG);
    expect(calls).toEqual(["file", "text"]);
    expect(res.ok).toBe(true);
    expect(res.mediaNote).toMatch(/refused the image as too large/);
  });

  it("still fails on any other error, so a bad webhook is not hidden", async () => {
    const res = await publishToChannel(post({ platform: "discord" }),
      { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/x" } },
      (async () => ({ ok: false, status: 404, text: async () => "unknown webhook" }) as any) as never, IMG);
    expect(res.ok).toBe(false);
  });
});
