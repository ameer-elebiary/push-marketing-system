import re, pathlib, collections, sys
ROOT = pathlib.Path(sys.argv[1])
MOD = ROOT/'recovered/modules'
VEND = (ROOT/'recovered/_vendor-prelude.js')
if not VEND.exists():
    VEND = ROOT/'recovered'/'modules'/'..'/'_vendor-prelude.js'
vtxt = VEND.read_text()
DECL = re.compile(r'^(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)|^var\s+([A-Za-z_$][\w$]*)\s*=', re.M)
vsyms = {(m.group(1) or m.group(2)) for m in DECL.finditer(vtxt)}
IDENT = re.compile(r'\b([A-Za-z_$][\w$]*)\b')
hits = collections.Counter()
for p in sorted(MOD.rglob('*.js')):
    body = re.sub(r'//.*','',p.read_text())
    body = re.sub(r'"[^"\\]*(?:\\.[^"\\]*)*"|\'[^\'\\]*(?:\\.[^\'\\]*)*\'|`[^`\\]*(?:\\.[^`\\]*)*`','""',body)
    for m in IDENT.finditer(body):
        if m.group(1) in vsyms: hits[m.group(1)]+=1
print(f"vendor prelude symbols: {len(vsyms)}")
print("vendor symbols actually referenced by src modules:")
for n,c in hits.most_common(40): print(f"  {c:6d}  {n}")
