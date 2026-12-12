#!/bin/bash
# Rebuild the five Deck the Halls v4 people (run from the repo root):  bash projects/ep50-deck-the-halls/chars/v4/build_all.sh [names...]
B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
D=projects/ep50-deck-the-halls/chars/v4
NAMES=${@:-auntie teddy pia bo noor}
for n in $NAMES; do
  "$B" -b --python $D/build_cast.py -- $D/specs/$n.json storage/media/episode-50-cast-v4 2>&1 | grep -i "Traceback\|Error\|CURLS\|STAGE\|BUILT\|WARN no\|SystemExit" 
done
