import { describe, it, expect } from "vitest";
import { generatePosts } from "../src/ai/generate";
import { repurpose } from "../src/ai/repurpose";
import { platformCraft } from "../src/ai/craft";
import { GENERATABLE_PLATFORMS } from "../src/publish/limits";

describe("per-channel writing guidance", () => {
  it("exists for every channel mrkd writes for", () => {
    for (const p of GENERATABLE_PLATFORMS) expect(platformCraft(p), p).toBeTruthy();
    expect(platformCraft("instagram")).toContain("link in bio");
  });

  it("reaches the model when generating and when repurposing, with the limit", async () => {
    const seen: string[] = [];
    const model = async (_s: string, u: string) => { seen.push(u); return '["one post"]'; };
    await generatePosts({ brandContext: "BRAND", platform: "instagram", goal: "g", count: 1 }, model);
    await repurpose({ brandContext: "BRAND", platform: "bluesky", source: "idea" }, model);
    expect(seen[0]).toContain("Instagram: the first line is the hook");
    expect(seen[1]).toContain("300");
    expect(seen[1]).toContain("Bluesky: plain");
  });
});
