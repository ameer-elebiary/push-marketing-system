/**
 * Who this product is and who built it.
 *
 * The product used to be called "PUSH Marketing System", which collided with
 * PUSH Marketing — an actual division of the group. In writing, the tool and
 * the consultancy were hard to tell apart. "mrkd" is a product name (marked:
 * a post is marked, then measured); the divisions are credited in the footer.
 * Lowercase on purpose, it matches the wordmark.
 *
 * Everything user-facing reads from here, so renaming is one line.
 */

export const PRODUCT_NAME = "mrkd";
// Professional register on purpose. The earlier "fire the agency" line
// attacked the group's own agency, PUSH Marketing -- and agencies are
// customers here: multi-brand, white-label reports and client dashboards
// exist for them.
export const PRODUCT_TAGLINE = "Marketing you can measure.";

/**
 * The divisions that built it, credited in the footer.
 *
 * Digital and Design: this is a software product, not a marketing engagement.
 * PUSH Marketing is the division whose work it automates, which is a different
 * relationship and not a build credit.
 */
export const BUILT_BY = "PUSH Digital + PUSH Design";

/**
 * The PUSH Holding signature, the same line every site the group builds
 * carries in its footer. Wording is fixed; do not paraphrase it.
 */
export const CREDIT_LINE = "Designed, built & marketed by";
export const CREDIT_SERVICES = "Design \u00B7 Digital \u00B7 Marketing";

/** Where the product lives. Custom domain on the pushholding.com zone. */
export const APP_ORIGIN = "https://mrkd.pushholding.com";

/** The group both divisions sit under. */
export const PARENT_NAME = "PUSH Holding";
export const PARENT_URL = "https://pushholding.com";

/**
 * The entity that contracts with customers, named in the legal documents.
 *
 * Distinct from PARENT_NAME on purpose: the group brand and the legal person
 * are the same string today, but the legal documents must name whichever
 * entity actually signs, and that can change without the branding changing.
 */
export const LEGAL_NAME = "PUSH Holding";

/**
 * Still to be filled, and deliberately left empty rather than guessed.
 *
 * These appear in the Terms, Privacy Policy and DPA, where a wrong value is a
 * false statement about who is liable and under which law. Set them and the
 * bracketed placeholders disappear from the documents on their own.
 */
export const CONTACT_EMAIL = "";
export const REGISTERED_ADDRESS = "";
export const JURISDICTION = "";

/** PUSH Holding's own brand colour, sampled from their logo. */
export const PARENT_ACCENT = "#7A2C39";

/** `mrkd — <page>` for a <title>. */
export function pageTitle(page?: string) {
  return page ? `${page} — ${PRODUCT_NAME}` : PRODUCT_NAME;
}
