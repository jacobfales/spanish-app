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
# Corrections (Jacob 12/6): 3 at the end of each section, he finds the mistake, then the lesson explains it. Checklist.
for s, why in [('MIS 3 ERRORES — AL FINAL DE CADA PASO', '3 errors at the end of each section'),
               ('Nunca más de 3', 'never more than 3'),
               ('Solo errores graves', 'only bad errors count'),
               ('SOLO esos errores graves, ninguno más', 'Anki gets only those errors'),
               ('¿Los puedes encontrar?', 'asks him to find them'),
               ('Dime SOLO mi frase', 'gives only his sentence, no answer'),
               ('«Error 1: «mi frase', 'one error at a time, no read-aloud ☐/✅ list (Jacob 1/2/27)'),
               ('CORTO Y DIRECTO', 'short and direct, no over-explaining (Jacob 1/2/27)'),
               ('anki_delete_cards', 'Claude deletes its own wrong or duplicate cards (Jacob 1/2/27)'),
               ('• Mejor:', 'answer in bullets (Mejor)'),
               ('la regla de MIS LECCIONES', 'explains with the lesson rule'),
               ('• Por qué:', 'answer in bullets (Por qué)'),
               ('const LESSONS', 'explains with the grammar lessons'),
               ('No me leas estas reglas', 'never reads rules aloud'),
               ('anki_add_cards', 'saves to Anki'),
               ('Anki Inbox - ', 'saves through Google Drive when voice has no Anki tool'),
               ('SI YO TE PIDO UNA CORRECCIÓN, DÁMELA. SIEMPRE.', 'REGLA #1: when he asks for a correction, give it'),
               ('dámela AL INSTANTE', 'correction given right away when asked'),
               ('Esta regla gana sobre todas las demás', 'asking for a correction beats every other rule'),
               ('Si yo no te pido corrección, no me corrijas', 'no corrections during practice unless he asks')]:
    need(s in app, f'app.js FIX: {why} (missing "{s}")')
