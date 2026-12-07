#!/bin/bash
cd "$(dirname "$0")"
kill5174() { for p in $(netstat -ano | grep ":5174 .*LISTENING" | awk '{print $5}' | sort -u); do taskkill //F //PID $p > /dev/null 2>&1; done; }
kill5174
(cd ../../../../client && npx vite --config ../projects/ep33-where-is-santa/v7/set-tools/vite.s9.config.mjs > ../projects/ep33-where-is-santa/v7/set-tools/vite5174.log 2>&1 &)
sleep 5
PAGE=http://localhost:5174 node harness.mjs "$@" > run.out 2>&1
kill5174
grep -v "WebGL\|waiting\|^[A-Z#]" run.out | cut -c1-1500
