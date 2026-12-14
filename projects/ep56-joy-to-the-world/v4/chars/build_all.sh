#!/bin/bash
# Rebuild the ep 56 v4 cast (run from the repo root): bash projects/ep56-joy-to-the-world/v4/chars/build_all.sh [names...]
B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
D=projects/ep56-joy-to-the-world/v4/chars
NAMES=${@:-mira kai ren anaya lumi mary joseph baby}
for n in $NAMES; do
  "$B" -b --python $D/build_cast.py -- $D/specs/$n.json storage/media/episode-56-cast-v4 2>&1 | grep -E "Traceback|Error|line [0-9]|STAGE|BUILT|WARN|SOFTENED|SystemExit|not found"
done
