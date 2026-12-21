#!/usr/bin/env python3
"""Daily Spanish text to Jacob (Jacob 12/1/26: "something to me every day, like the workout text").
launchd com.jacobfales.spanish-text runs this every 15 min. It texts ONCE a day, 9 AM to 9 PM,
the 4 daily checks + the app link. Runs for 2 months only: stops after END (Jacob 12/1/26).
Live copy: ~/Code/spanish-text/daily_text.py (launchd can't read ~/Documents). Copy it there after edits.
Usage: daily_text.py [--dry-run]"""
import json, subprocess, sys, datetime as dt
from pathlib import Path

JACOB = "+17027680090"
START, END = dt.date(2026, 12, 2), dt.date(2027, 2, 1)   # 2 months
HOURS = range(9, 21)                                      # 9 AM to 9 PM
LOG = Path.home() / "Library/Logs/spanish-text.json"      # days already texted
URL = "https://jacobfales.github.io/spanish-app/"

def message(today):
    left = (END - today).days
    return ("🇪🇸 Español de hoy\n"
            "⬜ 🗣️ Sesión 1: Hablar, 30 minutos\n"
            "⬜ ⚖️ Sesión 2: Legal, 30 minutos\n"
            "⬜ 📘 Gramática (la lección de hoy, 5 minutos)\n"
            "⬜ 🃏 Anki\n"
            f"👉 {URL}"
            + ("\n(Último recordatorio. Dile a Claude si quieres más.)" if left == 0 else ""))

def main():
    now = dt.datetime.now(); today = now.date(); dry = "--dry-run" in sys.argv
    text = message(today)
    if dry: print(text); return
    if not (START <= today <= END) or now.hour not in HOURS: return
    try: done = json.loads(LOG.read_text())
    except Exception: done = []
    if today.isoformat() in done: return
    q = text.replace("\\", "\\\\").replace('"', '\\"')
    try:
        r = subprocess.run(["osascript", "-e", f'with timeout of 60 seconds\ntell application "Messages" to send "{q}" to chat id "any;-;{JACOB}"\nend timeout'],
                           capture_output=True, text=True, timeout=90)
    except subprocess.TimeoutExpired:
        print(f"{now} osascript hung, will retry in 15 min"); return
    if r.returncode:
        print(f"{now} failed, will retry in 15 min: {(r.stderr or r.stdout).strip()}"); return
    done.append(today.isoformat()); LOG.write_text(json.dumps(done[-90:]))
    print(f"{now} texted Jacob")

if __name__ == "__main__":
    main()
