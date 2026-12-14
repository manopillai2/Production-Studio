#!/bin/bash
# builds the v8 people into storage/media/episode-55-cast-v5 (python make_cute_v5.py first)
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-55-cast-v5"
mkdir -p "$OUT"
for n in melchior caspar balthazar tobi lila mary joseph; do
  LOG="${TEMP:-.}/ep55_cute_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs-cute/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
