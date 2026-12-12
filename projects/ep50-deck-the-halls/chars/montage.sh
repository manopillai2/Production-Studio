#!/bin/sh
cd "$(dirname "$0")"
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --python-exit-code 1 --python montage_v3.py -- v3-stills 2>&1 | grep -E "MONTAGED|Error|Traceback|line "
