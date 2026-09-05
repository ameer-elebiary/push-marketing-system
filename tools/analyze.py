import re, pathlib, collections, json, sys

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '.')
MOD = ROOT/'recovered/modules'
VEND = ROOT/'recovered'/'_vendor-prelude.js'

DECL = re.compile(r'^(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)|^var\s+([A-Za-z_$][\w$]*)\s*=', re.M)
IDENT = re.compile(r'\b([A-Za-z_$][\w$]*)\b')

mods = {}
for p in sorted(MOD.rglob('*.js')):
    rel = 'src/' + str(p.relative_to(MOD))
    mods[rel] = p.read_text()

sym2mod = {}
dupes = collections.defaultdict(list)
for rel, txt in mods.items():
    for m in DECL.finditer(txt):
        n = m.group(1) or m.group(2)
        if n in sym2mod: dupes[n].append(rel)
        else: sym2mod[n] = rel

print(f"modules: {len(mods)}  top-level symbols: {len(sym2mod)}")
print(f"duplicate symbol names across modules: {len(dupes)}")
for n, where in list(dupes.items())[:20]:
    print(f"  {n}: {sym2mod[n]} + {where}")

# free identifiers not defined locally and not in sym2mod -> vendor/global
locals_by_mod = {}
for rel, txt in mods.items():
    locals_by_mod[rel] = {m.group(1) or m.group(2) for m in DECL.finditer(txt)}

GLOBALS = set('''true false null undefined this arguments const let var function return if else for while do switch case break continue new typeof instanceof in of delete void
throw try catch finally class extends super async await yield export import default from as
Object Array String Number Boolean Math JSON Date RegExp Error TypeError Promise Map Set WeakMap WeakSet Symbol Proxy Reflect BigInt
console crypto fetch Response Request Headers URL URLSearchParams FormData Blob File TextEncoder TextDecoder atob btoa
Uint8Array Int8Array Uint16Array Uint32Array Float32Array Float64Array ArrayBuffer DataView
setTimeout clearTimeout setInterval clearInterval structuredClone AbortController ReadableStream WritableStream TransformStream
isNaN parseInt parseFloat encodeURIComponent decodeURIComponent encodeURI decodeURI globalThis Intl performance queueMicrotask
length name value type key id data body text json status headers method url params query props children class style
'''.split())

vendor_hits = collections.Counter()
for rel, txt in mods.items():
    body = re.sub(r'//.*', '', txt)
    body = re.sub(r'"[^"\\]*(?:\\.[^"\\]*)*"|\'[^\'\\]*(?:\\.[^\'\\]*)*\'|`[^`\\]*(?:\\.[^`\\]*)*`', '""', body)
    for m in IDENT.finditer(body):
        n = m.group(1)
        if n in locals_by_mod[rel] or n in sym2mod or n in GLOBALS: continue
        vendor_hits[n]+=1

print("\ntop unresolved identifiers (vendor / globals / props):")
for n,c in vendor_hits.most_common(60):
    print(f"  {c:5d}  {n}")
