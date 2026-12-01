# Waits for any other heavy python job to finish (shared PC, low memory), then: beats, vocal stem, transcripts.
cd "$(dirname "$0")"
PY=/c/Users/atcha/.venvs/dm/Scripts/python.exe
SONG="../../../assets/songs/Where Is Santa_.mp3"
while tasklist //FI "IMAGENAME eq python.exe" 2>/dev/null | grep -q python.exe; do /usr/bin/sleep 20; done
echo "START $(date +%T)"
$PY -I beats.py "$SONG" beats.json
$PY -I -m demucs --two-stems=vocals -o stems "$SONG" > demucs.log 2>&1 && echo "STEMS $(date +%T)"
$PY -I transcribe.py "stems/htdemucs/Where Is Santa_/vocals.wav" words-vocals.json
echo "--- FULL MIX"
$PY -I transcribe.py "$SONG" words-mix.json
echo "DONE $(date +%T)"
