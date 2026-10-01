import { describe, it, expect } from "vitest";
import { DEFAULT_VEO_MODEL, generateVideoSelfHosted, generateVideoVeo, isMp4, makeVideoFn, VideoError } from "../src/ai/video";
import { parseRange } from "../src/index";

// "....ftypisom" -- the first box of any MP4.
const MP4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0, 0]);
const IMG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
const vidRes = (u: Uint8Array) =>
  ({ ok: true, status: 200, headers: new Headers({ "content-type": "video/mp4" }), arrayBuffer: async () => u.buffer }) as any;

describe("isMp4", () => {
  it("knows an MP4 by its ftyp box and nothing else", () => {
    expect(isMp4(MP4)).toBe(true);
    expect(isMp4(IMG)).toBe(false);
    expect(isMp4(new TextEncoder().encode("<html>error</html>"))).toBe(false);
  });
});

describe("generateVideoSelfHosted", () => {
  it("sends the start frame and prompt, returns the MP4", async () => {
    let body: any = null;
    const out = await generateVideoSelfHosted("https://gpu/video", "tok", IMG, "zoom", (async (_u: string, init: any) => {
      body = JSON.parse(init.body);
      expect(init.headers.authorization).toBe("Bearer tok");
      return vidRes(MP4);
    }) as any);
    expect(body.prompt).toBe("zoom");
    expect(atob(body.image).charCodeAt(0)).toBe(0xff);
    expect(isMp4(out)).toBe(true);
  });

  it("takes JSON { video: base64 } too", async () => {
    const json = { ok: true, status: 200, headers: new Headers({ "content-type": "application/json" }),
      json: async () => ({ video: btoa(String.fromCharCode(...MP4)) }) } as any;
    expect(isMp4(await generateVideoSelfHosted("https://g", undefined, IMG, "p", (async () => json) as any))).toBe(true);
  });

  it("rejects a 200 that is not a video", async () => {
    await expect(generateVideoSelfHosted("https://g", undefined, IMG, "p", (async () => vidRes(IMG)) as any))
      .rejects.toThrow(/not an MP4/);
  });
});

describe("makeVideoFn", () => {
  it("is null with nothing configured -- there is no free video fallback, and callers must say so", () => {
    expect(makeVideoFn({} as any)).toBeNull();
  });

  it("uses your own server when set", async () => {
    const make = makeVideoFn({ VIDEO_ENDPOINT: "https://gpu/video" } as any, (async () => vidRes(MP4)) as any)!;
    expect(isMp4((await make(IMG))!)).toBe(true);
  });

  it("returns null, not a throw, when your server is down and nothing else is set", async () => {
    const make = makeVideoFn({ VIDEO_ENDPOINT: "https://gpu/video" } as any, (async () => { throw new Error("down"); }) as any)!;
    expect(await make(IMG)).toBeNull();
  });
});

// Google Veo: a fake Gemini API. Start -> operation name; poll answers in order; download -> bytes.
const OP = "models/veo-3.1-fast-generate-preview/operations/abc123";
const VEO_URI = "https://generativelanguage.googleapis.com/v1beta/files/v1:download?alt=media";
const json = (body: any, status = 200) => ({ ok: status < 400, status, headers: new Headers(), json: async () => body }) as any;
function fakeVeo(polls: any[], { start = json({ name: OP }), video = vidRes(MP4) } = {}) {
  const calls: { url: string; init: any }[] = [];
  let i = 0;
  const impl = (async (url: string, init: any = {}) => {
    calls.push({ url, init });
    if (url.endsWith(":predictLongRunning")) return start;
    if (url.endsWith(OP)) return json(polls[Math.min(i++, polls.length - 1)]);
    if (url === VEO_URI) return video;
    throw new Error(`unexpected ${url}`);
  }) as any;
  return { impl, calls };
}
const DONE = { done: true, response: { generateVideoResponse: { generatedSamples: [{ video: { uri: VEO_URI } }] } } };
const fast = { pollMs: 1 };

