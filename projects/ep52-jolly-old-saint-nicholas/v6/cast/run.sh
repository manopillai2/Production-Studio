#!/bin/bash
# usage: run.sh <name> [outDir]   builds one v6 cute character (santa uses build_santa.py, all others build_cartoon.py)
cd "$(dirname "$0")"
OUT="${2:-C:/Users/manop/Desktop/Projects/Bunny Meadow/storage/media/episode-52-cast-v6}"
SCRIPT=build_cartoon.py; [ "$1" = "santa" ] && SCRIPT=build_santa.py
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python $SCRIPT -- "specs/$1.json" "$OUT" 2>&1 | grep -v "^Blender\|^$\|Read prefs\|^Warning: .*gltf" | tail -${TAIL:-25}
