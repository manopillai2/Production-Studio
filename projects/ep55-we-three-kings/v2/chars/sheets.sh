#!/bin/bash
# stills + sheets: bash sheets.sh faces|hands|walk|kneel
cd "$(dirname "$0")"
B="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"; G="$(cd ../../../.. && pwd -W)/storage/media/${OUT_NAME:-episode-55-cast-v2}"; D="$(pwd -W)/${CHECK:-check}"; mkdir -p "$D"
"$B" -b --python-exit-code 1 --python render_check.py -- "$G" "$D" "$1" 2>&1 | grep -i "error\|traceback"
join() { local out=$1 cols=$2 w=$3 h=$4 pre=$5 suf=$6; local F=(); for n in melchior caspar balthazar mary joseph tobi lila; do F+=("$D/${pre}${n}${suf}.png"); done; "$B" -b --python sheet.py -- "$D/$out" $cols $w $h "${F[@]}" 2>&1 | grep -i "error"; rm -f "${F[@]}"; }
case "$1" in
 faces) join sheet_front.png 4 450 525 face_ _front; join sheet_34.png 4 450 525 face_ _34;;
 hands) join sheet_hands_front.png 4 400 400 hand_ _front; join sheet_hands_side.png 4 400 400 hand_ _side;;
 walk) join sheet_walk.png 4 450 600 walk_ ""; join sheet_walk34.png 4 450 600 walk_ _34;;
 kneel) join sheet_kneel.png 4 500 500 kneel_ ""; join sheet_kneel34.png 4 500 500 kneel_ _34;;
esac
