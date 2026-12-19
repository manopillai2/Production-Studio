#!/bin/bash
# builds the ep 62 animals, props and stills into storage/media/episode-62-cast (own geometry, 0 credits). One Blender at a time (check `tasklist | grep -i blender`).
cd "$(dirname "$0")"
B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
R="$(cd ../../.. && pwd -W)"; OUT="$R/storage/media/episode-62-cast"; mkdir -p "$OUT"
"$B" -b --python-exit-code 1 --python beasts62.py -- "$OUT" calf ewe cloud piglet_rosie piglet_dot foal_ginger foal_pebble | grep "^BUILT"
"$B" -b --python-exit-code 1 --python duck62.py -- "$OUT" mama duckling | grep "^BUILT"
"$B" -b --python-exit-code 1 --python pets62.py -- "$R/storage/media/episode-61-cast/pup.glb" "$OUT/patch.glb" patch | grep "EYEPATCH\|EXPORTED"
bash run.sh                                   # teo62, macdonald
"$B" -b --python-exit-code 1 --python props62.py -- "$OUT" | grep "^BUILT"       # ball62, tuft62, hat62 (after macdonald)
# copies (never rebuilt): ama, pip, nico <- episode-60-cast; cow61, lamb61 <- episode-61-cast; biscuit.glb = episode-61-cast/pup2.glb
"$B" -b --python-exit-code 1 --python measure62.py -- "$OUT" chars/measured.json | grep MEASURED
"$B" -b --python-exit-code 1 --python rigcheck62.py -- "$OUT" chars/rigcheck.json | grep "^RIG"
"$B" -b --python-exit-code 1 --python lineup62.py -- "$OUT" "$R/storage/media/episode-60-cast" "$R/projects/ep62-old-macdonald-farm/chars/stills" | grep "^SET"
