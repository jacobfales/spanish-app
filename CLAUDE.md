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
- **Changed by Jacob 12/6: 3 errors at the END OF EACH SECTION** (not 5 at the very end). Never more than 3, never invented, no other lists. Not after the prayer.
- Opens with "Aquí están tus 3 errores grandes. ¿Los puedes encontrar?" Checklist form (☐ → ✅), one at a time.
- Claude gives ONLY his sentence. He finds the mistake himself, no hints. One retry, then it explains.
- After he finds it: short bullets "Mejor", "Lección", "Por qué", using the app's grammar lessons (`LESSONS` in app.js = one line per topic of gramatica.html; keep them in step).
- Never read the rules out loud.
- **Jacob 12/8: Anki gets ONLY those errors, and only if they were pretty bad** (change the meaning, sound very wrong, or keep repeating). Max 3 per section. None bad = save none.
- After each section's 3, save them to Anki with `anki_add_cards` (deck `Spanish::Claude Corrections`). New words go to `Spanish::Vocabulario` without being shown. Never claim it saved if it failed.
- If he does NOT ask, never correct him DURING practice.

## Home page (index.html)
- Order: title, the 3 checks, the 2 buttons, the calendar, then folded rows (El plan de hoy, Todos los temas, Cómo usarla, Antes de hablar, Hablar sin vergüenza). Rows start closed.
- Blue button "Empezar en voz" = the full session in one paste.
- "Modo carro" button = ONLY the 2 long temas (Tema 1 Plática + Tema 2 Legal). No Oración, no Calentamiento, no Tema final (Jacob 11/30). Claude switches topics BY ITSELF when each tema's time is up (he is driving). 3 errors after each tema. Keep it one simple button.
- "Todos los temas" = every topic grouped by format. Tapping one sets Tema 1; legal topics set Tema 2.
- New topics go in the `F` object in app.js. They show up in the list automatically.
- Past decisions: no debate topics (11/20), no Rome topics (11/25), no mission-style examples (11/25), no empathy rules in the prompts (11/25).

## Time (Jacob 12/6/26: "I can't keep track of the timer")
- NO timer in the app. Claude keeps the time and says «Se acabó el tiempo» by itself. `TIME` in app.js goes in EVERY prompt: full session, car, and each step.
- The prayer is the one exception: it ends with «amén», not the clock.

## App menu (Jacob 12/1): "like an Apple app"
- `nav.js` on every page: the SAME 4 places on both. Wide screen = left sidebar, phone = bottom tab bar (Hoy, Reglas, Práctica, Vocabulario). Never list topics in the sidebar (Jacob 12/20/26: "too much in the sidebar").
- Reglas shows ONE section at a time from the #hash, with ← Anterior / Siguiente → buttons. No hash = title, menu and "Todas las reglas".
- New Reglas section = add it to TEMAS or the label list in nav.js, plus the topic menu (`.toc`) and the "Hoja de repaso" in gramatica.html.
- No duplicate buttons (Jacob 12/2): each speaking step has ONE button ("Copiar y abrir chat"). No back bar or extra links on Reglas, and no Reglas button on the home page. The menu covers them. The topic list lives at the top of the Reglas page on every screen size.

## Reglas page (gramatica.html)
- RULE (Jacob 11/30, changed 12/1): one grammar topic a day, IN ORDER 1→15→1, moving on only after he finishes the quiz. `hoy.js` gets today's topic from `DIAS.topic()` and shows ONE short plain line at the top of the Reglas page only ("Recordatorio: un tema de gramática al día. Hoy: X."). It's just his own reminder. NOT on the speaking page, and not a big card. The topic list comes from TEMAS in preguntas.js.
- The top menu is plain numbered rows in groups, no box, no dots. "Hoja de repaso" (all rules on one page) is folded under it. Never go back to rows of colorful bubbles.
- Each rule has "🎯 Tus errores reales" with 1-3 REAL mistakes from his Anki deck `Spanish::Claude Corrections`. Never invent examples.

## Vocabulary and corrections sync (HARD RULE, 11/30)
- `vocab.json` is MADE by `tools/sync_vocab.py` from Anki. Don't hand-edit it.
- New Anki words and corrections must ALWAYS show up in the app. launchd job `com.jacobfales.spanish-sync` runs `~/Code/spanish-app-sync/tools/auto_sync.sh` every 15 min. Log: `~/Library/Logs/spanish-sync.log`.
- The robot works in `~/Code` because macOS blocks background jobs from reading `~/Documents`.
- "✏️ Mis correcciones" must keep its 📝 Practicar button (shows "Dijiste…", he picks the right way).

