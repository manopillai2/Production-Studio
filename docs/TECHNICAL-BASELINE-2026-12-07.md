# Bunny Meadow Production Studio: technical baseline assessment

**Date of inspection:** 7 December 2026, about 11:50 to 12:15 local time.
**Scope:** assessment only. Nothing was installed, downloaded or developed, no existing file was changed, and no Meshy, Claude app API, OpenAI or other project API was called. This report is the only file added to the project. Temporary query scripts and one extracted video frame went to a session scratch folder. One read-only `GET /api/localai/status` was sent to the running studio server. Databases were opened read-only.

Paths are relative to the project root unless they start with `~` (the Windows user profile).

## How to read the evidence

| Tag | Meaning |
|---|---|
| **[D]** | Directly inspected or measured today on this machine |
| **[S]** | Read in source code or configuration |
| **[Doc]** | Project documentation |
| **[L]** | Historical logs, databases or output files |
| **[N]** | Project notes that I could not verify |
| **[K]** | My general knowledge, not checked against this machine or online. Verify before relying on it |

**Not done:** I did not run a Hunyuan3D generation, a render, a quality check or the test script. I did not watch any video in motion (I looked at one 4K frame and one turnaround sheet). I did not read `storage/secrets.json` (a command that would have listed its key names was blocked by the permission system), so **which API keys are currently configured is unknown**.

**Moving target:** another process was editing the app during the inspection (a "Playground" page, a face shader and `MoveMaker.js`, modified 11:55 to 11:58). Those items are a snapshot and untested.

## Summary

- The workstation is the machine inspected: PowerSpec G740, Ryzen 7 7700X, RTX 5060 Ti 16 GB, 31.3 GB RAM, native Windows 11, no WSL.
- The studio is a **custom Node.js + React + three.js application**. The final renderer is **WebGL in headless Microsoft Edge**, with FFmpeg encoding. Blender is not part of film production; it is used only by the new local rigging script.
- **Delivered films rely on Meshy** for characters and rigs, on **hand-written per-film JavaScript** (written by Claude) for sets, acting and camera, and on songs made outside the studio.
- **Local 3D creation works experimentally**: picture to textured mesh to scripted skeleton. Two test characters exist. It is not production quality and has no face, fingers, automatic joint placement or picture generation.
- No physics engine, motion library, cloth or hair simulation, parametric character generator or phoneme-based lip-sync is present.
- The biggest limits on the stated monthly targets are **per-asset and per-film authoring and review**, not GPU time.
- **Licensing needs attention before more local assets are used** (section 16): the Hunyuan3D licence restricts display of outputs outside its territory, and the background-removal model in use is, to my knowledge, non-commercial.

---

## 1. Hardware and system environment

| Item | Value | Evidence |
|---|---|---|
| Machine | PowerSpec G740 (reported as "MicroElectronics G740") | [D] |
| CPU | AMD Ryzen 7 7700X, 8 cores, 16 threads | [D] |
| GPU | NVIDIA GeForce RTX 5060 Ti, 16,311 MiB; compute capability 12.0 | [D] |
| Free GPU memory | 15.1 GB at idle (0.9 GB used); 14.6 GB at another reading | [D] |
| RAM | 31.3 GB total, 21.1 GB free at inspection | [D] |
| Storage | One SSD, Crucial CT1000P310SSD8 (932 GB). C: 175 GB used, 755 GB free | [D] |
| OS | Windows 11 Home 10.0.26300 | [D] |
| NVIDIA driver | 610.74; driver-supported CUDA 13.3 | [D] |
| CUDA Toolkit | 12.8 (`nvcc` not on PATH; the build script sets it) | [D][S] |
| PyTorch | 2.11.0+cu128, `cuda.is_available()` = True | [D] |
| WSL | **Not installed** | [D] |
| Windows vs WSL | Everything runs natively on Windows | [D] |
| GPU access | Direct. No remote GPU, SSH or LAN link is in use | [D][S] |

The app can also point at a remote AI server with `LOCAL_AI_URL` [S]; that variable is not set and there is no `server/.env` [D]. Other documents describe an older laptop (7.6 GB RAM, integrated graphics). I could not access it and make no claims about it.

## 2. Installed software

| Software | Version | Location | Status / notes |
|---|---|---|---|
| Node.js | 26.14.0 | `C:\Program Files\nodejs` | In use; uses the built-in `node:sqlite` |
| npm | 11.21.3 | with Node | Works |
| Git | 2.56.1 | `C:\Program Files\Git` | Works; GitHub remote configured |
| Python | 3.11.9 | `~\AppData\Local\Programs\Python\Python311` | Only pip and setuptools installed globally. The `python` command on PATH is the Microsoft Store stub and fails; `py -3.11` works |
| Virtual environment | 1 | `tools/local-ai/.venv` (5.2 GB) | Local AI only |
| Blender | 5.3.0 (build 10 Nov 2026) | `C:\Program Files\Blender Foundation\Blender 5.3` | Not on PATH. Used headless by `tools/local-ai/rig/` |
| Blender add-ons | Bundled only: Cycles, Rigify, Pose Library, glTF, FBX, BVH, Node Wrangler, Hydra Storm and others | Blender folder | No third-party add-ons or extensions. Of these, the scripts use the glTF import/export only; Rigify is **installed, not used** |
| FFmpeg / FFprobe | 9.1 full build (GPL, includes libx264 and NVENC) | WinGet `Gyan.FFmpeg` | In use. Encoding uses libx264 on the CPU; NVENC is unused |
| VS Build Tools | 2022, 17.14 | `C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools` | Used to compile the Hunyuan texture extensions |
| Windows SDK | 10.1.26100 | system | Present |
| CUDA Toolkit, Nsight | 12.8 | `C:\Program Files\NVIDIA GPU Computing Toolkit` | Toolkit in use; Nsight unused |
| PhysX System Software | 9.23.1019 | system | Present; **not used** by the project |
| Microsoft Edge | 158 | system | The headless render browser. Chrome was not found |
| VS Code, Claude Code, GitHub Copilot CLI | VS Code 1.149; Copilot 1.0.121 | user profile | Development tools |
| Local AI frameworks | PyTorch, diffusers, transformers, ONNX Runtime | in the venv | See section 3 |
| Not found | Docker, Ollama, conda/micromamba, GitHub CLI, CMake on PATH, any game engine or DCC tool other than Blender | | [D] on PATH and installed-programs list. `tools/local-ai/mamba-dl/` holds a leftover download |

