import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { audioType, isMp3, isWav, MAX_VOICE_BYTES, speak, voiceScript, VOICE_MAX_CHARS, VOICE_MODEL } from "../src/ai/voice";

vi.setConfig({ testTimeout: 30_000 });

// An ID3 tag then an MPEG frame header: enough to pass as MP3.
const MP3 = new Uint8Array([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0, 0xff, 0xfb, 0x90, 0x64]);
const b64 = (b: Uint8Array) => Buffer.from(b).toString("base64");

/** What MeloTTS really answers: a RIFF/WAVE file, 16-bit PCM mono at 44.1 kHz (a short sine here). */
function wav(seconds = 0.05, rate = 44100): Uint8Array {
  const n = Math.round(seconds * rate), b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVE", 8);
  b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 440 * i) / rate)), 44 + i * 2);
  return new Uint8Array(b);
}
const WAV = wav();

async function world(body = "New beans are in. Roasted this morning! https://shop.example #coffee") {
  const w = testWorld();
  const run = vi.fn(async (_model: string, _input: any) => ({ audio: b64(WAV) }));
  w.env.AI = { run };
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, "instagram", "g", [body]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  const send = (sid: string | null, json: unknown = {}, headers: Record<string, string> = {}) =>
    w.app.request(`https://app.test/api/studio/posts/${post.id}/voice`, {
      method: "POST",
      headers: { "content-type": "application/json", ...(sid ? { cookie: `sid=${sid}` } : {}), ...headers },
      body: typeof json === "string" ? json : JSON.stringify(json),
    }, w.env);
  const used = () => (w.db.sqlite.prepare("SELECT SUM(generations) AS n FROM usage WHERE account_id = ?").get(a.accountId) as any)?.n ?? 0;
  return { w, a, post, run, send, used };
}

describe("voiceScript", () => {
  it("drops links, hashtags, handles and emoji, and joins caption pieces back into sentences", () => {
    expect(voiceScript("New beans are in.\nRoasted this morning in\nsmall batches 🔥 for you @acme\nOrder now https://x.y/z #coffee\n#fresh\nSee you soon")).toBe(
      "New beans are in. Roasted this morning in small batches for you. Order now. See you soon",
    );
  });
  it("keeps to ~25 s: cut at a sentence end that fits, else at a word", () => {
    const long = Array.from({ length: 40 }, (_, i) => `Sentence number ${i} is here.`).join(" ");
    const s = voiceScript(long);
    expect(s.length).toBeLessThanOrEqual(VOICE_MAX_CHARS);
    expect(s).toMatch(/here\.$/);
    const words = voiceScript("word ".repeat(200));
    expect(words.length).toBeLessThanOrEqual(VOICE_MAX_CHARS + 1);
    expect(words).toMatch(/word\.$/);
  });
  it("is empty when there is nothing to say", () => {
    expect(voiceScript("#tag https://x.y 🔥")).toBe("");
  });
});

describe("speak", () => {
  it("asks MeloTTS for English and takes base64, bytes, or a byte stream back", async () => {
    const run = vi.fn(async () => ({ audio: b64(WAV) }));
    expect(Array.from(await speak({ run }, "Hello."))).toEqual(Array.from(WAV));
    expect(run).toHaveBeenCalledWith(VOICE_MODEL, { prompt: "Hello.", lang: "en" });
    expect(Array.from(await speak({ run: async () => ({ audio: `data:audio/wav;base64,${b64(WAV)}` }) }, "Hi"))).toEqual(Array.from(WAV));
    expect(Array.from(await speak({ run: async () => ({ audio: WAV }) }, "Hi"))).toEqual(Array.from(WAV));
    expect(Array.from(await speak({ run: async () => WAV.buffer }, "Hi"))).toEqual(Array.from(WAV));
    expect(Array.from(await speak({ run: async () => new Response(MP3).body }, "Hi"))).toEqual(Array.from(MP3));
    await expect(speak({ run: async () => ({}) }, "Hi")).rejects.toThrow();
  });
  it("knows WAV by its RIFF/WAVE header and MP3 by an ID3 tag or frame sync, and nothing else", () => {
    expect([isWav(WAV), isMp3(MP3), isMp3(new Uint8Array([0xff, 0xf3, 0, 0]))]).toEqual([true, true, true]);
    expect([audioType(WAV), audioType(MP3)]).toEqual(["audio/wav", "audio/mpeg"]);
    // RIFF but not WAVE (an AVI, a WebP) is not audio we asked for.
    const avi = WAV.slice(); avi.set(new TextEncoder().encode("AVI "), 8);
    expect([isWav(avi), isWav(WAV.slice(0, 11)), audioType(new TextEncoder().encode("<html>"))]).toEqual([false, false, null]);
  });
  it("leaves room for 25 s of MeloTTS WAV", () => {
    expect(wav(25).byteLength).toBeLessThan(MAX_VOICE_BYTES);
  });
});

