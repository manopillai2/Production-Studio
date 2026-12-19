#!/bin/bash
cd "$(dirname "$0")"
for a in "$@"; do echo "== $a"; for try in 1 2 3; do STUDIO_URL=http://localhost:5173 timeout 600 node build-ep57-1.mjs $a --probe 2>&1 | grep -E "probe short|rror:" | head -2 > probe-one.tmp; grep -q "probe short" probe-one.tmp && break; done; cat probe-one.tmp; done
echo ALLDONE
