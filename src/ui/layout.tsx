import { createContext, useContext } from "hono/jsx";
import { raw } from "hono/html";
import { DESIGN_CSS, ShardSprite, UI_JS } from "./design";
import { APP_ORIGIN, PRODUCT_NAME } from "../brand/identity";

/**
 * The account the session was in when this page was rendered. Written into the
 * page so the tab knows which account it is showing from its very first
 * request (UI_JS sends it as X-Account-Id), instead of learning it from a
 * later /api/account read that another tab's switch could already have changed.
 */
export var PageAccount = createContext<string | null>(null);
// The account's reporting currency, so money renders right on the first paint.
export var PageCurrency = createContext<string | null>(null);

type LayoutProps = { title?: any; description?: any; wide?: any; chrome?: any; children?: any; canonical?: string; jsonLd?: object; noindex?: boolean;
  /** BCP 47 tag; any "ar" tag also turns the page right-to-left. */
  lang?: string;
  /** The same page in other languages: <link rel="alternate" hreflang>. */
  alternates?: Array<{ hreflang: string; href: string }> };

// src/ui/layout.tsx
// Versioned: /og.png is cached as immutable, so a new image needs a new URL.
var OG_IMAGE = `${APP_ORIGIN}/og.png?v=2`;
export var Layout = ({ title, description, wide, chrome, children, canonical, jsonLd, noindex, lang = "en", alternates }: LayoutProps) => {
  const rtl = lang.startsWith("ar");
  const accountId = useContext(PageAccount);
  const currency = useContext(PageCurrency);
  return (<>
  {/* Without a doctype every page rendered in quirks mode. */}
  {raw("<!doctype html>")}
  {/* Light everywhere: white and graphite with one cobalt, the approved direction
  // (see DESIGN.md). Pinned so a reader's OS dark preference does not flip the app
  // into a theme that has not been designed yet. */}
  <html lang={lang} dir={rtl ? "rtl" : undefined} data-theme="light">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light" />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
      <link rel="apple-touch-icon" href="/icon-180.png" />
      <meta name="theme-color" content="#F4F5F7" />
      <link rel="preload" href="/fonts/onest.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
      <title>{title}</title>
      {/* A page reached by a secret link: never indexed, and the link never leaves in a Referer to another site. */}
      {noindex ? <><meta name="robots" content="noindex, nofollow" /><meta name="referrer" content="same-origin" /></> : null}
      {canonical ? <link rel="canonical" href={APP_ORIGIN + canonical} /> : null}
      {alternates?.map((a) => <link rel="alternate" hreflang={a.hreflang} href={APP_ORIGIN + a.href} />)}
      {/* Structured data for search engines. "<" is escaped so the JSON cannot close the script. */}
      {jsonLd ? raw(`<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`) : null}
      {description && <>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={PRODUCT_NAME} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={OG_IMAGE} />
      </>}
      {accountId ? <meta name="pm-account" content={accountId} /> : null}
      {currency ? <meta name="pm-currency" content={currency} /> : null}
      <style dangerouslySetInnerHTML={{ __html: DESIGN_CSS }} />
      <script dangerouslySetInnerHTML={{ __html: UI_JS }} />
    </head>
    <body class={wide ? "wide" : chrome ? "app" : void 0}>
      <ShardSprite />
      <a class="sr-only sr-only-focusable pm-skip" href="#main">{rtl ? "انتقل إلى المحتوى" : "Skip to content"}</a>
      {chrome}
      <main id="main" class={wide ? "pm-main" : "pm-main pm-wrap"}>{children}</main>
    </body>
  </html>
  </>);
};
