import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
// @ts-ignore -- plain .mjs build script
import { buildHelpModule } from "../tools/gen-help.mjs";
import { renderMarkdown, safeHref, firstParagraph } from "../src/help/markdown";
import { HELP_DOCS } from "../src/help/content";
import app from "../src/index";

const get = (path: string): Promise<Response> => (app as any).fetch(new Request(`https://app.test${path}`), { APP_ORIGIN: "https://app.test" }, { waitUntil() {}, passThroughOnException() {} });

describe("help content module", () => {
  it("is up to date with docs/help (run: node tools/gen-help.mjs)", () => {
    expect(readFileSync(new URL("../src/help/content.ts", import.meta.url), "utf8")).toBe(buildHelpModule());
  });
  it("has the index and every article", () => {
    expect(HELP_DOCS[0].slug).toBe("index");
    expect(HELP_DOCS.length).toBe(17);
  });
});

describe("renderMarkdown", () => {
  it("renders what the help files use", () => {
    const html = renderMarkdown([
      "## Which occasions",
      "Some **bold**, *italic* and `code` with a [link](channels.md#reminders).",
      "",
      "1. one",
      "2. two",
      "",
      "- a",
      "- b",
      "",
      "| A | B |",
      "|---|---|",
      "| x | **y** |",
      "",
      "> quoted",
    ].join("\n"));
    expect(html).toContain('<h2 id="which-occasions">Which occasions</h2>');
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<code>code</code>");
    expect(html).toContain('<a href="/help/channels#reminders">link</a>');
    expect(html).toContain("<ol><li>one</li><li>two</li></ol>");
    expect(html).toContain("<ul><li>a</li><li>b</li></ul>");
    expect(html).toContain("<th>A</th>");
    expect(html).toContain("<td><strong>y</strong></td>");
    expect(html).toContain("<blockquote><p>quoted</p></blockquote>");
  });

  it("escapes everything and passes no raw HTML or unsafe links", () => {
    const html = renderMarkdown([
      "<script>alert(1)</script>",
      '[a](javascript:alert(1)) [b](JaVaScRiPt:alert(1)) [c](java\tscript:x) [d](data:text/html,x) [e](//evil.example) [f](/\\evil.example)',
      '[g](/ok"onmouseover="alert(1)) `<img src=x onerror=alert(1)>` **<b>x</b>**',
      "| <i>h</i> |",
      "|---|",
      '| "><svg onload=alert(1)> |',
    ].join("\n"));
    expect(html).not.toMatch(/<script|<img|<svg|<i>|<b>|javascript:|data:|evil\.example"/i);
    // No real tag carries an event handler; " onerror=" may only appear as escaped text.
    expect(html).not.toMatch(/<[a-z][^>]*\son\w+=/i);
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain('<a href="/ok&quot;onmouseover=&quot;alert(1">g</a>');
  });

  it("allows only http(s), mailto and relative links", () => {
    expect(safeHref("https://example.com")).toBe("https://example.com");
    expect(safeHref("mailto:a@b.c")).toBe("mailto:a@b.c");
    expect(safeHref("/settings")).toBe("/settings");
    expect(safeHref("./occasions.md")).toBe("/help/occasions");
    expect(safeHref("index.md")).toBe("/help");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("vbscript:x")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
  });

  it("gives every help file a description", () => {
    for (const d of HELP_DOCS) expect(firstParagraph(d.body).length).toBeGreaterThan(10);
  });
});

describe("help routes", () => {
  it("serve the index and each article, and 404 the rest", async () => {
    const idx = await get("/help");
    expect(idx.status).toBe(200);
    expect(await idx.text()).toContain('href="/help/occasions"');
    const page = await get("/help/occasions");
    expect(page.status).toBe(200);
    const html = await page.text();
    expect(html).toContain("<title>Plan for Ramadan, Eid and other occasions");
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("Back to all help");
    expect((await get("/help/nope")).status).toBe(404);
    expect((await get("/help/index")).status).toBe(404);
  });
  it("serve the brand kit, reels, carousels and Ask mrkd articles", async () => {
    const want: Array<[string, string]> = [
      ["brand-kit", "Brand kit and branded images"], ["reels", "Make a reel"],
      ["carousels", "Carousels and LinkedIn PDFs"], ["ask-mrkd", "Ask mrkd"],
    ];
    const idx = await (await get("/help")).text();
    for (const [slug, title] of want) {
      const r = await get(`/help/${slug}`);
      expect(r.status, slug).toBe(200);
      expect(await r.text()).toContain(`<title>${title}`);
      expect(idx).toContain(`href="/help/${slug}"`);
    }
  });
  it("say the limits plainly", () => {
    const body = (slug: string) => HELP_DOCS.find((d) => d.slug === slug)!.body;
    expect(body("reels")).toContain("Voice-over is English only for now");
    expect(body("carousels")).toContain("channels you post yourself");
    expect(body("ask-mrkd")).toContain("cannot publish");
    expect(body("arabic-content")).toMatch(/Ask mrkd/);
    expect(body("arabic-content")).toMatch(/another script/);
  });
  it("are in the sitemap", async () => {
    const xml = await (await get("/sitemap.xml")).text();
    expect(xml).toContain("https://app.test/help</loc>");
    expect(xml).toContain("https://app.test/help/connect-linkedin</loc>");
  });
  it("leave no help link pointing at a missing article", () => {
    const slugs = new Set(HELP_DOCS.map((d) => d.slug));
    for (const d of HELP_DOCS) for (const m of renderMarkdown(d.body).matchAll(/href="\/help\/([a-z0-9-]+)/g)) expect(slugs.has(m[1])).toBe(true);
    const ui = readFileSync(new URL("../src/ui/pages.tsx", import.meta.url), "utf8");
    for (const m of ui.matchAll(/href="\/help\/([a-z0-9-]+)"/g)) expect(slugs.has(m[1])).toBe(true);
  });
});
