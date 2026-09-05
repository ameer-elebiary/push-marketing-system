"""Rebuild a TypeScript source tree from the deployed esbuild bundle.

The bundle flattened every module into one scope, so the job is: undo esbuild's
helpers, put the module boundaries back as real ESM imports/exports, and pick
.ts vs .tsx per file. It does NOT try to turn compiled jsxDEV() calls back into
JSX syntax -- that is a separate, riskier pass. jsxDEV is a real hono/jsx export,
so those files compile and deploy exactly as they are today.
"""
import re, pathlib, shutil, sys, collections

ROOT = pathlib.Path(sys.argv[1])
MOD  = ROOT / 'recovered/modules'
OUT  = ROOT / 'src'

DECL = re.compile(
    r'^(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)|^var\s+([A-Za-z_$][\w$]*)\s*=', re.M)

# ---------------------------------------------------------------- esbuild helpers

# A `/` is a regex literal, not division, when the previous token can only be
# followed by an operand. Without this a literal like /^https?:\/\//i reads as
# a line comment at its trailing `//i` and swallows the rest of the line.
_RE_PREV = set('(,=:[!&|?{};+-*%^~<>')
_RE_KEYWORDS = ('return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void',
                'do', 'else', 'instanceof', 'yield', 'await')

def _is_regex_start(txt: str, k: int) -> bool:
    j = k - 1
    while j >= 0 and txt[j] in ' \t\n\r':
        j -= 1
    if j < 0:
        return True
    if txt[j] in _RE_PREV:
        return True
    m = re.search(r'[A-Za-z_$][\w$]*$', txt[:j+1])
    return bool(m) and m.group(0) in _RE_KEYWORDS

def _skip_regex(txt: str, k: int) -> int:
    """Return the index just past the regex literal opening at k."""
    k += 1
    in_class = False
    while k < len(txt):
        ch = txt[k]
        if ch == '\\':
            k += 2; continue
        if ch == '[':
            in_class = True
        elif ch == ']':
            in_class = False
        elif ch == '/' and not in_class:
            k += 1
            while k < len(txt) and txt[k].isalpha():   # flags
                k += 1
            return k
        elif ch == '\n':
            return k
        k += 1
    return k



def strip_name_calls(txt: str) -> str:
    """Remove esbuild's __name(fn, "fn") instrumentation, both forms.

    Applied to a fixed point: unwrapping an outer call jumps the scanner past
    its body, so a nested `__name(` inside it is only reached on a later pass.
    """
    for _ in range(10):
        stripped = _strip_name_once(txt)
        if stripped == txt:
            return txt
        txt = stripped
    return txt


def _strip_name_once(txt: str) -> str:
    # standalone statement: __name(foo, "foo");
    txt = re.sub(r'^__name\([A-Za-z_$][\w$]*,\s*"[^"]*"\);\s*$\n?', '', txt, flags=re.M)
    # inline wrapper: __name(<expr>, "name")  ->  <expr>
    out, i = [], 0
    while True:
        j = txt.find('__name(', i)
        if j == -1:
            out.append(txt[i:]); break
        out.append(txt[i:j])
        k, depth, in_s, esc, quote = j + len('__name('), 1, False, False, ''
        mode = ''            # '', 'line', 'block' -- comments must not be scanned
        while k < len(txt) and depth:
            ch = txt[k]
            if mode == 'line':
                if ch == '\n': mode = ''
            elif mode == 'block':
                if ch == '*' and txt[k+1:k+2] == '/': mode = ''; k += 1
            elif in_s:
                if esc: esc = False
                elif ch == '\\': esc = True
                elif ch == quote: in_s = False
            elif ch == '/' and txt[k+1:k+2] == '/': mode = 'line'; k += 1
            elif ch == '/' and txt[k+1:k+2] == '*': mode = 'block'; k += 1
            elif ch == '/' and _is_regex_start(txt, k):
                k = _skip_regex(txt, k); continue
            elif ch in '"\'`':
                in_s, quote = True, ch
            elif ch == '(': depth += 1
            elif ch == ')': depth -= 1
            k += 1
        inner = txt[j + len('__name('):k - 1]
        m = re.search(r',\s*"[^"]*"\s*$', inner)
        out.append(inner[:m.start()] if m else inner)
        i = k
    txt = ''.join(out)
    txt = txt.replace('/* @__PURE__ */ ', '').replace('/* @__PURE__ */', '')
    return txt