# Two 30-minute sessions (Jacob 12/21/26: "mi plan es 2 sesiones de práctica de 30 minutos", goal June 1, 2027).
need(idx.count('big-voice') == 3 and all(f'id="{x}"' in idx for x in ['go','go2','go3']) and 'onDias' in app and 'onDias' in txt('dias.js'), 'index.html: THREE big buttons on top (Jacob 12/30/26): Mañana · Hablar, Noche · Traducción, Modo carro · Legal por voz; all copy the prompt and open Claude')
_b = app[app.index('const blocks = ['):]; _b = _b[:_b.index('];')]
need(re.findall(r"name:'([^']+)'", _b) == ['Mañana · Hablar', 'Noche · Traducción'] and _b.count('seconds:1800') == 2, 'app.js: exactly 2 sessions of 30 min, Mañana (Hablar) then Noche (Traducción) (Jacob 12/30/26)')
need('ORACIÓN\\n${ORACION}' in app, 'app.js: Sesión 1 starts with the prayer')
need('manos libres' in app and 'VOY MANEJANDO' in app and "k==='c'?HANDS:MANOS," in app and 'sessionPrompt(CARRO)' in app, 'app.js: all sessions are hands-free voice; Modo carro says VOY MANEJANDO (Jacob 12/30/26)')
need('empiézala TÚ SOLO' in app and 'Ahora: [la siguiente parte]' in app and 'Al final de CADA parte' in app and 'va UNA sola vez' not in app, 'Claude tracks the part, gives 3 errors at EVERY switch, then starts the next part by itself (Jacob 12/30/26)')
need('1) NOS CONOCEMOS' in app and 'const PEOPLE' in app and 'const OBRA=' in app and 'const COMUNES' in app and 'obraHoy=()=>OBRA[DAY%OBRA.length]' in app and '`EN LA OBRA · 15 min' in app and '`PLÁTICA · 15 min' in app and 'Mis 3 errores de toda la mañana: al final.' in app and 'const TIME_MAÑANA' in app and 'const FIX_MAÑANA' in app and 'function noticiero()' in app and 'Legal, en la corte: 15 minutos, unos 20 turnos.' in app and 'Noticiero en vivo: 15 minutos, unos 20 turnos.' in app, 'app.js: Mañana = 15 min en la obra + 15 min plática natural (common topics), errors only at the end (Jacob 1/2/27); Noche = noticiero en vivo + legal, Claude counts the turns (Jacob 12/30/26)')
# Jacob 12/30/26: "correct me after every sentence and then keep my biggest three errors" (Noche + carro). Mañana: no corrections unless he asks.
need('MIENTRAS TRADUZCO — CORRÍGEME DESPUÉS DE CADA TURNO' in app and '  uno?FIX_MAÑANA:FIX_TRAD,\n' in app and 'Solo esos 3 van a Anki' in app and 'REPITO LA ORACIÓN' in app and 'Hasta 3 intentos por turno' in app and 'No me digas si estuvo bien' not in app and 'Entre turnos no comentes nada' not in app, 'app.js: Noche/carro = short correction after EVERY turn + only the 3 biggest at the end; Mañana = no corrections unless asked (Jacob 12/30/26)')
# Jacob 1/2/27: noticiero + legal corrections must say EXACTLY what was missing or changed, every error.
need(all(x in app for x in ['• Faltó:', '• Cambió:', '• Sobró:', 'Pon TODOS los errores de esa frase']), 'app.js FIX_TRAD: translation corrections list every error (Mejor / Faltó / Cambió / Sobró) (Jacob 1/2/27)')
# HARD RULE (Jacob 1/2/27): "Quiero que las respuestas estén en viñetas siempre... una regla fuerte que no se puede romper fácilmente."
# The bullets rule must be the FIRST rule after the title and repeated right before EMPIEZA AHORA, in every prompt (sessions + juego de roles).
_ex = txt('examen.js')
need('REGLA DE ORO — TODAS TUS RESPUESTAS VAN EN VIÑETAS. SIEMPRE.' in app and ' return [titulo,\n  VINETAS,\n' in app
     and "  uno?FIX_MAÑANA:FIX_TRAD,\n  'OTRA VEZ, LA REGLA DE ORO" in app and 'function juegoDeRoles(n){return [\n VINETAS,\n' in _ex
     and "'OTRA VEZ, LA REGLA DE ORO" in _ex and 'No hagas listas' not in app and 'ni listas' not in app,
     'app.js/examen.js: HARD RULE, every prompt starts with VINETAS (all answers in bullets) and repeats it at the end (Jacob 1/2/27). Do not remove.')
# Jacob 12/30/26: "when I click Noche it should just pull up the Claude session and a paste" + "I don't want to do any vocab words here. It's all on Anki."
need("go2,'l');openChat()" in app and "go3,'l');openChat()" in app and "go,'h');openChat()" in app, 'app.js: Noche and Modo carro only copy + open Claude, no timer screen (Jacob 12/30/26)')
need('LAS 10 PALABRAS' not in app and 'LAS PALABRAS DE HOY en los turnos' not in app and 'Mete otras 2 o 3 de LAS PALABRAS' not in app, 'app.js: no vocab words in the Noche or carro prompts, vocab is all in Anki (Jacob 12/30/26)')
need(all(x in app for x in ['- CUÉNTAME:', '- OPINO:', '- ¿Y SI…?:']) and "'Entrevista de práctica'" in app, 'app.js: every tema climbs 3 steps (story, opinion, what if) and there is a practice interview')
need(app.count("{t:'") == 16, 'app.js: 16 common everyday topics for the morning plática (Jacob 1/2/27, research: Dunbar, Pew)')
_s = subprocess.run(['node', '-e', 'global.window={};require("./temas.js");require("./palabras.js");const S=window.SUBIR,P=window.PALABRAS,w=P.flatMap(x=>x.w);if(S.length!==30||S.some(x=>!x.c||!x.o||!x.z||!x.y))console.log("temas.js: 30 topics, each with c, o, z, y");if(P.length!==14||P.some(x=>x.w.length!==20||x.w.some(y=>y.length!==4||y.some(z=>!z))))console.log("palabras.js: 14 temas x 20 words, each with Spanish, English, example, hint");if(new Set(w.map(x=>x[0])).size!==w.length)console.log("palabras.js: repeated word")'], cwd=R, capture_output=True, text=True)
need(_s.returncode == 0 and not _s.stdout.strip(), 'temas/palabras: ' + (_s.stdout.strip() or _s.stderr.strip()[:300]))
sys.path.insert(0, str(R / 'tools')); import build_palabras
need(all(f'"{f}"' in p for f in ['temas.js', 'palabras.js'] for p in [idx, txt('examen.html'), sw.replace("'", '"')]), 'temas.js and palabras.js must load in index.html and examen.html and be cached in sw.js')
need("rol,'c')" in txt('examen.js') and "DIAS.mark('c')" in txt('examen.js') and 'x.w&&x.x&&x.c' in txt('dias.js'), 'the 3 legal steps (w, x, c) must check off Legal')
for f in sorted(R.glob('*.js')):
    _n = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True); need(_n.returncode == 0, f'{f.name}: syntax error ' + _n.stderr.strip()[:200])
