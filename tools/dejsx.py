"""Turn compiled jsxDEV(...) calls back into JSX syntax.

The bundle was compiled, so the UI arrives as 1,600+ nested jsxDEV() calls.
They run correctly -- jsxDEV is a real hono/jsx export -- but they are close to
unmaintainable. This rewrites them to the JSX the author wrote.

Correctness is checked by tools/render-check.sh, not by tools/parity.py: this
pass deliberately changes what esbuild emits, so the bundles stop matching by
construction. The rendered HTML must not move.
"""
import re, sys, pathlib

# ---------------------------------------------------------------- tokenising

def split_top(s, sep=','):
    """Split on top-level `sep`, ignoring separators nested in any bracket,
    string, template literal or regex."""
    parts, depth, i, start, n = [], 0, 0, 0, len(s)
    while i < n:
        ch = s[i]
        if ch in '"\'':
            q = ch; i += 1
            while i < n:
                if s[i] == '\\': i += 2; continue
                if s[i] == q: break
                i += 1
        elif ch == '`':
            i += 1
            while i < n:
                if s[i] == '\\': i += 2; continue
                if s[i] == '$' and s[i+1:i+2] == '{':
                    d2 = 1; i += 2
                    while i < n and d2:
                        if s[i] == '{': d2 += 1
                        elif s[i] == '}': d2 -= 1
                        i += 1
                    continue
                if s[i] == '`': break
                i += 1
        elif ch == '/' and s[i+1:i+2] not in ('', '/', '*') and _regex_here(s, i):
            i = _skip_regex(s, i); continue
        elif ch in '([{': depth += 1
        elif ch in ')]}': depth -= 1
        elif ch == sep and depth == 0:
            parts.append(s[start:i]); start = i + 1
        i += 1
    parts.append(s[start:])
    return parts

_RE_PREV = set('(,=:[!&|?{};+-*%^~<>')

def _regex_here(s, i):
    j = i - 1
    while j >= 0 and s[j] in ' \t\n\r': j -= 1
    if j < 0: return True
    if s[j] in _RE_PREV: return True
    m = re.search(r'[A-Za-z_$][\w$]*$', s[:j+1])
    return bool(m) and m.group(0) in ('return', 'typeof', 'case', 'in', 'of', 'new')

def _skip_regex(s, k):
    k += 1; cls = False
    while k < len(s):
        c = s[k]
        if c == '\\': k += 2; continue
        if c == '[': cls = True
        elif c == ']': cls = False
        elif c == '/' and not cls:
            k += 1
            while k < len(s) and s[k].isalpha(): k += 1
            return k
        elif c == '\n': return k
        k += 1
    return k

def match_paren(s, i):
    """Index just past the bracket matching the one at i."""
    open_ch = s[i]; close_ch = {'(': ')', '[': ']', '{': '}'}[open_ch]
    depth, n = 0, len(s)
    while i < n:
        ch = s[i]
        if ch in '"\'':
            q = ch; i += 1
            while i < n:
                if s[i] == '\\': i += 2; continue
                if s[i] == q: break
                i += 1
        elif ch == '`':
            i += 1
            while i < n:
                if s[i] == '\\': i += 2; continue
                if s[i] == '$' and s[i+1:i+2] == '{':
                    d2 = 1; i += 2
                    while i < n and d2:
                        if s[i] == '{': d2 += 1
                        elif s[i] == '}': d2 -= 1
                        i += 1
                    continue
                if s[i] == '`': break
                i += 1
        elif ch == '/' and s[i+1:i+2] == '/':
            j = s.find('\n', i); i = len(s) if j == -1 else j
        elif ch == '/' and s[i+1:i+2] == '*':
            j = s.find('*/', i + 2); i = len(s) if j == -1 else j + 1
        elif ch == '/' and _regex_here(s, i):
            i = _skip_regex(s, i); continue
        elif ch == open_ch: depth += 1
        elif ch == close_ch:
            depth -= 1
            if depth == 0: return i + 1
        i += 1
    return -1

# ---------------------------------------------------------------- emitting

STR = re.compile(r'^\s*(["\'])((?:[^\\]|\\.)*?)\1\s*$', re.S)
IDENT_ATTR = re.compile(r'^[A-Za-z_$][\w$-]*$')

def as_string(expr):
    m = STR.match(expr)
    return m.group(2) if m else None

def attr_name(key):
    key = key.strip()
    s = as_string(key)
    return s if s is not None else key

SAFE_TEXT = re.compile("^[A-Za-z0-9 .,!?:;%()#/'\u2019-]+$")


def emit_attr(key, val, ind, depth):
    name = attr_name(key)
    # An attribute value can itself hold elements -- `chrome={<LegalNav />}`,
    # `actions={<a .../>}` -- so it has to be converted too, not just wrapped.
    v = convert(val.strip(), ind + 2, depth + 1).strip()
    if v == 'true':
        return name
    s = as_string(v)
    # A backslash means a JS escape (\u2014, \n). Inside an attribute string
    # it would be emitted verbatim and the character would be lost, so in that
    # case keep the JS literal in braces.
    if s is not None and '"' not in s and '\n' not in s and '\\' not in s:
        return f'{name}="{s}"'
    return f'{name}={{{v}}}'