describe("POST /api/studio/posts/:id/voice", () => {
  it("speaks the reel's caption lines as WAV (what MeloTTS gives) and counts one generation", async () => {
    const { a, run, send, used } = await world();
    const r = await send(a.b.sid, { text: "Fresh beans\nroasted today" });
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toBe("audio/wav");
    expect(r.headers.get("x-content-type-options")).toBe("nosniff");
    expect(Array.from(new Uint8Array(await r.arrayBuffer()))).toEqual(Array.from(WAV));
    expect(run).toHaveBeenCalledWith(VOICE_MODEL, { prompt: "Fresh beans roasted today", lang: "en" });
    expect(used()).toBe(1);
  });

  it("passes MP3 through as audio/mpeg too", async () => {
    const { w, a, send } = await world();
    w.env.AI = { run: async () => ({ audio: b64(MP3) }) };
    const r = await send(a.b.sid, {});
    expect([r.status, r.headers.get("content-type")]).toEqual([200, "audio/mpeg"]);
  });

  it("with no text, speaks the post itself, cleaned", async () => {
    const { a, run, send } = await world();
    expect((await send(a.b.sid, {})).status).toBe(200);
    expect(run.mock.calls[0][1].prompt).toBe("New beans are in. Roasted this morning!");
  });

  it("is English-only: an Arabic post, or Arabic lines, are refused before the model runs or a generation is spent", async () => {
    const ar = await world("قهوة طازجة محمصة اليوم");
    const r = await ar.send(ar.a.b.sid, {});
    expect(r.status).toBe(422);
    expect(await r.json()).toMatchObject({ error: "Voice-over is English-only for now", english_only: true });
    // English lines on an Arabic post: still the Arabic post's reel, still refused.
    expect((await ar.send(ar.a.b.sid, { text: "Fresh coffee" })).status).toBe(422);
    const en = await world();
    expect((await en.send(en.a.b.sid, { text: "قهوة طازجة" })).status).toBe(422);
    expect([ar.run.mock.calls.length, en.run.mock.calls.length, ar.used(), en.used()]).toEqual([0, 0, 0, 0]);
  });

  it("refuses at the plan's generation limit, without calling the model", async () => {
    const { w, a, run, send } = await world();
    await send(a.b.sid, {});
    w.db.sqlite.prepare("UPDATE usage SET generations = 100000 WHERE account_id = ?").run(a.accountId);
    const r = await send(a.b.sid, {});
    expect(r.status).toBe(402);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("is rate-limited per account, refused requests included", async () => {
    // Arabic: refused cheaply each time, so the plan's monthly limit is not what stops it.
    const { a, send } = await world("قهوة");
    const codes: number[] = [];
    for (let i = 0; i < 41; i++) codes.push((await send(a.b.sid, {})).status);
    expect(codes.slice(0, 40).every((s) => s === 422)).toBe(true);
    expect(codes[40]).toBe(429);
  });

  it("caps the request: a big body is refused, by header or by counting the bytes", async () => {
    const { a, run, send } = await world();
    expect((await send(a.b.sid, { text: "x" }, { "content-length": String(20000) })).status).toBe(413);
    expect((await send(a.b.sid, { text: "a ".repeat(10000) })).status).toBe(413);
    expect((await send(a.b.sid, "not json")).status).toBe(400);
    expect(run).not.toHaveBeenCalled();
  });

  it("nothing to say is a 400, not a paid call", async () => {
    const { a, run, send, used } = await world();
    expect((await send(a.b.sid, { text: "#tag 🔥" })).status).toBe(200); // falls back to the post's own words
    expect((await send(a.b.sid, { text: "" })).status).toBe(200);
    const bare = await world("#coffee https://x.y");
    expect((await bare.send(bare.a.b.sid, {})).status).toBe(400);
    expect([bare.run.mock.calls.length, bare.used()]).toEqual([0, 0]);
    expect([run.mock.calls.length, used()]).toEqual([2, 2]);
  });

  it("a model failure, or audio that is not WAV/MP3 or is too big, is a 502 and costs nothing", async () => {
    for (const out of [
      async () => { throw new Error("down"); },
      async () => ({ audio: b64(new TextEncoder().encode("<html>")) }),
      async () => { const b = new Uint8Array(MAX_VOICE_BYTES + 1); b.set(WAV.slice(0, 44)); return b; },
    ]) {
      const { w, a, send, used } = await world();
      w.env.AI = { run: out };
      expect((await send(a.b.sid, {})).status).toBe(502);
      expect(used()).toBe(0);
    }
  });

  it("refuses a live post", async () => {
    const { w, a, post, run, send } = await world();
    w.db.sqlite.prepare("UPDATE posts SET status = 'published' WHERE id = ?").run(post.id);
    expect((await send(a.b.sid, {})).status).toBe(409);
    expect(run).not.toHaveBeenCalled();
  });

  it("is for editors and up: a viewer, a stranger and another account are refused", async () => {
    const { w, a, run, send } = await world();
    const viewer = await w.member("vic", a.accountId, "viewer");
    expect((await send(viewer.b.sid, {})).status).toBe(403);
    expect((await send(null, {})).status).toBe(401);
    const other = await w.signup("rival");
    expect((await send(other.b.sid, {})).status).toBe(404);
    expect(run).not.toHaveBeenCalled();
    const editor = await w.member("eddie", a.accountId, "editor");
    expect((await send(editor.b.sid, {})).status).toBe(200);
  });
});
