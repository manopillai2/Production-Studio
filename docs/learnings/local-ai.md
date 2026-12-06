# Local AI (GPU PC): image -> 3D with Hunyuan3D-2, scheduled by measured resources

Set up 6 Dec 2026 on the new PC (RTX 5060 Ti 16 GB, Ryzen 7 7700X, 31 GB RAM). Code: `server/src/localpool.js` (scheduler), `server/src/localai.js` (jobs, status), `tools/resources.mjs` (measurements), `tools/local-ai/test-pool.mjs` (smoke test). Install lives in `tools/local-ai/.venv` and `tools/local-ai/Hunyuan3D-2` (git-ignored, ~8 GB of weights in `~/.cache/huggingface`).

## Install facts (Windows, Blackwell GPU)
- The RTX 50-series needs PyTorch built for CUDA 12.8: `pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128` (torch 2.11+cu128 sees compute capability 12.0).
- **Pin `transformers<5` and `diffusers==0.35.2` (huggingface_hub 0.36).** transformers 5.x renames the DINOv2 image encoder layers, so the Hunyuan3D checkpoint fails with "Error(s) in loading state_dict for SingleImageEncoder". diffusers 0.43 then needs a newer huggingface_hub, so pin it too.
- The first worker start downloads the turbo shape model (`hunyuan3d-dit-v2-mini-turbo`) if it is missing.
- Texture refinement is NOT installed: it needs a C++ compiler and the CUDA toolkit to build `custom_rasterizer` and the differentiable renderer (neither is on this PC), plus >= 16 GB VRAM. The app shows it as unavailable.

## Measured on this PC
- One shape worker: ~4.6 GB VRAM resident, **~13 GB RAM at the load peak** (the resting size is much lower). A shape job takes ~20-45 s once the model is loaded; a cold worker start is ~30-60 s.
- RAM, not VRAM, limits parallel workers here: 16 GB VRAM would fit 3 workers, but the load peak needs ~13 GB free RAM each.

## Rules
- **Measure before every start (user, 6 Dec 2026):** never start local AI work from a fixed count. `localpool.js` measures free RAM, free VRAM, GPU % and CPU % each time and starts another worker only if all fit; otherwise the job waits in a FIFO queue and its message says why. 1, 3 or 5 jobs run depending on what is free at that moment. `LOCAL_AI_MAX_PARALLEL` (default 4) is only a safety cap.
- **Measure the PEAK, not the resting size.** The first version saved the RAM used after loading (7.3 GB); a second worker then loaded while the first generated and free RAM fell to 0.4 GB. The scheduler now records the minimum free RAM during loading (13 GB) and gates on that. The costs are stored in `storage/localai-measured.json` and replace the defaults after the first run.
- Do not match processes by command line to stop workers; stop them by port/pid (the pool kills its own workers on exit).
- Concurrency is per card (one local job per card), not per project, so a project can run many cards at once.
- Licence: Tencent Hunyuan 3D 2.0 Community License (not licensed in the EU, UK or South Korea; identify AI-generated content when publishing).

## Not done yet
- Local text-to-image (e.g. FLUX) for concept images: cards still need a reference image. Realism of the 3D result follows the reference image style.
- Local auto-rigging: characters and animals that need a skeleton still go through Meshy.
- Texture / PBR refinement (see above).
