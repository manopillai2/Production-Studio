#!/bin/bash
# builds the ep 58 people (Mary, Joseph) into storage/media/episode-58-cast (specs from make.py)
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-58-cast"
mkdir -p "$OUT"
for n in ${@:-mary joseph}; do
  LOG="${TEMP:-.}/ep58_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
