import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// Page scripts live inside TSX template literals (__html: `...`). There a
// single backslash is eaten: /[\w-]/ reaches the browser as /[w-]/, and the
// page quietly misbehaves (it happened twice). Regex escapes must be doubled.
describe("inline page scripts", () => {
  it("never carry a single-backslash regex escape", () => {
    const bad: string[] = [];
    for (const f of ["pages.tsx", "design.tsx", "dashboard-public.tsx", "layout.tsx", "report.tsx", "legal.tsx", "bio.tsx", "client-review.tsx"]) {
      let h = "";
      try { h = readFileSync(new URL(`../src/ui/${f}`, import.meta.url), "utf8"); } catch { continue; }
      for (const m of h.matchAll(/__html:\s*`/g)) {
        const start = m.index! + m[0].length;
        let j = start;
        while ((j = h.indexOf("`", j)) !== -1 && h[j - 1] === "\\") j++;
        const block = h.slice(start, j);
        for (const e of block.matchAll(/(?<!\\)\\([wdsbWDSB.\/()\[\]?+*^$|])/g)) {
          const line = h.slice(0, start + e.index!).split("\n").length;
          bad.push(`${f}:${line} ${block.slice(Math.max(0, e.index! - 25), e.index! + 8)}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
