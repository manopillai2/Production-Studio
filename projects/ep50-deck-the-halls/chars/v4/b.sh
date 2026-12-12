B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
cd "C:/Users/manop/Desktop/Projects/Bunny Meadow/projects/ep50-deck-the-halls/chars/v4"
for w in ${@:-biscuit mitten}; do "$B" -b --python-exit-code 1 --python build_pets_v4.py -- $w "../../../../storage/media/episode-50-cast-v4" 2>&1 | grep -E "Error|Traceback|File \"|BUILT|HEIGHT" ; done
