import { describe, it, expect } from "vitest";
import { callWorkersAI } from "../src/ai/workersai";

const ai = (res) => ({ run: async () => res });

describe("callWorkersAI", () => {
  it("reads the old { response } shape", async () => {
    expect(await callWorkersAI(ai({ response: '["a"]' }), "m", "s", "u")).toBe('["a"]');
  });

  it("reads the OpenAI-style choices shape newer models use", async () => {
    expect(await callWorkersAI(ai({ choices: [{ message: { content: '["b"]' } }] }), "m", "s", "u")).toBe('["b"]');
  });

  it("an empty answer (a reasoning model that ran out of budget) is an error, not empty text", async () => {
    await expect(callWorkersAI(ai({ choices: [{ finish_reason: "length", message: { content: "", reasoning_content: "thinking…" } }] }), "m", "s", "u")).rejects.toThrow(/no text/);
    await expect(callWorkersAI(ai({}), "m", "s", "u")).rejects.toThrow(/no text/);
  });

  it("keeps a structured response as JSON text", async () => {
    expect(await callWorkersAI(ai({ response: ["x", "y"] }), "m", "s", "u")).toBe('["x","y"]');
  });
});

import { firstBalancedJsonArray, extractJsonObject } from "../src/ai/json";
import { generatePosts } from "../src/ai/generate";

describe("model JSON with raw line breaks (Llama 3.3)", () => {
  it("parses an array whose strings contain raw newlines and tabs", () => {
    const raw = 'Here you go:\n["Line one\nLine two\t#tag", "Second post\n\nwith a gap"]';
    expect(firstBalancedJsonArray(raw)).toEqual(["Line one\nLine two\t#tag", "Second post\n\nwith a gap"]);
  });
  it("parses an object with a raw newline in a value", () => {
    expect(extractJsonObject('{"voice": "warm\nshort"}')).toEqual({ voice: "warm\nshort" });
  });
  it("still refuses real garbage", () => {
    expect(firstBalancedJsonArray('[oops "x"]')).toBeNull();
  });
  it("a batch never returns more posts than asked for", async () => {
    const posts = await generatePosts({ brandContext: "b", platform: "linkedin", goal: "g", count: 3 },
      async () => JSON.stringify(["a", "b", "c", "d", "e", "f"]));
    expect(posts).toEqual(["a", "b", "c"]);
  });
});