## Anki from the phone
- Claude's Anki connector uses the permanent address `https://anki-jacob.tail227099.ts.net/<secret>/mcp`. That is Tailscale Funnel on port 443 from a 2nd node (launchd `com.jacobfales.anki-ts`) → `~/.claude/mcp/anki/http.js`.
- It must stay on port 443. claude.ai can't reach other ports.
- Voice backup (12/8/26): phone voice chat often can't see custom connectors like Anki (Claude bug anthropics/claude-ai-mcp#1368), but it can use Google Drive. So the prompt tells it to make a Drive file "Anki Inbox - <date>" with `ERROR: x = y` / `PALABRA: x = y` lines. `~/.claude/mcp/anki/inbox_watch.py` (launchd `com.jacobfales.anki-inbox`, every 2 min) adds them to Anki, then trashes the file.
- Never go back to cloudflared quick tunnels. Their URL changed about twice a day and broke the phone connector.

## Practice design (research 11/30: `~/Documents/Research/2026-11-30-spanish-grammar-practice.md`)
- Guess first, show the rule AFTER the answer.
- Typed answers beat multiple choice. Mix rules in one session. Missed items come back later (spacing).
- Use his own mistakes as practice. Keep sessions about 10 minutes.

## Practice calendar (Jacob 12/1)
- Top of the HOME page, under the title (`index.html` `id="cal"`, `dias.js`, CSS in app.css; Jacob 12/1 moved it from Reglas): a "Hoy" checklist (✅/⬜) + a month calendar. Each day has 3 checks, like the lifting tracker:
  - 🗣️ Hablar = he tapped any "start speaking" copy button (copyText in app.js).
  - 📘 Gramática = he reached the END of today's topic quiz (full set, not "repasar").
  - 🃏 Anki = he reviewed a `Spanish` deck that day. `tools/sync_anki_days.py` → `anki_days.json`, pushed by auto_sync every 15 min (Mac awake + Anki open).
- Green day = all 3. Small dots = which ones he did.
- Grammar goes IN ORDER, one topic a day (1 → 15 → 1). It moves to the next topic only after he finishes one. A skipped day keeps the same topic. `hoy.js` reads it from `DIAS.topic()`.
- Hablar and Gramática are saved on the phone only (localStorage `dias-log`).

## Daily text (Jacob 12/1)
- launchd `com.jacobfales.spanish-text` runs `~/Code/spanish-text/daily_text.py` every 15 min. It texts Jacob ONCE a day, 9 AM to 9 PM: the 3 checks + the app link.
- Runs 12/2/2026 to 2/1/2027 only (2 months). Repo copy: `tools/daily_text.py`. After an edit, copy it to ~/Code/spanish-text.
- Log: `~/Library/Logs/spanish-text.log`. Days already texted: `~/Library/Logs/spanish-text.json`.

## Why you're wrong (Jacob 12/1)
- A wrong tap shows "Tú: «X». …" (why HIS pick is wrong) above the right answer.
- Reasons live in `qbank/porque_<topic>.json` → `node tools/build_porque.js` makes `porque.js`. New quiz questions need reasons too, or check.py fails.
- Vocab and Mis errores quizzes make their reasons on the fly (word meaning / "Así lo dijiste antes").

## Style
- **`look.css` is the look (Jacob 12/20/26: "too many boxes... I need everything to simplify"). It loads LAST on every page.** Group with space and thin lines, not boxes. Never a box inside a box. Serif titles, one blue button per screen, no emoji in menus or buttons. Color only on grammar parts (it teaches) or green = done. At most one soft filled box per lesson (the big idea).
- To go back to the old look: git tag `before-calm-look`.
- Calm and simple. No clutter, no new colors, no extra screens unless he asks.
- Keep the app text in Spanish. Explain changes to Jacob in short, plain-English bullets.

## His real mistakes in the quizzes (Jacob 12/2/26)
- `qbank/mios.json`: one quiz question per REAL mistake from his Claude corrections (vocab.json, top "Correcciones"), in the topic it fits. `m` = what he said. Never invent one.
- In the quiz: badge "🎯 Ya cometiste este error con Claude", and after answering "🎯 Antes le dijiste a Claude: «…»". Menu shows "🎯 N errores tuyos" per topic.
- New corrections sync to "Mis errores" by themselves. To put one in a topic quiz too, add it to mios.json and run `node tools/build_bank.js`.
- 16. Concordancia (#concordancia, key `conc`, Jacob 12/2/26): he struggles with it. Questions qbank/conc.json + porque_conc.json + libro_conc.json; his mistakes in mios.json "conc".
- 17. Voseo (#voseo, key `voseo`, Jacob 12/2/26): full section. qbank/voseo.json + porque_voseo.json + libro_voseo.json. No 'mine' box yet: he has no real vos mistakes (never invent).
- Grammar groups (Jacob 12/2/26 "organize the grammar parts better"): 17 topics in 6 groups, numbered in this order (= daily order): Pronombres (SE, Lo/le, Gustar) · Verbos (Ser/estar, Pasado, Subjuntivo, Verbos que se confunden) · Tú, usted y vos (Tú/usted/vos, Voseo) · Palabras (Género, Concordancia, Acentos, Falsos amigos) · Palabras que unen (Por/para, Preposiciones, Conectores) · Repaso (Errores comunes). Group = 5th field in build_bank.js TEMAS; nav.js, gramatica.html (sections, toc, tiles) and practica menu follow it. A new topic goes inside its group, then renumber everywhere.
