import { describe, it, expect, vi } from "vitest";
import { testWorld } from "./helpers/app";
import { createBrand } from "../src/db/brands";
import { insertDrafts } from "../src/db/posts";
import { notifyDecision } from "../src/notify/workflow";
import { verifyUnsubscribeToken } from "../src/notify/unsubscribe";
import { getNotifyPrefs, setNotifyPrefs } from "../src/db/notifications";
import * as pages from "../src/ui/pages";

vi.setConfig({ testTimeout: 30_000 });

// An approved/rejected email carries its own one-click unsubscribe, like the
// other emails, and a person who turned it off still gets the in-app note.
async function world() {
  const w = testWorld();
  const a = await w.signup("acme");
  const brand = await createBrand(w.db, a.accountId, "Acme");
  await insertDrafts(w.db, a.accountId, brand.id, "linkedin", "g", ["Hello"]);
  const post = w.db.sqlite.prepare("SELECT * FROM posts WHERE account_id = ?").get(a.accountId) as any;
  post.submitted_by = a.userId;
  const sent: any[] = [];
  const env = { ...w.env, RESEND_API_KEY: "re_test", EMAIL_FROM: "mrkd <hi@app.test>" };
  vi.stubGlobal("fetch", async (_url: string, init: any) => { sent.push(JSON.parse(init.body)); return new Response(JSON.stringify({ id: "e1" }), { status: 200 }); });
  return { w, a, post, env, sent };
}

describe("approve and reject emails", () => {
  it("name the platform properly and carry an unsubscribe link that turns off only them", async () => {
    const { w, a, post, env, sent } = await world();
    await notifyDecision(env, a.accountId, "someone-else", post, "approved", null);
    const n = w.db.sqlite.prepare("SELECT title FROM notifications WHERE account_id = ?").get(a.accountId) as any;
    expect(n.title).toBe("Your LinkedIn post was approved");
    expect(sent).toHaveLength(1);
    const html = String(sent[0].html);
    expect(html).toContain("Stop approve and reject emails");
    const token = /\/unsubscribe\/([^"]+)"/.exec(html)![1];
    expect(await verifyUnsubscribeToken(w.env.CREDENTIALS_KEY, token)).toEqual({ kind: "decisions", accountId: a.accountId, userId: a.userId });
    expect(sent[0].headers?.["List-Unsubscribe"]).toContain(token);
    vi.unstubAllGlobals();
  });

  it("stop when turned off, while the in-app notification still arrives", async () => {
    const { w, a, post, env, sent } = await world();
    await setNotifyPrefs(w.db, a.accountId, a.userId, { decision_emails: false });
    expect(await getNotifyPrefs(w.db, a.accountId, a.userId)).toMatchObject({ decision_emails: false, post_reminders: true });
    await notifyDecision(env, a.accountId, "someone-else", post, "rejected", "Too long");
    expect(sent).toHaveLength(0);
    const n = w.db.sqlite.prepare("SELECT title FROM notifications WHERE account_id = ?").get(a.accountId) as any;
    expect(n.title).toBe("Your LinkedIn post was rejected");
    vi.unstubAllGlobals();
  });

  it("have a switch in Settings and words on the unsubscribe page", async () => {
    const s = String(await (pages.Settings({}) as any));
    expect(s).toContain('id="n_decisionEmails"');
    const u = String(await (pages.UnsubscribePage({ ok: true, kind: "decisions", confirm: true }) as any));
    expect(u).toContain("approved or rejected");
  });
});
