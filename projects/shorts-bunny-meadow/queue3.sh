#!/bin/bash
cd "$(dirname "$0")"
for a in "1 1" "1 5"; do echo "== $a"; STUDIO_URL=http://localhost:5175 timeout 1500 node build-ep57-1.mjs $a 2>&1 | grep -E "== Short|->|rror|attempt"; done
echo ALLDONE
