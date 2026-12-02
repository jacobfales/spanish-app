#!/bin/zsh
# HARD RULE (Jacob 11/30/26): every new Anki word or Claude correction must show up in the app's
# "Reglas, vocabulario y práctica" page. launchd (com.jacobfales.spanish-sync) runs this every 15 min:
# Anki → vocab.json → bump cache → commit → push to GitHub Pages. Does nothing if Anki is closed or nothing changed.
export PATH=/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin
cd "${0:A:h}/.." || exit 1
LOG=~/Library/Logs/spanish-sync.log
curl -s -m 5 localhost:8765 -X POST -d '{"action":"version","version":6}' | grep -q '"result"' || exit 0
find .git -name $'Icon\r' -size 0 -delete 2>/dev/null   # iCloud Finder files break git
git pull -q --rebase origin main 2>>$LOG || { echo "$(date) pull failed" >> $LOG; exit 1; }
python3 tools/sync_vocab.py >/dev/null 2>>$LOG || { echo "$(date) sync failed" >> $LOG; exit 1; }
python3 tools/sync_anki_days.py >/dev/null 2>>$LOG || echo "$(date) anki days failed" >> $LOG   # calendar's 🃏 Anki check
git diff --quiet vocab.json anki_days.json && exit 0
n=$(grep -o "spanish-v[0-9]*" sw.js | head -1 | tr -dc 0-9); sed -i '' "s/spanish-v$n/spanish-v$((n+1))/" sw.js
git add vocab.json anki_days.json sw.js && git commit -qm "Auto-sync Anki words/corrections/days (v$((n+1)))" && git push -q origin main 2>>$LOG \
  && echo "$(date) pushed v$((n+1))" >> $LOG || echo "$(date) push failed" >> $LOG
