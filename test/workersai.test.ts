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
