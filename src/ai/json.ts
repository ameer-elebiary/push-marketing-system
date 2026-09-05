/**
 * Pulling structured data out of model output.
 *
 * A model asked for JSON will still wrap it in prose, a ```json fence, or an
 * apology. These scan for the first balanced literal and ignore everything
 * around it, so a chatty response parses instead of throwing.
 *
 * `extractJsonObject` lived as six byte-identical private copies -- one each in
 * brain/importer, research/{competitor,market,personas,benchmark} and
 * strategy/plan. They had not drifted yet, which was luck: six copies of a
 * hand-written parser is six places for a fix to be applied five times.
 */

/** Scan for the first balanced open/close pair, skipping string contents. */
function firstBalancedRange(text: string, open: string, close: string): string | null {
  if (typeof text !== "string") return null;
  const start = text.indexOf(open);
  if (start === -1) return null;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    // A brace or bracket inside a string value must not close the literal.
    if (inStr) continue;
    if (ch === open) depth++;
    else if (ch === close) {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

/**
 * The first balanced `{...}` in `text`, parsed. Null if there is none or it
 * does not parse.
 */
export function extractJsonObject(text: string): any {
  const slice = firstBalancedRange(text, "{", "}");
  if (slice === null) return null;
  try {
    return JSON.parse(slice);
  } catch {
    return null;
  }
}

/**
 * The first balanced `[...]` in `text`, when it parses to a non-empty array of
 * strings -- the shape the post generators ask for. Null otherwise.
 *
 * Deliberately all-or-nothing: a mixed array means the model ignored the
 * instruction, and salvaging the string members would hand back a batch of
 * posts silently shorter than the one that was asked for.
 */
export function firstBalancedJsonArray(text: string): string[] | null {
  const slice = firstBalancedRange(text, "[", "]");
  if (slice === null) return null;
  try {
    const a = JSON.parse(slice);
    if (Array.isArray(a) && a.length > 0 && a.every((x) => typeof x === "string")) return a;
  } catch {
    // fall through
  }
  return null;
}
