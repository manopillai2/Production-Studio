# Commercial licensing register (checked 7 Dec 2026)

Use: children's videos, public worldwide on YouTube, monetised. Not legal advice. The licence pages were read by research
agents through a fetch/summary tool: **read the licence text yourself before publishing.** "Pending" = primary source not read.

Classes: **Approved** / **Conditions** / **Experiment only** / **Pending** / **Prohibited** (for this use).

## In use or installed

| Item | Class | Why / condition | Source |
|---|---|---|---|
| FLUX.1 schnell (fp8) | Approved | Apache-2.0 code and weights | huggingface.co/black-forest-labs/FLUX.1-schnell |
| ComfyUI 0.47.0 | Approved | GPL-3.0 covers the software, not images made with it | github.com/Comfy-Org/ComfyUI |
| BiRefNet (background removal) | Approved | MIT. Training-data terms not verified | huggingface.co/ZhengPeng7/BiRefNet |
| BRIA RMBG (weights still on disk in `~/.rembg/models`) | **Prohibited** | Non-commercial. rembg picks it by default: always name a model | huggingface.co/briaai/RMBG-2.0 |
| **Hunyuan3D 2.0 and its outputs** | **Prohibited** | Licence territory excludes the EU, UK and South Korea and covers displaying outputs there | github.com/Tencent-Hunyuan/Hunyuan3D-2 |
| MPFB 2.0.18 + MakeHuman system assets, faceunits01, visemes02 | Approved | Add-on GPL-3; assets and exported characters CC0. Keep a copy of the asset pack index | static.makehumancommunity.org/assets/assetpacks.html |
| MakeHuman T-shirt textures with the figure logo | Conditions | CC0, but do not publish a visible third-party logo: replace the texture first | |
| Blender 5.3, Rigify | Approved | Output files are yours | blender.org |
| Khronos glTF Validator | Approved | Apache-2.0 | npm `gltf-validator` |
| three.js, React, Express, Vite | Approved | MIT; keep notices if the software is distributed | |

**Affected existing assets:** every Hunyuan model (My World 125 and 126, `storage/media/localai/` boy, dog, toon boy, toon dog,
Playground rigs) is **not publishable**. Two of the reference pictures behind them are also a stock photo and a watermarked image.

## Researched, not installed

| Item | Class | Note |
|---|---|---|
| SDXL base 1.0 | Conditions | OpenRAIL++-M use restrictions |
| ControlNet union (xinsir), IP-Adapter Plus SDXL | Approved | Apache-2.0 |
| IP-Adapter FaceID / InsightFace; FLUX-dev ControlNets and IP-Adapters | Prohibited | Non-commercial |
| TripoSR | Approved | MIT. Windows build needs a compiler; quality untested |
| Stable Fast 3D | Conditions | Free under US$1M annual revenue, registration required, attribution duties |
| TripoSG | Experiment only | Pulls a non-commercial dependency (`diso`) and RMBG-1.4 |
| TRELLIS, TRELLIS.2, Step1X-3D | Prohibited / does not fit | Non-commercial dependencies; VRAM |
| UniRig | Experiment only | MIT, but mixed-licence training data; Windows unofficial |
| Rhubarb Lip Sync, faster-whisper, WhisperX (English only) | Approved | Accuracy on singing not tested |
| WhisperX fr/de/es/it default aligners | Prohibited | CC BY-NC |
| Demucs `htdemucs` weights | Prohibited (our call) | No commercial grant. Ask for vocal stems from the song source |
| Kenney, Poly Haven, ambientCG, CC0 Quaternius | Approved | Save each download's licence and date. Quaternius QAL packs: no redistribution of raw files |
| Rapier (`rapier3d-deterministic-compat`) | Approved | Apache-2.0 |
| Mixamo, CMU motion capture | Pending | Primary terms could not be read |

## Needed from the owner
- Meshy plan and dates for the existing production characters, and Suno plan for the songs (no evidence recorded).
- Whether annual revenue is under US$1M (decides Stable Fast 3D).
- These entries are not yet written into the studio's evidence system (`server/src/standards/`); that is a tracker task.
