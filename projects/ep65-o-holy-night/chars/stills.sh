#!/bin/bash
# stills and sheets for the user (Blender CPU under the shared lock). usage: bash stills.sh [names...]
cd "$(dirname "$0")"
LOCK="$(cd ../../.. && pwd -W)/client/.blender-lock"
until mkdir "$LOCK" 2>/dev/null; do echo "waiting for the Blender lock"; sleep 15; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
"C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" --background --python-exit-code 1 --python stills65.py -- "$@" > "${TEMP:-.}/ep65_stills.log" 2>&1 || { echo FAILED; tail -20 "${TEMP:-.}/ep65_stills.log"; exit 1; }
grep "^SHOT" "${TEMP:-.}/ep65_stills.log"
python sheet65.py