**Compatibility issues** [Doc][S]: RTX 50-series needs a CUDA 12.8 PyTorch build; `transformers` must stay below 5 and `diffusers` at 0.35.2 for the Hunyuan checkpoints; one local patch to Hunyuan's `rasterizer.h` is needed to compile (`tools/local-ai/patches/`).

**Running processes at inspection** [D]: studio server on port 5175 (started 6 Dec 00:11), a second server on 5176 (scratch storage), a Vite dev server on 5173. **The 5175 server predates the current Local AI code**: it reports Local AI as "not ready, nothing on port 8081" although the managed install is present. It needs a restart to show the current behaviour (not done).

## 3. Libraries, frameworks and dependencies

### JavaScript (installed versions) [D][S]

| Package | Version | Licence | Purpose and where | State |
|---|---|---|---|---|
| three | 0.169.0 (server and client) | MIT | The whole 3D layer: renderer, geometry, skinning, animation mixer, math. `client/src/engine/`, `server/src/procedural.js` | Integrated, core |
| three addons | with three | MIT | GLTFLoader, GLTFExporter (`pages/AnimationStudio.jsx`), OrbitControls, SkeletonUtils, BufferGeometryUtils, RoundedBoxGeometry | Integrated |
| react, react-dom | 18.3.1 | MIT | Web UI | Integrated |
| vite, @vitejs/plugin-react | 6.4.6, 4.7.0 | MIT | Build and dev server | Integrated |
| express | 4.22.3 | MIT | HTTP API | Integrated |
| multer | 2.5.0 | MIT | Uploads | Integrated |
| dotenv | 16.6.1 | BSD-2 | Optional `.env` | Integrated |
| @anthropic-ai/sdk | 1.13.0 | Apache-2.0 | In-app Claude assistant, `server/src/providers.js` | Integrated; key state unknown |
| concurrently | 9.2.5 | MIT | Dev script | Integrated |
| node:sqlite | Node built-in | MIT [K] | Database | Integrated |

Installed npm licences are MIT, ISC, BSD, Apache and similar, plus `caniuse-lite` (CC-BY-4.0, build data). `busboy` and `streamsearch` declare no licence field in their `package.json`.

### Python (`tools/local-ai/.venv`) [D]

| Package | Version | Licence (package metadata) | Purpose | State |
|---|---|---|---|---|
| torch, torchvision | 2.11.0, 0.26.0 (cu128) | BSD | Inference | Integrated |
| hy3dgen (editable checkout) | 2.0.2, commit f8db630 | Tencent community licence | Shape and texture generation | Integrated |
| custom_rasterizer, mesh_processor | compiled locally | part of the checkout | Texture baking | Integrated |
| diffusers, transformers, accelerate | 0.35.2, 4.57.6, 1.16.0 | Apache-2.0 | Model pipelines | Integrated |
| rembg, onnxruntime | 2.0.89, 1.32.0 | MIT | Background removal | Integrated (model licence differs, section 16) |
| trimesh | 5.2.2 | MIT | Mesh handling | Integrated via Hunyuan |
| pymeshlab | 2025.7 | **GPL-3** | Floater removal, decimation | Integrated via Hunyuan |
| xatlas | 0.0.11 | MIT | UV unwrap | Integrated via Hunyuan |
| pygltflib | 1.16.5 | MIT | glTF | Integrated via Hunyuan |
| fastapi, uvicorn | 0.165.2, 0.55.0 | MIT, BSD | Worker HTTP server | Integrated |
| opencv-python, scikit-image, numpy, scipy, pillow, numba, pymatting | various | permissive | Image and numeric support | Transitive |

### Blender scripts [S]
`tools/local-ai/rig/{build,skeletons,dump,plot,probe}.py` use `bpy`, `mathutils`, `numpy`. Weights are a custom distance-based algorithm, not Blender's heat weights or Rigify.

### Audio analysis scripts: **cannot run on this PC** [D][S]
`projects/*/music/*.py` import `faster_whisper`, `resemblyzer`, `librosa`, `soundfile`, and call `demucs`. **None of these are installed**, and `analyse.sh` points to a virtual environment under another user's profile (the old laptop). Their JSON results are stored in the project folders and are still used.

### By category

| Category | What exists |
|---|---|
| 3D modelling | three.js primitives driven by custom code (`procedural.js`, set modules, `Toon.js`) |
| Mesh generation / processing | Hunyuan3D-2; trimesh, pymeshlab, xatlas; custom `glb.js`, `glbedit.js`, `tools/assets/remove-islands.mjs` |
| Texturing / materials | Hunyuan paint; three.js standard materials; canvas-drawn procedural textures. No PBR map pipeline, no material library |
| Rendering | three.js WebGL (production); Blender Cycles installed but unused |
| Physics | **None.** No library. Hand-written arcs and clearance tests |
| Rigging | Meshy (cloud); custom Blender script (experimental) |
| Animation | three.js AnimationMixer; custom `MoveMaker.js`, `Perform.js`, per-film code |
| Facial animation | Custom `FaceRig.js`, `Toon.js`; `playgroundFace.js` (new, untested) |
| Lip-sync | Custom: syllables from spelling, driven by loudness. No phoneme library |
| Image generation | None local. GPT Image and Meshy text-to-image adapters (cloud) |
| Image processing | FFmpeg, rembg, custom PNG canvas in `media.js` |
| Procedural generation | Custom (`procedural.js`, `Landscape.js`, set modules) |
| Geometry / math | three.js math, numpy |
| Frontend / backend | React + Vite / Express |
| Asset management | Custom (SQLite tables plus `server/src/standards/`) |

## 4. AI models

### Locally stored [D]
Hugging Face cache `~/.cache/huggingface` (42 GB); rembg `~/.rembg/models` (0.95 GB).

| Model | Weights on disk | Used? | Purpose |
|---|---|---|---|
| Hunyuan3D-2mini `dit-v2-mini-turbo` | 3.82 GB safetensors (+3.82 GB .ckpt copy) | **Yes, default** [S] | Image to shape |
| Hunyuan3D-2mini `dit-v2-mini` | 3.82 GB (+ .ckpt copy) | No | Non-turbo shape |
| Hunyuan3D-2mini VAEs (two) | 0.43 and 0.41 GB (+ copies) | Yes / unclear | Decoder |
| Hunyuan3D-2 `paint-v2-0-turbo` | UNet 3.72 GB (+7.3 GB .bin), image encoder 1.26 GB, text encoder 1.36 GB, VAE 0.33 GB | **Yes, default** [S] | Texture |
| Hunyuan3D-2 `delight-v2-0` | UNet 3.46 GB, text encoder 0.68 GB, VAE 0.17 GB | Yes | Removes lighting from the input before texturing |
| Hunyuan3D-2 `paint-v2-0` | about 3.7 GB UNet (+ .bin copy) and others | No | Non-turbo texture |
| BRIA RMBG (`bria-rmbg.onnx`) | about 0.95 GB | **Yes** (rembg default, called by `api_server.py`) | Background removal |

