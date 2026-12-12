#!/bin/bash
# usage: sheet.sh outdir sheet.jpg name1 name2 ... (3 per row, 480x270)
d=$1; o=$2; shift 2; ins=(); fc=""; lay=""; n=0
for nm in "$@"; do ins+=(-i "$d/$nm.jpg"); fc+="[$n:v]scale=480:270,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='$nm':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6[v$n];"; lay+="$(( (n%3)*480 ))_$(( (n/3)*270 ))|"; n=$((n+1)); done
for ((i=0;i<n;i++)); do fc+="[v$i]"; done
fc+="xstack=inputs=$n:layout=${lay%|}[o]"
ffmpeg -v error -y "${ins[@]}" -filter_complex "$fc" -map "[o]" -q:v 3 "$o"
