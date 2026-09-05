import { describe, it, expect } from "vitest";
import {
  PLATFORM_LIMITS, countForPlatform, limitFor, limitGuidance, limitsForClient,
} from "../src/publish/limits";
import { DISCORD_MAX_CHARS, SLACK_MAX_CHARS } from "../src/publish/channels/webhook";
import { BLUESKY_MAX_GRAPHEMES } from "../src/publish/channels/bluesky";
import { TELEGRAM_CAPTION_MAX } from "../src/publish/connector";

describe("one source of truth", () => {
  it("is what the connectors actually enforce", () => {
    // Three places need the same number -- the connector that refuses a long
    // post, the generator that writes it, the composer where it is typed. This
    // is the test that stops them drifting apart again.
    expect(DISCORD_MAX_CHARS).toBe(PLATFORM_LIMITS.discord.max);
    expect(SLACK_MAX_CHARS).toBe(PLATFORM_LIMITS.slack.max);
    expect(BLUESKY_MAX_GRAPHEMES).toBe(PLATFORM_LIMITS.bluesky.max);
    expect(TELEGRAM_CAPTION_MAX).toBe(PLATFORM_LIMITS.telegram.withImage);
  });

  it("covers every platform a post can be created for", () => {
    // Matches ALLOWED_PLATFORMS in src/routes/recurring.ts.
    for (const p of ["instagram", "linkedin", "tiktok", "facebook", "x", "threads",
                     "telegram", "discord", "slack", "bluesky", "mastodon"]) {
      expect(PLATFORM_LIMITS[p], p).toBeTruthy();
      expect(PLATFORM_LIMITS[p].max, p).toBeGreaterThan(0);
    }
  });
});

describe("countForPlatform", () => {
  it("counts characters for most platforms", () => {
    expect(countForPlatform("hello", "discord")).toBe(5);
  });

  it("counts graphemes for Bluesky", () => {
    // "🇪🇬" is one character to Bluesky and two to String.length. Counting the
    // wrong way would warn about a post that is perfectly publishable.
    expect(countForPlatform("🇪🇬", "bluesky")).toBe(1);
    expect(countForPlatform("🇪🇬", "discord")).toBe("🇪🇬".length);
    expect(countForPlatform("👨‍👩‍👧", "bluesky")).toBe(1);
  });

  it("handles an unknown platform and a missing value without throwing", () => {
    expect(countForPlatform("abc", "myspace")).toBe(3);
    expect(countForPlatform(null as never, "bluesky")).toBe(0);
  });
});

describe("limitFor", () => {
  it("tightens Telegram's limit when an image is attached", () => {
    // sendPhoto carries the copy as a caption, capped far below a message.
    expect(limitFor("telegram")).toBe(4096);
    expect(limitFor("telegram", true)).toBe(1024);
  });

  it("leaves platforms without a separate image cap alone", () => {
    expect(limitFor("discord", true)).toBe(limitFor("discord"));
    expect(limitFor("bluesky", true)).toBe(300);
  });

  it("returns null for a platform it does not know", () => {
    expect(limitFor("myspace")).toBeNull();
  });
});

describe("limitGuidance", () => {
  it("gives the model a sentence naming the number", () => {
    expect(limitGuidance("bluesky")).toContain("300");
    expect(limitGuidance("x")).toContain("280");
    expect(limitGuidance("telegram")).toContain("1024");
  });

  it("returns null for an unknown platform, so the prompt just omits it", () => {
    expect(limitGuidance("myspace")).toBeNull();
  });
});

describe("limitsForClient", () => {
  it("gives the composer max, withImage and unit for each platform", () => {
    const out = limitsForClient();
    expect(out.bluesky).toEqual({ max: 300, withImage: null, unit: "graphemes" });
    expect(out.telegram).toEqual({ max: 4096, withImage: 1024, unit: "characters" });
  });

  it("carries nothing beyond the published limits", () => {
    // This is served unauthenticated, so it must stay free of anything
    // account-specific.
    for (const value of Object.values(limitsForClient())) {
      expect(Object.keys(value).sort()).toEqual(["max", "unit", "withImage"]);
    }
  });
});
