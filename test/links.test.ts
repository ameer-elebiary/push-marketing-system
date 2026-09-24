import { describe, it, expect } from "vitest";
import { checkLinks, isProbeable } from "../src/publish/links";
import { findLinks } from "../src/publish/utm";

const res = (status: number) => ({ ok: status >= 200 && status < 300, status }) as any;

describe("findLinks", () => {
  it("finds links and drops the sentence's own punctuation", () => {
    expect(findLinks("See https://acme.com/sale. Also https://b.co, twice https://b.co!"))
      .toEqual(["https://acme.com/sale", "https://b.co"]);
  });
  it("finds nothing in plain text", () => {
    expect(findLinks("no links here")).toEqual([]);
  });
});

describe("checkLinks", () => {
  it("says nothing about a link that resolves", async () => {
    expect(await checkLinks(["https://ok.example"], (async () => res(200)) as any)).toEqual([]);
  });

  it("names the status of a link that does not", async () => {
    // The typo case. A 404 is what the brand says that day.
    expect(await checkLinks(["https://acme.com/sael"], (async () => res(404)) as any))
      .toEqual(["https://acme.com/sael returned 404"]);
  });

  it("falls back to GET when the server refuses HEAD", async () => {
    const methods: string[] = [];
    const out = await checkLinks(["https://nohead.example"], (async (_u, init) => {
      methods.push(init.method);
      return init.method === "HEAD" ? res(405) : res(200);
    }) as any);
    expect(methods).toEqual(["HEAD", "GET"]);
    expect(out).toEqual([]);
  });

  it("treats a network failure as unreachable, not as a crash", async () => {
    expect(await checkLinks(["https://down.example"], (async () => { throw new Error("ECONNRESET"); }) as any))
      .toEqual(["https://down.example could not be reached"]);
  });

  it("checks at most five, so a link-heavy post cannot stall scheduling", async () => {
    let n = 0;
    await checkLinks(Array.from({ length: 9 }, (_, i) => `https://x${i}.example`), (async () => { n++; return res(200); }) as any);
    expect(n).toBe(5);
  });
});

describe("isProbeable", () => {
  it("allows ordinary public links", () => {
    for (const u of ["https://acme.com/sale", "http://sub.example.co.uk/x?y=1", "https://acme.com:443/"]) {
      expect(isProbeable(u), u).toBe(true);
    }
  });

  it("refuses anything that points inside", () => {
    // The scheduler fetches whatever the body links to. None of these may be
    // reachable through it, and none may have their status reported back.
    for (const u of [
      "http://169.254.169.254/latest/meta-data/",
      "http://10.0.0.5/",
      "http://[::1]/",
      "http://localhost/",
      "http://db.internal/",
      "http://intranet/",
      "https://acme.com:8443/",
      "http://user:pw@acme.com/",
      "ftp://acme.com/",
    ]) {
      expect(isProbeable(u), u).toBe(false);
    }
  });

  it("checkLinks never fetches an unprobeable link", async () => {
    let fetched = 0;
    const out = await checkLinks(["http://169.254.169.254/"], (async () => { fetched++; return res(200); }) as any);
    expect(fetched).toBe(0);
    expect(out).toEqual([]);
  });
});

describe("redirects", () => {
  const redirect = (to: string) => ({ ok: false, status: 302, headers: new Headers({ location: to }) }) as any;

  it("does not follow a public link that redirects to an internal address", async () => {
    const seen: string[] = [];
    const out = await checkLinks(["https://public.example/r"], (async (u: string) => {
      seen.push(u);
      return u === "https://public.example/r" ? redirect("http://169.254.169.254/latest/") : res(200);
    }) as any);
    expect(seen).toEqual(["https://public.example/r"]);
    expect(out).toEqual([]);
  });

  it("follows a public redirect chain and reports where it ends up", async () => {
    const out = await checkLinks(["https://a.example/"], (async (u: string) =>
      u === "https://a.example/" ? redirect("https://b.example/gone") : res(404)) as any);
    expect(out).toEqual(["https://a.example/ returned 404"]);
  });

  it("treats a trailing-dot host as the host it is", () => {
    expect(isProbeable("http://localhost./")).toBe(false);
    expect(isProbeable("http://metadata.google.internal./")).toBe(false);
  });
});