def blank_noncode(txt: str) -> str:
    """Blank comments and string bodies, keeping length and newlines.

    Regex passes cannot do this: stripping `//` comments first decapitates the
    `https://` inside a string literal, and the now-unterminated quote makes
    every later quote pair up wrong. One left-to-right scan is the only way
    that stays correct.

    Template literals keep their `${...}` interpolations visible -- those are
    code. Blanking them loses real identifier references (`${input.platform}`)
    and, worse, hides them from the import and rename passes.
    """
    out = list(txt)
    n = len(txt)

    def blank(i, j):
        for q in range(i, j):
            if txt[q] != '\n':
                out[q] = ' '

    def scan(i, stop_at_brace=False, depth=0):
        while i < n:
            ch = txt[i]
            if stop_at_brace and ch == '}' and depth == 0:
                return i
            if stop_at_brace and ch == '{':
                depth += 1
            elif stop_at_brace and ch == '}':
                depth -= 1

            if ch == '/' and txt[i+1:i+2] == '/':
                j = txt.find('\n', i)
                j = n if j == -1 else j
                blank(i, j); i = j
            elif ch == '/' and txt[i+1:i+2] == '*':
                j = txt.find('*/', i + 2)
                j = n if j == -1 else j + 2
                blank(i, j); i = j
            elif ch == '/' and _is_regex_start(txt, i):
                j = _skip_regex(txt, i)
                blank(i, j); i = j
            elif ch == '`':
                out[i] = ' '; i += 1
                while i < n and txt[i] != '`':
                    if txt[i] == '\\':
                        blank(i, min(i + 2, n)); i += 2; continue
                    if txt[i] == '$' and txt[i+1:i+2] == '{':
                        out[i] = out[i+1] = ' '        # keep the expression
                        i = scan(i + 2, stop_at_brace=True)
                        if i < n: out[i] = ' '; i += 1  # the closing brace
                        continue
                    if txt[i] != '\n': out[i] = ' '
                    i += 1
                if i < n: out[i] = ' '
                i += 1
            elif ch in '"\'':
                quote = ch; out[i] = ' '; i += 1
                while i < n:
                    if txt[i] == '\\':
                        blank(i, min(i + 2, n)); i += 2; continue
                    if txt[i] == quote: break
                    if txt[i] != '\n': out[i] = ' '
                    i += 1
                if i < n: out[i] = ' '
                i += 1
            else:
                i += 1
        return i

    scan(0)
    return ''.join(out)

# ---------------------------------------------------------------- vendor imports

VENDOR = {
    'Hono':          ('hono', 'Hono'),
    'getCookie':     ('hono/cookie', 'getCookie'),
    'setCookie':     ('hono/cookie', 'setCookie'),
    'deleteCookie':  ('hono/cookie', 'deleteCookie'),
    'raw':           ('hono/html', 'raw'),
    'jsxDEV':        ('hono/jsx/jsx-dev-runtime', 'jsxDEV'),
    'Fragment':      ('hono/jsx/jsx-dev-runtime', 'Fragment'),
}


# ---------------------------------------------------------------- de-duplication

