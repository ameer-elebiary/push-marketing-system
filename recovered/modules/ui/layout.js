// src/ui/layout.tsx
var APP_ORIGIN = "https://push-marketing-system.primeunityholding.workers.dev";
var OG_IMAGE = `${APP_ORIGIN}/og.png`;
var Layout = /* @__PURE__ */ __name(({ title: title2, description, wide, chrome, children }) => (
  // The design system is Studio Dark: the APP is dark by default, the marketing
  // Landing/pricing (wide) are a light Keynote showcase. Pinning data-theme on <html>
  // lets each surface win over the reader's OS preference in its own direction, while
  // the tokens under :root[data-theme="…"] outrank the prefers-color-scheme block.
  /* @__PURE__ */ jsxDEV("html", { lang: "en", "data-theme": wide ? "light" : "dark", children: [
    /* @__PURE__ */ jsxDEV("head", { children: [
      /* @__PURE__ */ jsxDEV("meta", { charset: "utf-8" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "color-scheme", content: "light dark" }),
      /* @__PURE__ */ jsxDEV("link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }),
      /* @__PURE__ */ jsxDEV("link", { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32.png" }),
      /* @__PURE__ */ jsxDEV("link", { rel: "apple-touch-icon", href: "/icon-180.png" }),
      /* @__PURE__ */ jsxDEV("meta", { name: "theme-color", content: "#0C0E12" }),
      /* @__PURE__ */ jsxDEV("title", { children: title2 }),
      description && /* @__PURE__ */ jsxDEV(Fragment, { children: [
        /* @__PURE__ */ jsxDEV("meta", { name: "description", content: description }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:title", content: title2 }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:description", content: description }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:type", content: "website" }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:site_name", content: "PUSH Marketing System" }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:image", content: OG_IMAGE }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:image:width", content: "1200" }),
        /* @__PURE__ */ jsxDEV("meta", { property: "og:image:height", content: "630" }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:card", content: "summary_large_image" }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:title", content: title2 }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:description", content: description }),
        /* @__PURE__ */ jsxDEV("meta", { name: "twitter:image", content: OG_IMAGE })
      ] }),
      /* @__PURE__ */ jsxDEV("style", { dangerouslySetInnerHTML: { __html: DESIGN_CSS } }),
      /* @__PURE__ */ jsxDEV("script", { dangerouslySetInnerHTML: { __html: UI_JS } })
    ] }),
    /* @__PURE__ */ jsxDEV("body", { class: wide ? "wide" : void 0, children: [
      /* @__PURE__ */ jsxDEV("a", { class: "sr-only sr-only-focusable pm-skip", href: "#main", children: "Skip to content" }),
      chrome,
      /* @__PURE__ */ jsxDEV("main", { id: "main", class: wide ? "pm-main" : "pm-main pm-wrap", children })
    ] })
  ] })
), "Layout");
