#!/bin/bash
# usage: run.sh <name>|all [outDir]   builds ep 55 characters into storage/media/episode-55-cast
cd "$(dirname "$0")"
OUT="${2:-$(cd ../../.. && pwd -W)/storage/media/episode-55-cast}"
NAMES="$1"; [ "$1" = "all" ] && NAMES="melchior caspar balthazar tobi lila mary joseph"
for n in $NAMES; do
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "${TMPDIR:-${TEMP:-.}}/ep55_$n.log" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "${TMPDIR:-${TEMP:-.}}/ep55_$n.log" | tail -25; exit 1; }
  grep "^BUILT" "${TMPDIR:-${TEMP:-.}}/ep55_$n.log"
done
