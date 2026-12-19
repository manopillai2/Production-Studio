#!/bin/bash
# builds the ep 64 cast (teo64, granny64) into storage/media/episode-64-cast (specs/*.json). One Blender at a time (check tasklist first).
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-64-cast"
mkdir -p "$OUT"
for n in ${@:-teo64 granny64}; do
  LOG="${TEMP:-.}/ep64_$n.log"
  "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$OUT" > "$LOG" 2>&1 || { echo "FAILED $n"; grep -v "^ *INFO" "$LOG" | tail -25; exit 1; }
  grep "^BUILT" "$LOG"
done
# v3 rigs (fingers, twist, robe) for the two people, then the bunny:
#   C=<repo>/storage/media/episode-64-cast; B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
#   "$B" -b --python-exit-code 1 --python upgrade_rig_v3.py -- $C/teo64.glb $C/v3 --hem 0   (same for granny64)
#   node projects/ep64-twinkle-twinkle/chars/validate_rig.mjs $C/v3/teo64.glb --ref $C/teo64.glb     (run from the REPO ROOT)
#   "$B" -b --python-exit-code 1 --python bunny64.py -- $C                                           -> babybunny64.glb
#   stills: stills.py / bunny64_stills.py / measure64.py with ABSOLUTE out dirs (a relative one lands in C:\)
