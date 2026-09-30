import { describe, it, expect } from "vitest";
import { unsubscribeHeaders, unsubscribeToken, unsubscribeUrl, verifyUnsubscribeToken } from "../src/notify/unsubscribe";
import { setNotifyPrefs, getNotifyPrefs } from "../src/db/notifications";

// The link in a digest email has no session behind it. Its whole security is
// the signature, so that is what these pin.
const KEY = "a-real-deployment-has-32-bytes-here";

describe("unsubscribe token", () => {
  it("round-trips through verify", async () => {
    const t = await unsubscribeToken(KEY, "weekly", "acct-1", "user-9");
    expect(await verifyUnsubscribeToken(KEY, t!)).toEqual({ kind: "weekly", accountId: "acct-1", userId: "user-9" });
  });

  it("rejects a token whose ids were edited", async () => {
    // Swapping the user id in a leaked link must not turn off someone else's digest.
    const t = await unsubscribeToken(KEY, "weekly", "acct-1", "user-9");
    const forged = t!.replace("user-9", "user-2");
    expect(await verifyUnsubscribeToken(KEY, forged)).toBeNull();
  });

  it("rejects a token signed with a different key", async () => {
    const t = await unsubscribeToken("other-key", "approval", "a", "u");
    expect(await verifyUnsubscribeToken(KEY, t!)).toBeNull();
  });

  it("rejects an unknown kind and malformed shapes", async () => {
    for (const bad of ["", "weekly.a", "weekly.a.u", "x.y.z.w.v", "nope.a.u.sig"]) {
      expect(await verifyUnsubscribeToken(KEY, bad), bad).toBeNull();
    }
  });

  it("produces no link without a key rather than an unsigned one", async () => {
    expect(await unsubscribeToken(undefined, "weekly", "a", "u")).toBeNull();
    expect(await unsubscribeUrl("https://x", undefined, "weekly", "a", "u")).toBeNull();
    expect(unsubscribeHeaders(null)).toBeUndefined();
  });

  it("puts the link in the RFC 8058 headers", async () => {
    const url = await unsubscribeUrl("https://mrkd.pushholding.com", KEY, "weekly", "a", "u");
    expect(url).toMatch(/^https:\/\/mrkd\.pushholding\.com\/unsubscribe\/weekly\.a\.u\./);
    const h = unsubscribeHeaders(url)!;
    expect(h["List-Unsubscribe"]).toBe(`<${url}>`);
    expect(h["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  });
});

// A fake D1 holding one notify_prefs row.
function fakeDb(row: any = null) {
  const writes: any[] = [];
  return {
    writes,
    prepare(sql: string) {
      return {
        bind(...args: any[]) {
          return {
            async first() { return sql.startsWith("SELECT") ? row : null; },
            async run() {
              // [acct, user, a, w, r, d, now, a, w, r, d]: null means "leave that column alone".
              writes.push({ sql, args });
              row = {
                approval_digest: args[2] ?? row?.approval_digest ?? 1,
                weekly_digest: args[3] ?? row?.weekly_digest ?? 1,
                post_reminders: args[4] ?? row?.post_reminders ?? 1,
                decision_emails: args[5] ?? row?.decision_emails ?? 1,
              };
              return { meta: { changes: 1 } };
            },
          };
        },
      };
    },
  } as any;
}

describe("notify prefs", () => {
  it("defaults both digests on when there is no row", async () => {
    expect(await getNotifyPrefs(fakeDb(), "a", "u")).toEqual({ approval_digest: true, weekly_digest: true, post_reminders: true, decision_emails: true });
  });

  it("turning off one digest leaves the other alone", async () => {
    // The unsubscribe link names one digest. It must not silently kill both.
    const db = fakeDb();
    const next = await setNotifyPrefs(db, "a", "u", { weekly_digest: false });
    expect(next).toEqual({ approval_digest: true, weekly_digest: false, post_reminders: true, decision_emails: true });
    // Only the named column is sent; the other goes as NULL, which COALESCE
    // keeps as whatever the row already holds.
    expect(db.writes[0].args.slice(2, 6)).toEqual([null, 0, null, null]);
  });

  it("two changes to different digests both stick, in either order", async () => {
    // The race this write shape exists to stop: an unsubscribe link and a
    // Settings toggle landing together used to undo each other.
    const db = fakeDb({ approval_digest: 1, weekly_digest: 1 });
    await setNotifyPrefs(db, "a", "u", { weekly_digest: false });
    const after = await setNotifyPrefs(db, "a", "u", { approval_digest: false });
    expect(after).toEqual({ approval_digest: false, weekly_digest: false, post_reminders: true, decision_emails: true });
  });
});
