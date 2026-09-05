import { describe, it, expect } from "vitest";
import { captureError } from "../src/observability/capture";

// Everything captureError writes goes two places: error_log, and whatever
// ERROR_WEBHOOK_URL points at. The second is a third party, so the bar is that
// no field may carry a credential.

function fakeEnv(webhook?: string) {
  const rows: any[] = [];
  const DB: any = {
    prepare(sql: string) {
      const stmt: any = {
        _args: [] as any[],
        bind(...args: any[]) { stmt._args = args; return stmt; },
        async run() {
          if (sql.startsWith("INSERT INTO error_log")) {
            const [, source, message, stack, accountId, severity] = stmt._args;
            rows.push({ source, message, stack, accountId, severity });
          }
          return { success: true };
        },
      };
      return stmt;
    },
  };
  return { rows, env: { DB, ERROR_WEBHOOK_URL: webhook } as never };
}

const SHARE_TOKEN = "a3f2b91c4d5e6f708192a3b4c5d6e7f8";   // crypto.randomUUID() minus its dashes

describe("captureError", () => {
  it("records source, message and severity", async () => {
    const { rows, env } = fakeEnv();
    await captureError(env, { source: "fetch GET /app" }, new Error("boom"));
    expect(rows).toHaveLength(1);
    expect(rows[0].source).toBe("fetch GET /app");
    expect(rows[0].message).toBe("boom");
    expect(rows[0].severity).toBe("error");
  });

  it("keeps a share token out of the stored source", async () => {
    // /r/<share_token> puts a bearer credential in the path, and the path is
    // what `source` is built from.
    const { rows, env } = fakeEnv();
    await captureError(env, { source: `fetch GET /r/${SHARE_TOKEN}` }, new Error("boom"));
    expect(rows[0].source).not.toContain(SHARE_TOKEN);
    expect(rows[0].source).toContain("/r/");
  });

  it("keeps a dashboard token out of the stored source", async () => {
    const { rows, env } = fakeEnv();
    await captureError(env, { source: `fetch GET /d/${SHARE_TOKEN}` }, new Error("boom"));
    expect(rows[0].source).not.toContain(SHARE_TOKEN);
  });

  it("keeps a token out of what goes to the external webhook", async () => {
    // This is the one that actually leaves the system.
    let posted = "";
    const { env } = fakeEnv("https://hooks.example.com/errors");
    await captureError(
      env,
      { source: `fetch GET /r/${SHARE_TOKEN}` },
      new Error("boom"),
      (async (_url: string, init: any) => { posted = init.body; return { ok: true } as any; }) as never,
    );
    expect(posted).not.toContain(SHARE_TOKEN);
  });

  it("scrubs the message and the stack as well", async () => {
    const { rows, env } = fakeEnv();
    const err = new Error("calling https://api.telegram.org/bot99:SECRETTOKENVALUE/sendMessage");
    err.stack = `Error: token=abcd1234efgh5678ijkl\n    at x (/app.js:1:1)`;
    await captureError(env, { source: "cron autoPublish" }, err);
    expect(rows[0].message).not.toContain("SECRETTOKENVALUE");
    expect(rows[0].stack ?? "").not.toContain("abcd1234efgh5678ijkl");
  });

  it("leaves an ordinary path readable", async () => {
    // Redaction that ate every path would make the log useless.
    const { rows, env } = fakeEnv();
    await captureError(env, { source: "fetch POST /api/studio/generate" }, new Error("boom"));
    expect(rows[0].source).toBe("fetch POST /api/studio/generate");
  });

  it("accepts a bare string as the source", async () => {
    const { rows, env } = fakeEnv();
    await captureError(env, "cron weeklyDigest" as never, new Error("boom"));
    expect(rows[0].source).toBe("cron weeklyDigest");
  });

  it("only honours 'critical'; anything else is an error", async () => {
    const { rows, env } = fakeEnv();
    await captureError(env, { source: "s", severity: "critical" }, new Error("x"));
    await captureError(env, { source: "s", severity: "banana" }, new Error("x"));
    expect(rows.map((r) => r.severity)).toEqual(["critical", "error"]);
  });

  it("never throws, whatever it is handed", async () => {
    // It runs inside the error handler. If it can throw, a handled error
    // becomes an unhandled one.
    const exploding: any = { prepare() { throw new Error("db gone"); } };
    await expect(
      captureError({ DB: exploding } as never, { source: "s" }, new Error("x")),
    ).resolves.toBeUndefined();

    const { env } = fakeEnv();
    for (const bad of [null, undefined, "a string", 42, {}]) {
      await expect(captureError(env, { source: "s" }, bad as never)).resolves.toBeUndefined();
    }
  });

  it("does not let a failing webhook lose the database write", async () => {
    const { rows, env } = fakeEnv("https://hooks.example.com/errors");
    await captureError(env, { source: "s" }, new Error("boom"), (async () => {
      throw new Error("webhook down");
    }) as never);
    expect(rows).toHaveLength(1);
  });
});
