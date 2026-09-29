import { getCookie } from "hono/cookie";
import { getSession } from "../db/sessions";

// src/auth/middleware.ts
//
// The account a request acts on comes from exactly one place: the session row.
// Never a URL, body, query or header. The role comes from the membership in
// that account, read in the same query (getSession), so no route ever sees a
// role from some other account the same person belongs to.
function adopt(c, session) {
  c.set("accountId", session.account_id);
  c.set("userId", session.user_id);
  c.set("role", session.role);
}
export async function requireAuth(c, next) {
  const sid = getCookie(c, "sid");
  if (!sid) return c.json({ error: "unauthorized" }, 401);
  const session = await getSession(c.env.DB, sid);
  if (!session) return c.json({ error: "unauthorized" }, 401);
  // Wrong-tab guard. A tab still showing account A, after another tab switched
  // this session to B, would otherwise create posts, invite people or delete
  // "the account" in B. The page says which account it is showing; if that is
  // not the session's, refuse rather than guess. The header never CHOOSES the
  // account -- it can only stop a request. Absent means an older page or a
  // script, which gets exactly the behaviour it always had.
  const shown = c.req.header("x-account-id");
  if (shown && shown !== session.account_id) return c.json({ error: "account_switched" }, 409);
  adopt(c, session);
  await next();
}
export async function requirePage(c, next) {
  const sid = getCookie(c, "sid");
  const session = sid ? await getSession(c.env.DB, sid) : null;
  if (!session) {
    // Back to this page after logging in. The #post-... part of a link from an
    // email never reaches the server; the browser carries it across the
    // redirect and the login page keeps it.
    const u = new URL(c.req.url);
    const here = u.pathname + u.search;
    return c.redirect(here === "/app" || here === "/" ? "/login" : `/login?next=${encodeURIComponent(here)}`, 303);
  }
  adopt(c, session);
  await next();
}
