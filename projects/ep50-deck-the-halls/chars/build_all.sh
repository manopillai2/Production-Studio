#!/bin/sh
# usage: build_all.sh [names...]   builds the v3 cast into storage/media/episode-50-cast-v3
cd "$(dirname "$0")"
OUT="../../../storage/media/episode-50-cast-v3"
NAMES="${@:-auntie teddy pia bo noor}"
for n in $NAMES; do "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_person_v3.py -- specs-v3/$n.json "$OUT" 2>&1 | grep -E "BUILT|Error|Traceback|File \"|line " ; done
