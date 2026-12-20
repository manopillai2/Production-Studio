#!/bin/bash
# builds the ep 65 people into storage/media/episode-65-cast (python make65.py first). Blender only under the shared lock.
# usage: bash run.sh [names...] (no names = the nine people and baby65)
cd "$(dirname "$0")"
ROOT="$(cd ../../.. && pwd -W)"
OUT="$ROOT/storage/media/episode-65-cast"; mkdir -p "$OUT"
BL="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
LOCK="$ROOT/client/.blender-lock"
until mkdir "$LOCK" 2>/dev/null; do echo "waiting for the Blender lock"; sleep 15; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
NAMES="${@:-mama65 mira65 kai65 tobi65 melchior65 caspar65 balthazar65 mary65 joseph65 baby65}"
for n in $NAMES; do
  [ "$n" = baby65 ] && continue
  LOG="${TEMP:-.}/ep65_$n.log"
  "$BL" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
case " ${@:-baby65} " in *" baby65 "*) "$BL" --background --python-exit-code 1 --python baby65.py -- "$OUT" > "${TEMP:-.}/ep65_baby65.log" 2>&1 && grep "^BUILT" "${TEMP:-.}/ep65_baby65.log" || { echo "FAILED baby65"; tail -25 "${TEMP:-.}/ep65_baby65.log"; exit 1; };; esac
rm -f "$OUT"/*.blend1
