#!/usr/bin/env bash
# Local reference-image generation: ComfyUI portable (GPL-3.0, own Python and PyTorch) + FLUX.1 schnell fp8 (Apache-2.0).
# Self-contained under tools/local-ai/comfy/ (git-ignored); touches no system software. Resumable; checksums are verified.
# usage: bash tools/local-ai/install-image-ai.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
DIR="$HERE/comfy"
mkdir -p "$DIR/downloads"

fetch() { # url file sha256
  local out="$DIR/downloads/$2"
  [ -f "$out.ok" ] && { echo "already verified: $2"; return; }
  echo "downloading $2"
  curl -fL --retry 5 --retry-delay 5 -C - -sS -o "$out" "$1"
  echo "$3  $out" | sha256sum -c -
  touch "$out.ok"
}

fetch https://github.com/Comfy-Org/ComfyUI/releases/download/v0.47.0/ComfyUI_windows_portable_nvidia.7z \
  comfyui-v0.47.0-nvidia.7z 8ab3f3f22161689436befe60fcc127a306577ab4eec3b524d0ef6ecd1aed8153

if [ ! -d "$DIR/ComfyUI_windows_portable" ]; then
  echo extracting
  (cd "$DIR" && /c/Windows/System32/tar.exe -xf downloads/comfyui-v0.47.0-nvidia.7z)
fi

fetch https://huggingface.co/Comfy-Org/flux1-schnell/resolve/main/flux1-schnell-fp8.safetensors \
  flux1-schnell-fp8.safetensors ead426278b49030e9da5df862994f25ce94ab2ee4df38b556ddddb3db093bf72

CKPT="$DIR/ComfyUI_windows_portable/ComfyUI/models/checkpoints/flux1-schnell-fp8.safetensors"
[ -f "$CKPT" ] || mv "$DIR/downloads/flux1-schnell-fp8.safetensors" "$CKPT"
echo INSTALLED