def text_child(raw_literal, decoded, only_child):
    """A JSX text child, or the original JS literal when text would lose data.

    JSX text is not a JS string. `\u2014` would stay literal, and whitespace at
    a line boundary is trimmed away -- which silently eats the trailing space in
    `"New here? "` sitting next to an <a>. Both cases keep the JS literal.
    """
    if (only_child
            and '\\' not in raw_literal
            and decoded
            and decoded == decoded.strip()
            and SAFE_TEXT.match(decoded)):
        return decoded
    return '{' + raw_literal.strip() + '}'


def convert(src, ind=None, depth=0):
    """Rewrite every jsxDEV(...) in src, innermost included.

    `ind` is the column the element should be laid out at. At the top level it
    is read from the line the call sits on; nested calls are handed their
    parent's indent + 2. Reusing the original column instead cascades: a call
    nested six deep sits at column 90 in the compiled form and every child
    would be indented from there.
    """
    if depth > 60 or 'jsxDEV(' not in src:
        return src
    out, i, n = [], 0, len(src)
    while i < n:
        j = src.find('jsxDEV(', i)
        if j == -1:
            out.append(src[i:]); break
        # not a real call if it is part of a longer identifier
        if j > 0 and (src[j-1].isalnum() or src[j-1] in '_$.'):
            out.append(src[i:j+7]); i = j + 7; continue
        out.append(src[i:j])
        close = match_paren(src, j + 6)
        if close == -1:
            out.append(src[j:]); break
        args = split_top(src[j + 7:close - 1])
        if ind is None:
            line_start = src.rfind('\n', 0, j) + 1
            col = len(src[line_start:j]) - len(src[line_start:j].lstrip())
        else:
            col = ind
        out.append(render(args, col, depth))
        i = close
    return ''.join(out)

def render(args, col, depth):
    if not args:
        return 'jsxDEV()'
    tag_raw = args[0].strip()
    props_raw = args[1].strip() if len(args) > 1 else '{}'
    tag_str = as_string(tag_raw)
    tag = tag_str if tag_str is not None else tag_raw
    frag = tag == 'Fragment'

    if not (props_raw.startswith('{') and props_raw.endswith('}')):
        return 'jsxDEV(' + ', '.join(args) + ')'        # unexpected shape: leave it

    attrs, children_raw = [], None
    for entry in split_top(props_raw[1:-1]):
        if not entry.strip():
            continue
        e = entry.strip()
        if e.startswith('...'):
            attrs.append('{' + e + '}'); continue
        kv = split_top(e, ':')
        if len(kv) == 1:                                # shorthand { children }
            key = val = e
        else:
            key, val = kv[0], ':'.join(kv[1:])
        if attr_name(key) == 'children':
            children_raw = val.strip()
        else:
            attrs.append(emit_attr(key, val, col, depth))

    pad = ' ' * col
    head = tag if not frag else ''
    attr_s = (' ' + ' '.join(attrs)) if attrs else ''

    kids = render_children(children_raw, col, depth)
    if kids is None:
        if frag:
            return '<></>'
        return f'<{head}{attr_s} />'
    open_t, close_t = (f'<{head}{attr_s}>', f'</{head}>') if not frag else ('<>', '</>')
    if len(kids) == 1 and '\n' not in kids[0] and len(kids[0]) + col < 100:
        return f'{open_t}{kids[0]}{close_t}'
    body = ''.join(f'\n{pad}  {k}' for k in kids)
    return f'{open_t}{body}\n{pad}{close_t}'

def render_children(raw, col, depth):
    if raw is None:
        return None
    raw = raw.strip()
    if raw.startswith('[') and raw.endswith(']'):
        items = [c.strip() for c in split_top(raw[1:-1])]
        items = [c for c in items if c]
    else:
        items = [raw]
    kids = []
    for c in items:
        c = convert(c, col + 2, depth + 1).strip()
        if c.startswith('<'):
            kids.append(c); continue
        s = as_string(c)
        if s is not None:
            kids.append(text_child(c, s, len(items) == 1)); continue
        kids.append('{' + c + '}')
    return kids or None

def main():
    total = 0
    for arg in sys.argv[1:]:
        p = pathlib.Path(arg)
        src = p.read_text()
        before = src.count('jsxDEV(')
        out = convert(src)
        after = out.count('jsxDEV(')
        if after == 0:
            # Anything left still needs the runtime; dropping the import here
            # is how /settings started 500ing with "jsxDEV is not defined".
            out = re.sub(r'^import \{[^}]*\} from "hono/jsx/jsx-dev-runtime";\n', '', out, flags=re.M)
        p.write_text(out)
        total += before - after
        print(f"{arg}: {before} calls -> {after} left")
    print(f"converted {total}")

main()
