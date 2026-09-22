import { DESIGN_CSS, UI_JS } from "./design";
import { APP_ORIGIN, PRODUCT_NAME } from "../brand/identity";

type LayoutProps = { title?: any; description?: any; wide?: any; chrome?: any; children?: any };

// src/ui/layout.tsx
var OG_IMAGE = `${APP_ORIGIN}/og.png`;
export var Layout = ({ title, description, wide, chrome, children }: LayoutProps) => (
  // The design system is Studio Dark: the APP is dark by default, the marketing
  // Landing/pricing (wide) are a light Keynote showcase. Pinning data-theme on <html>
  // lets each surface win over the reader's OS preference in its own direction, while
  // the tokens under :root[data-theme="…"] outrank the prefers-color-scheme block.
  <html lang="en" data-theme={wide ? "light" : "dark"}>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <meta name="color-scheme" content="light dark" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@600&display=swap" />
      <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
      <link rel="apple-touch-icon" href="/icon-180.png" />
      <meta name="theme-color" content="#0C0E12" />
      <title>{title}</title>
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
      <style dangerouslySetInnerHTML={{ __html: DESIGN_CSS }} />
      <script dangerouslySetInnerHTML={{ __html: UI_JS }} />
    </head>
    <body class={wide ? "wide" : void 0}>
      <a class="sr-only sr-only-focusable pm-skip" href="#main">Skip to content</a>
      {chrome}
      <main id="main" class={wide ? "pm-main" : "pm-main pm-wrap"}>{children}</main>
    </body>
  </html>
);
