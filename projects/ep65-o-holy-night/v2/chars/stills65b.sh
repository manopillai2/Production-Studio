#!/bin/bash
# stills and sheets for the user (Blender CPU under the shared lock)
cd "$(dirname "$0")"
LOCK="$(cd ../../../.. && pwd -W)/client/.blender-lock"
n_=0; until mkdir "$LOCK" 2>/dev/null; do echo "waiting for the Blender lock"; sleep 15; n_=$((n_+1)); [ $n_ -ge 24 ] && { echo "lock busy"; exit 2; }; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python stills65b.py > "${TEMP:-.}/ep65b_stills.log" 2>&1 || { echo FAILED; grep -v "^ *INFO" "${TEMP:-.}/ep65b_stills.log" | tail -20; exit 1; }
grep "^SHOT" "${TEMP:-.}/ep65b_stills.log"
python sheet65b.py
