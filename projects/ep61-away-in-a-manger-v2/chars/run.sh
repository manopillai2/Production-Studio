#!/bin/bash
# builds the ep 61 children (ama61, pip61, teo61) into storage/media/episode-61-cast (specs from make.py via Blender: blender -b --python make.py)
# One Blender at a time on this PC (check `tasklist | grep -i blender` first). Mary and Joseph are NOT rebuilt (see CAST.md).
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-61-cast"
mkdir -p "$OUT"
for n in ${@:-ama61 pip61 teo61}; do
  LOG="${TEMP:-.}/ep61_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
