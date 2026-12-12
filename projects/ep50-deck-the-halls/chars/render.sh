#!/bin/sh
cd "$(dirname "$0")"
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python render_v3.py -- "../../../storage/media/episode-50-cast-v3" v3-stills "$@" 2>&1 | grep -E "RENDERED|Error|Traceback|line "
