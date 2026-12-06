#!/bin/sh
# usage: run.sh probe.js   (output dir out/, unique temp file so runs can overlap)
cd "C:/Users/manop/Desktop/Projects/Bunny Meadow"
D=projects/ep04-where-is-santa-hq/probe-s7
cat $D/lib.js $D/$1 > $D/_run_$$.js
JS=$D/_run_$$.js node tools/preview/evalpreview.mjs 4 $D/out_$$ 0.5
rm -f $D/_run_$$.js; rm -rf $D/out_$$
