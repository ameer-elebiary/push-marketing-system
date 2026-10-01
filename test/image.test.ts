import { describe, it, expect } from "vitest";
import { generateImage, makeImageFn } from "../src/ai/image";
import { extractImageBase64, generateImageGemini } from "../src/ai/image-gemini";

const PNG_B64 = Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString("base64");

describe("extractImageBase64", () => {
  // The provider has moved this payload around between API versions and SDKs,
  // so the extractor searches for the shape instead of following one path.
  // Each of these is a shape the docs or an SDK has actually produced.
  it("finds the image in the documented interactions response", () => {
    expect(extractImageBase64({
      steps: [{ type: "model_output", content: [{ type: "image", data: PNG_B64, mime_type: "image/png" }] }],
    })).toBe(PNG_B64);
  });

  it("finds it under inlineData, as generateContent returns it", () => {
    expect(extractImageBase64({
      candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: PNG_B64 } }] } }],
    })).toBe(PNG_B64);
  });

  it("finds it under snake_case inline_data", () => {
    expect(extractImageBase64({ inline_data: { mime_type: "image/png", data: PNG_B64 } })).toBe(PNG_B64);
  });

  it("skips text parts and returns the image", () => {
    expect(extractImageBase64({
      steps: [{ content: [{ type: "text", text: "Here is your image" }, { type: "image", data: PNG_B64 }] }],
    })).toBe(PNG_B64);
  });

  it("returns null when there is no image rather than guessing", () => {
    for (const payload of [
      null, undefined, {}, [], "a string",
      { steps: [{ content: [{ type: "text", text: "I cannot make that" }] }] },
      { steps: [{ content: [{ type: "image", data: "" }] }] },
    ]) {
      expect(extractImageBase64(payload as never), JSON.stringify(payload)).toBeNull();
    }
  });

  it("does not hang on a self-referencing payload", () => {
    const loop: any = { a: {} };
    loop.a.back = loop;
    expect(extractImageBase64(loop)).toBeNull();
  });
});