_js = txt('palabras.js'); need(json.loads(_js[_js.index('window.PALABRAS=') + 16:].rstrip().rstrip(';')) == build_palabras.load(), 'palabras.js is old: run python3 tools/build_palabras.py')
need('TÚ LLEVAS EL TIEMPO' in app and '¡Se acabó el tiempo!' in app and 'Faltan como' in app and 'temporizador suena' not in app and '¿Ya sonó el temporizador?' not in app and 'TIMER_HTML' not in app and 'showTimer' not in app and 'hammerspoon' not in app and 'NO crees artefactos, temporizadores' in app, 'app.js: NO timer screen anywhere; Claude keeps the time from the turns, says how long is left when asked and announces the end (Jacob 1/1/27: "cuando lleguemos al final, debes notificarme"). No timer: Jacob 12/30/26 "I dont want it anymore". Was: the real timer lives in the app, pauses after 30 s of silence (Jacob 12/30/26)')
need('artefacto HTML' not in app and 'Toca Empezar en el temporizador' not in app, 'app.js: the prompt must be a plain paste, no timer artifact in the Claude chat (Jacob 12/30/26)')
# The goal and the dates, and the mindset section (Jacob 12/21/26: "temo que no voy a ser capaz")
need('data-d="2027-06-01"' in idx and 'id="meta-l"' in idx and 'id="calma-t"' in idx and 'Actitud mental' in idx, 'index.html: the June 1 goal, the dates or Actitud mental are missing')
# Claude keeps the time, no timer in the app (Jacob 12/6/26)
need('TIEMPO —' in app and '  ob?TIME_MAÑANA:TIME,\n' in app, 'app.js: every prompt carries the TIME rules')
need('id="clock"' not in idx and 'makeTimer' not in app, 'index.html/app.js: the timer came back (Claude keeps the time now)')
# One grammar topic a day (Jacob 11/30)
need('hoy.js' not in idx, 'index.html: daily reminder belongs only on the Reglas page')
need('id="hoy"' in gram and 'hoy.js' in gram, 'gramatica.html: daily grammar rule card missing')
# Reglas page: calm menu + real mistakes
need('class="toc"' in gram, 'gramatica.html: calm topic menu (class="toc") missing')
_toc = gram[gram.index('class="toc"'):]; _toc = _toc[:_toc.index('</nav>')]
need(_toc.count('<li>') == _toc.count('<small>') == 18 and _toc.count('class="grp"') == 6, 'gramatica.html: every topic in the menu needs its short example, in 6 color groups (Jacob 12/20/26)')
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
# Practice: a wrong pick always says WHY it is wrong (Jacob 12/1)
need("'Tú: «'" in txt('practica.html') and 'porque.js' in txt('practica.html'), 'practica.html: "why your pick is wrong" line missing')
try:
    import subprocess as sp
    miss = sp.run(['node', '-e', '''global.window={};require("./preguntas.js");require("./porque.js");let n=0;
for(const qs of Object.values(window.PREGUNTAS))for(const q of qs)for(const o of q.o)if(o!==q.a&&!(q.x||{})[o]&&!(window.PORQUE[q.s]||{})[o]){n++;console.log(q.s+" -> "+o)}'''], cwd=R, capture_output=True, text=True)
    need(miss.returncode == 0 and not miss.stdout.strip(), 'porque.js: wrong options with no "why": ' + (miss.stdout.strip().splitlines() or [miss.stderr.strip()])[0])
