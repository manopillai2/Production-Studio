#!/bin/bash
# ep 63 v5: builds Clover the bunny into storage/media/episode-63-cast/j/bunny.glb   (PREVIEW=<dir> also renders 3 views)
cd "$(dirname "$0")"
OUT="$(cd ../../.. && pwd -W)/storage/media/episode-63-cast/j"
mkdir -p "$OUT"
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_bunny63_j.py -- "$OUT" 2>&1 | grep "^BUILT"