describe("generateImageGemini", () => {
  it("posts the prompt and decodes the returned image", async () => {
    let seen: any = null;
    const bytes = await generateImageGemini("key123", "gemini-3.1-flash-image", "a cat", (async (url, init) => {
      seen = { url, headers: init.headers, body: JSON.parse(init.body) };
      return { ok: true, json: async () => ({ steps: [{ content: [{ type: "image", data: PNG_B64 }] }] }) } as any;
    }) as never);

    expect(seen.url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    expect(seen.body).toEqual({ model: "gemini-3.1-flash-image", input: [{ type: "text", text: "a cat" }] });
    expect(Array.from(bytes)).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("sends the key as a header, never in the URL or body", async () => {
    // A key in a query string ends up in logs and referrers.
    let seen: any = null;
    await generateImageGemini("secret-key", "m", "p", (async (url, init) => {
      seen = { url, headers: init.headers, body: init.body };
      return { ok: true, json: async () => ({ data: PNG_B64, mime_type: "image/png" }) } as any;
    }) as never);
    expect(seen.headers["x-goog-api-key"]).toBe("secret-key");
    expect(seen.url).not.toContain("secret-key");
    expect(seen.body).not.toContain("secret-key");
  });

  it("falls back to a free-tier Flash model when none is named", async () => {
    let model = "";
    await generateImageGemini("k", "", "p", (async (_u, init) => {
      model = JSON.parse(init.body).model;
      return { ok: true, json: async () => ({ data: PNG_B64, mime_type: "image/png" }) } as any;
    }) as never);
    expect(model).toBe("gemini-3.1-flash-image");
    expect(model).not.toContain("pro");     // Pro is not on the free tier
  });

  it("raises with the status when the API refuses", async () => {
    await expect(generateImageGemini("k", "m", "p", (async () => ({
      ok: false, status: 429, text: async () => "quota exceeded",
    })) as any)).rejects.toThrow(/429.*quota exceeded/);
  });

  it("raises rather than returning empty bytes when no image comes back", async () => {
    await expect(generateImageGemini("k", "m", "p", (async () => ({
      ok: true, json: async () => ({ steps: [{ content: [{ type: "text", text: "refused" }] }] }),
    })) as any)).rejects.toThrow(/no image/);
  });
});

describe("makeImageFn", () => {
  it("uses Workers AI when no Gemini key is set", async () => {
    // The free path has to be the default: an account with no keys configured
    // must still be able to generate an image.
    let ran: any = null;
    const env: any = {
      AI: { async run(model: string, args: any) { ran = { model, args }; return { image: PNG_B64 }; } },
      WORKERS_AI_IMAGE_MODEL: "@cf/black-forest-labs/flux-1-schnell",
    };
    const bytes = await makeImageFn(env)("a cat");
    expect(ran.model).toBe("@cf/black-forest-labs/flux-1-schnell");
    expect(ran.args).toEqual({ prompt: "a cat" });
    expect(Array.from(bytes)).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("prefers Gemini once a key is present", async () => {
    // Proven with an injected fetch. This used to assert on a live call to
    // Google: it made every full test run hit the network, and it failed
    // whenever that call behaved differently.
    let calledUrl = "";
    const fakeFetch = async (url: string, init: any) => {
      calledUrl = String(url);
      expect(init.headers["x-goog-api-key"]).toBe("k");
      return {
        ok: true,
        async json() {
          return { candidates: [{ content: { parts: [{ inlineData: { data: PNG_B64 } }] } }] };
        },
      } as any;
    };
    const env: any = {
      GEMINI_API_KEY: "k",
      AI: { async run() { throw new Error("Workers AI must not be called"); } },
    };
    await makeImageFn(env, fakeFetch)("a cat");
    expect(calledUrl).toContain("googleapis.com");
  });

  it("ignores an empty key rather than routing to a provider that cannot work", async () => {
    let ran = false;
    const env: any = {
      GEMINI_API_KEY: "",
      AI: { async run() { ran = true; return { image: PNG_B64 }; } },
      WORKERS_AI_IMAGE_MODEL: "m",
    };
    await makeImageFn(env)("a cat");
    expect(ran).toBe(true);
  });
});

describe("generateImage response shapes", () => {
  const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);

  it("sends FLUX.2 a multipart form and reads its base64 image", async () => {
    let args: any;
    const ai = { async run(_m: string, a: any) { args = a; return { image: PNG_B64 }; } };
    const bytes = await generateImage(ai, "@cf/black-forest-labs/flux-2-klein-4b", "a cat");
    expect(args.multipart.contentType).toMatch(/^multipart\/form-data; boundary=/);
    const form = await new Response(args.multipart.body, { headers: { "content-type": args.multipart.contentType } }).formData();
    expect(form.get("prompt")).toBe("a cat");
    expect(form.get("width")).toBe("1024");
    expect(Array.from(bytes)).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("reads models that answer with the image as a stream", async () => {
    // Phoenix and SDXL Lightning. Reading only `image` called these failures.
    const ai = { async run() { return new Response(JPEG).body; } };
    expect(Array.from(await generateImage(ai, "@cf/leonardo/phoenix-1.0", "a cat"))).toEqual(Array.from(JPEG));
  });

  it("reads raw bytes too", async () => {
    const ai = { async run() { return JPEG; } };
    expect(Array.from(await generateImage(ai, "@cf/x/y", "a cat"))).toEqual(Array.from(JPEG));
  });

  it("raises on an empty answer rather than storing nothing", async () => {
    await expect(generateImage({ async run() { return {}; } }, "m", "p")).rejects.toThrow(/no image/);
    await expect(generateImage({ async run() { return new Uint8Array(0); } }, "m", "p")).rejects.toThrow(/no image/);
  });
});
