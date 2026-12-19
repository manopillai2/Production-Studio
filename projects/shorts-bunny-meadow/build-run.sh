#!/bin/bash
cd "$(dirname "$0")"
for a in "$@"; do echo "== $a"; STUDIO_URL=${STUDIO_URL:-http://localhost:5173} timeout 900 node build-ep57-1.mjs $a 2>&1 | grep -E "== Short|lyric lines|->|rror|attempt" ; done
echo ALLDONE
