#!/bin/bash
# usage: sheet.sh <dir> <out-prefix> [per-sheet=6]   tiles the jpgs of <dir> (sorted by time) into 3x2 sheets (row by row, left to right)
d="$1"; out="$2"; n="${3:-6}"; files=($(ls "$d"/t*.jpg | sort -V)); i=0; k=0
while [ $i -lt ${#files[@]} ]; do
  chunk=("${files[@]:$i:$n}"); args=(); fl=""; j=0
  for f in "${chunk[@]}"; do b=$(basename "$f" .jpg); args+=(-i "$f"); fl+="[$j]null[v$j];"; j=$((j+1)); done
  m=""; for ((q=0;q<j;q++)); do m+="[v$q]"; done
  cols=3; rows=$(( (j+2)/3 ))
  ffmpeg -v error -y "${args[@]}" -filter_complex "${fl}${m}xstack=inputs=$j:layout=$(for ((q=0;q<j;q++)); do printf '%s' "$(( (q%3)*960 ))_$(( (q/3)*540 ))"; [ $q -lt $((j-1)) ] && printf '|'; done)" -frames:v 1 -update 1 "${out}_$(printf %02d $k).jpg"
  i=$((i+n)); k=$((k+1))
done
