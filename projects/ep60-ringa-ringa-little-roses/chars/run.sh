#!/bin/bash
# builds the ep 60 spring cast (same people as ep 57 v4, spring outfits) into storage/media/episode-60-cast (specs from make.py);
# the pets are copies of existing ones. Never rebuild into another episode's cast folder. One Blender at a time.
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-60-cast"
mkdir -p "$OUT"
for n in ${@:-pip teo ama nico granny bea}; do
  LOG="${TEMP:-.}/ep60_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
cp ../../../storage/media/episode-56-cast/pip.glb "$OUT/pup.glb"
cp ../../../storage/media/episode-52-cast-v6/snowdrop.glb "$OUT/kitten.glb"
