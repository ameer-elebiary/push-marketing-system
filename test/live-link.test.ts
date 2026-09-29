import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

// The Studio script is a template literal: pull the rendered liveUrl out of it
// and run it, so escaping mistakes in the source show up here.
describe("View post link", () => {
  it("turns platform ids into links, and nothing else", async () => {
    // As the browser gets it: the template literal turns every "\\\\" into "\\".
    const page = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    const raw = /function liveUrl\(p\)\{[\s\S]*?\n      \}/.exec(page)![0];
    // Exactly as the browser gets it: evaluated as the template literal it sits in.
    const src = new Function("return `" + raw.replace(/`/g, "\\`") + "`")();
    const liveUrl = new Function(`${src}; return liveUrl;`)();
    expect(liveUrl({ external_id: "at://did:plc:abc/app.bsky.feed.post/3k2" })).toBe("https://bsky.app/profile/did%3Aplc%3Aabc/post/3k2");
    expect(liveUrl({ external_id: "urn:li:share:123" })).toBe("https://www.linkedin.com/feed/update/urn:li:share:123/");
    expect(liveUrl({ external_id: "https://mastodon.social/@a/1" })).toBe("https://mastodon.social/@a/1");
    expect(liveUrl({ external_id: "javascript:alert(1)" })).toBeNull();
    expect(liveUrl({ external_id: "tg-55" })).toBeNull();
    expect(liveUrl({ external_id: null })).toBeNull();
  });
});
