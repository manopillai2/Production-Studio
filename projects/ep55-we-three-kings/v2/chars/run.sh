#!/bin/bash
# usage: run.sh <name>|all   builds the ep 55 v2 people into storage/media/episode-55-cast-v2 (v1 is never touched)
cd "$(dirname "$0")"
OUT="$(cd ../../../.. && pwd -W)/storage/media/${OUT_NAME:-episode-55-cast-v2}"
NAMES="$*"; [ "$1" = "all" ] && NAMES="melchior caspar balthazar tobi lila mary joseph"
for n in $NAMES; do
  LOG="${TEMP:-.}/ep55_${OUT_NAME:-v2}_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cast.py -- "${SPECS:-specs}/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT\|^HEADSCALE\|WARN\|missing\|Error" "$LOG"
done
