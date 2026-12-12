#!/bin/bash
# usage: rend.sh <glbDir> <outDir> <what> [names]
cd "$(dirname "$0")"
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python render.py -- "$@" 2>&1 | grep -i "error\|RENDERED\|Traceback" | head
