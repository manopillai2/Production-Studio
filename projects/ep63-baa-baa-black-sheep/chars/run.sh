#!/bin/bash
# builds the ep 63 people into storage/media/episode-63-cast: bash run.sh [teo63 teo63_hat ama63 ama63_hat nico63 nico63_hat granny63]  (specs: python make63.py)
# One Blender at a time on this PC (check `tasklist | grep -i blender` first).
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-63-cast"
mkdir -p "$OUT"
for n in ${@:-teo63 teo63_hat ama63 ama63_hat nico63 nico63_hat granny63}; do
  LOG="${TEMP:-.}/ep63_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
