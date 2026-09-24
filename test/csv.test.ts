import { describe, it, expect } from "vitest";
import { csvObjects, parseCsv } from "../src/export/csv";

describe("parseCsv", () => {
  it("handles quotes, doubled quotes, commas and newlines inside a field", () => {
    const text = 'platform,body\r\nbluesky,"He said ""hi"", then left.\nSecond line"\r\ntelegram,plain\r\n';
    expect(parseCsv(text)).toEqual([
      ["platform", "body"],
      ["bluesky", 'He said "hi", then left.\nSecond line'],
      ["telegram", "plain"],
    ]);
  });

  it("ignores a BOM and a trailing blank line", () => {
    expect(parseCsv("﻿a,b\n1,2\n\n")).toEqual([["a", "b"], ["1", "2"]]);
  });

  it("round-trips what the export writes", () => {
    // The export's own escaping: quote everything, double the quotes.
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const out = ["platform,goal,status,body", [ "mastodon", "launch", "approved", 'Say "go", now' ].map(esc).join(",")].join("\n");
    expect(csvObjects(out)).toEqual([{ platform: "mastodon", goal: "launch", status: "approved", body: 'Say "go", now' }]);
  });
});

describe("csvObjects", () => {
  it("keys by a normalised header, so 'Body ' and 'PLATFORM' still work", () => {
    expect(csvObjects("PLATFORM,Body \nbluesky, hello \n")).toEqual([{ platform: "bluesky", body: "hello" }]);
  });
  it("is empty for an empty file", () => {
    expect(csvObjects("")).toEqual([]);
  });
});

describe("parseCsv row limit", () => {
  it("stops at the limit instead of parsing the whole file", () => {
    const text = "a" + "\nx".repeat(100000);
    expect(parseCsv(text, 10)).toHaveLength(10);
  });
});
