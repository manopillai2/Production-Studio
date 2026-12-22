#!/bin/bash
# Builds mary65b, joseph65b, baby65b into storage/media/episode-65-cast (python make65b.py first). Blender under the shared lock.
# usage: bash run65b.sh [mary65b joseph65b baby65b]      (Blender may leave .blend1 backups beside the .blend files)
cd "$(dirname "$0")"
ROOT="$(cd ../../../.. && pwd -W)"
OUT="$ROOT/storage/media/episode-65-cast"; mkdir -p "$OUT"
BL="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
LOCK="$ROOT/client/.blender-lock"
n_=0; until mkdir "$LOCK" 2>/dev/null; do echo "waiting for the Blender lock"; sleep 15; n_=$((n_+1)); [ $n_ -ge 24 ] && { echo "lock busy"; exit 2; }; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
for n in ${@:-mary65b joseph65b baby65b}; do
  LOG="${TEMP:-.}/ep65b_$n.log"
  if [ "$n" = baby65b ]; then "$BL" --background --python-exit-code 1 --python baby65b.py -- "$OUT" > "$LOG" 2>&1
  else "$BL" --background --python-exit-code 1 --python build65b.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1; fi || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