def undo_dedup(txt: str, taken: set, every_ident: set = None) -> str:
    """Undo esbuild's collision renaming: form2 -> form, title2 -> title.

    Flattening 98 modules into one scope forced esbuild to suffix every clashing
    name. Back in separate modules the clashes are gone, so the suffix is just
    noise. Only rename when the bare name is free in this file -- otherwise the
    collision is real here too and the suffix has to stay.
    """
    mask = blank_noncode(txt)
    cands = {}
    for m in re.finditer(r'\b([A-Za-z_$][\w$]*?)([2-9])\b', mask):
        base = m.group(1)
        if len(base) < 2 or base[-1].isdigit():
            continue
        cands.setdefault(m.group(0), base)

    # A property name is not a binding: in `{ title: title2 }` the bare `title`
    # is a key, so renaming title2 -> title is safe and gives back `{ title }`.
    # Only strip `foo:` in object/destructuring position -- doing it everywhere
    # would also eat the `a` in a ternary `cond ? a : b`.
    refs = re.sub(r'\.\s*[A-Za-z_$][\w$]*', '.', mask)
    refs = re.sub(r'(^|[{,(])(\s*)[A-Za-z_$][\w$]*(\s*):', r'\1\2\3:', refs, flags=re.M)
    present = set(re.findall(r'\b([A-Za-z_$][\w$]*)\b', refs))
    for full, base in sorted(cands.items(), key=lambda kv: -len(kv[0])):
        if base in present or base in taken:
            continue
        if every_ident is not None and base not in every_ident:
            continue    # no collision partner anywhere: the digit is part of the name
        # Rewrite by span, outside strings and comments. Padding the name and
        # then string-replacing the padding is what merged `for (const platform
        # of` into `platformof` -- splice the exact ranges instead.
        mask2 = blank_noncode(txt)
        spans = [m.span() for m in re.finditer(rf'\b{re.escape(full)}\b', mask2)]
        if not spans:
            continue
        buf, prev = [], 0
        for a, b in spans:
            buf.append(txt[prev:a]); buf.append(base); prev = b
        buf.append(txt[prev:])
        txt = ''.join(buf)
        present.add(base)

    # Renaming turns esbuild's `{ platform: platform2 }` back into
    # `{ platform: platform }`; restore the shorthand the source had. Only in
    # object/destructuring position -- `cond ? a : a` must not collapse.
    mask3 = blank_noncode(txt)
    spans = [m.span() for m in
             re.finditer(r'(?<=[{,])(\s*)([A-Za-z_$][\w$]*)\s*:\s*\2(?=\s*[,}])', mask3)]
    # The mask keeps `${...}` interpolations visible, so `title: `${title} ...``
    # masks down to something that LOOKS like `title: title`. Re-check the raw
    # text: only collapse when it really is just the two bare names.
    spans = [(a, b) for a, b in spans
             if re.fullmatch(r'\s*([A-Za-z_$][\w$]*)\s*:\s*\1', txt[a:b])]
    if spans:
        buf, prev = [], 0
        for a, b in spans:
            seg = txt[a:b]
            name = re.match(r'\s*([A-Za-z_$][\w$]*)', seg)
            buf.append(txt[prev:a]); buf.append(seg[:name.start(1)] + name.group(1)); prev = b
        buf.append(txt[prev:])
        txt = ''.join(buf)
    return txt

