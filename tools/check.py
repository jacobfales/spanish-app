#!/usr/bin/env python3
"""Guard for Jacob's HARD RULES (see CLAUDE.md). Run before every push: python3 tools/check.py
GitHub runs it on every push too. Exit 1 = a rule broke."""
import json, pathlib, re, subprocess, sys
R = pathlib.Path(__file__).resolve().parent.parent
fails = []
def need(cond, msg):
    if not cond: fails.append(msg)
def txt(f): return (R / f).read_text(encoding='utf-8')

app, idx, gram, sw = txt('app.js'), txt('index.html'), txt('gramatica.html'), txt('sw.js')
# Corrections at the end: top 5, guess first, bullets, never read rules aloud, save to Anki
for s, why in [('SOLO mis 5 errores MÁS IMPORTANTES', 'corrections = only top 5'),
               ('Nunca más de 5', 'never more than 5'),
               ('«Dijiste: …»', 'shows the piece of his sentence'),
               ('«¿Cómo se dice bien?»', 'asks him to guess first'),
               ('Déjame adivinar', 'waits for his guess'),
               ('• Mejor:', 'answer in bullets (Mejor)'),
               ('• Por qué:', 'answer in bullets (Por qué)'),
               ('No me leas estas reglas', 'never reads rules aloud'),
               ('anki_add_cards', 'saves to Anki'),
               ('SI YO TE PIDO UNA CORRECCIÓN, DÁMELA. SIEMPRE.', 'REGLA #1: when he asks for a correction, give it'),
               ('dámela AL INSTANTE', 'correction given right away when asked'),
               ('Esta regla gana sobre todas las demás', 'asking for a correction beats every other rule'),
               ('Si yo no te pido corrección, no me corrijas', 'no corrections during practice unless he asks')]:
    need(s in app, f'app.js FIX: {why} (missing "{s}")')
# Home page: blue button, car mode, full topic list
for s in ['id="all-voice"', 'id="car-voice"', 'id="all-topics"']: need(s in idx, f'index.html missing {s}')
need("b.name.startsWith('Tema')&&b.seconds>=600" in app, 'car mode = only the 2 long temas')
need('cambia TÚ SOLO al siguiente tema' in app, 'car mode switches topics by itself when time is up')
need('sessionPrompt(true)' in app, 'car button must use sessionPrompt(true)')
# One grammar topic a day (Jacob 11/30)
need('id="hoy"' in idx and 'hoy.js' in idx, 'index.html: daily grammar rule card missing')
need('id="hoy"' in gram and 'hoy.js' in gram, 'gramatica.html: daily grammar rule card missing')
# Reglas page: calm menu + real mistakes
need('class="toc"' in gram, 'gramatica.html: calm topic menu (class="toc") missing')
need('class="jump"' not in gram, 'gramatica.html: old rainbow bubble menu came back')
need(gram.count('class="mine"') >= 14, 'gramatica.html: "Tus errores reales" boxes missing')
# Vocab synced from Anki, corrections included and practiceable
try:
    v = json.loads(txt('vocab.json'))
    need(isinstance(v, list) and all({'es', 'en', 'top', 'tema'} <= set(x) for x in v), 'vocab.json: bad format')
    need(any(x['top'] == 'Correcciones' for x in v), 'vocab.json: corrections missing')
except Exception as e:
    fails.append(f'vocab.json not valid JSON: {e}')
need("v==='Correcciones'" in txt('practica.html'), 'practica.html: corrections practice missing')
need("top!=='Correcciones'&&list.length" not in txt('reglas-page.js'), 'reglas-page.js: corrections practice button removed')
# Cache bump: app files changed in the last commit → sw.js must change too
need(re.search(r"CACHE = 'spanish-v\d+'", sw), 'sw.js: CACHE line missing')
try:
    changed = subprocess.run(['git', 'diff', '--name-only', 'HEAD~1', 'HEAD'], cwd=R, capture_output=True, text=True).stdout.split()
    app_files = [f for f in changed if f.endswith(('.html', '.js', '.css', '.json')) and not f.startswith(('tools/', '.github/'))]
    need(not app_files or 'sw.js' in changed, f'changed {app_files} without bumping CACHE in sw.js')
except Exception: pass
if fails:
    print('❌ HARD RULE broken (see CLAUDE.md):'); [print('  -', f) for f in fails]; sys.exit(1)
print('✅ All hard rules OK')
