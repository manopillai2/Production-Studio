# Local studio: implementation tracker (source of truth; update it, do not repeat finished work)

Last update: 7 Dec 2026. Brief: the owner's "Master local production studio transformation". Baseline:
`docs/TECHNICAL-BASELINE-2026-12-07.md`. Also here: `COMMERCIAL-LICENSING-REGISTER.md`, `RECOVERY-AND-ROLLBACK.md`.

## Status by workstream
**Done** = built and tested. **Partial** = works, does not meet the brief yet. **Not started** = nothing built.

| # | Workstream | Status | What exists / what is next |
|---|---|---|---|
| 0 | Protect application and data | Done | Verified checkpoint; regression test; 571 files explained. Open: copy backup to a second drive |
| 1 | Licensing and compatibility | Partial | Register written. Next: record entries in the studio's evidence system; read licences first-hand |
| 2 | Local reference images | Partial | FLUX schnell via `imagegen.mjs`, style preset, seeds, versions. Next: multi-view consistency, SDXL + IP-Adapter, approval step, studio UI and shared GPU queue |
| 3 | Human characters | Partial | MPFB builder, four templates with rig, fingers, 67 face shapes. **Not production quality: semi-realistic**. Next: cartoon stylisation, children's clothes, replace logo texture, tongue/teeth in open mouth |
| 4 | Animal and fantasy characters | Not started | Only reference images. Hunyuan is prohibited; trial TripoSR / Stable Fast 3D or build animal base meshes |
| 5 | Mesh processing | Partial | Khronos validator + studio rules. Next: islands, non-manifold, UV checks, decimation without losing morphs, texture size (GLBs are 21 to 27 MB) |
| 6 | Rigging and face | Partial | Humans only (MPFB Mixamo rig). Next: eye bones, quadrupeds, face shapes driven by the engine in films |
| 7 | Asset library / My World | Not started | The new characters are **not** added to My World (needs owner approval) |
| 8 | Indoor environments | Not started | |
| 9 | Outdoor environments | Not started | |
| 10 | Props | Not started | |
| 11 | Materials | Not started | |
| 12 | Body animation | Not started | Existing `MoveMaker` moves confirmed working on MPFB skeletons |
| 13 | Physics | Not started | Rapier cleared (deterministic build) |
| 14 | Audio and lip-sync | Not started | Rhubarb + faster-whisper cleared; Demucs not. Viseme shapes already exist on the new characters |
| 15 | Data-driven scene format | Not started | |
| 16 | Unified QA | Partial | Validator + regression test; not wired into `check-all` |
| 17 | Character acceptance tests | Partial | `viewer/acceptance.html` sheet. Missing walk/run, lip-sync sample, object interaction, motion video |
| 18 | GPU scheduling | Partial | `imagegen.mjs` refuses to start without room. **Not in the shared queue** |
| 19 | Studio UI | Not started | Everything new is command line |
| 20 | End-to-end demonstration | Not started | |

## Commands
```
bash tools/local-ai/install-image-ai.sh                      # ComfyUI + FLUX (about 20 GB)
node tools/local-ai/imagegen.mjs config/image-style.json <outDir>
bash tools/local-ai/install-mpfb.sh
"<blender.exe>" --background --python tools/local-ai/human/build_human.py -- tools/local-ai/human/specs/<name>.json tools/local-ai/bin/humans
cd tools/local-ai/viewer && MSYS_NO_PATHCONV=1 PAGE=acceptance.html QS="&file=/bin/humans/<name>.glb" node shoot.mjs x <outDir> 1 24
node tools/studio/validate-assets.mjs <file-or-folder> --character
node tools/studio/regression.mjs [--ref HEAD]
node tools/studio/backup.mjs
```

## Measured on this PC (7 Dec 2026; other Claude sessions were working at the same time)
| Pipeline | Tool | Time | Peak memory | Disk | Result |
|---|---|---|---|---|---|
| Reference image 832x1216 / 1344x768 | FLUX schnell fp8, 4 steps | start 31 s, then 9 to 13 s each (4 of 4) | GPU 15.3 of 16 GB in use (2.1 before); RAM +3.8 GB | 17.2 GB model | Good style match; not owner-approved |
| Background removal | BiRefNet (onnxruntime) | 52 s including first download | not measured | about 1 GB | Clean on the bunny (1 image) |
| Human character build | MPFB + Blender | not timed precisely (under 1 min each) | not measured | 21 to 27 MB GLB | Rig and face work; style not accepted |
| Preview render, ep 43, 48 shots | existing renderer | 118 to 127 s (41 to 43 shots reused) | not measured | | Unchanged |
| Asset validation | validator, 48 My World files | under 1 min | | | 11 fail (unrigged static files), 37 flagged |

The image model nearly fills the GPU: **never run it while a render or another model is running.**
Time to an *approved* asset has not been measured: nothing has been approved yet. The monthly targets are unproven.

## Test results
- Regression, committed code (`b610cd4`) on frozen ep 43 data: **48/48 shots, worst SSIM 0.994, pass.**
- The same test on live `storage-ep41` failed 0/48 because another session was changing the episode's data.
- Working tree at 13:08 on 7 Dec did not build (`Bells6Wear.js:41`, another session's unfinished file).
- Four human GLBs: 0 fail in the validator; 10 to 11 glTF warnings each (not yet examined).

## Findings that change the plan
- Hunyuan3D outputs cannot be published worldwide, so the only local picture-to-3D path installed is out.
- Several Claude sessions share this one working folder. Tests must not use live storage or rebuild `client/dist`.

## Questions only the owner can answer
1. Do the FLUX reference images match the look you want?
2. Annual revenue under US$1M (to allow Stable Fast 3D)?
3. Is the semi-realistic MPFB base worth stylising, or should humans be built from a different cartoon base?
4. Is there a second drive for backups?
