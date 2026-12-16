#!/bin/bash
# builds the ep 57 v4 people into storage/media/episode-57-cast-v4 (specs from make.py); the pets are copies of existing ones
# v4 = v3 faces + Santa's belt bells on the belt's sides + snug, shorter sleeves on Granny and Mr Ono (joined hands).
# The v4 folder started as a copy of episode-57-cast-v3 (never rebuild into v1-v3); `bash run.sh santa granny ono` rebuilds the changed three.
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-57-cast-v4"
mkdir -p "$OUT"
for n in ${@:-pip teo ama nico granny ono bea santa}; do
  LOG="${TEMP:-.}/ep57_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
cp ../../../storage/media/episode-56-cast/pip.glb "$OUT/pup.glb"
cp ../../../storage/media/episode-52-cast-v6/snowdrop.glb "$OUT/kitten.glb"
