#!/bin/bash
# ep 67 cast: the approved ep 63 children (teo63, ama63, nico63: outfits unchanged) upgraded to rig v3 (five-finger hands) -> episode-67-cast/j/. Sources are never touched.
# One Blender at a time on this PC: takes client/.blender-lock.
cd "$(dirname "$0")"
R="$(cd ../../.. && pwd -W)"; C="$R/storage/media/episode-67-cast"; S="$R/storage/media/episode-63-cast"; B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
LOG="${TEMP:-.}/ep67_chars"; mkdir -p "$LOG" "$C/j"
for n in ${@:-teo63 ama63 nico63}; do
  until mkdir "$R/client/.blender-lock" 2>/dev/null; do sleep 10; done
  ok=1
  "$B" -b --python-exit-code 1 --python upgrade_rig_v3.py -- "$S/$n.glb" "$C/j" --hem 0 > "$LOG/$n.v3.log" 2>&1 || ok=0
  rmdir "$R/client/.blender-lock"
  if [ $ok = 0 ]; then echo "FAILED $n"; grep -hv "^ *INFO" "$LOG/$n".*.log | tail -30; exit 1; fi
  grep -h "^UPGRADED" "$LOG/$n.v3.log" | cut -c1-300
  (cd "$R" && node projects/ep67-a-little-better-every-day/chars/validate_rig.mjs "storage/media/episode-67-cast/j/$n.glb" --ref "storage/media/episode-63-cast/$n.glb" | grep -E "FAIL|PASS")
done