except FileNotFoundError: pass
# Practice calendar on top of Reglas (Jacob 12/1)
need('id="cal"' in idx and 'dias.js' in idx, 'index.html: practice calendar belongs at the top of the home page (Jacob 12/1)')
need('id="cal"' not in gram, 'gramatica.html: calendar moved to the home page')
need('dias.js' in gram, 'gramatica.html: hoy.js needs dias.js for the in-order topic')
_t = re.search(r"window\.TEMAS=(\[.*?\]);", txt('preguntas.js')).group(1)
need(all(f'"k":"{x["k"]}"' in txt('dias.js') for x in json.loads(_t)), 'dias.js: topic list out of sync with preguntas.js')
need('DIAS.finished(' in txt('practica.html'), 'practica.html: finishing today\'s quiz must check off Gramática')
# Mini lesson (Jacob 12/20/26: "cycle the grammar lessons and practices... good and look simple")
_l = sp.run(['node', '-e', '''global.window={};require("./preguntas.js");require("./lecciones.js");
for(const t of window.TEMAS){const x=window.LECCIONES[t.k];if(!x||!x.no||!x.si||!x.d||x.f.length!==3||[x.f,...(x.mas||[]).map(m=>m.f)].some(f=>f.length!==3||f.some(r=>r.length!==4||r[0].length+r[1].length>46||r[2].length>50||!/\\*.+\\*/.test(r[2])))||(x.mas||[]).some(m=>!m.t))console.log(t.k)}'''], cwd=R, capture_output=True, text=True)
need(_l.returncode == 0 and not _l.stdout.strip(), 'lecciones.js: every topic needs the same clean lesson: 3 short rows [key, what it does, example with *key part*, English], no, si, d (Jacob 12/20/26). Broken: ' + (_l.stdout.strip() or _l.stderr.strip()[:200]))
need("{tipo:'regla'}" in txt('practica.html') and "{tipo:'dilo'}" in txt('practica.html') and 'otra:true' in txt('practica.html'), 'practica.html: mini lesson = try, short rule, practice, missed ones again, say it aloud')
need('dibujaRegla(' in txt('practica.html') and 'dibujaRegla(' in txt('reglas-page.js') and 'lecciones.js' in gram, 'lesson and Reglas page must draw the rule the same way (dibujaRegla)')
need("'lecciones.js'" in sw, 'sw.js: lecciones.js must be cached for offline')
need("$('all-status'),go,'h')" in app and "$('all-status'),go2,'l')" in app and "'l');openChat()" in txt('examen.js') and "DIAS.mark('w')" in txt('examen.js') and "DIAS.mark('x')" in txt('examen.js'), 'Mañana checks off Hablar, Noche checks off Traducción; the on-screen 3 steps also check off the night')
need(all(s in txt('dias.js') for s in ["'Gramática'", 'Anki', 'anki_days.json', 'Con un nativo']) and idx.count('go big-voice scene') == 3 and 'class="tick"' in idx and 'id="hoy-prog"' in idx and "classList.toggle('hecha'" in app, 'Hoy: the 3 picture cards (Mañana, Noche, Modo carro) with the green check when done, the "X de 4" line, and the checks for Gramática, Anki and the weekly native speaker must stay (Jacob 1/2/27)')
need(idx.count('class="ico"') >= idx.count('class="fold') and idx.count('class="grupo"') == 3, 'Más: every row needs its colored icon (.ico) and the 3 groups stay as cards (Jacob 1/2/27)')
need('class="hero"' in idx and 'hero-art' in idx, 'index.html: the picture header (Mexican landscape with the goal) must stay on top (Jacob 1/2/27: "i like photos")')
need('DIAS.topic()' in txt('hoy.js'), 'hoy.js: grammar topic must go in order (from dias.js), not by date')
need('sync_anki_days.py' in txt('tools/auto_sync.sh'), 'auto_sync.sh: must refresh anki_days.json')
# Apple-style menu (Jacob 12/1): sidebar on wide screens, tab bar on the phone, Reglas one topic at a time
for f in ['index.html', 'gramatica.html', 'practica.html']: need('nav.js' in txt(f), f'{f}: app menu (nav.js) missing')
need('body.one' in txt('nav.js') and 'pager' in txt('nav.js'), 'nav.js: Reglas must show one topic at a time with ← → buttons')
# Calm look (Jacob 12/20/26: "too many boxes and too much in the sidebar")
for f in ['index.html', 'gramatica.html', 'practica.html']:
    need(0 < txt(f).find('look.css') and txt(f).rfind('<style>') < txt(f).find('look.css'), f'{f}: look.css (the calm look) must load last')
