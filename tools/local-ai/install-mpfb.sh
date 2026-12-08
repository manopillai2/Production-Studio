#!/usr/bin/env bash
# Parametric human characters: MPFB (GPL-3 add-on; CC0 assets and CC0 exported output) in Blender 5.3.
# Installs the extension through Blender's official repository, then the CC0 system assets and face shape packs.
# usage: bash tools/local-ai/install-mpfb.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
BLENDER="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
DL="$HERE/bin/mpfb-packs"
DATA="$APPDATA/Blender Foundation/Blender/5.3/extensions/.user/blender_org/mpfb/data"
mkdir -p "$DL"

LIST="$("$BLENDER" --command extension list 2>/dev/null)"   # captured: grep -q on a pipe fails under pipefail
if [[ "$LIST" == *'mpfb [installed]'* ]]; then
  echo "MPFB already installed"
else
  "$BLENDER" --online-mode --command extension install --sync --enable mpfb
fi

BASE=https://files.makehumancommunity.org
for url in "$BASE/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip" \
           "$BASE/functional/faceunits01.zip" "$BASE/functional/visemes02.zip"; do
  name="$(basename "$url")"
  [ -f "$DL/$name" ] || { curl -fsSL --retry 5 -o "$DL/$name.part" "$url"; mv "$DL/$name.part" "$DL/$name"; }
  mkdir -p "$DATA"
  # refuse archive entries that would land outside the data folder
  py -3.11 -I -c '
import sys, zipfile, os
z = zipfile.ZipFile(sys.argv[1]); dest = os.path.realpath(sys.argv[2])
for n in z.namelist():
    if not os.path.realpath(os.path.join(dest, n)).startswith(dest + os.sep): sys.exit("unsafe path in archive: " + n)
z.extractall(dest); print(os.path.basename(sys.argv[1]), len(z.namelist()), "entries")
' "$DL/$name" "$DATA"
done
sha256sum "$DL"/*.zip
echo INSTALLED
