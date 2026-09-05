"""Replace the product-name literal with the PRODUCT_NAME constant.

A regex cannot do this. The literal appears inside plain strings, inside
template literals, and inside JSX attribute values, and each needs a different
rewrite -- converting a quoted string that is already nested inside a template
literal produces `nested backticks` and a syntax error. So: scan the file once,
record where every string starts and ends, and rewrite by context.
"""
import re, sys, pathlib

NEEDLE = "PUSH Marketing System"
CONST = "PRODUCT_NAME"


def string_spans(txt):
    """(start, end, quote) for every string/template literal, skipping comments."""
    spans, i, n = [], 0, len(txt)
    while i < n:
        ch = txt[i]
        if ch == "/" and txt[i + 1:i + 2] == "/":
            j = txt.find("\n", i)
            i = n if j == -1 else j
        elif ch == "/" and txt[i + 1:i + 2] == "*":
            j = txt.find("*/", i + 2)
            i = n if j == -1 else j + 2
        elif ch in "\"'`":
            q, start = ch, i
            i += 1
            depth = 0
            while i < n:
                if txt[i] == "\\":
                    i += 2
                    continue
                if q == "`" and txt[i] == "$" and txt[i + 1:i + 2] == "{":
                    depth += 1
                    i += 2
                    continue
                if q == "`" and depth and txt[i] == "}":
                    depth -= 1
                    i += 1
                    continue
                if txt[i] == q and not depth:
                    break
                if q != "`" and txt[i] == "\n":
                    break
                i += 1
            spans.append((start, min(i, n - 1), q))
            i += 1
        else:
            i += 1
    return spans


def rewrite(path):
    txt = pathlib.Path(path).read_text()
    if NEEDLE not in txt:
        return 0
    spans = string_spans(txt)

    def enclosing(pos):
        for s, e, q in spans:
            if s < pos < e:
                return s, e, q
        return None

    edits = []           # (start, end, replacement) over the WHOLE file
    for m in re.finditer(re.escape(NEEDLE), txt):
        span = enclosing(m.start())
        if span is None:
            edits.append((m.start(), m.end(), "{%s}" % CONST))   # JSX text
            continue
        s, e, q = span
        if q == "`":
            edits.append((m.start(), m.end(), "${%s}" % CONST))
            continue
        # a plain quoted string: promote the whole literal to a template
        body = txt[s + 1:e].replace("`", "\\`").replace(NEEDLE, "${%s}" % CONST)
        # A JSX attribute is `foo="bar"` -- no space around the `=`. A plain
        # assignment is `var x = "bar"`, and wrapping THAT in braces makes an
        # object literal. Only .tsx files have JSX at all.
        is_attr = path.endswith(".tsx") and txt[:s].endswith("=")
        new = "`" + body + "`"
        if is_attr:
            new = "{" + new + "}"
        edits.append((s, e + 1, new))

    # de-duplicate whole-literal rewrites that cover several occurrences
    seen, kept = set(), []
    for a, b, rep in edits:
        if (a, b) in seen:
            continue
        seen.add((a, b))
        kept.append((a, b, rep))
    kept.sort()

    out, prev = [], 0
    for a, b, rep in kept:
        if a < prev:
            continue
        out.append(txt[prev:a]); out.append(rep); prev = b
    out.append(txt[prev:])
    txt = "".join(out)

    spec = "./identity" if "/brand/" in path else \
           "../" * (len(pathlib.PurePosixPath(path).parts) - 2) + "brand/identity"
    imp = f'import {{ {CONST} }} from "{spec}";'
    if imp not in txt:
        ms = list(re.finditer(r"^import .*$", txt, re.M))
        txt = (txt[:ms[-1].end() + 1] + imp + "\n" + txt[ms[-1].end() + 1:]) if ms else imp + "\n\n" + txt
    pathlib.Path(path).write_text(txt)
    return len(kept)


total = 0
for arg in sys.argv[1:]:
    n = rewrite(arg)
    if n:
        print(f"  {arg}: {n}")
        total += n
print(f"rewrote {total} sites")
