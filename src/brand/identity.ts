/**
 * Who this product is and who built it.
 *
 * The product used to be called "PUSH Marketing System", which collided with
 * PUSH Marketing — an actual division of the group. In writing, the tool and
 * the consultancy were hard to tell apart. "Inhouse" is a product name; the
 * divisions are credited in the footer instead.
 *
 * Everything user-facing reads from here, so renaming is one line.
 */

export const PRODUCT_NAME = "Inhouse";
export const PRODUCT_TAGLINE = "Your marketing department, as software.";

/** The divisions that built it, credited in the footer. */
export const BUILT_BY = "PUSH Marketing + PUSH Design";

/** The group both divisions sit under. */
export const PARENT_NAME = "PUSH Holding";
export const PARENT_URL = "https://pushholding.com";

/** PUSH Holding's own brand colour, sampled from their logo. */
export const PARENT_ACCENT = "#7A2C39";

/** `Inhouse — <page>` for a <title>. */
export function pageTitle(page?: string) {
  return page ? `${page} — ${PRODUCT_NAME}` : PRODUCT_NAME;
}
