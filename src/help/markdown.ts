// A small Markdown renderer for docs/help, and only what those files use:
// headings, paragraphs, bold, italic, inline code, links, lists, tables and
// blockquotes. Every piece of text is escaped and there is no raw HTML
// passthrough, so a help file can never put markup or script on the page.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const headingId = (text: string) =>
  text.toLowerCase().replace(/[`*_[\]()]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * The href a Markdown link may have, or null to drop the link and keep its text.
 * Links between help files (`channels.md`, `./channels.md#x`) become /help/channels.
 */
export function safeHref(raw: string): string | null {
  const url = raw.trim();
  // Browsers strip tabs and newlines inside URLs ("java\tscript:"), and read "\" as "/".
  if (!url || /[\s\x00-\x1f\x7f\\]/.test(url)) return null;
  const doc = /^(?:\.\/)?([a-z0-9-]+)\.md(#[a-z0-9-]+)?$/i.exec(url);
  if (doc) return (doc[1] === "index" ? "/help" : `/help/${doc[1].toLowerCase()}`) + (doc[2] || "");
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url);
  if (scheme) return /^(https?|mailto)$/i.test(scheme[1]) ? url : null;
  // Relative, but not "//host", which is another site.
  return url.startsWith("//") ? null : url;
}

function emphasis(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*\s](?:[^*]*[^*\s])?)\*/g, "<em>$1</em>");
}

export function inline(s: string): string {
  let out = "";
  let last = 0;
  for (const m of s.matchAll(/`([^`]+)`|\[([^\]]+)\]\(([^)\s]*)\)/g)) {
    out += emphasis(s.slice(last, m.index));
    if (m[1] !== undefined) out += `<code>${esc(m[1])}</code>`;
    else {
      const href = safeHref(m[3]);
      out += href ? `<a href="${esc(href)}">${inline(m[2])}</a>` : inline(m[2]);
    }
    last = m.index! + m[0].length;
  }
  return out + emphasis(s.slice(last));
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
const LIST = /^\s*([-*+]|\d+[.)])\s+(.*)$/;

export function renderMarkdown(src: string): string {
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (h) {
      const n = h[1].length;
      out.push(`<h${n} id="${headingId(h[2])}">${inline(h[2])}</h${n}>`);
      i++;
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>${renderMarkdown(quote.join("\n"))}</blockquote>`);
      continue;
    }
    if (/^\s*\|/.test(line) && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1] || "") && lines[i + 1].includes("-")) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      out.push(`<div class="hp-table"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${
        rows.map((r) => `<tr>${head.map((_, k) => `<td>${inline(r[k] ?? "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    const li = LIST.exec(line);
    if (li) {
      const ordered = /\d/.test(li[1]);
      const items: string[] = [];
      while (i < lines.length) {
        const m = LIST.exec(lines[i]);
        if (m && /\d/.test(m[1]) === ordered) { items.push(m[2]); i++; }
        // An indented line carries on the item above it.
        else if (items.length && /^\s{2,}\S/.test(lines[i])) { items[items.length - 1] += " " + lines[i].trim(); i++; }
        else break;
      }
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
      continue;
    }
    // Always takes this line, so a stray "|" line cannot stall the loop.
    const para: string[] = [lines[i++].trim()];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*>|\s*\|)/.test(lines[i]) && !LIST.test(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

/** The first paragraph's plain text, for a page description. */
export function firstParagraph(src: string): string {
  const p = /<p>([\s\S]*?)<\/p>/.exec(renderMarkdown(src));
  return p ? p[1].replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") : "";
}