The duplicate formats and unused variants account for a large share of the 42 GB (nothing deleted).

### Hunyuan3D implementation

| Aspect | Finding | Evidence |
|---|---|---|
| Code | Stock `api_server.py`, started on demand by `server/src/localpool.js`; jobs in `server/src/localai.js`; CLI `tools/local-ai/make.mjs` | [S] |
| Input | One reference image (PNG). No text-to-3D, no multi-view | [S] |
| Output | GLB. Shape: about 178k triangles, no UVs. Textured: 40,000 triangles, one UV set, one colour texture | [D] on sample files |
| Settings | Seed 1234, octree 256, 30 steps, guidance 5.0, GLB | [S] |
| VRAM / RAM, measured peak | Shape 4.6 / 18.1 GB; shape+texture 10.7 / 18.9 GB (`storage/localai-measured.json`) | [L] |
| Time with model loaded | Shape about 20 to 45 s; texture about 35 to 70 s; cold start 30 to 60 s | [Doc][L] |
| GPU utilisation | 99 to 100% during inference in `test-pool.log` | [L] |
| Offline | Runs offline once weights are cached (a missing weight triggers a download). I did not test with the network off | [S][N] |
| Integration | Works from the app code and CLI; the running server is stale (section 2) | [D][L] |
| Mesh quality | Smooth AI mesh without normals (added later), not quad or edge-loop topology, no separate eyes or mouth; hands, hair and feet need clean-up; props fuse to the body | [Doc][D] |
| Texture quality | Colour only; no roughness or metal maps. Missing `metallicFactor` made models look dark and "ghostly" until patched | [Doc] |
| Failures seen | Flat "cardboard" result from a flat drawing; floating blobs with one seed; the input pose is copied; arms close to the body weld to the clothing; boy texture failed three times with "fetch failed" (cause not established); queue waits when free RAM is about 20 GB or less | [Doc] |
| User verdict | First local characters: "cannot use these" (7 Dec). Second pair (cartoon boy and dog): waiting for a verdict | [Doc] |
| Visual check | The cartoon boy turnaround has real depth and a clean silhouette; hair has ragged strands and holes; the shirt texture is smeared; hands are simple blocks | [D] one image |

Hunyuan3D-2 mini needs about 6 GB VRAM for shape; the full shape plus texture figure in the project README is about 16 GB, while 10.7 GB was measured here with the turbo models.

### Other and external models

| Model | Access | Purpose | State |
|---|---|---|---|
| Claude (Claude Code sessions) | Cloud, subscription or API | Writes engine and direction code, creative plans, runs production | **Central to how films are made today** |
| Claude via app (`claude-opus-5-5`, `sonnet-5-5`, `haiku-5-5`; routing in `config/model-routing.json`) | Anthropic API | Lyrics, cast analysis, prompts, shot plans, look check | Implemented; no usage recorded in the current database |
| Meshy (text-to-3D, image-to-3D, text-to-image, rigging, animation, retexture) | Paid API | Characters, rigs, walk/run clips | Used heavily (section 14) |
| OpenAI `gpt-image-1` | Paid API | Reference images | Implemented, marked untested [S] |
| Suno | Used outside the app | Songs: 8 of 42 song records in the historical database mention it | [L]. Provenance of the other songs unknown |
| faster-whisper `small.en`, demucs `htdemucs`, resemblyzer | Were local on the old laptop | Word timing, vocal separation, singer analysis | **Not present here** |
| Eleven Music, Suno API, Kling, Veo, Runway | none | Placeholders | Not implemented [S] |

Input/output for Claude: text and images in, JSON out. Meshy: text or image in, GLB and preview images out.

## 5. Architecture

```
 Browser (React app)  ──HTTP──►  Express server  server/src/index.js  (localhost:5175, no login)
   pages/, stages/                 │
   engine/ (three.js) ◄──scene──   ├─ studio.js ........ stages 2-5, cards, shots, render jobs
   preview = export                ├─ db.js ............ SQLite  storage/studio.sqlite
        ▲                          ├─ standards/ ....... SQLite  storage/governance.sqlite
        │                          ├─ files ............ storage/media/
 Headless Edge (tools/render,      ├─ meshy.js ──────────────────► Meshy API   (paid)
 tools/checks, tools/preview)      ├─ providers.js ──────────────► Anthropic, OpenAI (paid)
   │ JPEG frames                   ├─ localai.js → localpool.js ─► Hunyuan3D api_server.py
   └──────────────► server ──► FFmpeg ──► MP4 + SRT                 (127.0.0.1:8100+, RTX 5060 Ti)

 Separate CLI path:  tools/local-ai/rig/*.py ──► Blender 5.3 headless ──► rigged GLB
 Orchestration:      Claude Code + .claude/skills, .claude/agents, tools/orchestration
 Windows ↔ WSL ↔ remote GPU: none. One Windows machine.
```

| Component | Main files |
|---|---|
| Frontend | `client/src/App.jsx`, `pages/`, `stages/` |
| Custom 3D engine | `client/src/engine/SceneEngine.js` plus 111 top-level JS files (about 26,900 lines) and `glow1-3/` frozen copies |
| Backend | `server/src/index.js`, `studio.js`, `model.js` |
| API | Over 160 routes: `/api/episodes`, `/api/lyrics`, `/api/items`, `/api/cards`, `/api/localai`, `/api/meshy`, `/api/render`, `/api/world*`, `/api/connections`, `/api/orchestration`, plus `server/src/standards/routes.js` |
| Database | `db.js`: episodes, items, item_versions, assets, lyrics, shots, scene_shots, captions, jobs, asset_cards, card_revisions, meshy_calls, chat_messages, settings |
| File storage | `storage/media/{cards,world,episode,version,previews,exports,localai,...}` |
| Job queue | `jobs` table plus in-process code. Local AI FIFO is in memory. No persistent worker; local and render jobs do not resume after a restart (Meshy status polling does) |
| GPU workload | `localpool.js`, `tools/resources.mjs`, `tools/render/with-lock.mjs`, `export-segments.mjs` |
| Asset management | Cards, revisions, "My World", `standards/assets.js` (hashes, evidence, character bible) |
| Blender integration | CLI scripts only; the server does not call Blender |
| External integrations | `meshy.js`, `providers.js`, `orchestration.js` (budgets) |
| Safety gates | `render-gate.js` (no 4K without recorded approval), preview versioning rule, paid-call permits |

