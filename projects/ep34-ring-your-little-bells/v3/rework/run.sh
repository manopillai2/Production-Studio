#!/bin/sh
# usage: run.sh <outname> '<views json array>'   (combo of pickup check + view sheet)
S="C:/Users/atcha/AppData/Local/Temp/claude/4d02aa0d02ff76d7/9e5537d4-99d8-40cf-a084-797ee11f64bd/scratchpad"
cd "C:/Users/atcha/OneDrive/Desktop/Projects/Production Studio"
sh projects/ep34-ring-your-little-bells/v3/rework/combo.sh
PRE="window.__views=$2" GPU=1 JS=projects/ep34-ring-your-little-bells/v3/rework/_combo.js node tools/render/with-lock.mjs -- node tools/preview/evalpreview.mjs 41 "$S/$1" 2>&1 | grep -v Deprecation | grep -v trace-dep
