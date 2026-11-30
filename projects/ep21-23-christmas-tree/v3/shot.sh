# render a preview sheet: bash shot.sh "<query>" <out.png> <width,height>
D="$(cd "$(dirname "$0")" && pwd -W)"; P="$(mktemp -d)"
timeout 150 "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist --allow-file-access-from-files --user-data-dir="$(cygpath -m "$P")" --window-size=${3%,*},$(( ${3#*,} + 120 )) --hide-scrollbars --virtual-time-budget=30000 --enable-logging=stderr --screenshot="$2" "file:///${D// /%20}/character-preview.html?$1&w=${3%,*}&h=${3#*,}" 2>&1 | grep -iE "console|uncaught" | cut -c1-300
ls -l "$2"
ffmpeg -v error -i "$2" -vf "crop=${3%,*}:${3#*,}:0:0" -frames:v 1 -y "$2.c.png" && mv "$2.c.png" "$2"
