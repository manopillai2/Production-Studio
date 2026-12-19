#!/bin/bash
cd "$(dirname "$0")"
for a in "57 2" "57 3" "57 4" "57 5"; do echo "== $a"; FOURK=1 STUDIO_URL=http://localhost:5173 timeout 3000 node build-ep57-1.mjs $a 2>&1 | grep -E "== Short|->|rror|attempt"; done
for a in "1 1" "1 2" "1 3" "1 4" "1 5"; do echo "== $a"; FOURK=1 STUDIO_URL=http://localhost:5175 timeout 3600 node build-ep57-1.mjs $a 2>&1 | grep -E "== Short|->|rror|attempt"; done
echo ALLDONE
