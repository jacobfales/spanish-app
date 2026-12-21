#!/usr/bin/env python3
"""qbank/legal.txt (español|English|ejemplo|memory hint, grouped by "# tema") → palabras.js, the words of Sesión 2.
Run after editing legal.txt: python3 tools/build_palabras.py   Then tools/legal_to_anki.py puts new ones in Anki."""
import json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
def load():
    out = []
    for l in (R / 'qbank/legal.txt').read_text(encoding='utf-8').splitlines():
        if l.startswith('# '): out.append({'t': l[2:].strip(), 'w': []})
        elif l.strip():
            p = l.split('|'); assert len(p) == 4 and all(p), l
            out[-1]['w'].append(p)
    return out
if __name__ == '__main__':
    d = load()
    rows = ',\n'.join('{"t":%s,"w":[\n%s]}' % (json.dumps(x['t'], ensure_ascii=False), ',\n'.join(json.dumps(w, ensure_ascii=False) for w in x['w'])) for x in d)
    (R / 'palabras.js').write_text("'use strict';\n// HECHO por tools/build_palabras.py desde qbank/legal.txt. No lo edites a mano. [español, English, ejemplo, pista]\nwindow.PALABRAS=[" + rows + "];\n", encoding='utf-8')
    print(sum(len(x['w']) for x in d), 'palabras en', len(d), 'temas')
