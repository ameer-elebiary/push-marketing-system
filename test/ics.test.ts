import { describe, it, expect } from "vitest";
import { buildCalendar, icsEscape, icsFold } from "../src/calendar/ics";

// The two things that break an .ics feed are escaping and line folding. A
// parser that rejects either shows the customer an empty calendar with no
// error, so both are pinned here rather than trusted.

describe("icsEscape", () => {
  it("escapes the four characters RFC 5545 reserves", () => {
    expect(icsEscape("a;b,c\\d\nnext")).toBe("a\\;b\\,c\\\\d\\nnext");
  });
  it("escapes a lone CR, so a body cannot start a new property", () => {
    expect(icsEscape("x\rEND:VEVENT\rBEGIN:VEVENT")).toBe("x\\nEND:VEVENT\\nBEGIN:VEVENT");
  });
});

describe("icsFold", () => {
  it("leaves a short line alone", () => {
    expect(icsFold("SUMMARY:hi")).toBe("SUMMARY:hi");
  });

  it("folds at 75 octets with a leading space on continuations", () => {
    const folded = icsFold("DESCRIPTION:" + "x".repeat(200));
    const parts = folded.split("\r\n");
    expect(parts.length).toBeGreaterThan(1);
    expect(parts[0].length).toBe(75);
    for (const p of parts.slice(1)) expect(p.startsWith(" ")).toBe(true);
    // Unfolding = drop the leading space of each continuation, then join.
    expect(parts.map((p, i) => (i ? p.slice(1) : p)).join("")).toContain("x".repeat(200));
  });

  it("measures bytes, so Arabic never overruns and never splits a character", () => {
    // Two bytes per letter: 75 characters would be 150 octets.
    const arabic = "DESCRIPTION:" + "م".repeat(100);
    const enc = new TextEncoder();
    for (const line of icsFold(arabic).split("\r\n")) {
      expect(enc.encode(line).byteLength).toBeLessThanOrEqual(75);
      // A split mid-character would decode to a replacement char.
      expect(line).not.toContain("�");
    }
  });
});

describe("buildCalendar", () => {
  const origin = "https://mrkd.pushholding.com";
  const t = Date.UTC(2026, 8, 24, 9, 30, 0);
  const posts = [
    { id: "p1", platform: "bluesky", body: "Launch day; big news, everyone", status: "scheduled", scheduled_at: t },
    { id: "p2", platform: "telegram", body: "Went out", status: "published", scheduled_at: t - 1000, published_at: t + 5000 },
    { id: "p3", platform: "slack", body: "Never got a time", status: "draft" },
    { id: "p4", platform: "mastodon", body: "Oops", status: "failed", scheduled_at: t },
  ];
  const ics = buildCalendar(posts, { name: "Acme, Inc", origin, now: t });

  it("has one event per post that has a time, and none for the draft", () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(3);
    expect(ics).not.toContain("p3@");
  });

  it("uses the published time over the scheduled one", () => {
    expect(ics).toContain("UID:p2@mrkd.pushholding.com");
    expect(ics).toContain("DTSTART:20260924T093005Z");
  });

  it("escapes the body and titles by status", () => {
    expect(ics).toContain("SUMMARY:Scheduled: [bluesky] Launch day\\; big news\\, everyone");
    expect(ics).toContain("SUMMARY:[telegram] Went out");
    expect(ics).toContain("SUMMARY:Failed: [mastodon] Oops");
    expect(ics).toContain("STATUS:CANCELLED");
  });

  it("links every event back to the post and names the calendar", () => {
    expect(ics).toContain(`URL:${origin}/queue#post-p1`);
    expect(ics).toContain("X-WR-CALNAME:Acme\\, Inc — mrkd");
  });

  it("uses CRLF throughout and ends with one", () => {
    expect(ics.includes("\n") && !ics.includes("\r\n")).toBe(false);
    expect(ics.split("\r\n").length - 1).toBe(ics.split("\n").length - 1);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
});
