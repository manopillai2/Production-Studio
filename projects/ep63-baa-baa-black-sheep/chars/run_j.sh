#!/bin/bash
# ep 63 v4: builds the Jingle-style sheep into storage/media/episode-63-cast/j: bash run_j.sh [berry ewe lamb]   (PREVIEW=<dir> also renders 3 views)
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-63-cast/j"
mkdir -p "$OUT"
for n in ${@:-berry ewe lamb}; do
  LOG="${TEMP:-.}/ep63j_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_sheep63_j.py -- "$n" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
