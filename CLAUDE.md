# Spanish app: HARD RULES (read before ANY change)

Jacob's daily Spanish practice app. Live at https://jacobfales.github.io/spanish-app/ (GitHub Pages, from `main`).
Jacob is new to code. He wants it **simple, calm, and not overwhelming**. When unsure, ask him before redesigning.
Before you push, run `python3 tools/check.py`. GitHub runs the same check on every push, and a red ❌ means a rule below broke.

## How to change the app safely
1. `git pull` FIRST. The copy on the Mac (`~/Documents/Spanish/spanish-app`) can be behind GitHub. On 11/30 an edit was lost because of this.
2. Edit in `~/Documents/Spanish/spanish-app`. NEVER edit `~/Code/spanish-app-sync`. That copy belongs to the auto-sync robot.
3. On every change, bump `CACHE` in `sw.js` (`spanish-vN` → `spanish-vN+1`). Without it, the phone keeps the old version.
4. Run `python3 tools/check.py`, then commit and push.
5. Check the live site shows the new version: `curl -s https://jacobfales.github.io/spanish-app/sw.js | grep CACHE`.
6. If git breaks with `bad object refs/Icon`, delete the empty iCloud files: `find .git -name $'Icon\r' -size 0 -delete`.

## Corrections (`FIX` in app.js), Jacob 11/30
- **REGLA #1 (top of FIX): whenever he ASKS for a correction ("corrígeme", "¿está bien dicho?", "¿cómo se dice…?"), Claude gives it RIGHT AWAY. It never says "we'll do it at the end." This beats every other rule.**
- **Two kinds (Jacob 12/30/26, updated 1/2/27):** Mañana (obra + plática) = NO corrections unless he asks, and MIS 3 ERRORES only ONCE, at the very end of the morning, not between the obra and the plática (`FIX_MAÑANA`, `TIME_MAÑANA`; Jacob 1/2/27: "Con las conversaciones normales no tienes que corregirme hasta el final."). Noche + carro (translation) = after EVERY turn, «• Bien» or an exact list: «• Mejor:», «• Faltó:», «• Cambió: x → y», «• Sobró:», EVERY error of that sentence (Jacob 1/2/27: "tiene que decirme exactamente lo que falte en las oraciones"). When wrong he REDOES the sentence («Otra vez», up to 3 tries). Then only the 3 biggest of that part at the end go to Anki (`FIX_TRAD`).
- **Changed by Jacob 12/6: 3 errors at the END OF EACH SECTION** (not 5 at the very end). Never more than 3, never invented, no other lists. Not after the prayer.
- Opens with "Aquí están tus 3 errores grandes. ¿Los puedes encontrar?" Then one at a time: «Error 1: «frase». ¿Cuál es el error?». NO ☐/✅ list (1/2/27: voice read it aloud every time, "un poco cansado"). After he finds it: only • Mejor + • Por qué (one short line). `CORTO Y DIRECTO` rule in VINETAS: max 3 bullets, no over-explaining.
- Anki delete (1/2/27): the Anki connector (~/.claude/mcp/anki/anki_core.js, not in this repo) has `anki_delete_cards`. It only deletes notes tagged added-by-claude from the last 7 days; every delete is logged in ~/.claude/mcp/anki/deleted.log. The prompt tells Claude to delete its own duplicates.
- Claude gives ONLY his sentence. He finds the mistake himself, no hints. One retry, then it explains.
- After he finds it: short bullets "Mejor", "Lección", "Por qué", using the app's grammar lessons (`LESSONS` in app.js = one line per topic of gramatica.html; keep them in step).
- Never read the rules out loud.
- **Jacob 12/8: Anki gets ONLY those errors, and only if they were pretty bad** (change the meaning, sound very wrong, or keep repeating). Max 3 per section. None bad = save none.
- After each section's 3, save them to Anki with `anki_add_cards` (deck `Spanish::Claude Corrections`). New words go to `Spanish::Vocabulario` without being shown. Never claim it saved if it failed.
- If he does NOT ask, never correct him DURING practice.
- **Jacob 12/30/26: ONE card per thing.** Never a word card plus a sentence card for the same thing. If he asks for a card with his sentence, only that one (full sentence front, English back).

