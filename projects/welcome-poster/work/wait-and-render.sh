#!/bin/sh
# wait (max 3 h) for the GPU to be free enough, then render; never stops other work
cd "$(dirname "$0")/../../.." || exit 1
i=0
while [ $i -lt 360 ]; do
  free=$(nvidia-smi --query-gpu=memory.free --format=csv,noheader,nounits)
  if [ "$free" -ge 11500 ]; then
    node tools/local-ai/imagegen.mjs projects/welcome-poster/work/jobs.json projects/welcome-poster/work/raw
    rc=$?
    [ $rc -ne 3 ] && exit $rc
  fi
  sleep 30; i=$((i+1))
done
echo "GPU stayed busy"; exit 3
