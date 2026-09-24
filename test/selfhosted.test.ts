import { describe, it, expect } from "vitest";
import { generateImageSelfHosted, sniffImageType } from "../src/ai/selfhosted";
import { makeImageFn } from "../src/ai/image";

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));

const bytesRes = (u: Uint8Array, type: string) =>
  ({ ok: true, status: 200, headers: new Headers({ "content-type": type }), arrayBuffer: async () => u.buffer }) as any;
const jsonRes = (body: any) =>
  ({ ok: true, status: 200, headers: new Headers({ "content-type": "application/json" }), json: async () => body }) as any;

describe("sniffImageType", () => {
  it("names jpeg, png and webp from their bytes", () => {
    expect(sniffImageType(JPG)).toBe("image/jpeg");
    expect(sniffImageType(PNG)).toBe("image/png");
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
    expect(sniffImageType(webp)).toBe("image/webp");
  });
  it("refuses an HTML error page", () => {
    expect(sniffImageType(new TextEncoder().encode("<html>502</html>"))).toBeNull();
  });
});

describe("generateImageSelfHosted", () => {
  it("sends the prompt with the bearer token and takes raw bytes back", async () => {
    let seen: any = null;
    const out = await generateImageSelfHosted("https://gpu.example/img", "tok", "a cat", (async (u: string, init: any) => {
      seen = { u, auth: init.headers.authorization, body: JSON.parse(init.body) };
      return bytesRes(PNG, "image/png");
    }) as any);
    expect(seen).toEqual({ u: "https://gpu.example/img", auth: "Bearer tok", body: { prompt: "a cat", width: 1024, height: 1024 } });
    expect(Array.from(out)).toEqual(Array.from(PNG));
  });

  it("also takes JSON { image: base64 }, data-URL prefix or not", async () => {
    for (const image of [b64(JPG), `data:image/jpeg;base64,${b64(JPG)}`]) {
      const out = await generateImageSelfHosted("https://g", undefined, "x", (async () => jsonRes({ image })) as any);
      expect(sniffImageType(out)).toBe("image/jpeg");
    }
  });

  it("rejects a 200 that is not an image, so an error page never lands in R2", async () => {
    await expect(generateImageSelfHosted("https://g", undefined, "x",
      (async () => bytesRes(new TextEncoder().encode("oops"), "image/png")) as any)).rejects.toThrow(/not an image/);
  });

  it("rejects a non-2xx", async () => {
    await expect(generateImageSelfHosted("https://g", undefined, "x",
      (async () => ({ ok: false, status: 503 }) as any) as any)).rejects.toThrow(/503/);
  });
});

describe("makeImageFn with IMAGE_ENDPOINT", () => {
  it("prefers your own server when it answers", async () => {
    const env: any = {
      IMAGE_ENDPOINT: "https://gpu.example/img",
      AI: { async run() { throw new Error("Workers AI must not be called"); } },
    };
    const out = await makeImageFn(env, (async () => bytesRes(PNG, "image/png")) as any)("a cat");
    expect(sniffImageType(out)).toBe("image/png");
  });

  it("falls back to Workers AI when your server is down, so the image still gets made", async () => {
    // The Mac mini sleeps. A customer should not notice.
    let fellBack = false;
    const env: any = {
      IMAGE_ENDPOINT: "https://gpu.example/img",
      WORKERS_AI_IMAGE_MODEL: "m",
      AI: { async run() { fellBack = true; return { image: b64(JPG) }; } },
    };
    const out = await makeImageFn(env, (async () => { throw new Error("ECONNREFUSED"); }) as any)("a cat");
    expect(fellBack).toBe(true);
    expect(sniffImageType(out)).toBe("image/jpeg");
  });
});

describe("response size", () => {
  it("refuses a response whose declared size is over the cap, without reading it", async () => {
    let read = false;
    const huge = { ok: true, status: 200,
      headers: new Headers({ "content-type": "image/png", "content-length": String(200 * 1024 * 1024) }),
      arrayBuffer: async () => { read = true; return new ArrayBuffer(0); } } as any;
    await expect(generateImageSelfHosted("https://g", undefined, "x", (async () => huge) as any)).rejects.toThrow(/too much/);
    expect(read).toBe(false);
  });
});
