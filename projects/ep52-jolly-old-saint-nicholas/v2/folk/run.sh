#!/bin/bash
# usage: run.sh <name> [outDir]   builds one folk character from specs/<name>.json
cd "$(dirname "$0")"
OUT="${2:-C:/Users/manop/Desktop/Projects/Bunny Meadow/storage/media/episode-52-cast-v2}"
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python build_cartoon.py -- "specs/$1.json" "$OUT" 2>&1 | grep -v "^Blender\|^$\|Read prefs\|^Warning: .*gltf" | tail -${TAIL:-25}
