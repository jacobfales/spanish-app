#!/usr/bin/env python3
"""Put the exam words (qbank/legal.txt) in Anki: Legal::NN tema (own top deck since 12/22/26), groups of 5, English first (card 1 suspended),
audio = the Spanish only. Safe to run again: words already in Anki are skipped. Anki must be open."""
import json, re, sys, urllib.request
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from build_palabras import load
def ac(a, **p):
    r = json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765', json.dumps({'action': a, 'version': 6, 'params': p}).encode()), timeout=60).read())
    if r['error']: raise SystemExit(f"{a}: {r['error']}")
    return r['result']
TOP, PRESET, PER_DAY = 'Legal', 'Examen legal · 10 nuevas', 10
short = lambda s: s if len(s) <= 22 else s[:21].rstrip() + '…'
have = {n['fields']['Front']['value'].split('<br>')[0].strip().lower() for n in ac('notesInfo', notes=ac('findNotes', query='deck:Spanish OR deck:Legal'))}
themes = [d for d in ac('deckNames') if d.startswith(TOP + '::') and d.count('::') == 1]
added = 0
for tema in load():
    hit = next((d for d in themes if re.sub(r'^\d\d ', '', d.split('::')[1]) == tema['t']), None)
    if not hit:
        n = max([int(d.split('::')[1][:2]) for d in themes if d.split('::')[1][:2].isdigit() and d.split('::')[1][:2] != '99'] or [0]) + 1
        hit = f'{TOP}::{n:02d} {tema["t"]}'; themes.append(hit)
    for g in range(0, len(tema['w']), 5):
        five = tema['w'][g:g + 5]; new = [w for w in five if w[0].lower() not in have]
        if not new: continue
        deck = f"{hit}::{g // 5 + 1:02d} · {short(five[0][0])} a {short(five[-1][0])}"
        ac('createDeck', deck=deck)
        for es, en, ej, k in new:
            nid = ac('addNote', note={'deckName': deck, 'modelName': 'Basic (and reversed card)', 'tags': ['added-by-claude', 'examen-legal'],
                'fields': {'Front': f'{es}<br><small><i>{ej}</i></small><br><small>🔑 {k}</small>', 'Back': en, 'Audio': es},
                'options': {'allowDuplicate': True}})
            cards = ac('findCards', query=f'nid:{nid}'); ac('changeDeck', cards=cards, deck=deck)
            ac('suspend', cards=ac('findCards', query=f'nid:{nid} card:1')); added += 1
# The exam deck gets its own daily limit. The shared "Diario" preset is not touched (Jacob's rule: a limit goes on one deck only).
decks = [d for d in ac('deckNames') if d == TOP or d.startswith(TOP + '::')]
cfg = ac('getDeckConfig', deck=TOP)
if cfg['name'] != PRESET:
    cid = ac('cloneDeckConfigId', name=PRESET, cloneFrom=cfg['id']); ac('setDeckConfigId', decks=[TOP], configId=cid)
    cfg = ac('getDeckConfig', deck=TOP); cfg['new']['perDay'] = PER_DAY; ac('saveDeckConfig', config=cfg)
ac('setDeckConfigId', decks=decks, configId=cfg['id'])
ac('sync'); print(added, 'added ·', len(decks), 'decks on', PRESET)
