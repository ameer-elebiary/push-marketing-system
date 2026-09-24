import { describe, it, expect } from "vitest";
import { CODE_LEN, codeFor, isBot, isValidCode, linkByCode, placeholderUrl, recordClick, shortCode, shortUrl } from "../src/publish/tracking";

// In-memory stand-in for the two tables tracking touches, honouring the
// UNIQUE (post_id, url) index and metrics' ON CONFLICT(id) upsert.
function fakeDb() {
  const links = new Map<string, any>();
  const metrics = new Map<string, any>();
  const stmt = (sql: string, args: any[]) => ({
    async first() {
      if (sql.startsWith("SELECT code FROM tracked_links WHERE post_id")) {
        return [...links.values()].find((l) => l.post_id === args[0] && l.url === args[1]) ?? null;
      }
      if (sql.startsWith("SELECT code, account_id")) return links.get(args[0]) ?? null;
      return null;
    },
    async run() {
      if (sql.startsWith("INSERT INTO tracked_links")) {
        const [code, account_id, post_id, url] = args;
        if (links.has(code) || [...links.values()].some((l) => l.post_id === post_id && l.url === url)) throw new Error("UNIQUE");
        links.set(code, { code, account_id, post_id, url, clicks: 0 });
      } else if (sql.startsWith("UPDATE tracked_links")) {
        links.get(args[0]).clicks++;
      } else if (sql.includes("INSERT INTO metrics")) {
        const [id, account_id, post_id] = args;
        const m = metrics.get(id) ?? { id, account_id, post_id, clicks: 0 };
        m.clicks++;
        metrics.set(id, m);
      }
      return { meta: { changes: 1 } };
    },
  });
  return {
    links, metrics,
    prepare(sql: string) { return { bind: (...args: any[]) => stmt(sql, args) }; },
    async batch(stmts: any[]) { for (const s of stmts) await s.run(); },
  } as any;
}

describe("codes", () => {
  it("are fixed length and use an unambiguous alphabet", () => {
    for (let i = 0; i < 200; i++) {
      const c = shortCode();
      expect(c).toHaveLength(CODE_LEN);
      expect(c).not.toMatch(/[0O1lI]/);
      expect(isValidCode(c)).toBe(true);
    }
  });
  it("rejects anything that is not one, before touching the DB", () => {
    for (const bad of ["", "short", "toolong123", "abc/../x", "ABCD EFG"]) expect(isValidCode(bad), bad).toBe(false);
  });
  it("placeholder is exactly as long as a real short link", () => {
    expect(placeholderUrl("https://mrkd.pushholding.com")).toHaveLength(shortUrl("https://mrkd.pushholding.com", shortCode()).length);
  });
});

describe("codeFor", () => {
  it("returns the same code for the same post and link, so a retry does not split the count", async () => {
    const db = fakeDb();
    const a = await codeFor(db, "acct", "p1", "https://acme.com/sale");
    const b = await codeFor(db, "acct", "p1", "https://acme.com/sale");
    expect(a).toBe(b);
    expect(db.links.size).toBe(1);
  });
  it("gives a different post its own code for the same link", async () => {
    const db = fakeDb();
    expect(await codeFor(db, "acct", "p1", "https://x.co")).not.toBe(await codeFor(db, "acct", "p2", "https://x.co"));
  });
});

describe("recordClick", () => {
  it("counts on the link and on the post's metrics row for the day", async () => {
    const db = fakeDb();
    const code = await codeFor(db, "acct", "p1", "https://acme.com");
    const link = await linkByCode(db, code);
    const day = Date.UTC(2026, 8, 24, 10);
    await recordClick(db, link, day);
    await recordClick(db, link, day + 3_600_000);
    await recordClick(db, link, day + 86_400_000);
    expect(db.links.get(code).clicks).toBe(3);
    // Two rows, one per day, so the trend chart puts each click on its day.
    expect([...db.metrics.values()].map((m) => [m.id, m.clicks])).toEqual([
      ["lt:p1:2026-09-24", 2],
      ["lt:p1:2026-09-25", 1],
    ]);
  });
});

describe("isBot", () => {
  it("excludes the preview fetchers of every platform mrkd posts to", () => {
    for (const ua of [
      "TelegramBot (like TwitterBot)",
      "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
      "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
      "Mastodon/4.2.0 (http.rb/5.1.1; +https://mastodon.social/)",
      "Mozilla/5.0 (compatible; Bluesky Cardyb/1.1; +mailto:support@bsky.app)",
      "facebookexternalhit/1.1",
      "LinkedInBot/1.0",
      "curl/8.4.0",
      "",
    ]) expect(isBot(ua), ua).toBe(true);
  });
  it("counts a real browser", () => {
    expect(isBot("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15")).toBe(false);
    expect(isBot("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Mobile Safari/537.36")).toBe(false);
  });
});
