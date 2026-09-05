"""Compare the rebuilt bundle against the deployed one, module by module.

Both are esbuild output from the same sources, so if the reconstruction is
faithful each `// src/...` chunk should normalise to the same text. Differences
are real regressions, not cosmetic: that is the point of checking.
"""
import re, sys, pathlib, difflib

def chunks(txt):
    txt = txt[txt.index('var __defProp'):]
    end = txt.find('//# sourceMappingURL')
    if end != -1: txt = txt[:end]
    lines = txt.split('\n')
    marks = [(i, l[3:].strip()) for i, l in enumerate(lines)
             if l.startswith('// src/') or l.startswith('// node_modules/')]
    out = {}
    for idx, (ln, name) in enumerate(marks):
        stop = marks[idx+1][0] if idx+1 < len(marks) else len(lines)
        out.setdefault(name, []).extend(lines[ln+1:stop])
    return {k: norm(v) for k, v in out.items()}

def norm(lines):
    s = '\n'.join(lines)
    s = re.sub(r'__name\d*\(\s*', '', s)
    s = re.sub(r',\s*"[^"]*"\)', ')', s)
    s = s.replace('/* @__PURE__ */', '')
    s = re.sub(r'\bexport\s+', '', s)
    s = re.sub(r'^\s*import .*$', '', s, flags=re.M)
    s = re.sub(r'\b([A-Za-z_$][\w$]*?)[0-9]\b', r'\1', s)
    s = re.sub(r'\s+', ' ', s)
    # `{ x: x }` and `{ x }` are the same object; the rebuild restores the
    # shorthand that esbuild had expanded, so compare them as equal.
    for _ in range(3):
        s = re.sub(r'([{,]) ?([A-Za-z_$][\w$]*) ?: ?\2(?= ?[,}])', r'\1 \2', s)
    return s.strip()

old = chunks(pathlib.Path(sys.argv[1]).read_text())
new = chunks(pathlib.Path(sys.argv[2]).read_text())
osrc = {k: v for k, v in old.items() if k.startswith('src/')}
nsrc = {k: v for k, v in new.items() if k.startswith('src/')}

print(f"deployed src modules: {len(osrc)}   rebuilt src modules: {len(nsrc)}")
only_old = sorted(set(osrc) - set(nsrc)); only_new = sorted(set(nsrc) - set(osrc))
if only_old: print("MISSING from rebuild:", only_old)
if only_new: print("EXTRA in rebuild:", only_new)

same = diff = 0
for k in sorted(set(osrc) & set(nsrc)):
    if osrc[k] == nsrc[k]: same += 1
    else:
        diff += 1
        a, b = osrc[k], nsrc[k]
        print(f"\n--- DIFFERS: {k}  (deployed {len(a)} chars, rebuilt {len(b)} chars)")
        sm = difflib.SequenceMatcher(None, a, b)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal': continue
            print(f"    {tag}: deployed={a[i1:i2][:160]!r}")
            print(f"       -> rebuilt={b[j1:j2][:160]!r}")
print(f"\nidentical: {same}   differing: {diff}")