describe("generateVideoVeo", () => {
  it("starts, polls pending twice, then downloads the MP4 -- key only ever in a header", async () => {
    const { impl, calls } = fakeVeo([{ name: OP }, { name: OP, done: false }, DONE]);
    const out = await generateVideoVeo("KEY", undefined, "zoom", IMG, "image/jpeg", fast, impl);
    expect(isMp4(out)).toBe(true);
    expect(calls.map((c) => c.url.split("/").pop())).toEqual([`${DEFAULT_VEO_MODEL}:predictLongRunning`, "abc123", "abc123", "abc123", "v1:download?alt=media"]);
    const body = JSON.parse(calls[0].init.body);
    expect(body.instances[0]).toMatchObject({ prompt: "zoom", image: { inlineData: { mimeType: "image/jpeg" } } });
    expect(atob(body.instances[0].image.inlineData.data).charCodeAt(0)).toBe(0xff);
    expect(body.parameters).toMatchObject({ aspectRatio: "9:16", resolution: "720p" });
    for (const c of calls) {
      expect(c.url).not.toContain("KEY");
      expect(c.init.headers["x-goog-api-key"]).toBe("KEY");
    }
  });

  it("gives up with a timeout message when the operation never finishes", async () => {
    const { impl } = fakeVeo([{ name: OP, done: false }]);
    const err = await generateVideoVeo("KEY", "m", "p", IMG, "image/png", { pollMs: 5, timeoutMs: 40 }, impl).catch((e) => e);
    expect(err).toBeInstanceOf(VideoError);
    expect(err.message).toMatch(/took too long/);
    expect(err.permanent).toBe(false);
  });

  it("says a safety block plainly, and that it is permanent", async () => {
    const blocked = { done: true, response: { generateVideoResponse: { raiMediaFilteredCount: 1, raiMediaFilteredReasons: ["..."] } } };
    const err = await generateVideoVeo("KEY", "m", "p", IMG, "image/png", fast, fakeVeo([blocked]).impl).catch((e) => e);
    expect(err.message).toMatch(/safety/);
    expect(err.permanent).toBe(true);
  });

  it("maps quota and billing refusals at the start", async () => {
    const quota = json({ error: { code: 429, message: "Resource has been exhausted", status: "RESOURCE_EXHAUSTED" } }, 429);
    const e1 = await generateVideoVeo("KEY", "m", "p", IMG, "image/png", fast, fakeVeo([], { start: quota }).impl).catch((e) => e);
    expect(e1.message).toMatch(/quota/);
    expect(e1.permanent).toBe(false);
    const billing = json({ error: { code: 400, message: "This model is only available on the paid tier. Enable billing." } }, 400);
    const e2 = await generateVideoVeo("KEY", "m", "p", IMG, "image/png", fast, fakeVeo([], { start: billing }).impl).catch((e) => e);
    expect(e2.message).toMatch(/billing/);
    expect(e2.message).not.toContain("KEY");
    expect(e2.permanent).toBe(true);
  });

  it("will not send the key to a download link off Google's API host", async () => {
    const evil = { done: true, response: { generateVideoResponse: { generatedSamples: [{ video: { uri: "https://evil.example/v.mp4" } }] } } };
    const { impl, calls } = fakeVeo([evil]);
    await expect(generateVideoVeo("KEY", "m", "p", IMG, "image/png", fast, impl)).rejects.toThrow(/will not follow/);
    expect(calls.some((c) => c.url.includes("evil"))).toBe(false);
  });

  it("rejects a download that is not an MP4", async () => {
    const { impl } = fakeVeo([DONE], { video: vidRes(IMG) });
    await expect(generateVideoVeo("KEY", "m", "p", IMG, "image/png", fast, impl)).rejects.toThrow(/not a video/);
  });
});

describe("makeVideoFn with Veo", () => {
  it("a Gemini key alone does not turn on paid video", () => {
    expect(makeVideoFn({ GEMINI_API_KEY: "k" } as any)).toBeNull();
    expect(makeVideoFn({ VIDEO_PROVIDER: "veo" } as any)).toBeNull();
    expect(makeVideoFn({ GEMINI_API_KEY: "k", VIDEO_PROVIDER: "veo" } as any)).not.toBeNull();
    expect(makeVideoFn({ GEMINI_API_KEY: "k", GEMINI_VIDEO_MODEL: "veo-3.1-lite-generate-preview" } as any)).not.toBeNull();
  });

  it("tries your own server, then Higgsfield, then Veo, and uses the model you set", async () => {
    const { impl, calls } = fakeVeo([DONE]);
    const order: string[] = [];
    const make = makeVideoFn({ VIDEO_ENDPOINT: "https://gpu/video", HF_API_KEY: "h", HF_API_SECRET: "s", GEMINI_API_KEY: "k", GEMINI_VIDEO_MODEL: "veo-x" } as any,
      (async (url: string, init: any) => {
        const who = url.startsWith("https://gpu") ? "self" : url.includes("higgsfield") ? "hf" : "veo";
        if (order.at(-1) !== who) order.push(who);
        if (who !== "veo") throw new Error("down");
        return impl(url, init);
      }) as any)!;
    // Real poll wait is 5 s; skip it.
    const real = globalThis.setTimeout;
    (globalThis as any).setTimeout = (fn: () => void) => real(fn, 0);
    try {
      expect(isMp4((await make(IMG))!)).toBe(true);
    } finally {
      (globalThis as any).setTimeout = real;
    }
    expect(order).toEqual(["self", "hf", "veo"]);
    expect(calls[0].url).toContain("/models/veo-x:predictLongRunning");
    expect(JSON.parse(calls[0].init.body).instances[0].image.inlineData.mimeType).toBe("image/jpeg");
  });

  it("does not reach Veo when your own server works", async () => {
    const urls: string[] = [];
    const make = makeVideoFn({ VIDEO_ENDPOINT: "https://gpu/video", GEMINI_API_KEY: "k", VIDEO_PROVIDER: "veo" } as any,
      (async (url: string) => { urls.push(url); return vidRes(MP4); }) as any)!;
    expect(isMp4((await make(IMG))!)).toBe(true);
    expect(urls).toEqual(["https://gpu/video"]);
  });

  it("throws Veo's plain-words reason when Veo was the last to fail", async () => {
    const make = makeVideoFn({ GEMINI_API_KEY: "k", VIDEO_PROVIDER: "veo" } as any,
      fakeVeo([], { start: json({ error: { message: "API key not valid" } }, 400) }).impl)!;
    await expect(make(IMG)).rejects.toThrow(/refused the key/);
  });
});

describe("parseRange", () => {
  it("reads the three forms Safari and Chrome send", () => {
    expect(parseRange("bytes=0-1")).toEqual({ offset: 0, length: 2 });
    expect(parseRange("bytes=100-")).toEqual({ offset: 100 });
    expect(parseRange("bytes=-500")).toEqual({ suffix: 500 });
  });
  it("ignores what it cannot serve", () => {
    for (const h of [undefined, "", "bytes=-", "bytes=5-2", "items=0-1", "bytes=0-1,5-6"]) expect(parseRange(h as any), String(h)).toBeNull();
  });
});
