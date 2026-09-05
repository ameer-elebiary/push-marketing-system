import { describe, it, expect } from "vitest";
import { applyUtm, campaignSlug, tagUrl, utmOverhead } from "../src/publish/utm";

const opts = { platform: "bluesky", campaign: "Summer Sale 2026", medium: "social" };

describe("campaignSlug", () => {
  it("makes a stable, groupable value", () => {
    // Analytics tools group on the exact string, so one campaign splitting into
    // several rows because of casing or punctuation is the failure to avoid.
    expect(campaignSlug("Summer Sale 2026")).toBe("summer-sale-2026");
    expect(campaignSlug("  Ramadan  Offer!  ")).toBe("ramadan-offer");
    expect(campaignSlug("Café — 20% off")).toBe("caf-20-off");
  });

  it("returns null when there is nothing usable", () => {
    for (const bad of ["", "   ", "!!!", null, undefined]) {
      expect(campaignSlug(bad as never), String(bad)).toBeNull();
    }
  });

  it("caps length without leaving a trailing dash", () => {
    const slug = campaignSlug("word ".repeat(40))!;
    expect(slug.length).toBeLessThanOrEqual(60);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("tagUrl", () => {
  it("appends the three tags", () => {
    const url = new URL(tagUrl("https://acme.com/sale", opts));
    expect(url.searchParams.get("utm_source")).toBe("bluesky");
    expect(url.searchParams.get("utm_medium")).toBe("social");
    expect(url.searchParams.get("utm_campaign")).toBe("summer-sale-2026");
  });

  it("keeps an existing query string and fragment", () => {
    const out = tagUrl("https://acme.com/sale?ref=news#details", opts);
    const url = new URL(out);
    expect(url.searchParams.get("ref")).toBe("news");
    expect(url.hash).toBe("#details");
    expect(url.searchParams.get("utm_source")).toBe("bluesky");
  });

  it("never overwrites a tag the author set by hand", () => {
    // Someone who wrote their own utm_source meant it.
    const out = tagUrl("https://acme.com?utm_source=newsletter", opts);
    expect(new URL(out).searchParams.get("utm_source")).toBe("newsletter");
    expect(new URL(out).searchParams.get("utm_medium")).toBe("social");
  });

  it("omits utm_campaign when the post belongs to no campaign", () => {
    const out = tagUrl("https://acme.com", { platform: "discord", campaign: null });
    expect(out).not.toContain("utm_campaign");
    expect(out).toContain("utm_source=discord");
  });

  it("leaves anything that is not an http(s) URL alone", () => {
    for (const raw of ["mailto:hi@acme.com", "tel:+201234", "ftp://acme.com/x", "not a url"]) {
      expect(tagUrl(raw, opts), raw).toBe(raw);
    }
  });
});

describe("applyUtm", () => {
  it("tags every link in the body and leaves the prose alone", () => {
    const out = applyUtm("Sale now on https://acme.com/a and https://acme.com/b — go", opts);
    expect(out.startsWith("Sale now on ")).toBe(true);
    expect(out).toContain("— go");
    expect(out.match(/utm_source=bluesky/g)).toHaveLength(2);
  });

  it("does not swallow the sentence's punctuation into the link", () => {
    // "Read it at https://acme.com/sale." -- the full stop is the writer's.
    const out = applyUtm("Read it at https://acme.com/sale.", opts);
    expect(out.endsWith(".")).toBe(true);
    expect(new URL(out.split(" ").pop()!.slice(0, -1)).pathname).toBe("/sale");
  });

  it("returns the body byte-identical when there are no links", () => {
    const body = "No links here, just copy.";
    expect(applyUtm(body, opts)).toBe(body);
  });

  it("returns the body untouched when tagging is off", () => {
    const body = "Visit https://acme.com/sale";
    expect(applyUtm(body, { ...opts, enabled: false })).toBe(body);
  });

  it("does nothing without a platform to attribute to", () => {
    const body = "Visit https://acme.com";
    expect(applyUtm(body, { platform: "" })).toBe(body);
  });

  it("handles an empty or missing body", () => {
    expect(applyUtm("", opts)).toBe("");
    expect(applyUtm(null as never, opts)).toBe("");
  });
});

describe("utmOverhead", () => {
  it("reports how much longer tagging makes the post", () => {
    // This is why the composer needs it: a Bluesky post at 290 characters can
    // be pushed past 300 by tagging, and the connector would then refuse it.
    const body = "Sale https://acme.com";
    const added = utmOverhead(body, opts);
    expect(added).toBeGreaterThan(0);
    expect(applyUtm(body, opts)).toHaveLength(body.length + added);
  });

  it("is zero when there is nothing to tag", () => {
    expect(utmOverhead("no links", opts)).toBe(0);
    expect(utmOverhead("https://acme.com", { ...opts, enabled: false })).toBe(0);
  });
});
