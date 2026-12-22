#!/usr/bin/env python3
"""Days Jacob studied his Spanish Anki decks → anki_days.json (for the app's practice calendar).
Run: python3 tools/sync_anki_days.py   (Anki must be open). Local dates, decks "Spanish" and "Legal" and their subdecks."""
import json, urllib.request, pathlib, datetime
def ac(action, **p):
    r = json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8765', json.dumps({'action': action, 'version': 6, 'params': p}).encode()), timeout=60).read())
    if r['error']: raise SystemExit(r['error'])
    return r['result']
cards = ac('findCards', query='deck:Spanish OR deck:Legal')
revs = ac('getReviewsOfCards', cards=[str(c) for c in cards]) if cards else {}
days = sorted({datetime.datetime.fromtimestamp(r['id'] / 1000).strftime('%Y-%m-%d') for rs in revs.values() for r in rs})
p = pathlib.Path(__file__).resolve().parent.parent / 'anki_days.json'
p.write_text(json.dumps(days) + '\n', encoding='utf-8')
print(len(days), 'Anki days →', p, days[-3:])
