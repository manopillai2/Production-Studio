#!/bin/bash
# grandpa64 (new file; run.sh and the shared sources are untouched). One Blender at a time. Run from anywhere.
cd "$(dirname "$0")"
R="$(cd ../../.. && pwd -W)"; C="$R/storage/media/episode-64-cast"; B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
"$B" --background --python-exit-code 1 --python build_grandpa64.py -- specs/grandpa64.json "$C" 2>&1 | grep "^BUILT"
"$B" -b --python-exit-code 1 --python upgrade_grandpa64.py -- "$C/grandpa64.glb" "$C/v3" --hem 0 2>&1 | grep "^UPGRADED"
(cd "$R" && node projects/ep64-twinkle-twinkle/chars/validate_rig.mjs storage/media/episode-64-cast/v3/grandpa64.glb --ref storage/media/episode-64-cast/grandpa64.glb | tail -3)
# stills: "$B" -b --python stills.py -- "$C/v3" "$R/projects/ep64-twinkle-twinkle/chars/stills" body,side,back,face,hand,stride,sit,chest,expr grandpa64
# measure: "$B" -b --python measure64.py -- "$C/v3" "$R/projects/ep64-twinkle-twinkle/chars/measure64-grandpa.json" grandpa64,granny64
