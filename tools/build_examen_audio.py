#!/usr/bin/env python3
"""Make audio/*.m4a for the interpreter exam from examen-datos.js (Mac voices). Run after changing any spoken text.
Speeches hit the exact words per minute (ppm), pauses included. audio/hechos.json remembers what was said."""
import hashlib, json, pathlib, re, subprocess, tempfile
R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / 'audio'; OUT.mkdir(exist_ok=True)
VOZ = {'en': 'Samantha', 'es': 'Paulina'}
data = json.loads(subprocess.run(['node', '-e', '''global.window={};require("./examen-datos.js");const E=window.EXAMEN,p=window.examenPlano;
console.log(JSON.stringify([...E.consecutiva.flatMap(x=>x.seg.map((s,i)=>({id:x.id+"-"+(i+1),l:s.l,t:p(s.s),ppm:0}))),...E.simultanea.map(x=>({id:x.id,l:"en",t:x.texto.map(p).join(" [[slnc 500]] "),ppm:x.ppm}))]))'''],
    cwd=R, capture_output=True, text=True, check=True).stdout)
def segundos(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True, check=True).stdout)
mem = OUT / 'hechos.json'; antes = json.loads(mem.read_text()) if mem.exists() else {}; hechos = {}
for d in data:
    out = OUT / f"{d['id']}.m4a"; h = hashlib.sha1(json.dumps(d, sort_keys=True).encode()).hexdigest()[:12]
    if antes.get(d['id'], [''])[0] == h and out.exists(): hechos[d['id']] = antes[d['id']]; continue
    n = len(d['t'].replace('[[slnc 500]]', '').split())
    with tempfile.TemporaryDirectory() as t:
        a = f'{t}/a.aiff'
        def di(texto): subprocess.run(['say', '-v', VOZ[d['l']], '-r', '130', '-o', a, texto], check=True); return segundos(a)
        lento, texto = 1.0, d['t']; dur = di(texto)
        if d['ppm']: # the Mac voice has a floor (~140): slow it a little, then add small pauses between sentences
            meta = n / d['ppm'] * 60; lento = max(.86, dur / meta); frases = re.split(r'(?<=[.?!"]) (?=[A-Z"])', d['t']); pausa = 0
            for _ in range(5):
                falta = meta - dur / lento
                if abs(falta) < 1: break
                pausa = max(0, pausa + falta * lento * 1000 / max(1, len(frases) - 1)); dur = di(f' [[slnc {round(pausa)}]] '.join(frases))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f'atempo={lento:.3f}', '-ac', '1', '-ar', '22050', '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', str(out)], check=True)
        real = n / segundos(out) * 60
    hechos[d['id']] = [h, round(real)]; print(d['id'], n, 'palabras', round(real), 'ppm')
for f in OUT.glob('*.m4a'):
    if f.stem not in hechos: f.unlink()
mem.write_text(json.dumps(hechos, indent=0))
