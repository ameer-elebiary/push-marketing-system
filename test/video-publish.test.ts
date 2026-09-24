import { describe, it, expect } from "vitest";
import { publishToChannel } from "../src/publish/connector";
import { loadPostMedia, VIDEO_LIMITS, mediaFileName } from "../src/publish/media";

// A clip made in the app used to be able to go nowhere but Scroll. These pin
// that it goes where it can, and that the still image goes everywhere else.

const MP4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const VIDEO = { kind: "video" as const, bytes: MP4, contentType: "video/mp4", alt: null };
const okJson = (body: any) => ({ ok: true, status: 200, json: async () => body, text: async () => "" }) as any;

function envWith(objects: Record<string, Uint8Array | null>) {
  return {
    MEDIA: {
      async head(k: string) { const o: any = await (this as any).get(k); if (!o) return null; const b = await o.arrayBuffer(); return { size: b.byteLength, httpMetadata: o.httpMetadata }; },
      async get(key: string) {
        const b = objects[key];
        if (!b) return null;
        return { arrayBuffer: async () => b.buffer, httpMetadata: { contentType: key.endsWith(".mp4") ? "video/mp4" : "image/jpeg" } };
      },
    },
  } as never;
}
const post = { id: "p1", platform: "telegram", body: "hi", image_key: "a/p1.jpg", video_key: "a/p1.mp4", image_alt: "a cup" };

describe("loadPostMedia picks per platform", () => {
  const env = envWith({ "a/p1.jpg": JPG, "a/p1.mp4": MP4 });

  it("gives the clip to a platform that takes video", async () => {
    for (const p of Object.keys(VIDEO_LIMITS)) {
      const m = await loadPostMedia(env, { ...post, platform: p }, p);
      expect(m?.kind, p).toBe("video");
    }
  });

  it("gives the image to one that does not", async () => {
    for (const p of ["bluesky", "slack"]) {
      const m = await loadPostMedia(env, { ...post, platform: p }, p);
      expect(m?.kind ?? "image", p).toBe("image");
      expect(Array.from(m!.bytes), p).toEqual(Array.from(JPG));
    }
  });

  it("falls back to the image when the clip has gone missing", async () => {
    const m = await loadPostMedia(envWith({ "a/p1.jpg": JPG, "a/p1.mp4": null }), post, "telegram");
    expect(m?.kind ?? "image").toBe("image");
  });

  it("without a platform, behaves as it always did: the image", async () => {
    const m = await loadPostMedia(env, post);
    expect(m?.kind ?? "image").toBe("image");
  });
});

describe("sending a clip", () => {
  it("telegram uses sendVideo with a video field", async () => {
    let url = ""; let form: FormData | null = null;
    const res = await publishToChannel(post, { platform: "telegram", creds: { botToken: "t", chatId: "c" } },
      (async (u: string, init: any) => { url = u; form = init.body; return okJson({ ok: true, result: { message_id: 7 } }); }) as never, VIDEO);
    expect(url).toContain("/sendVideo");
    expect(form!.get("video")).toBeTruthy();
    expect(form!.get("photo")).toBeNull();
    expect(res.mediaNote).toBeUndefined();
  });

  it("discord attaches it as video.mp4", async () => {
    let form: FormData | null = null;
    await publishToChannel({ ...post, platform: "discord" },
      { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/x" } },
      (async (_u: string, init: any) => { form = init.body; return okJson({}); }) as never, VIDEO);
    expect((form!.get("files[0]") as File).name).toBe("video.mp4");
  });

  it("an oversized clip is named as a video in the note", async () => {
    const big = { ...VIDEO, bytes: new Uint8Array(VIDEO_LIMITS.discord + 1) };
    const res = await publishToChannel({ ...post, platform: "discord" },
      { platform: "discord", creds: { webhookUrl: "https://discord.com/api/webhooks/1/x" } },
      (async () => okJson({})) as never, big);
    expect(res.mediaNote).toMatch(/^video is 10\.00 MB; discord allows 10\.00 MB/);
  });
});

describe("mediaFileName", () => {
  it("matches the bytes", () => {
    expect(mediaFileName(VIDEO)).toBe("video.mp4");
    expect(mediaFileName({ bytes: JPG, contentType: "image/png", alt: null })).toBe("image.png");
    expect(mediaFileName({ bytes: JPG, contentType: "image/jpeg", alt: null })).toBe("image.jpg");
  });

describe("a clip too big for the platform", () => {
  it("sends the image instead, and says why", async () => {
    const big = new Uint8Array(VIDEO_LIMITS.discord + 1);
    const env = envWith({ "a/p1.jpg": JPG, "a/p1.mp4": big });
    const m = await loadPostMedia(env, { ...post, platform: "discord" }, "discord");
    expect(m?.kind).toBe("image");
    expect(m?.fallbackNote).toMatch(/^video is 10\.00 MB; discord allows 10\.00 MB \u2014 sent the image instead/);
  });
});
});
