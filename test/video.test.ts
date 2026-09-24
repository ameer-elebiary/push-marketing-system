import { describe, it, expect } from "vitest";
import { generateVideoSelfHosted, isMp4, makeVideoFn } from "../src/ai/video";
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
