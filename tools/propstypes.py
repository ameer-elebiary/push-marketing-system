"""Give each server-rendered component a named props type.

The bundler erased the real prop types, and TypeScript infers a destructured
parameter as all-required -- so `<Layout title=... chrome=...>` errors for every
prop the call site legitimately omits. These generated types name each
component's surface and mark the props optional, which restores the useful
check (a typo'd prop name is still an error) without inventing requirements the
original code never had.

`any` here is a placeholder for a type that was lost, not a shrug. Narrowing a
component's props is a safe, local change whenever one is touched.
"""
import re, sys, pathlib

COMPONENT = re.compile(
    r'^(export )?var ([A-Z][\w$]*) = \(\{([^}]*)\}\) =>', re.M)

def main():
    total = 0
    for arg in sys.argv[1:]:
        p = pathlib.Path(arg)
        src = p.read_text()
        types, seen = [], set()

        def sub(m):
            nonlocal total
            exp, name, params = m.group(1) or '', m.group(2), m.group(3)
            props = []
            for raw in params.split(','):
                raw = raw.strip()
                if not raw:
                    continue
                # `{ title: title2 }` binds title2 but the prop name is title
                key = raw.split(':')[0].strip().lstrip('.')
                if re.fullmatch(r'[A-Za-z_$][\w$]*', key):
                    props.append(key)
            if not props or name in seen:
                return m.group(0)
            seen.add(name)
            tname = f'{name}Props'
            body = '; '.join(f'{k}?: any' for k in props)
            types.append(f'type {tname} = {{ {body} }};')
            total += 1
            return f'{exp}var {name} = ({{{params}}}: {tname}) =>'

        out = COMPONENT.sub(sub, src)
        if not types:
            continue
        # types go after the import block so they are declared before use
        m = list(re.finditer(r'^import .*$', out, re.M))
        at = m[-1].end() + 1 if m else 0
        out = out[:at] + '\n' + '\n'.join(types) + '\n' + out[at:]
        p.write_text(out)
        print(f"{arg}: {len(types)} components typed")
    print(f"total {total}")

main()
