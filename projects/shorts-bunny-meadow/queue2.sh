#!/bin/bash
cd "$(dirname "$0")"
for a in "1 3" "1 4" "1 5"; do echo "== $a"; STUDIO_URL=http://localhost:5175 timeout 1500 node build-ep57-1.mjs $a 2>&1 | grep -E "== Short|lyric lines|->|rror|attempt"; done
for a in "57 1" "57 2" "57 4"; do echo "== $a"; STUDIO_URL=http://localhost:5173 timeout 900 node build-ep57-1.mjs $a 2>&1 | grep -E "== Short|lyric lines|->|rror|attempt"; done
echo ALLDONE