The server binds to this computer only. It has no authentication [S].

### Data state that matters [D][L]
- The **live database** has 6 projects and 13 My World items, all characters. It has **no saved props or locations**, and no Meshy calls.
- The **full history** is in `storage-ep41/studio.sqlite`, `storage/studio.branch-full.sqlite` and `backup-from-old-laptop/`: 31 or 32 projects, 101 items, 1,914 logged Meshy calls. All 295 asset files referenced by the `storage-ep41` copy were found on disk across the three media folders.
- Git shows **571 tracked files under `storage/` as deleted**. All 571 exist in the untracked folder `storage/media-full-original/`. A commit that stages everything without care would record the deletions.
- Several database copies and `.bak` WAL files sit in `storage/`. Large amounts of recent work are uncommitted. Everything is on one drive.

## 6. Production workflow

Two different workflows exist. The **app workflow** (five stages in the UI) produces simple shot-based videos. The **film workflow** actually used for delivered videos is Claude Code writing custom engine modules and direction scripts per production.

| # | Stage | What exists | Automated | Manual | External | Missing |
|---|---|---|---|---|---|---|
| 1 | Lyrics and song | Lyrics editor; Claude assistant; music brief; upload and mix | Drafting (cloud) | Approval; making the song | Claude; song made outside | Local lyrics or music generation |
| 2 | Direction and storyboard | Stage 4 planner; Claude creative-director agents; plans in `projects/` | Basic offline plan | Review | Claude | Local planning model; visual storyboard images |
| 3 | Asset identification | Claude analysis or offline keyword list (`offline.js`) | Yes | Confirm reuse | Claude optional | |
| 4 | Reference images | Meshy preview or GPT Image; upload | Click-driven | Usually supply or approve | Meshy, OpenAI | **Local text-to-image** |
| 5 | 3D characters | Meshy; Hunyuan3D; import; code-built `Toon.js` | Generation | Selection, review | Meshy for production quality | Parametric generator; multi-view |
| 6 | Indoor environments | `Home.js` and per-film set code | Nothing generative | Hand-coded by Claude per film | Claude | Reusable room builder across styles |
| 7 | Outdoor environments | `Landscape.js` backdrop; per-film set code | Backdrop | Film sets hand-coded | Claude | Terrain system |
| 8 | Props | Code-built; templates; Meshy or Hunyuan | Partly | Mostly coded per film | Optional | Shared prop library in the live database |
| 9 | Mesh optimisation | Hunyuan floater removal and decimation; island removal tool; Meshy output about 31k triangles | Partly | Clean-up | | Retopology, LODs |
| 10 | Materials and textures | Hunyuan paint; Meshy; recolour; canvas textures | Partly | | | PBR set, material library, UV editing, texture painting (shown as "planned") |
| 11 | Rigging | Meshy auto-rig; local Blender script | Meshy yes | Local needs **hand-measured joint positions per model** | Meshy | Local auto-rig |
| 12 | Face and eyes | `FaceRig.js` overlay (blink, mouth); `Toon.js` full face; word-timed mouths; some jaw shapes built from mesh | Blink, mouth timing | Placement fixes per character | | Face bones or blend shapes on generated models |
| 13 | Body animation | 47 catalogued moves (`moveCatalog.js`); Meshy walk/run; per-film keyframed code | Catalogue moves | Acting coded per film | | Motion library, mocap |
| 14 | Lip-sync | Spelling syllables plus loudness | Yes | Timing data, singer map | Word timing tools not on this PC | Phoneme or viseme recognition |
| 15 | Scene assembly | Shots in database; direction scripts | Playback | Authored | Claude | |
| 16 | Camera and lighting | Presets, shot sizes, keyed cameras, cine lights, opt-in HQ tier | Auto-framing helpers | Direction | | Global illumination |
| 17 | Physics and collision | Clearance measurement; rider leg correction | Detection | Fixes by hand | | Physics engine |
| 18 | Preview | `tools/render/preview.mjs`, per-shot cache | Yes | Review | | |
| 19 | Final 4K | `export-segments.mjs`, `finish.mjs`, intro, end card, watermark | Yes, after approval | Approval | | |
| 20 | Quality validation | `tools/checks/`, studio QC checklist, release gate | Partly | Visual review | | See section 12 |

Songs, lyric timing and singer maps are inputs that need work outside the automated path. `timing/auto` in the app only spaces lines evenly [S].

## 7. Character creation