## The plan (Jacob 12/30/26) — read this first
- **Goal: the Spanish phone interview (ACTFL OPI, "Superior") on June 1, 2027 = Approved court interpreter. Then the oral exam Nov 15-19, 2027 = Certified.** He was Advanced Low in Nov 2025, so 3 levels up.
- **Every day: 2 sessions of 30 minutes, both one paste into a Claude voice chat** (Jacob 12/30/26: "I command-V into the chat and it keeps track of exactly where we're at and when I need to change"). After that: the grammar lesson and Anki (keep them as they are).
  - **Mañana · 30 min · Hablar** (`#go`, block `h`), since 1/2/27 EVERY day: Oración → **En la obra** 15 min (`OBRA`, one scene a day, `obraHoy()`) → **Plática** 15 min (meet the day's person from `PEOPLE`, then one common everyday topic from `COMUNES`, 16 topics, each climbs CUÉNTAME → OPINO → ¿Y SI…?) → MIS 3 ERRORES of the whole morning. "Otro tema" picks the plática topic. Research on common topics: Dunbar 1997 / Szala 2025 (most talk is about our lives and people), Pew 2024 (what's happening with me 69%, work or school 46%, pets 33%).
  - **Noche · 30 min · Traducción** (`#go2`, block `l`): **Noticiero en vivo** ~20 turns (Claude = English TV newscaster, he interprets into Spanish live, `NOTICIAS` = first story of the day) → 3 errors → **Legal, en la corte** ~20 turns (consecutive court scene of the day) → 3 errors. NO timer screen and NO vocab words (Jacob 12/30/26: "when I click Noche it should just pull up the Claude session and a paste. That's it." + "I don't want to do any vocab words here. It's all on Anki."). The button only copies + opens Claude. Claude counts the turns itself and switches (`TIME`).
- **3 errors at EVERY switch** at night (noticiero, then legal). In the morning only at the end (1/2/27).
  - **Modo carro · Legal por voz** (`#go3`, outlined, `CARRO` = block `c`, Jacob 12/30/26: "and modo carro I want that"): VOY MANEJANDO → court scene (~20 turns) → 3 errors → `ESCENA2[DAY%4]` (~20 turns) → 3 errors. No words, no timer screen: copy + open Claude only, Claude counts turns. Checks off the night (`l`).
- **How Claude talks (`HABLA`, Jacob 12/30/26: "make the prompts instruct exactly how it should speak like a human"):** a real Mexican on a phone call, 1-3 sentences, react first («¿En serio?», «No manches»), few and varied markers (pues, o sea, este…), never assistant phrases («¡Excelente pregunta!», «Como mencionaste»…), no lists or summaries, a life of its own, «¿Mande?». Mañana carries it (not the formal practice interview). Night/car: `TONE.formal` = each role talks like real people there (witness with hesitations, judge formal), no comments between turns.
- **Claude model:** voice mode uses the last model picked in text chat (fastest version of it). Keep Opus for these long prompts; switch to Sonnet only if replies lag. Voice language = Spanish (Latin America).
- "None of that fancy stuff": no artifacts, no word drill in the morning or night chat. The on-screen legal page (`examen.html`) stays under Más → "Práctica legal en pantalla".
- Old plans: git tag `before-two-sessions` (single session), and history before v142 (Sesión 1 Hablar + Sesión 2 Legal page + Modo carro).
- Research: `~/Documents/Research/2026-12-21-legal-words-and-superior-spanish.md` and `2026-12-21-legal-interpreter-test.md`.