need("'look.css'" in sw, 'sw.js: look.css must be cached for offline')
need('class="panel' not in idx and "'panel" not in app, 'home page: boxed panels came back')
need('GROUPS' not in txt('nav.js') and txt('nav.js').count("svg('<") == 3, 'nav.js: the menu must stay at 3 places (Hoy, Práctica, Reglas)')
# No duplicate buttons (Jacob 12/2): one copy button per step, no menu links that repeat the sidebar/tabs
need("textContent='Copiar';" not in app, 'app.js: plain "Copiar" button came back (only "Copiar y abrir chat")')
need('class="app-bar"' not in gram and 'class="toc-more"' not in gram, 'gramatica.html: old back bar / extra links came back (the menu covers them)')
need('📘 Reglas, vocabulario y práctica' not in idx, 'index.html: Reglas button repeats the menu')
# His real mistakes with Claude (Jacob 12/2/26): in the topic quizzes and clearly marked.
need('mios.json' in txt('tools/build_bank.js'), 'build_bank.js: must load qbank/mios.json (his real mistakes)')
need("q.m" in txt('practica.html') and 'Ya cometiste este error' in txt('practica.html') and 'Antes le dijiste a Claude' in txt('practica.html'), 'practica.html: his past mistakes must be marked in the quiz')
_m = sp.run(['node', '-e', 'global.window={};require("./preguntas.js");let n=0;for(const qs of Object.values(window.PREGUNTAS))n+=qs.filter(q=>q.m&&q.x).length;console.log(n)'], cwd=R, capture_output=True, text=True)
need(_m.stdout.strip().isdigit() and int(_m.stdout.strip()) >= 50, 'preguntas.js: his mistakes from qbank/mios.json are missing (run node tools/build_bank.js)')

# New versions show without a second reload (Jacob 12/2/26)
need('controllerchange' in txt('nav.js'), 'nav.js: must reload once when a new version takes over')

# Interpreter exam (Jacob 12/21/26): opens from Hoy, the menu stays at 3, every spoken line has its audio
need('href="examen.html"' in idx and 'nav.js' in txt('examen.html'), 'index.html: the on-screen legal page stays reachable under Más (Práctica legal en pantalla)')
need(0 < txt('examen.html').find('look.css') and txt('examen.html').rfind('<style>') < txt('examen.html').find('look.css'), 'examen.html: look.css (the calm look) must load last')
need(all(f"'{f}'" in sw for f in ['examen.html', 'examen.js', 'examen-datos.js']), 'sw.js: the exam pages must be cached for offline')
_e = sp.run(['node', '-e', '''global.window={};require("./examen-datos.js");const fs=require("fs"),E=window.EXAMEN,p=window.examenPlano,w=s=>p(s).split(/\\s+/).length,bad=(c,m)=>{if(c)console.log(m)};
const voz=JSON.parse(fs.readFileSync("audio/hechos.json"));
for(const x of [...E.vista,...E.simultanea]){bad(x.texto.length!==x.modelo.length,x.id+": texto and modelo need the same paragraphs");bad(/\\[\\[|\\]\\]/.test(p(x.texto.join(" "))),x.id+": broken [[ ]] mark")}
for(const x of E.vista)bad(w(x.texto.join(" "))<190||w(x.texto.join(" "))>240,x.id+": must be about 200-225 words");
for(const x of E.simultanea){bad(!fs.existsSync("audio/"+x.id+".m4a"),x.id+": no audio");bad(Math.abs((voz[x.id]||[0,0])[1]-x.ppm)>4,x.id+": audio is not at "+x.ppm+" words per minute")}
for(const x of E.consecutiva)x.seg.forEach((s,i)=>{bad(w(s.s)>45,x.id+"-"+(i+1)+": over 45 words");bad(!s.m,x.id+"-"+(i+1)+": no translation");bad(!fs.existsSync("audio/"+x.id+"-"+(i+1)+".m4a"),x.id+"-"+(i+1)+": no audio")})'''], cwd=R, capture_output=True, text=True)
need(_e.returncode == 0 and not _e.stdout.strip(), 'examen-datos.js: ' + (_e.stdout.strip() or _e.stderr.strip()[:300]) + ' (audio: python3 tools/build_examen_audio.py)')

