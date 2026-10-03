// src/ai/voice.ts

/**
 * The reel maker's voice-over (src/ui/reel.ts): a short narration, spoken by
 * Workers AI and muxed into the reel in the browser.
 *
 * MeloTTS costs ~19 neurons per audio minute, so a 25 s narration is a rounding
 * error in Cloudflare's free 10,000 neurons a day. Deepgram Aura has 40 voices
 * but costs 1,400-2,700 neurons per 1k characters: a handful of reels a day.
 * MeloTTS speaks en, es, fr, zh, ja and ko; no free model here speaks Arabic,
 * so Arabic posts get no voice-over.
 */
export const VOICE_MODEL = "@cf/myshell-ai/melotts";
/** About 60 words: some 25 seconds spoken. */
export const VOICE_MAX_CHARS = 380;
/** 25 s of MP3 is ~400 KB; anything far past that is not what was asked for. */
export const MAX_VOICE_BYTES = 2 * 1024 * 1024;

export const hasArabic = (s: unknown) => /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/.test(String(s ?? ""));

/**
 * What the voice says: the reel's caption lines (or the post), without links,
 * hashtags, handles or emoji, cut to ~25 s at a sentence end where one fits.
 * Caption lines are pieces of sentences, so lines join with a space; a line
 * with no full stop before a capital gets one, so the voice pauses there.
 */
export function voiceScript(text: string): string {
  const lines = String(text ?? "")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/(^|\s)[#@]\S+/g, "$1")
    .replace(/[^\p{L}\p{M}\p{N}\p{P}\p{Sc}\s]/gu, " ")
    .split(/\n+/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => /[\p{L}\p{N}]/u.test(l));
  const s = lines.reduce((acc, l) => (!acc ? l : /[.!?…:;,]$/.test(acc) || !/^\p{Lu}/u.test(l) ? `${acc} ${l}` : `${acc}. ${l}`), "");
  if (s.length <= VOICE_MAX_CHARS) return s;
  const cut = s.slice(0, VOICE_MAX_CHARS + 1);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (end > VOICE_MAX_CHARS / 2) return cut.slice(0, end + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "") + ".";
}

/** An MP3 by its first bytes: an ID3 tag or an MPEG audio frame sync. */
export function isMp3(b: Uint8Array): boolean {
  if (b.length >= 3 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) return true;
  return b.length >= 2 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0;
}

/** MP3 bytes for `text`. The binding answers `{ audio: base64 }` or the bytes as a stream. */
export async function speak(ai, text: string): Promise<Uint8Array> {
  const res: any = await ai.run(VOICE_MODEL, { prompt: text, lang: "en" });
  let bytes: Uint8Array | null = null;
  if (typeof res?.audio === "string") bytes = Uint8Array.from(atob(res.audio), (ch) => ch.charCodeAt(0));
  else if (res instanceof ReadableStream || res instanceof ArrayBuffer || ArrayBuffer.isView(res)) bytes = new Uint8Array(await new Response(res as BodyInit).arrayBuffer());
  if (!bytes?.length) throw new Error("no audio returned");
  return bytes;
}
