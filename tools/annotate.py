"""Thread Env/AppEnv through the reconstructed sources.

Types were erased by the bundler, so this puts back the two that carry the most
weight: the Hono generic (which types c.env and c.get/c.set on every route) and
the `env` parameter on the many free functions the cron path calls directly.
Purely additive -- esbuild strips all of it, so the deployed output is unchanged
and tools/parity.py still passes.
"""
import re, pathlib, sys

ROOT = pathlib.Path(sys.argv[1])
SRC = ROOT / 'src'


def _match_paren(txt, i):
    """Index just past the `)` matching the `(` at i, skipping strings."""
    depth, k, n = 0, i, len(txt)
    while k < n:
        ch = txt[k]
        if ch in '"\'`':
            q, k = ch, k + 1
            while k < n:
                if txt[k] == '\\': k += 2; continue
                if txt[k] == q: break
                k += 1
        elif ch == '(': depth += 1
        elif ch == ')':
            depth -= 1
            if depth == 0: return k + 1
        k += 1
    return -1


def annotate_params(txt):
    """Rewrite a bare `env` parameter to `env: Env`, in parameter lists only."""
    edits, i, n = [], 0, len(txt)
    while i < n:
        i = txt.find('(', i)
        if i == -1: break
        close = _match_paren(txt, i)
        if close == -1: break
        after = txt[close:close + 40].lstrip()
        before = txt[max(0, i - 90):i]
        is_params = after.startswith('=>') or bool(
            re.search(r'\bfunction\s*(?:[A-Za-z_$][\w$]*\s*)?$', before))
        if is_params:
            body = txt[i + 1:close - 1]
            if re.search(r'(^|,)\s*env\s*(,|$)', body):
                edits.append((i + 1, close - 1,
                              re.sub(r'(^|,)(\s*)env(\s*)(?=,|$)', r'\1\2env: Env\3', body)))
        i += 1
    if not edits: return txt, 0
    out, prev = [], 0
    for a, b, rep in edits:
        out.append(txt[prev:a]); out.append(rep); prev = b
    out.append(txt[prev:])
    return ''.join(out), len(edits)

def rel_types(p):
    depth = len(p.relative_to(SRC).parent.parts)
    return ('../' * depth or './') + 'types'

def add_type_import(txt, names, spec):
    names = sorted(names)
    m = re.search(rf'^import \{{([^}}]*)\}} from "{re.escape(spec)}";$', txt, re.M)
    if m:
        have = {n.strip() for n in m.group(1).split(',') if n.strip()}
        alln = sorted(have | set(names))
        return txt[:m.start()] + f'import type {{ {", ".join(alln)} }} from "{spec}";' + txt[m.end():]
    m = re.search(r'^import .*$', txt, re.M)
    line = f'import type {{ {", ".join(names)} }} from "{spec}";'
    if m:
        return txt[:m.start()] + line + '\n' + txt[m.start():]
    return line + '\n\n' + txt

hono = envp = 0
for p in sorted(SRC.rglob('*.ts')) + sorted(SRC.rglob('*.tsx')):
    if p.name == 'types.ts':
        continue
    txt = orig = p.read_text()
    need = set()

    if 'new Hono()' in txt:
        txt = txt.replace('new Hono()', 'new Hono<AppEnv>()')
        need.add('AppEnv'); hono += 1

    # `env` as a plain parameter -> `env: Env`. Must be a real parameter list:
    # matching on `(... env ...)` alone also rewrites call sites like
    # `runMediaSweep(env)`, which is a syntax error.
    new_txt, n = annotate_params(txt)
    if n:
        txt = new_txt; need.add('Env'); envp += n

    if need:
        txt = add_type_import(txt, need, rel_types(p))
    if txt != orig:
        p.write_text(txt)

print(f"Hono routers typed: {hono}   env params annotated: {envp}")
