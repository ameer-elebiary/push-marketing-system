import { describe, it, expect } from "vitest";
import { extractJsonObject, firstBalancedJsonArray } from "../src/ai/json";
import { extractPosts } from "../src/ai/generate";

describe("extractJsonObject", () => {
  it("parses a bare object", () => {
    expect(extractJsonObject('{"a":1}')).toEqual({ a: 1 });
  });

  it("ignores prose the model wrapped around it", () => {
    expect(extractJsonObject('Sure! Here is the analysis:\n{"a":1}\nHope that helps.'))
      .toEqual({ a: 1 });
  });

  it("sees through a markdown fence", () => {
    expect(extractJsonObject('```json\n{"a":1}\n```')).toEqual({ a: 1 });
  });

  it("keeps nested objects whole", () => {
    expect(extractJsonObject('{"a":{"b":{"c":1}}}')).toEqual({ a: { b: { c: 1 } } });
  });

  it("does not end the object on a brace inside a string", () => {
    // The whole reason this is a scanner and not a regex.
    expect(extractJsonObject('{"note":"use } carefully","ok":true}'))
      .toEqual({ note: "use } carefully", ok: true });
  });

  it("handles an escaped quote inside a string", () => {
    expect(extractJsonObject('{"q":"she said \\"hi\\"","n":2}'))
      .toEqual({ q: 'she said "hi"', n: 2 });
  });

  it("returns null rather than throwing on junk", () => {
    for (const bad of ["", "no json here", "{", '{"a":', '{"a":1', "{oops}"]) {
      expect(extractJsonObject(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it("returns null for a non-string input", () => {
    for (const bad of [null, undefined, 42, {}]) {
      expect(extractJsonObject(bad as never)).toBeNull();
    }
  });

  it("takes the first object when the model emits several", () => {
    expect(extractJsonObject('{"first":1} and then {"second":2}')).toEqual({ first: 1 });
  });
});

describe("firstBalancedJsonArray", () => {
  it("parses an array of strings", () => {
    expect(firstBalancedJsonArray('["one","two"]')).toEqual(["one", "two"]);
  });

  it("ignores surrounding prose and fences", () => {
    expect(firstBalancedJsonArray('Here you go:\n```json\n["a","b"]\n```'))
      .toEqual(["a", "b"]);
  });

  it("does not end the array on a bracket inside a string", () => {
    expect(firstBalancedJsonArray('["closing ] bracket","fine"]'))
      .toEqual(["closing ] bracket", "fine"]);
  });

  it("rejects a mixed array outright rather than salvaging the strings", () => {
    // Salvaging would quietly return fewer posts than were asked for.
    expect(firstBalancedJsonArray('["ok", 42]')).toBeNull();
    expect(firstBalancedJsonArray('["ok", null]')).toBeNull();
    expect(firstBalancedJsonArray('[{"body":"x"}]')).toBeNull();
  });

  it("rejects an empty array", () => {
    expect(firstBalancedJsonArray("[]")).toBeNull();
  });

  it("returns null on junk instead of throwing", () => {
    for (const bad of ["", "no array", "[", '["unterminated']) {
      expect(firstBalancedJsonArray(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});

describe("extractPosts", () => {
  it("prefers a JSON array when the model returns one", () => {
    expect(extractPosts('["post one","post two"]')).toEqual(["post one", "post two"]);
  });

  it("falls back to a numbered or bulleted list", () => {
    // Models ignore "JSON only" often enough that this fallback carries real
    // traffic; without it the whole generation fails.
    expect(extractPosts("1. first post\n2. second post")).toEqual(["first post", "second post"]);
    expect(extractPosts("- first post\n- second post")).toEqual(["first post", "second post"]);
    expect(extractPosts("• first post\n• second post")).toEqual(["first post", "second post"]);
  });

  it("strips the quotes a model wraps list items in", () => {
    expect(extractPosts('1. "first post"\n2. "second post"'))
      .toEqual(["first post", "second post"]);
  });

  it("returns null or empty when there is nothing usable", () => {
    expect(extractPosts("I could not complete that request.") ?? []).toEqual([]);
  });
});