# Cache bump: app files changed in the last commit → sw.js must change too
need(re.search(r"CACHE = 'spanish-v\d+'", sw), 'sw.js: CACHE line missing')
try:
    changed = subprocess.run(['git', 'diff', '--name-only', 'HEAD~1', 'HEAD'], cwd=R, capture_output=True, text=True).stdout.split()
    app_files = [f for f in changed if f.endswith(('.html', '.js', '.css', '.json')) and not f.startswith(('tools/', '.github/'))]
    need(not app_files or 'sw.js' in changed, f'changed {app_files} without bumping CACHE in sw.js')
except Exception: pass
# Sonar más mexicano (Jacob 12/21/26): 3 habits + side note, no pronunciation
need('id="mexicano"' in gram and 'gramatica.html#mexicano' in idx, 'Sonar más mexicano section or its home row is missing')
# One Anki card per thing (Jacob 12/30/26: voice Claude made a word card AND a sentence card)
need('UNA SOLA TARJETA POR COSA' in app, 'app.js: prompts must say one Anki card per thing, never a word card plus a sentence card')
# Claude talks like a real person, not an assistant (Jacob 12/30/26)
need('const HABLA' in app and '¡Excelente pregunta!' in app and ':[HABLA,`EN LA OBRA' in app, 'app.js: Mañana must carry HABLA (talk like a real Mexican, short turns, no assistant phrases)')
# Lecciones en 2 pasos, en inglés (Jacob 1/2/27: «para entender necesito inglés»; lee la lección entera, luego practica)
_en = sp.run(['node', '-e', '''global.window={};require("./preguntas.js");require("./lecciones.js");require("./en.js");
for(const t of window.TEMAS){const x=window.LECCIONES[t.k],e=window.LEC_EN[t.k];
 if(!e||!e.sub||!e.ojo||!e.big||!e.big.h||e.big.a.length!==2||e.big.a.some(r=>r.length!==3)||!e.es||e.es.a.length!==2||e.f.length!==x.f.length||(x.mas||[]).length!==(e.mas||[]).length||(x.mas||[]).some((m,j)=>!e.mas[j].t||e.mas[j].f.length!==m.f.length))console.log("LEC_EN "+t.k);
 for(const q of window.PREGUNTAS[t.k]||[])if(!window.EN[q.s]||!window.EN[q.s].w)console.log("no English: "+q.s)}'''], cwd=R, capture_output=True, text=True)
need(_en.returncode == 0 and not _en.stdout.strip(), 'English lessons: every topic needs LEC_EN (sub, big rule, es labels, rows, ojo, mas) and every quiz question needs English in en.js (node tools/build_en.js). Broken: ' + (_en.stdout.strip()[:300] or _en.stderr.strip()[:200]))
_rp = txt('reglas-page.js')
need(all(x in _rp for x in ("'READ THE LESSON'", "'PRACTICE'", "'ls-lang'", "'spanish-lang'", 'window.EN', 'dibujaRegla(m.k,lg)')), 'reglas-page.js: each topic must be Step 1 READ THE LESSON, Step 2 PRACTICE (inline questions with English explanations), plus the English/Español switch')
need("'en.js'" in sw and 'src="en.js"' in gram and 'src="en.js"' in txt('practica.html') and 'src="porque.js"' in gram, 'en.js (and porque.js on Reglas) must be loaded and cached')
need("langLeccion()==='en'" in txt('practica.html') and "'spanish-lang'" in txt('lecciones.js'), 'practica.html: quiz feedback must use English explanations when the language is English (default)')
if fails:
    print('❌ HARD RULE broken (see CLAUDE.md):'); [print('  -', f) for f in fails]; sys.exit(1)
print('✅ All hard rules OK')
