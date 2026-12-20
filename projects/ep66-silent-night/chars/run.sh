#!/bin/bash
# ep 66 cast build: bash chars/run.sh [glory hostA ... grandpa]. Builder (base/) -> rig v3 (+ wings for angels) -> j/.
# One Blender at a time on this PC: takes client/.blender-lock for each character.
cd "$(dirname "$0")"
R="$(cd ../../.. && pwd -W)"; C="$R/storage/media/episode-66-cast"; B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
LOG="${TEMP:-.}/ep66_chars"; mkdir -p "$LOG" "$C/base" "$C/j"
for n in ${@:-glory hostA hostB hostC hostD mary joseph ama teo grandpa}; do
  W=()
  case $n in glory) W=(--wings 1.0);; hostA) W=(--wings 0.944);; hostB) W=(--wings 0.88);; hostC) W=(--wings 0.912);; hostD) W=(--wings 0.84);; esac
  until mkdir "$R/client/.blender-lock" 2>/dev/null; do sleep 10; done
  ok=1
  "$B" -b --python-exit-code 1 --python build_cartoon.py -- "specs/$n.json" "$C/base" > "$LOG/$n.build.log" 2>&1 || ok=0
  [ $ok = 1 ] && { "$B" -b --python-exit-code 1 --python upgrade_rig_v3.py -- "$C/base/$n.glb" "$C/j" --hem 0 "${W[@]}" > "$LOG/$n.v3.log" 2>&1 || ok=0; }
  rmdir "$R/client/.blender-lock"
  if [ $ok = 0 ]; then echo "FAILED $n"; grep -hv "^ *INFO" "$LOG/$n".*.log | tail -30; exit 1; fi
  grep -h "^BUILT" "$LOG/$n.build.log"; grep -h "^UPGRADED" "$LOG/$n.v3.log" | cut -c1-300
  (cd "$R" && node projects/ep66-silent-night/chars/validate_rig.mjs "storage/media/episode-66-cast/j/$n.glb" --ref "storage/media/episode-66-cast/base/$n.glb" | grep -E "FAIL|PASS")
done
