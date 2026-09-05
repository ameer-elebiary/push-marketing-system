import { Fragment, jsxDEV } from "hono/jsx/jsx-dev-runtime";
import { DESIGN_CSS, UI_JS } from "./design";

// src/ui/layout.tsx
var APP_ORIGIN = "https://push-marketing-system.primeunityholding.workers.dev";
var OG_IMAGE = `${APP_ORIGIN}/og.png`;
export var Layout = ({ title, description, wide, chrome, children }) => (
  // The design system is Studio Dark: the APP is dark by default, the marketing
  // Landing/pricing (wide) are a light Keynote showcase. Pinning data-theme on <html>
  // lets each surface win over the reader's OS preference in its own direction, while
  // the tokens under :root[data-theme="…"] outrank the prefers-color-scheme block.
  jsxDEV("html", { lang: "en", "data-theme": wide ? "light" : "dark", children: [
    jsxDEV("head", { children: [
      jsxDEV("meta", { charset: "utf-8" }),
      jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      jsxDEV("link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }),
      jsxDEV("link", { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" }),
      jsxDEV("link", { rel: "apple-touch-icon", href: "/icon-180.png" }),
      jsxDEV("meta", { name: "theme-color", content: "#0C0E12" }),
      jsxDEV("title", { children: title }),
      description && jsxDEV(Fragment, { children: [
        jsxDEV("meta", { name: "description", content: description }),
        jsxDEV("meta", { property: "og:title", content: title }),
        jsxDEV("meta", { property: "og:description", content: description }),
        jsxDEV("meta", { property: "og:type", content: "website" }),
        jsxDEV("meta", { property: "og:site_name", content: "PUSH Marketing System" }),
        jsxDEV("meta", { property: "og:image", content: OG_IMAGE }),
        jsxDEV("meta", { property: "og:image:width", content: "1200" }),
        jsxDEV("meta", { property: "og:image:height", content: "630" }),
        jsxDEV("meta", { name: "twitter:card", content: "summary_large_image" }),
        jsxDEV("meta", { name: "twitter:title", content: title }),
        jsxDEV("meta", { name: "twitter:description", content: description }),
        jsxDEV("meta", { name: "twitter:image", content: OG_IMAGE })
      ] }),
      jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      jsxDEV("script", { dangerouslySetInnerHTML: { __html: UI_JS } })
    ] }),
    jsxDEV("body", { class: wide ? "wide" : void 0, children: [
      jsxDEV("a", { class: "sr-only sr-only-focusable pm-skip", href: "#main", children: "Skip to content" }),
      chrome,
      jsxDEV("main", { id: "main", class: wide ? "pm-main" : "pm-main pm-wrap", children })
    ] })
  ] })
);
