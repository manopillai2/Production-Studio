B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
cd "C:/Users/manop/Desktop/Projects/Bunny Meadow/projects/ep50-deck-the-halls/chars/v4"
"$B" -b --python render_pets.py -- ../../../../storage/media/episode-50-cast-v4 stills $1 2>&1 | grep -E "Error|Traceback|RENDERED"
