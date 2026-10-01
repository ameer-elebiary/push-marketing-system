import { describe, it, expect, vi, afterEach } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { UI_JS } from "../src/ui/design";

// A tiny DOM: enough for UI_JS to boot and for pmToast to build its box.
// innerHTML throws, so a toast that ever parsed its message as HTML fails here.
function fakeDom() {
  const listeners: Record<string, Function[]> = {};
  const make = (tag: string): any => {
    const e: any = {
      tagName: tag.toUpperCase(), children: [] as any[], attrs: {} as Record<string, string>, on: {} as Record<string, Function[]>,
      id: "", className: "", textContent: "", type: "", parentNode: null,
      setAttribute(k: string, v: string) { this.attrs[k] = String(v); },
      getAttribute(k: string) { return this.attrs[k] ?? null; },
      appendChild(c: any) { c.parentNode = this; this.children.push(c); return c; },
      removeChild(c: any) { this.children.splice(this.children.indexOf(c), 1); c.parentNode = null; return c; },
      get firstChild() { return this.children[0]; },
      addEventListener(t: string, f: Function) { (this.on[t] ||= []).push(f); },
    };
    Object.defineProperty(e, "innerHTML", { get: () => "", set: () => { throw new Error("innerHTML used"); } });
    return e;
  };
  const body = make("body");
  const find = (n: any, id: string): any => (n.id === id ? n : n.children.map((c: any) => find(c, id)).find(Boolean) ?? null);
  const document: any = {
    body,
    createElement: make,
    getElementById: (id: string) => find(body, id),
    querySelector: () => null,
    addEventListener: (t: string, f: Function) => { (listeners[t] ||= []).push(f); },
  };
  return { document, body, fire: (t: string) => (listeners[t] || []).forEach((f) => f({})) };
}

function boot(realFetch: (url: string, init?: any) => Promise<Response> = async () => new Response("{}")) {
  const dom = fakeDom();
  const window: any = { fetch: realFetch, addEventListener() {} };
  const location = { href: "https://app.test/app", origin: "https://app.test" };
  const api = new Function("window", "document", "location", "fetch", UI_JS + "\nreturn { pmToast: pmToast };")(window, dom.document, location, window.fetch);
  return { ...dom, window, pmToast: api.pmToast as (m: unknown, k?: string) => void };
}

afterEach(() => { vi.useRealTimers(); });

describe("no native alert()", () => {
  it("is left anywhere in src/ui", () => {
    const left: string[] = [];
    for (const f of readdirSync(new URL("../src/ui/", import.meta.url))) {
      if (!/\.tsx?$/.test(f)) continue;
      readFileSync(new URL(`../src/ui/${f}`, import.meta.url), "utf8").split("\n").forEach((line, i) => {
        if (/(^|[^A-Za-z0-9_.$])alert\(/.test(line)) left.push(`${f}:${i + 1}`);
      });
    }
    expect(left).toEqual([]);
  });
});

describe("pmToast", () => {
  it("puts the message in as text, in a polite live region; errors are role=alert", () => {
    vi.useFakeTimers();
    const { pmToast, document } = boot();
    pmToast('<img src=x onerror="boom()">');
    const box = document.getElementById("pmToasts");
    expect(box.attrs["aria-live"]).toBe("polite");
    const t = box.children[0];
    expect(t.attrs.role).toBe("alert");
    expect(t.children[0].textContent).toBe('<img src=x onerror="boom()">');
    pmToast("Saved", "ok");
    expect(box.children[1].attrs.role).toBe("status");
    pmToast("error");
    expect(box.children[2].children[0].textContent).toBe("Something went wrong. Try again in a moment.");
  });

  it("hides itself after about 5 seconds, and the x closes it", () => {
    vi.useFakeTimers();
    const { pmToast, document } = boot();
    pmToast("Could not save");
    const box = document.getElementById("pmToasts");
    expect(box.children[0].children[0].textContent).toBe("Could not save. Try again in a moment.");
    vi.advanceTimersByTime(4000);
    expect(box.children.length).toBe(1);
    vi.advanceTimersByTime(2500);
    expect(box.children.length).toBe(0);
    pmToast("Again");
    const x = box.children[0].children[1];
    expect(x.attrs["aria-label"]).toBe("Dismiss");
    x.on.click[0]();
    expect(box.children.length).toBe(0);
  });

  it("uses textContent in its source, never innerHTML", () => {
    const src = /function pmToast\([\s\S]*?\n}\n/.exec(UI_JS)![0];
    expect(src).toContain("textContent=text");
    expect(src).not.toContain("innerHTML");
  });
});

describe("page-load reads", () => {
  it("share one request per URL until the person acts or anything writes", async () => {
    const calls: string[] = [];
    const { window, fire } = boot(async (url, init) => { calls.push(`${init?.method || "GET"} ${url}`); return new Response(JSON.stringify({ n: calls.length })); });
    const [a, b] = await Promise.all([window.fetch("/api/brand"), window.fetch("/api/brand")]);
    const c = await window.fetch("/api/brand");
    expect([(await a.json()).n, (await b.json()).n, (await c.json()).n]).toEqual([1, 1, 1]);
    await window.fetch("/api/account");
    expect(calls).toEqual(["GET /api/brand", "GET /api/account"]);
    fire("pointerdown");
    await window.fetch("/api/brand");
    expect(calls.at(-1)).toBe("GET /api/brand");
    expect(calls.length).toBe(3);
  });

  it("stop sharing once anything writes", async () => {
    const calls: string[] = [];
    const { window } = boot(async (url, init) => { calls.push(`${init?.method || "GET"} ${url}`); return new Response("{}"); });
    await window.fetch("/api/studio/queue");
    await window.fetch("/api/studio/posts", { method: "POST", body: "{}" });
    await window.fetch("/api/studio/queue");
    expect(calls).toEqual(["GET /api/studio/queue", "POST /api/studio/posts", "GET /api/studio/queue"]);
  });
});