def main():
    mods = {}
    for p in sorted(MOD.rglob('*.js')):
        rel = str(p.relative_to(MOD))[:-3]          # e.g. routes/studio
        mods[rel] = strip_name_calls(p.read_text()).replace('Hono2', 'Hono')

    def top_level(txt):
        # Read declarations from the masked copy so that code living inside a
        # template literal (the browser bundle in ui/design's UI_JS) is not
        # mistaken for a module-level declaration.
        return {m.group(1) or m.group(2) for m in DECL.finditer(blank_noncode(txt))}

    # -- 1. undo dedup on EXPORTED names first, globally and consistently.
    # A module-level `renderPost2` is referenced from other modules too, so the
    # rename has to happen everywhere at once or the imports stop resolving.
    # Doing this before the symbol map is built is the whole reason for the
    # ordering here: renaming afterwards desyncs the generated import lines.
    all_top = set()
    for txt in mods.values():
        all_top |= top_level(txt)
    every_ident = set()
    for txt in mods.values():
        every_ident |= set(re.findall(r'\b([A-Za-z_$][\w$]*)\b', blank_noncode(txt)))

    global_map = {}
    for n in sorted(all_top):
        m = re.fullmatch(r'([A-Za-z_$][\w$]+?)[2-9]', n)
        # `clamp255` is a real name, not `clamp25` with a dedup suffix: only
        # strip the digit when the bare name actually occurs somewhere, which
        # is the collision that made esbuild rename in the first place.
        if m and m.group(1) in every_ident and m.group(1) not in all_top and m.group(1) not in VENDOR:
            global_map[n] = m.group(1)
            all_top.add(m.group(1))
    if global_map:
        for rel, txt in mods.items():
            mask = blank_noncode(txt)
            spans = []
            for old_name, new_name in global_map.items():
                for mt in re.finditer(rf'\b{re.escape(old_name)}\b', mask):
                    spans.append((mt.start(), mt.end(), new_name))
            if not spans:
                continue
            spans.sort()
            buf, prev = [], 0
            for a, b, nm in spans:
                buf.append(txt[prev:a]); buf.append(nm); prev = b
            buf.append(txt[prev:])
            mods[rel] = ''.join(buf)

    # -- 2. undo dedup on names local to one module (params, consts).
    top_names = set()
    for txt in mods.values():
        top_names |= top_level(txt)
    for rel, txt in mods.items():
        mods[rel] = undo_dedup(txt, top_names - top_level(txt) | set(VENDOR), every_ident)

    # -- 3. symbol map (collision-free; tools/analyze.py asserts this)
    sym2mod, defined = {}, {}
    for rel, txt in mods.items():
        names = top_level(txt)
        defined[rel] = names
        for n in names:
            sym2mod.setdefault(n, rel)

    # -- 4. imports
    used_from = collections.defaultdict(set)
    for rel, txt in mods.items():
        probe = blank_noncode(txt)
        probe = re.sub(r'\.\s*[A-Za-z_$][\w$]*', '.', probe)

        needs = collections.defaultdict(set)
        vendor = collections.defaultdict(set)
        for m in re.finditer(r'\b([A-Za-z_$][\w$]*)\b', probe):
            n = m.group(1)
            if n in defined[rel]:
                continue
            if n in VENDOR:
                mod, sym = VENDOR[n]; vendor[mod].add(sym)
            elif n in sym2mod:
                src = sym2mod[n]
                needs[src].add(n); used_from[src].add(n)

        lines = []
        for mod in sorted(vendor):
            lines.append(f'import {{ {", ".join(sorted(vendor[mod]))} }} from "{mod}";')
        here = pathlib.PurePosixPath(rel).parent
        for src in sorted(needs):
            target = pathlib.PurePosixPath(src)
            try:
                spec = './' + str(target.relative_to(here))
            except ValueError:
                up = '../' * len(here.parts)
                spec = (up or './') + str(target)
            lines.append(f'import {{ {", ".join(sorted(needs[src]))} }} from "{spec}";')
        mods[rel] = ('\n'.join(lines) + '\n\n' if lines else '') + txt

    # -- 5. export whatever another module imports
    for rel, txt in mods.items():
        for n in sorted(used_from[rel]):
            txt = re.sub(rf'^((?:async )?(?:function|class) {re.escape(n)}\b)', r'export \1', txt, flags=re.M)
            txt = re.sub(rf'^(var {re.escape(n)}\s*=)', r'export \1', txt, flags=re.M)
        mods[rel] = txt

    if OUT.exists(): shutil.rmtree(OUT)
    for rel, txt in mods.items():
        ext = '.tsx' if 'jsxDEV' in txt else '.ts'
        p = OUT / (rel + ext)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(txt.rstrip() + '\n')

    tsx = len(list(OUT.rglob('*.tsx')))
    print(f"wrote {len(mods)} modules -> {OUT}  ({tsx} .tsx, {len(mods) - tsx} .ts)")
    print(f"global renames: {len(global_map)}   cross-module symbols: {sum(len(v) for v in used_from.values())}")

main()
