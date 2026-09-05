import re, pathlib, shutil, sys
ROOT = pathlib.Path(sys.argv[1])
src = (ROOT/'recovered/worker-bundle.js').read_text()
src = src[src.index('var __defProp'):src.index('//# sourceMappingURL')]
lines = src.split('\n')

marks = [(i, l[3:].strip()) for i, l in enumerate(lines)
         if l.startswith('// src/') or l.startswith('// node_modules/')]

out = ROOT/'recovered/modules'
vend = ROOT/'recovered/vendor'
for d in (out, vend):
    if d.exists(): shutil.rmtree(d)

(ROOT/'recovered/_vendor-prelude.js').write_text('\n'.join(lines[:marks[0][0]]))

nsrc = nvend = 0
for idx, (ln, name) in enumerate(marks):
    stop = marks[idx+1][0] if idx+1 < len(marks) else len(lines)
    chunk = '\n'.join(lines[ln:stop]).rstrip() + '\n'
    if name.startswith('src/'):
        p = out / name[4:].replace('.tsx', '.js').replace('.ts', '.js')
        nsrc += 1
    else:
        p = vend / name[len('node_modules/'):]
        nvend += 1
    p.parent.mkdir(parents=True, exist_ok=True)
    # a module can appear in several chunks (esbuild splits them); append
    with p.open('a') as f: f.write(chunk)
print(f"src chunks: {nsrc}  vendor chunks: {nvend}")
print(f"src files: {len(list(out.rglob('*.js')))}  vendor files: {len(list(vend.rglob('*.js')))}")
