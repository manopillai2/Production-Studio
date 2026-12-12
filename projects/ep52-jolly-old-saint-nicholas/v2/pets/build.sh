#!/bin/bash
# usage: build.sh [pepper|snowdrop|both]  -> storage/media/episode-52-cast-v2/
R="C:/Users/manop/Desktop/Projects/Bunny Meadow"; BL="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"; D="$R/projects/ep52-jolly-old-saint-nicholas/v2/pets"
for n in ${@:-pepper snowdrop}; do
  "$BL" --background --python-exit-code 1 --python "$D/build_pet.py" -- "$D/specs/$n.json" "$R/storage/media/episode-52-cast-v2" 2>&1 | grep -E "PET BUILT|TOP|HEAD|Error|Traceback|line [0-9]+" 
  "$BL" --background --python-exit-code 1 --python "$D/render_check.py" -- "$R/storage/media/episode-52-cast-v2/$n.glb" "$D/check/$n" pose 2>&1 | grep -E "Error|Traceback|line [0-9]+"
done
