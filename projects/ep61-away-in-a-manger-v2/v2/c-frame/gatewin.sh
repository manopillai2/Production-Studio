#!/bin/sh
# usage: gatewin.sh tag ; runs windows of the v2c-frame stream
cd "/c/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/projects/ep61-away-in-a-manger-v2"
tag=$1
run(){ node check.mjs --gate --from $1 --to $2 --fps 8 --who $3 --only $4 --declared > v2/c-frame/gate-$tag-$1.txt 2>&1; }
run 38.5 40.5 teo,pip self &
run 122 125 teo,pip self &
run 161.5 167 joseph,ama,mary cc &
wait
run 194 200 teo,pip self &
run 205.5 207.5 joseph,ama,mary cc &
run 215 224.5 teo,manger61-lamb cc &
wait
echo done
