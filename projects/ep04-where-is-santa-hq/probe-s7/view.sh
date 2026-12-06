#!/bin/sh
# usage: view.sh '<json views>'   -> out/<name>.jpg
cd "C:/Users/manop/Desktop/Projects/Bunny Meadow"
D=projects/ep04-where-is-santa-hq/probe-s7
node -e "const fs=require('fs');const v=process.argv[1];fs.writeFileSync('$D/_view.js',fs.readFileSync('$D/lib.js','utf8')+'\n'+fs.readFileSync('$D/view.js','utf8').replace(/__VIEWS__/g,v))" "$1"
JS=$D/_view.js node tools/preview/evalpreview.mjs 4 $D/out 0.5
