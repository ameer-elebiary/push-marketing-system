/**
 * RFC 4180 CSV, both directions.
 *
 * The export has always been written by hand; this is the matching reader so
 * a file that came out of one account can go into another, and a spreadsheet
 * someone built by hand imports the way they expect: quoted fields, doubled
 * quotes, newlines inside quotes, CRLF or LF.
 */

export function parseCsv(text: string, maxRows = Infinity): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = String(text ?? "").replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') { quoted = true; continue; }
    if (ch === ",") { row.push(field); field = ""; continue; }
    if (ch === "\r") continue;
    if (ch === "\n") {
      row.push(field); rows.push(row); row = []; field = "";
      // Stop once the caller has seen enough to refuse, instead of parsing a
      // million rows to find out there were too many.
      if (rows.length >= maxRows) return rows.filter((r) => !(r.length === 1 && r[0] === ""));
      continue;
    }
    field += ch;
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  // A trailing blank line is not a record.
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

/** Header row to keys; keys are lowercased and trimmed so "Body " still works. */
export function csvObjects(text: string, maxRows = Infinity): Record<string, string>[] {
  const [head, ...body] = parseCsv(text, maxRows === Infinity ? Infinity : maxRows + 1);
  if (!head) return [];
  const keys = head.map((h) => h.trim().toLowerCase());
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
}