| Type | Evidence of current ability |
|---|---|
| Babies, toddlers | Glow Baby, Glow Boy, Glow Girl, Little Leo (Meshy, rigged) |
| Children | Yes (Meshy); code-built `leo` and `mira` |
| Adult female / male | Christmas Mommy, Glow Mommy, Glow Daddy (Meshy) |
| Elderly | Only a stylised Santa. No other elderly example |
| Cartoon humans | Yes (the studio's style) |
| Animals, pets | Christmas Kitten (Meshy quadruped), code-built reindeer, robin, villagers' pets; local test dog |
| Fantasy | Santa; no other creature found |
| Anthropomorphic animals | Snowy Bunny; procedural static bunny template |
| Clothing, hair, accessories | Baked into the single mesh for Meshy and Hunyuan; code-built hair, hats, outfits on `Toon.js` |

| Requirement | Meshy characters (production) | Code-built `Toon.js` | Local Hunyuan + Blender |
|---|---|---|---|
| Consistent identity across episodes | Yes, by reusing the saved file | Yes (code) | Yes if the file is reused |
| Editable proportions / face | No (recolour only) | By editing code presets | No |
| Animation-friendly topology | No: triangle mesh about 31k | Generated primitives | No: decimated 40k triangles |
| Separate eyes, teeth, tongue, mouth | No (overlay layers) | Eyes, lids, brows, mouth | No |
| Eye movement, blinking | Blink overlay; limited gaze | Yes | No in films; shader prototype in Playground |
| Expressions | Limited | Yes | Playground prototype only |
| Visemes | Painted or overlay mouth shapes from syllables | Yes (shapes) | No |
| Fingers | Some rigs have finger bones, some do not (joint counts 28 to 83) | Follows the borrowed rig | No (22 joints) |
| Full-body skeleton | Yes | Skinned onto an existing rig | Yes |
| IK/FK controls | No control rig. Custom reach solving in code | Same | No |
| Natural joint deformation | Partial; armpit and coat stretch noted | Partial | Weak: wave and clap stretch the jacket |
| Clothing deformation | Skinning only | Skinning only | Skinning only |
| Ears and tails | Kitten joints mapped by hand | n/a | Tail bones; rigid heads |
| Reusable templates | No base mesh | Two presets | Four hand-measured skeleton definitions |
| Automatic rigging and skinning | Yes (Meshy cloud) | n/a | Skinning automatic; **joint placement manual** |

**No inspected model contains blend shapes (morph targets)** [D]. Some engine code adds face shapes at run time [S][Doc].

## 8. Indoor environments

| Environment | State | Where |
|---|---|---|
| Living room | Built (several versions) | `Home.js`, `Xmas*.js`, `Glow*Set.js` |
| Bedroom | Built (Project 07 home) | `Home.js` |
| Kitchen | Built | `Home.js`, `Peel5Set.js` |
| Toy shop / shop | One toy shop, one bell shop | `Bells5Shop.js`, `Bells5Set.js` |
| Treehouse / cabin | One | `Oak6House.js` |
| Glasshouse den | One | `Den.js` |
| Bathroom, classroom | **None found** | text search of the engine |

All are **hand-written procedural geometry** (code that builds walls, furniture and decorations), not AI-generated or assembled from an asset library. Walls, windows, doors, furniture, decorations and lights exist inside each module. There is no general modular room kit, no placement solver, and no physics collision. Reuse across films is by copying or extending modules. Collision is checked after the fact and skips items marked non-colliding.

## 9. Outdoor environments

| Environment | State |
|---|---|
| Meadow | `Landscape.js` and procedural template |
| Garden | Yes (`Winter.js`, `Glow*Garden.js`, `Peel5Set.js`) |
| Playground | Yes, with moving seesaw, swing, slide, merry-go-round (`Playground.js`) |
| Village / street | Yes, winter (`Santa7Set.js`, `Santa9Set*.js`, `Oak6World7.js`, `Bells*Set.js`) |
| Forest, trees | Code-built firs and several tree species; no ecosystem generator |
| Snow | Strong: this is where most recent work is |
| City | None found |
| Mountains | Distant hill layers only |
| Rivers | Simple river in `Landscape.js`; frozen stream in the bell sets |
| Waterfalls | None found |
| Roads, paths | Paths and lanes; no road system |

Terrain is layered hills and hand-shaped surfaces, not a heightfield generator. Scattering is custom seeded placement. Sky is a gradient with clouds, stars, moon; lighting presets are morning, day, sunset, night. Weather is snow, wind motion, mist; no rain system was verified. Water has no simulation. Optimisation is some instancing, batching (`Santa9Set-batch.js`) and per-shot visibility; no automatic LOD or culling system beyond three.js.

## 10. Reusable asset library

Counts are for the live database unless stated. "Historical" means the `storage-ep41` copy.

| Category | Count | Format / location | Quality and reuse | Licence record |
|---|---|---|---|---|
| Human characters | 10 (9 Meshy including Santa, 1 local draft); historical total 34 characters of all types | GLB, `storage/media/world/` | Meshy ones used in 4K films | Meshy plan terms; no evidence recorded |
| Animal characters | 3: Kitten and Snowy Bunny (Meshy), local dog draft | GLB | Kitten needs hand joint mapping | Same |
| Base meshes | **0** | | | |
| Skeletons / rigs | 13 rig files; 4 skeleton definitions in code | GLB; `skeletons.py` | Meshy rigs work with `MoveMaker` | |
| Face templates | Code only (2 toon presets, mood table, shader prototype) | JS | | Own code |
| Animation clips | 24 files (20 Meshy walk/run, 4 local); 47 procedural moves; historical 41 clips | GLB; `MoveMaker.js` | Procedural moves reusable on name-compatible rigs | |
| Clothing / accessories | 0 separate assets | in meshes or code | Not interchangeable | |
| Furniture, buildings, vegetation | No files; code builders | `client/src/engine/` | Reusable by programmers, often film-specific | Own code |
| Indoor / outdoor environments | Live: 0 saved items. Historical: 18 locations, 15 landscapes. Code sets: about 15 distinct | GLB; JS | Mixed | |
| Props | Live: 0. Historical: 34 | GLB; JS | | |
| Materials / textures | No library; one texture per generated model; canvas textures | | | |
| Lighting / camera templates | 4 lighting presets, 9 camera presets, 5 shot sizes, 5 transitions, World Style profile | JS, database | Reusable | Own |
| Brand | Logo versions, watermark, intro, end card | `assets/brand/`, `client/public/brand/` | Reusable | Origin not recorded |
| Songs | 6 mp3 in `assets/songs/`; more in storage and backup | mp3 | | Rights evidence not recorded |
| Local AI gallery | 5 GLB plus 2 rigged characters with walk/run | `storage/media/localai/` | Test only | Stock and watermarked reference pictures |

About 420 `.glb` files exist across `storage/` and `storage-ep41/`, including drafts and duplicates. No `.blend`, `.fbx`, `.hdr` or `.exr` files were found there.

## 11. Animation and physics

| Capability | State | Method |
|---|---|---|
| Walking, running | Works | Meshy clips (mature) or custom clips; walk speed matched by custom curve |
| Sitting, standing, kneeling, lying | Works with per-case tuning | Custom |
| Jumping, dancing, gestures | Works | Custom pose keyframes |
| Object interaction (holding, giving, pulling) | Works when hand-authored per case | Custom reach and cradle logic |
| Facial expressions | Strong on toon heads, weak on generated models | Custom |
| Eye tracking, blinking | Gaze turns head/chest; blink overlays | Custom |
| Animals | Quadruped move set; kitten, robin, reindeer rigs | Custom |
| Lip-sync | Partial | Custom, spelling plus loudness |
| Collision | Detection only (plus rider leg fix) | Custom signed distances and voxels |
| Gravity, physics | No engine; hand-written arcs | Custom |
| Cloth, hair simulation | **Not implemented** | |
| Ball bouncing | Hand-written gravity arcs | Custom |
| Foot placement | Ground contact only; no general foot locking; sliding is measured, not corrected | Custom |
| Retargeting | By bone-name aliases in `MoveMaker.js` | Custom |
| Motion capture | **Not implemented** (Blender's BVH importer is unused) | |
| Animation blending | Limited easing and layering; no general blend tree | three.js mixer plus custom |
| Character-to-character | Gaze, touch, hug, hand-off, authored per shot | Custom |

Mature libraries cover skinning, clip playback and math (three.js). Nearly all behaviour on top is custom.

## 12. Quality validation

| Problem | Automated? | How / limits |
|---|---|---|
| Broken or disconnected geometry | **No** gate. `remove-islands.mjs` and Hunyuan floater removal are clean-up tools | |
| Excessive polygons | No gate (`glb-inspect.mjs` reports) | |
| Missing textures | No direct check; dark-frame check in `finish.mjs` catches severe cases | |
| UV mapping | No | |
| Invalid skeletons | No validator; the engine reports bone mapping, and a missing rig stops the engine | |
| Unnatural joint bending | Wrist/forearm only (`anatomy.js`) | |
| Backward hands | Yes (`anatomy.js`, against bind pose) | |
| Robotic movement | Partial: head speed and copied motion (`motion.mjs`) | Judgement is manual |
| Interpenetration | Partial: `clearance.mjs`; `check-hand-head.js` (glow engines only) | Skips no-collide items |
| Floating characters | Partial (ground in clearance; no dedicated floating test found) | |
| Foot sliding | Yes: flags more than 6 cm (`motion.mjs`) | Detect only |
| Sitting position | No dedicated check | |
| Lip-sync mismatch | Partial: `check-lipsync.js` correlation and lag | Written for particular engines; not part of `check-all` |
| Face and mouth artefacts | No | Visual |
| Clothing clipping | No | Visual |
| Character consistency | No (uniqueness score exists for procedural builds only) | Visual |
| Colour changes between shots | No | Visual |
| Framing | Yes: head at frame edge, repeated framing, short shots (`quality.mjs`), `check-framing.js`, `check-camera-obstruction.js`, `check-actors-in-frame.mjs`, in-app Shot Doctor | Review candidates |
| Final file | Yes: resolution, frame rate, decode, loudness, dark frames, intro and end card (`finish.mjs`, `release-gate.mjs`) | A black segment once passed a completed job [Doc] |

`check-all.mjs` runs only quality, clearance and motion. Other checks are run separately, several only suit specific engine generations, and the browser tools assume the server on port 5175. The studio's QC checklist (`standards/qc.js`) keeps creative items as manual. Documented examples show defects (fingers through a cheek) found by the user after checks. **Final acceptance is manual.**

## 13. Custom code versus existing software

This lists possible overlap only. Nothing was evaluated, installed or tested. All "mature option" entries are **[K]** and each needs a licence and fit check.

| Custom today | Mature options that cover similar ground | Note |
|---|---|---|
| Skeleton and distance skin weights (`rig/`) | Blender Rigify, Blender automatic weights; AI auto-riggers such as UniRig | Rigify is already installed. The script's authors chose distance weights for messy meshes |
| Character construction in code (`Toon.js`) | MPFB/MakeHuman, VRM tools (VRoid) | Parametric bases offer clean topology and face shapes; style fit uncertain |
| Face overlays and shader face | ARKit-style blend shapes on a clean base mesh; Faceit-type add-ons | |
| Spelling-based lip-sync | Rhubarb Lip Sync; forced alignment (WhisperX, Montreal Forced Aligner) | Rhubarb is built mainly around speech |
| Pose keyframes in JavaScript | Blender actions and NLA; CC0 or licensed motion libraries; Mixamo | Check redistribution and use terms |
| Signed-distance collision, ball arcs | Rapier, Jolt, cannon-es; Blender physics | Determinism must be preserved for preview = export |
| Foot contact and reach solving | three.js CCDIKSolver; Blender IK constraints | |
| No cloth or hair motion | Blender cloth and hair systems | |
| Code-built terrain, trees, scatter | Blender Geometry Nodes; Infinigen; tree generators | |
| Code-built rooms and furniture | Blender plus modular CC0 kits (Poly Haven, Kenney, Quaternius) | Style consistency is the main issue |
| Hand-written post effects (AO, shafts, bloom) | three.js post-processing passes; Blender EEVEE or Cycles | Switching renderer means rebuilding the engine's content path |
| Own materials | CC0 PBR sets (Poly Haven, ambientCG) | |
| Headless-browser frame capture | Blender batch render | Current path works and is measured |
| In-process job queue | A persistent queue library | Low priority |

Reasonably custom and fitting: the approval gate, paid-call audit, licensing evidence records, preview caching, and the memory-based scheduler.

**Main structural observation:** each production adds new engine files (Santa 1 to 9, Glow 1 to 7, Bells 1 to 5) and frozen copies are kept so older films render the same. Much set, acting and framing work is repeated in code.

## 14. External dependencies and recurring costs

| Dependency | Used for | Cost type | Local alternative today |
|---|---|---|---|
| Claude Code / Anthropic | All engine, direction and production work | Subscription or API | **None** |
| Anthropic API in app | Assistant features | Per token | Offline fallbacks for some (keyword analysis, basic plans, templates) |
| Meshy | Production characters, rigs, walk/run | Paid plan and credits | Partial and experimental (Hunyuan + Blender) |
| OpenAI image | Reference images (optional) | Per image | None |
| Suno (outside the app) | Songs | Subscription | None |
| Google Fonts (`client/index.html`) | UI and caption fonts loaded from the internet | Free | Fallback fonts only; **offline renders could use different caption fonts** |
| Hugging Face | First weight download | Free | Cached |
| GitHub | Repository | Free tier [K] | Local git |
| Cloud rendering | none | | Rendering is local |

**Meshy history** [L]: 144 generation submissions and 40 preview submissions logged between 24 Nov and 1 Dec 2026 (the remaining logged calls include status checks and other requests). Individual notes cite figures such as about 137 or 190 credits for one round. **Total credits and money spent: unable to verify.**

**Works locally now:** the app and database, rendering and 4K export, encoding, procedural sets and movement, lip-sync, checks, Hunyuan shape and texture, Blender rigging script.
**Does not:** creative authoring (Claude), song creation, reference-image creation, production-grade character generation and rigging, audio analysis on this PC (tools not installed).

## 15. Performance and scalability

### Measured on this PC [L]
| Work | Result |
|---|---|
| Preview, 140 to 148 s video, 39 to 62 shots rendered | 112 to 317 s |
| Preview re-assembled from cache | 27 to 34 s |
| 4K, 4,428 frames, one browser | 711 s (about 6 frames/s) |
| 4K, same, 4 parallel browsers | 336 s |
| 4K frame time, HQ tier off / on | 21 to 26 ms / 38 to 47 ms (frame stills, not a full run) |
| Hunyuan shape / texture, model loaded | 20 to 45 s / 35 to 70 s |
| Local AI test of 3 queued shape jobs | done at 45, 68, 89 s |
| Browser memory per 4K worker (tool measurement) | about 5 GB RAM, 6 GB VRAM; another run noted 3.4 GB VRAM |

A full 4K render with the HQ tier has **not** been measured.

### Limits
- **RAM is the binding limit for local AI.** Workers peak at 18 to 19 GB, plus a 4 GB reserve, so about 22 to 23 GB must be free. 31.3 GB total means other apps can block the queue.
- **VRAM** (16 GB) fits one textured pipeline (10.7 GB). It would not comfortably hold it together with another large model or heavy rendering.
- **4K supersampling** at 2x produced black frames; capped by `maxPx`.
- Preview load takes about 2 minutes with complex characters (shader compile) [Doc, partly old laptop].

### GPU memory management [S]
Present: measured-cost admission, FIFO queue, idle workers stopped after 3 minutes, an idle worker of the other kind stopped to make room, cap of 4. Sequential running with unloading is therefore already supported **for Hunyuan**. There is no shared scheduler across renderer, checks, Blender and any future model; `with-lock.mjs` is separate and only coordinates the commands run through it.

### Storage
Measured: `.venv` 5.2 GB, model caches 43 GB, `storage/media` 2.2 GB, `media-full-original` 1.8 GB, `.git` 1.8 GB, projects 1.0 GB. One finished 4K film: 421 MB final, plus intermediate renders of 352 and 763 MB.

**Estimate:** about 1 to 1.5 GB per delivered 4K video, 13 videos a month about 15 to 20 GB; 30 characters under 1 GB. With 755 GB free, capacity is not an early constraint. Backup and Git growth are (several files already exceed GitHub's 100 MB limit and are excluded).

### Feasibility of the monthly targets (estimates, not measurements)
| Target | Compute | Real constraint |
|---|---|---|
| 30 characters a month | Estimate: about 2 minutes of GPU per attempt, so under a few hours even with many retries | **Not feasible to production quality with the current local path**: needs reference pictures, clean-up, hand joint placement, face and hands. Meshy could supply volume at cost, still without full faces |
| 20 environments a month | Rendering is trivial | Each is hand-coded; no room or terrain generator. **Unproven at this rate** |
| 3 videos a week | Render fits easily (previews minutes, 4K 6 to 20 min) | Direction, new engine code, review rounds and rework. Recent history shows many versions per rhyme and several rejections, so a steady rate of 3 accepted videos a week is **not demonstrated** |

Other scaling limits: one machine and one user; shared browser tools and a fixed port; Claude usage limits (not measured); engine size growing per film; no automated tests for engine regressions beyond rendering comparisons.

## 16. Licensing and commercial use

Not legal advice. Items marked [K] must be checked against current terms.

| Item | Licence / term | Risk | Evidence |
|---|---|---|---|
| **Hunyuan3D 2.0 (code, weights, outputs)** | Tencent Community Licence | **High.** Territory excludes the EU, UK and South Korea, and clause 5c forbids using or **displaying outputs** outside the territory; a public YouTube video is visible there. Licence required above 1 million monthly active users. Outputs may not be used to improve other AI models. Machine-generated content must be identified. Tencent claims no rights in outputs | [D] LICENSE file |
| **BRIA RMBG model** (used for background removal) | To my knowledge non-commercial (CC BY-NC 4.0) unless licensed from BRIA | **High for commercial use**; the rembg library's MIT licence does not cover the model | [K]; model presence [D] |
| pymeshlab | GPL-3 | Matters if the software is distributed; output meshes are generally unaffected [K] | [D] |
| FFmpeg build with libx264 | GPL | Fine for local use; matters if redistributed. H.264/AAC patent terms [K] | [D] |
| Meshy outputs | Depends on plan at the time of generation | Free-plan output may carry different terms. **No proof of plan is recorded** | [K][Doc] |
| Suno songs | Depends on subscription at creation | Same; not recorded | [K] |
| Anthropic, OpenAI outputs | Provider terms | Check; AI-content disclosure | [K] |
| Blender | GPL | Output files are not affected [K] | |
| Edge | Microsoft terms | Used as renderer | |
| three, React, Express and most libraries | MIT, BSD, Apache | Low; keep notices if distributing | [D] |
| Fonts: Google Fonts (Baloo Thambi 2, Fredoka, Figtree, Noto, others) | Mostly OFL [K] | Low | [S] |
| Fonts: Windows fonts (Segoe Print in thumbnails) | Microsoft font terms [K] | Check use in monetised thumbnails | [Doc] |
| Local test reference pictures | Stock photo and a **watermarked** picture (Pixbest) | **Do not publish** these models without a licence | [Doc] |
| Inspiration screenshots from other channels | Used as reference in prompts | Review for similarity | [S] |
| Windows speech voices (old test song) | Microsoft terms [K] | Check if ever published | [S] |
| YouTube | "Made for kids" setting, synthetic-content disclosure, reused or mass-produced content rules | Affects monetisation; check current policy | [K] |

The studio has a licensing-evidence system, but the live governance database holds **only an asset scan and no evidence records** [D]. No generated `Notice` file or "Powered by" attribution was found.

## 17. Consolidated assessment

Status: **FV** fully implemented and verified (verified by existing outputs or direct inspection, not by a new test today); **P** partially implemented; **INI** installed but not integrated; **NT** implemented but not tested; **NI** not implemented; **UV** unable to verify.

| Capability | Tool / library | Version | Status | Quality | Local / cloud | Hardware fit | Limitations | Evidence |
|---|---|---|---|---|---|---|---|---|
| Studio web app and data | Express, React, SQLite | 4.22.3, 18.3.1 | FV | Good | Local | Good | No login; stale server running | [D][S] |
| Lyrics assistant | Claude API | SDK 1.13.0 | NT (current setup) | UV | Cloud | n/a | No recorded use | [S][D] |
| Song creation | external | | NI | | Cloud, outside | | Manual import | [S] |
| Lyric timing and singer analysis | whisper, demucs, resemblyzer | | P | Used in films | Local scripts | Capable | Not installed here | [D][S] |
| Shot planning (app) | Claude or offline | | P | Basic | Both | Good | Films bypass it | [S] |
| Film direction | Claude Code | | P | Variable; user rejections | Cloud | n/a | Manual review rounds | [Doc] |
| Reference images | Meshy, GPT Image | | P / NT (OpenAI) | UV | Cloud | | No local model | [S][L] |
| Text-to-3D (local) | none | | NI | | | | | [S] |
| Character generation (production) | Meshy | API | FV (historical use) | Good in films; no faces | Cloud | n/a | Cost; no edit | [L][D] |
| Character generation (local) | Hunyuan3D-2mini | 2.0.2 | P | Experimental | Local | Fits; RAM tight | Topology, hands, pose | [D][L] |
| Texture (local) | Hunyuan paint turbo | 2.0 | P | Colour only | Local | 10.7 GB VRAM | No PBR | [L] |
| Build Locally templates | custom + three | | FV (older test) | Simple | Local | Any | Eight templates, static | [Doc][S] |
| Code-built characters | `Toon.js` | | P | Mid | Local | Good | Two presets | [S][Doc] |
| Parametric characters | none | | NI | | | | | |
| Mesh processing | pymeshlab, trimesh, custom | 2025.7, 5.2.2 | P | Basic | Local | Good | No retopology | [D][S] |
| Rigging (cloud) | Meshy | | FV (historical) | Good, uneven fingers | Cloud | | Cost | [D][L] |
| Rigging (local) | Blender script | 5.3.0 | P | Experimental | Local | Good | Manual joints | [S][Doc] |
| Rigify | Blender add-on | 5.3 | INI | | Local | Good | Unused | [D] |
| Body animation | `MoveMaker`, mixer | three 0.169 | FV for catalogue, P for naturalness | Mid | Local | Good | Hand-authored acting | [S][L] |
| Face and eyes | `FaceRig`, `Toon` | | P | Weak on generated models | Local | Good | No blend shapes | [S][D][Doc] |
| Lip-sync | custom | | P | Approximate | Local | Good | No phonemes | [S] |
| Playground moves and faces | custom | new today | NT | UV | Local | Good | Under development | [D][S] |
| Indoor environments | custom code | | P | Good where authored | Local | Good | No kit or generator | [S][D] |
| Outdoor environments | `Landscape`, set code | | P | Good for snow and village | Local | Good | No terrain, city, waterfall | [S] |
| Props | code, Meshy, Hunyuan | | P | Mixed | Both | Good | No live library | [D] |
| Physics | none | | NI | | | | PhysX installed, unused | [D][S] |
| Collision detection | custom | | P | Useful | Local | Good | Detect only, exclusions | [S][Doc] |
| Cloth and hair simulation | Blender (unused) | | INI / NI in pipeline | | Local | | | [D] |
| Motion capture | none | | NI | | | | | |
| Camera and lighting | custom, `EngineHq` | | FV | Good for real-time | Local | Good | No global illumination | [Doc][D] |
| Preview render | Edge + FFmpeg | 158, 9.1 | FV | Good | Local | Good | | [L] |
| Final 4K render | same | | FV | 3840x2160, 30 fps, about 22 Mbit/s | Local | Good | Memory-sensitive | [D][L] |
| Blender rendering | Cycles | 5.3 | INI | | Local | GPU capable | Different content path | [D] |
| Automated QA | `tools/checks` | | P | Targeted | Local | Good | Gaps in section 12 | [S] |
| GPU scheduling | `localpool` | | FV for Hunyuan | Good | Local | Good | Hunyuan only | [S][L] |
| Asset library and versioning | custom | | P | Sound design, thin content | Local | Good | Split across databases | [D] |
| Licensing evidence | `standards/` | | NT in practice | No records | Local | | Not filled in | [D] |
| Backup / disaster recovery | studio backup, git | | UV | | | One drive | No second-drive backup verified | [D][Doc] |

### Out-of-date documentation found [D]
README still says Meshy was only tested against a fake server, Local AI is untested, and gives an old folder path. `PRODUCTION-CAPABILITIES.md` and one project plan say Blender is not installed. `providers.js` says Meshy is untested with a live key. `local-ai.md` has an early "local rigging not done" line, later superseded. Treat older notes with care.

## Conclusions

### 1. What the studio can reliably do today
- Turn a finished song plus Claude-authored direction into a stylised 3D video, preview it in minutes and export 4K with captions, intro, end card and watermark on this PC.
- Reuse a small set of Meshy-rigged characters consistently.
- Move rigged two-legged and four-legged characters with a catalogue of moves.
- Build snowy village, garden, home and playground sets in code.
- Enforce approval gates, log paid calls and measure several framing and motion faults.

### 2. What is partially working
Local picture-to-3D and texturing; local rigging; faces, blinking and lip-sync; object interaction; collision and motion checks; the app's own shot planner; the local gallery and new Playground; the asset library after the machine move.

### 3. Critical capabilities missing
Local reference-image generation; animation-ready characters (clean topology, face shapes, teeth, tongue, fingers); automatic local joint placement; parametric or template characters; environment kit or generator; physics, cloth, hair; motion library or capture; phoneme lip-sync; local song, planning and code models; audio analysis tools on this PC; automated mesh, UV, skeleton, clipping and identity checks.

### 4. Where functionality may be built from scratch unnecessarily
Rigging and weighting, face systems, lip-sync, collision and ball physics, IK and foot contact, terrain, vegetation, rooms and furniture, post effects (section 13). The larger duplication is internal: new engine generations per film instead of shared, data-driven components.

### 5. Technical limitations to address (problems, not a design)
1. Licensing of Hunyuan outputs and the background-removal model.
2. Uncommitted work, 571 "deleted" tracked files, split databases, single drive.
3. Running server older than the code; documentation drift.
4. RAM headroom for local AI.
5. Local characters lack topology and face quality needed for films.
6. Per-film code growth and engine-specific checks.
7. Dependence on Claude for authoring, which a "fully local platform" would not remove with anything currently installed.
8. Audio analysis environment not rebuilt on this PC.

### 6. Information needed from you
1. Does "fully local" include the writing and coding assistant (Claude), or only asset generation and rendering?
2. Will videos be public worldwide, including the EU, UK and South Korea? Any company or revenue thresholds relevant to licences?
3. Which Meshy and Suno plans were active, with dates and invoices?
4. Where do the songs and brand artwork come from?
5. Target look: which delivered video is the quality bar? Stylised level required for faces and hands?
6. Of 30 characters and 20 environments a month, how many are truly new and how many are variants?
7. Length of the videos, final resolution, and whether Tamil is still required (current database projects are all English).
8. Your weekly time for review, and your Blender skill level.
9. Budget ceiling for hardware (for example more RAM), software and cloud, and whether a backup drive exists.
10. Are paid, commercially licensed assets or add-ons acceptable, or open-source only?
11. Which database is the one to keep, and may the old-laptop history be merged later?

---

### Note for the reviewing assistant
You do not have access to this machine. Treat [K] items as unverified, and ask for a test before assuming any tool in section 13 fits. No new architecture is proposed here by request.
