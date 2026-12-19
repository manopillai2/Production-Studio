#!/bin/bash
# builds the ep 62 people (teo62 = Teo with yellow boots, macdonald) into storage/media/episode-62-cast (specs from make62.py: python make62.py)
# One Blender at a time on this PC (check `tasklist | grep -i blender` first). Ama, Pip, Nico and the animals are copies / other scripts (see CAST.md).
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-62-cast"
mkdir -p "$OUT"
for n in ${@:-teo62 macdonald}; do
  LOG="${TEMP:-.}/ep62_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
