#!/bin/bash
# builds the v5 people (ep 55 v8 face builder, ep 56 identities) into storage/media/episode-56-cast-v5
cd "$(dirname "$0")"
OUT="$(cd ../../../.. && pwd -W)/storage/media/episode-56-cast-v5"
mkdir -p "$OUT"
for n in ${@:-mira kai anaya ren lumi mary joseph}; do
  LOG="${TEMP:-.}/ep56_v5_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
cp ../../../../storage/media/episode-56-cast/pip.glb "$OUT/"