## Home page (index.html)
- **Picture look on top (Jacob 1/2/27: "i like photos... maybe a bit more like this", from his own mockup):** a rounded header with a drawn Mexican landscape (volcano, sun, agave; inline SVG `hero-art`) holding the title, the big goal number and "Sigue:". Then "Hoy" + "X de 4" with 4 little bars (`#hoy-prog`), then 3 picture cards = the 3 big buttons: Mañana (papel picado, sunset), Noche (courthouse, moon), Modo carro (car on the road, full width). Tap a card = copy + open Claude. Done = green ✓ top right (`.hecha`), the picture stays. Under them: Gramática, Anki, Con un nativo. Calendar on the right on wide screens. Drawings are our own SVG, no photo files. This replaced the plain list + blue buttons (Jacob 1/1/27: "se ve muy fea").
- **El plan de hoy + Más = Apple-style grouped lists (Jacob 1/2/27: "deben verse mejor"):** each group is one soft rounded card (`var(--card)`) with thin lines between rows; the group label (TU META…) sits ABOVE the card. Every Más row has a small colored icon tile (`.ico`, inline SVG, `--ic` color). El plan rows show the number in a tile with the color of its picture card (Mañana warm, Noche navy). A new Más row needs an `.ico` too.
- Order: title, the goal line (Jacob 12/22/26: BIG number "161 días hasta mi meta: la prueba de español, 1 de junio", `#meta-l` in app.js) and the next date, the checks, the 2 big session buttons, the calendar, "El plan de hoy" (2 steps: number 1/2 on the left, short name Hablar/Legal, today's topic under it), then **"Más"** (Jacob 12/22/26: "organize the bottom") with folded rows in 3 small groups: *Tu meta* (Mi meta y las fechas, Actitud mental) · *Para subir de nivel* (Cómo subir 3 niveles, Hablar con un nativo, Sonar más mexicano) · *La app* (Cómo usarla, Mover mis días). All rows there are the same size as the session rows (17px, not big serif). A new row goes in one of those groups, never loose. **Para subir de nivel look (Jacob 1/2/27: "se ve feo, mucho texto... me gusta el contenido, solamente cómo se ve"):** Cómo subir 3 niveles = level ladder (Avanzado bajo → Superior) + numbered tip cards (5 parts as a mini list, connectors as chips, the «¿y si…?» example in italics) + a video card; Hablar con un nativo = tappable cards + the «Pídeles» quote box. Same words as before: change looks, never the content.
- **Two big buttons on top (Jacob 12/30/26):** `#go` = **Mañana · 30 min · Hablar**, `#go2` = **Noche · 30 min · Traducción**. All copy the prompt and open Claude. No timer. `onDias` in app.js: a done session shows ✓ and no color. When both are done, the line under them points to Gramática, then "Solo falta Anki". Modo carro and the 1-hour prompt were dropped.
- **Variety (Jacob 12/22/26; replaced 1/2/27):** The obra scene and the plática topic change every day, in order. `temas.js` (SUBIR, 30 topics) now only feeds the Entrevista de práctica.
- **Mañana (30 min, one paste, hands-free):** Oración → obra 15 → plática 15 → 3 errors at the end (1/2/27).
  - `temas.js` = 30 topics. Each climbs like the real interview: c = tell me (story), o = your opinion, z = the other side (said calmly, never a fight), y = what if. No debates as a game (11/20), no Rome topics, no mission-style examples (11/25).
  - `FOCO` = each month leans on one step. From April there is a practice interview (`Entrevista de práctica`): Sundays in April, Sundays and Wednesdays in May. He can pick it any day under "Otro tema".
  - The 5 easy topics (`TALK`) stay under "Otro tema" for a tired day.
- **Noche (30 min, one paste):** noticiero en vivo 15 → 3 errors → legal en la corte 15 → 3 errors. `examen.html` (on-screen legal practice) is an extra under Más.
- Dates live in `#fechas` (data-d = last useful day, data-s = the short line on top). Check them when Utah posts changes. The English test is only Feb 4-5 or Aug 5-6; there is none in March.
- "Actitud mental" (he is afraid he can't do it): only sourced, honest lines. Never promise he will pass. No empathy rules in the prompts (11/25).
- Removed for good: warm-up, closing tema, 4-3-2, Escena con sorpresa, Pónganse de acuerdo.

## Chat title + pause (Jacob 12/25/26)
- The FIRST line of every session prompt is the chat's name: `Conversación: tema 1 · tema 2` (Hablar) or `Legal: escena 1 · escena 2` (car). Claude names the chat from it. The EMPIEZA line makes Claude say today's topics out loud first.
- `PAUSA` in app.js goes in every prompt: «pausa» stops the clock, «resume»/«seguimos» picks up where it left off («resume» means continue, not summarize).

## Time (Jacob 1/1/27: "deben cuadrar tiempo y cuando lleguemos al final, debes notificarme")
- NO timer screen anywhere: not in this app, not in the Claude chat (no artifact, no sidebar). Every button only copies the prompt and opens Claude.
- `TIME` in app.js = «TÚ LLEVAS EL TIEMPO»: Claude keeps the 30 minutes by counting his turns. `planDe` gives each part minutes + turns (Mañana: oración → 25 min ~25 answers (entrevista ~30) → 3 errors, last 5 min; Noche: noticiero 15 min ~20 turns + legal 15 min ~20 turns; carro 15 + 15). At the count: «Tiempo.» → 3 errors → «Ahora: …» → next part on its own. «siguiente» switches early.
- Asked how long is left: «Faltan como X minutos.» (estimated from turns left). At the very end, after the last 3 errors: «¡Se acabó el tiempo! Ya son los 30 minutos. Terminamos por hoy.»
- Still never: "I don't have a clock", "look at your timer" (12/30 complaint). It is an ESTIMATE from turns, not a real clock; tell Jacob that if he asks.
- check.py blocks TIMER_HTML / showTimer / the chat artifact from coming back. The old in-app timer (30 s silence pause, Hablaste) is in git at 7fa78dc if he ever asks.
- History: 12/6 Claude counted answers (drifted), 12/25 Hammerspoon box (removed, don't bring back), 12/25 artifact in the chat (removed 12/30, he hated the sidebar). 12/30 in-app timer (v138-v144), removed in v145. 12/30-1/1 Claude counted turns but never spoke about time. 1/1/27 (v162): Claude speaks time: minutes per part, «Faltan como…», end notice.

## App menu (Jacob 12/1): "like an Apple app"
- `nav.js` on every page: the SAME 3 places on both. Wide screen = left sidebar, phone = bottom tab bar, in this order: **Hoy, Práctica, Reglas** (Jacob 12/22/26: Práctica = today's lesson, rules then practice; Reglas goes last). Never list topics in the sidebar (Jacob 12/20/26: "too much in the sidebar").
- Reglas shows ONE section at a time from the #hash, with ← Anterior / Siguiente → buttons. No hash = title, menu and "Todas las reglas".
- New Reglas section = add it to TEMAS or the label list in nav.js, plus the topic menu (`.toc`, with its example) and the "Hoja de repaso" in gramatica.html.
- No duplicate buttons (Jacob 12/2): one blue button per screen (except Hoy: the 2 session buttons, Jacob 12/22/26); each step has one "Copiar y abrir chat". No back bar or extra links on Reglas, and no Reglas button on the home page. The menu covers them. The topic list lives at the top of the Reglas page on every screen size.

## Reglas page (gramatica.html)
- **Picture look (Jacob 1/2/27: "las lecciones se ven mal... quiero que todo se vea bonito"):** Reglas top = rounded header with a drawn bookshelf + open book (`.rg-hero`), each topic group = soft card with the number in a colored tile (group color). One topic = title band in its color, rule rows / Ojo / Tus errores / Más detalles each in a soft card. Práctica home = today's lesson in a picture card (desk, lamp, open book: `LEC_ART` in practica.html) with a white Empezar button; Todos los temas / Más práctica as cards. On phones the drawing sits at the bottom of the card so text never covers it.
- **Extra visible parts of a topic (`mas` in lecciones.js, Jacob 1/2/27):** a topic can add blocks under its 3 rows: `mas:[{t:'title', f:[3 rows]}]`, same row rules (check.py checks them). Gustar (Jacob 1/2/27 «lección sobre verbos como gustar») → «Otros verbos que funcionan igual» (encantar, doler, faltar), «Cuidado: cambian de sentido» (caer bien, quedar, gustar a alguien), «Detalles que casi todos fallan» (con verbo = gusta, a mí me, también/tampoco) + 10 quiz questions in qbank/gus.json. First use: Ser y estar → «Ser en pasado: era o fue» + «Es + palabra, sin decir quién» (he said "no tengo ni idea de cómo usarlos"). More examples sit in Más detalles; 10 quiz questions for them are in qbank/ser.json. Research: `~/Documents/Research/2027-01-02-ser-era-fue-impersonal.md`.
- RULE (Jacob 11/30, changed 12/1): one grammar topic a day, IN ORDER 1→15→1, moving on only after he finishes the mini lesson. `hoy.js` gets today's topic from `DIAS.topic()` and shows ONE short plain line at the top of the Reglas page only ("Un tema al día, en orden. Hoy: X."). It's just his own reminder. NOT on the speaking page, and not a big card. The topic list comes from TEMAS in preguntas.js.
- The top menu is numbered rows in groups, no box, no dots. Each row = number, topic, and one short example with the key word in color. ONE color per group (Jacob 12/20/26: "make it look better", the plain grey list was too flat). "Hoja de repaso" (all rules on one page) is folded under it. Never go back to rows of colorful bubbles.
- **Each topic page = 2 clear steps (Jacob 1/2/27: "the full lesson, I read it, and then after I do some practice problems... the dividers need to be clearer"):** title + English/Español switch → big numbered divider **1 READ THE LESSON** → "The most important rule" card (one question, 2 answers) → "The 3 main rules" card with the WRONG/RIGHT trap → `mas` cards → Tus errores reales → "More details (in Spanish)" folded (older drawings, tables, lists) → divider **2 PRACTICE** → 5 tap questions right there, with the explanation under each → practice buttons. Built by reglas-page.js + `dibujaRegla(k, lang)` in lecciones.js. New extra content goes in Más detalles, as rows, never as a paragraph.
- **Lessons and explanations are in ENGLISH by default (Jacob 1/2/27: "para entender necesito inglés... las explicaciones tendrán que estar en inglés").** This overrides "app text in Spanish" for lessons and quiz explanations only. English text: `LEC_EN` in lecciones.js (sub, big, es labels, f, ojo, mas; lines up with LECCIONES) and `en.js` = every quiz question's English explanation + why-wrong reasons, built by `node tools/build_en.js` from `qbank/en_<topic>.json` + `qbank/en_extra.json` (his own-mistake reasons). The switch saves `localStorage['spanish-lang']` ('en' default, 'es'); practica.html feedback follows it. A new quiz question or topic needs its English too: check.py fails otherwise. Examples and practice sentences stay in Spanish.
- Each rule has "Tus errores reales" with 1-3 REAL mistakes from his Anki deck `Spanish::Claude Corrections`. Never invent examples.

## Sonar más mexicano (gramatica.html#mexicano, Jacob 12/21/26)
- He asked for the 3 best tips to sound more Mexican, NOT pronunciation, plus how to say "side note". Opens from one row on Hoy (under Hablar sin vergüenza) and the Hoja de repaso. Not a tab, not a daily topic.
- 3 habits (thinking words, soft asking, whole phrases) + «Side note». Same row format as the lessons (`.rg`). Never add a slang list.
- Later the same day he asked for the accent too, simple ("los gringos hablan en la garganta"): last part, 5 rows (tongue, r, vowels, p/t/k, s). The advice is FORWARD in the mouth, not in the throat.
- Research: `~/Documents/Research/2026-12-21-sound-more-mexican.md`.

## Vocabulary and corrections sync (HARD RULE, 11/30)
- No Vocabulario tab (Jacob 12/20/26: "do we really need the vocab on the app if it's all going to Anki anyway"). Anki is where he studies words. The list stays one tap in: Práctica → Más práctica → Palabras y mis correcciones.
- `vocab.json` is MADE by `tools/sync_vocab.py` from Anki. Don't hand-edit it.
- New Anki words and corrections must ALWAYS show up in the app. launchd job `com.jacobfales.spanish-sync` runs `~/Code/spanish-app-sync/tools/auto_sync.sh` every 15 min. Log: `~/Library/Logs/spanish-sync.log`.
- The robot works in `~/Code` because macOS blocks background jobs from reading `~/Documents`.
- "✏️ Mis correcciones" must keep its 📝 Practicar button (shows "Dijiste…", he picks the right way).

## Anki = only the Catch-up deck (Jacob 12/25/26)
- He studies ONLY "00 Catch-up (do first)": 50 cards a day (all due cards first, then random new cards from every deck, Legal INCLUDED). Legal (all 280 court-test words from qbank/legal.txt + older legal words) is its own top deck AND mixed into Catch-up. Jacob 12/30/26: "the legal should be in between... I wanted them there." Never take Legal out of the Catch-up search (add-on KEY v6; v5 did that by mistake).

## Anki from the phone
- Claude's Anki connector uses the permanent address `https://anki-jacob.tail227099.ts.net/<secret>/mcp`. That is Tailscale Funnel on port 443 from a 2nd node (launchd `com.jacobfales.anki-ts`) → `~/.claude/mcp/anki/http.js`.
- It must stay on port 443. claude.ai can't reach other ports.
- Voice backup (12/8/26): phone voice chat often can't see custom connectors like Anki (Claude bug anthropics/claude-ai-mcp#1368), but it can use Google Drive. So the prompt tells it to make a Drive file "Anki Inbox - <date>" with `ERROR: x = y` / `PALABRA: x = y` lines. `~/.claude/mcp/anki/inbox_watch.py` (launchd `com.jacobfales.anki-inbox`, every 2 min) adds them to Anki, then trashes the file.
- Never go back to cloudflared quick tunnels. Their URL changed about twice a day and broke the phone connector.

## Mini lesson (`practica.html?t=key`, Jacob 12/20/26: "cycle the grammar lessons and practices... good and look simple")
- Práctica tab = today's lesson with one blue button. Everything else is folded (Todos los temas, Más práctica).
- One lesson = about 5 min, one thing per screen: 1 question to try → the short rule (`lecciones.js`: f = 3 short rows [key word, what it does, example with the *key part*, English], no / si = the trap, d = say it aloud) → 5 more on the topic (1 typed) → 2 review questions from other topics → missed ones again until right → say it out loud.
- Order inside a topic: due misses, his real mistakes, never seen, oldest. So each cycle (18 days) shows new questions. Saved on the device (`practica-mem`). A miss comes back the next day, then +3, then +7.
- **One clean format for all 18 (Jacob 12/20/26: "this is not clean enough").** Never a rule written as a sentence. `dibujaRegla()` in lecciones.js draws the 3 rows and the trap, the same in the lesson and at the top of each Reglas topic.
- While he is in a lesson or quiz there are no tabs: ✕, the progress bar, one thing, one button at the bottom. After he answers, the blank fills in and the reason comes in short labeled rows.
- Finishing the mini lesson checks off Gramática. The long sets are optional: `&modo=todas` (all questions) and `&modo=libro` (writing).
- New topic = add it to lecciones.js too (check.py enforces it). Research: `~/Documents/Research/2026-12-20-grammar-mini-lessons.md`.

## Practice design (research 11/30: `~/Documents/Research/2026-11-30-spanish-grammar-practice.md`)
- Guess first, show the rule AFTER the answer.
- Typed answers beat multiple choice. Mix rules in one session. Missed items come back later (spacing).
- Use his own mistakes as practice. Keep sessions about 10 minutes.

## Practice calendar (Jacob 12/1, changed 12/21/26)
- `dias.js`. From 12/22/2026 a day has 4 checks; green = all 4. Days before that keep the old 3 (no Legal).
  - h = Mañana (tapped the button). l = Noche (tapped the button, or did the 3 steps w, x, c on examen.html). g = finished today's mini lesson. Anki = reviewed any `Spanish` deck (`tools/sync_anki_days.py` → `anki_days.json`, pushed by auto_sync every 15 min).
  - n = talked with a native speaker ("Hoy sí" button), counted Monday to Sunday, goal 2. It does not change the green days.
- Grammar goes IN ORDER, one topic a day (1 → 18 → 1). A skipped day keeps the same topic. `hoy.js` reads it from `DIAS.topic()`.
- Saved on the phone only (localStorage `dias-log`). The screen is drawn first and Anki after, so the button works on weak signal.

## Sesión 2 · Legal (`examen.html`, Jacob 12/21/26)
- For Utah's court interpreter ORAL exam (NCSC). The menu stays at 3 places. 3 steps, one blue button = the next one:
  1. **10 palabras** (5 min): sees English, says Spanish, taps Ver, La supe / Otra vez. Missed ones come back. 280 words = 28 days, in order (moves on only after a day that was done).
  2. **Una parte del examen** (10 min), the one he has done least: A la vista, Consecutiva (2 repeats), Simultánea (100 → 110 → 120 words a minute). Do it → tap the units he missed → % against 70 → say the missed ones aloud. Scores in `examen-log`.
  3. **Escena con Claude** (15 min) with the day's words; every 3rd day a video to translate.
- **Words: edit `qbank/legal.txt`, then `python3 tools/build_palabras.py` (makes `palabras.js`), then `python3 tools/legal_to_anki.py` (adds only new ones to `Legal`, groups of 5, English first).** The real test's words are secret; never say these are "the" words. Chosen from the California, Oregon, Washington and Massachusetts court lists plus idioms, false friends and spoken words, because the exam scores those too.
- `Legal` is its own top deck in Anki, next to Iglesia, Spanish and Work (Jacob 12/22/26), NOT under Spanish.
- Legal has its own Anki limit (10 new a day, preset "Examen legal · 10 nuevas"). The other Spanish decks stay at 5.
- The time runs by itself (a bar, no numbers). His recording never leaves the phone.
- Texts live in `examen-datos.js` (all invented; never copy NCSC scripts). Spanish must be checked by a second reviewer before shipping. After changing a spoken line run `python3 tools/build_examen_audio.py`.

## Mover mis días (Jacob 12/21/26)
- The iPhone keeps the old icon until the app is added again, and each home screen icon has its OWN saved days. `mover.js` + the last folded row on Hoy: Copiar in the old app, Pegar in the new one. It adds days, never deletes.
- Once he says he moved them, the row can go. Never tell him to delete the old app before the new one shows his days.

## Daily text (Jacob 12/1)
- launchd `com.jacobfales.spanish-text` runs `~/Code/spanish-text/daily_text.py` every 15 min. It texts Jacob ONCE a day, 9 AM to 9 PM: the 4 checks + the app link.
- Runs 12/2/2026 to 2/1/2027 only (2 months). Repo copy: `tools/daily_text.py`. After an edit, copy it to ~/Code/spanish-text.
- Log: `~/Library/Logs/spanish-text.log`. Days already texted: `~/Library/Logs/spanish-text.json`.

## Why you're wrong (Jacob 12/1)
- A wrong tap shows "Tú: «X». …" (why HIS pick is wrong) above the right answer.
- Reasons live in `qbank/porque_<topic>.json` → `node tools/build_porque.js` makes `porque.js`. New quiz questions need reasons too, or check.py fails.
- Vocab and Mis errores quizzes make their reasons on the fly (word meaning / "Así lo dijiste antes").

## Style
- **`look.css` is the look (Jacob 12/20/26: "too many boxes... I need everything to simplify"). It loads LAST on every page.** Group with space and thin lines, not boxes. Never a box inside a box. Serif titles, one blue button per screen (Hoy has 2, Jacob 12/22/26), no emoji in menus or buttons. Color only on grammar parts (it teaches) or green = done. At most one soft filled box per lesson (the big idea).
- To go back to the old look: git tag `before-calm-look`.
- Calm and simple. No clutter, no new colors, no extra screens unless he asks.
- Keep the app text in Spanish. Explain changes to Jacob in short, plain-English bullets.

## His real mistakes in the quizzes (Jacob 12/2/26)
- `qbank/mios.json`: one quiz question per REAL mistake from his Claude corrections (vocab.json, top "Correcciones"), in the topic it fits. `m` = what he said. Never invent one.
- In the quiz: badge "Ya cometiste este error con Claude", and after answering "Antes le dijiste a Claude: «…»". They come first in the mini lesson.
- Jacob 12/22/26: "incorporate my errors in the grammar practices". All 76 corrections now have a question in mios.json. Keep it that way: when new corrections show up in vocab.json, add one question each (in its topic, `m` = what he said, his wrong option first in `x` with «Así lo dijiste.»), then `node tools/build_bank.js`.
- New corrections sync to "Mis errores" by themselves. To put one in a topic quiz too, add it to mios.json and run `node tools/build_bank.js`.
- 16. Concordancia (#concordancia, key `conc`, Jacob 12/2/26): he struggles with it. Questions qbank/conc.json + porque_conc.json + libro_conc.json; his mistakes in mios.json "conc".
- 17. Voseo (#voseo, key `voseo`, Jacob 12/2/26): full section. qbank/voseo.json + porque_voseo.json + libro_voseo.json. No 'mine' box yet: he has no real vos mistakes (never invent).
- 5. Siento / me siento (#sentir, key `sentir`, Jacob 12/25/26: "siento, en contra de me siento"): sentir + una cosa or «que» vs sentirse + cómo estás; ser/estar only as a side note. Sits right after Ser/estar, so everything after moved down one. qbank/sentir.json + porque_sentir.json + libro_sentir.json. His «Me siento hormigueo» mistake moved from verbos to sentir in mios.json.
- Grammar groups (Jacob 12/2/26 "organize the grammar parts better"): 18 topics in 6 groups, numbered in this order (= daily order): Pronombres (SE, Lo/le, Gustar) · Verbos (Ser/estar, Siento/me siento, Pasado, Subjuntivo, Verbos que se confunden) · Tú, usted y vos (Tú/usted/vos, Voseo) · Palabras (Género, Concordancia, Acentos, Falsos amigos) · Palabras que unen (Por/para, Preposiciones, Conectores) · Repaso (Errores comunes). Group = 5th field in build_bank.js TEMAS; nav.js, gramatica.html (sections, toc, tiles) and practica menu follow it. A new topic goes inside its group, then renumber everywhere.

## Viñetas siempre (HARD RULE, 1/2/27)
- Jacob: "Quiero que las respuestas estén en viñetas siempre... una regla fuerte que no se puede romper fácilmente."
- `VINETAS` in app.js is the FIRST rule after the title in every session prompt, and a reminder sits right before EMPIEZA AHORA. Same in examen.js `juegoDeRoles`.
- tools/check.py blocks any push that removes it. Never add "no hagas listas" to a prompt.

## Ojo boxes: wrong vs right (1/2/27)
- look.css end: `.rg-no` = red row, label "✕ ASÍ NO · INCORRECTO", struck through. `.rg-si` = green row, label "✓ ASÍ SÍ · CORRECTO", bold. CSS only, works on every Ojo box (lecciones.js + gramatica.html #mexicano).

## SE impersonal + SE en pasado (1/2/27)
- Jacob meant SE (se dice, se vende, se podía), not SER. Research: ~/Documents/Research/2027-01-02-se-impersonal-pasado.md.
- lecciones.js `se.mas`: «SE impersonal: ¿singular o plural?» (sin cosa, persona con «a», uno se…) and «SE en pasado» (se podía, se decía que, se vendieron).
- +10 quiz questions in qbank/se.json + porque_se.json (rebuild with build_bank.js / build_porque.js).
