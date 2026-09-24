/**
 * The account's posts as an iCalendar feed.
 *
 * One VEVENT per post that has a time -- scheduled or already out -- so a
 * customer can subscribe in Google, Apple or Outlook Calendar and see their
 * publishing schedule next to everything else, without opening the app.
 *
 * Written by hand rather than pulled in as a dependency: the format is small,
 * the two things that go wrong are escaping and line folding, and both are
 * pinned by tests here.
 */

export interface CalendarPost {
  id: string;
  platform: string;
  body: string;
  status: string;
  scheduled_at?: number | null;
  published_at?: number | null;
}

/** RFC 5545 text escaping: backslash, semicolon, comma, newline. */
export function icsEscape(s: string) {
  return String(s ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    // Any line break, a lone CR included: an app that ends a line on a bare CR
    // would otherwise read the rest of a post body as new properties.
    .replace(/\r\n|\r|\n/g, "\\n");
}

/**
 * Fold a content line at 75 octets, continuation lines led by a space.
 *
 * Measured in bytes, not characters: Arabic and emoji are two to four bytes
 * each, and a fold at 75 characters would produce lines a strict parser
 * rejects. A multi-byte character is never split.
 */
export function icsFold(line: string) {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  let curBytes = 0;
  let limit = 75;
  for (const ch of line) {
    const n = enc.encode(ch).byteLength;
    if (curBytes + n > limit) {
      out.push(cur);
      cur = " ";
      curBytes = 1;
      limit = 75;
    }
    cur += ch;
    curBytes += n;
  }
  out.push(cur);
  return out.join("\r\n");
}

function stamp(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

const TITLE_MAX = 60;

function summaryFor(p: CalendarPost) {
  const prefix = p.status === "published" ? "" : p.status === "failed" ? "Failed: " : "Scheduled: ";
  const snippet = String(p.body ?? "").replace(/\s+/g, " ").trim().slice(0, TITLE_MAX);
  return `${prefix}[${p.platform}] ${snippet}`;
}

/**
 * Build the feed. `origin` is where the post links back to; `now` is the
 * DTSTAMP, injectable so the output is deterministic under test.
 */
export function buildCalendar(posts: CalendarPost[], opts: { name: string; origin: string; now?: number }) {
  const now = opts.now ?? Date.now();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PUSH Holding//mrkd//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${icsEscape(opts.name)} — mrkd`,
  ];
  for (const p of posts) {
    const when = p.published_at ?? p.scheduled_at;
    if (when == null) continue;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${p.id}@mrkd.pushholding.com`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(when)}`,
      // A post is a moment, but calendar apps draw a zero-length event as
      // nothing. Half an hour is a visible block that does not pretend to be
      // a meeting.
      "DURATION:PT30M",
      `SUMMARY:${icsEscape(summaryFor(p))}`,
      `DESCRIPTION:${icsEscape(`${p.body}\n\nStatus: ${p.status}\n${opts.origin}/queue#post-${p.id}`)}`,
      `URL:${opts.origin}/queue#post-${p.id}`,
      `CATEGORIES:${icsEscape(p.platform)}`,
      `STATUS:${p.status === "failed" ? "CANCELLED" : "CONFIRMED"}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(icsFold).join("\r\n") + "\r\n";
}
