# Local AI (GPU PC): image -> 3D with Hunyuan3D-2, scheduled by measured resources

Set up 6 Dec 2026 on the new PC (RTX 5060 Ti 16 GB, Ryzen 7 7700X, 31 GB RAM). Code: `server/src/localpool.js` (scheduler), `server/src/localai.js` (jobs, status), `tools/resources.mjs` (measurements), `tools/local-ai/test-pool.mjs` (smoke test). Install lives in `tools/local-ai/.venv` and `tools/local-ai/Hunyuan3D-2` (git-ignored, ~8 GB of weights in `~/.cache/huggingface`).

## Install facts (Windows, Blackwell GPU)
- The RTX 50-series needs PyTorch built for CUDA 12.8: `pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128` (torch 2.11+cu128 sees compute capability 12.0).
- **Pin `transformers<5` and `diffusers==0.35.2` (huggingface_hub 0.36).** transformers 5.x renames the DINOv2 image encoder layers, so the Hunyuan3D checkpoint fails with "Error(s) in loading state_dict for SingleImageEncoder". diffusers 0.43 then needs a newer huggingface_hub, so pin it too.
- The first worker start downloads the turbo shape model (`hunyuan3d-dit-v2-mini-turbo`) if it is missing.
- **Texture refinement is installed (6 Dec 2026).** Needs Visual Studio Build Tools (C++ workload) and the **CUDA Toolkit 12.8** (must match torch's cu128; `winget install Nvidia.CUDA --version 12.8` asks for an administrator prompt that the user must accept, it fails with 0x800704c7 otherwise). Then run `tools/local-ai/build-tex.cmd` (vcvars64, TORCH_CUDA_ARCH_LIST=12.0, builds `custom_rasterizer` and `mesh_processor`). Apply `tools/local-ai/patches/rasterizer-nvcc-msvc.patch` to the Hunyuan3D-2 checkout first: with torch >= 2.9 nvcc + MSVC fails with "C2872 'std' ambiguous" because rasterizer.h includes torch/extension.h.
- The paint model is the **turbo** variant (hunyuan3d-paint-v2-0-turbo) plus delight: about 10 GB more weights (the cache is ~39 GB in total). Pre-download them or the first texture job looks hung while it downloads.
- The stock api_server already runs FloaterRemover, DegenerateFaceRemover and FaceReducer (40,000 faces) before texturing, also for a mesh you pass in. Raw shape meshes are 180k-300k faces, that is normal.
- Hunyuan3D meshes have no normals: they render black until `computeVertexNormals()`. `client/src/engine/three-common.js` now adds them on load.

## Measured on this PC
- One shape worker: ~4.6 GB VRAM resident, **~13 GB RAM at the load peak** (the resting size is much lower). A shape job takes ~20-45 s once the model is loaded; a cold worker start is ~30-60 s.
- Texture worker (shape + paint models loaded): ~10.5 GB VRAM and ~15.7 GB RAM at the load peak; a texture job takes about 35-70 s once loaded. Shape-only worker RAM peak was measured at 13-18 GB.
- RAM, not VRAM, limits parallel workers here: 16 GB VRAM would fit 3 shape workers, but the load peak needs ~13-18 GB free RAM each.

## Rules
- **Measure before every start (user, 6 Dec 2026):** never start local AI work from a fixed count. `localpool.js` measures free RAM, free VRAM, GPU % and CPU % each time and starts another worker only if all fit; otherwise the job waits in a FIFO queue and its message says why. 1, 3 or 5 jobs run depending on what is free at that moment. `LOCAL_AI_MAX_PARALLEL` (default 4) is only a safety cap.
- **Measure the PEAK, not the resting size.** The first version saved the RAM used after loading (7.3 GB); a second worker then loaded while the first generated and free RAM fell to 0.4 GB. The scheduler now records the minimum free RAM during loading (13 GB) and gates on that. The costs are stored in `storage/localai-measured.json` and replace the defaults after the first run.
- Do not match processes by command line to stop workers; stop them by port/pid (the pool kills its own workers on exit).
- **Stop your own test servers.** A forgotten api_server on port 8199 held ~4.6 GB VRAM and a large share of RAM; the next texture job then waited (correct) and an earlier one died with "other side closed". Check `nvidia-smi` and the listening ports before blaming the model.
- Concurrency is per card (one local job per card), not per project, so a project can run many cards at once.
- Licence: Tencent Hunyuan 3D 2.0 Community License (not licensed in the EU, UK or South Korea; identify AI-generated content when publishing).

## Gallery
- My World > Local gallery (`client/src/pages/LocalGallery.jsx`, API `GET /api/localai/gallery`): lists card revisions made with Local AI or Build Locally, plus standalone files in `storage/media/localai/` (<name>.glb with an optional <name>.json {name, kind, stage, note, ref, project}).

## Not done yet
- Local text-to-image (e.g. FLUX) for concept images: cards still need a reference image. Realism of the 3D result follows the reference image style.
- Local auto-rigging: characters and animals that need a skeleton still go through Meshy. The models in the gallery have no skeleton, so they cannot walk yet.
- PBR materials (roughness/metal) from the texture step.

## Rigging locally with Blender (6 Dec 2026, boy + dog from photo)
- `tools/local-ai/rig/build.py` (Blender 5.3 headless): skeleton from `skeletons.py` (Mixamo biped / quadruped names the engine's `analyseRig` already maps), distance-based weights, exports `<name>-rig.glb`, `-walk.glb`, `-run.glb`. `publish-to-world.mjs` adds item + model + rig + Walk/Run clips to My World through the studio API; `add-preview.mjs` adds the picture.
- Skin weights MUST be computed on unique positions: glTF import splits vertices on UV seams; copies with different weights tear (shorts split, hand detached). Smooth weights over mesh edges (18 passes), max 4 influences.
- Hunyuan meshes have no normals: use smooth shading in Blender and `computeVertexNormals` in the viewer, else render black.
- Dogs need tail bones (tail0..2) for the engine's tailWag; give them no weights if the mesh has no tail.
- Export textures as JPEG q88: 10 MB -> ~1.9 MB per glb.
- Git Bash rewrites `/rig/out/...` paths; use relative paths. Blender/CUDA installs need the user to accept the admin prompt.
- Test clips with `viewer/analyse.html` (analyseRig + buildClip with default move params); render a check video with `viewer/walk-video.mjs`.
- Open: walking amplitudes are modest; the boy's thigh cloth stretches at the widest stride (reduce amplitude or add a thigh weight band).

## User verdict on the first local characters (7 Dec 2026): "cannot use these"
User: "standing looks weired, colour of the character is like ghost and do not know what to do next".
- GHOST COLOUR = metallic. Hunyuan textures state no `metallicFactor`; glTF then means 1 (full metal): dark, blotchy under studio lights. Fixed at both sources: `matteIfUnset` (server/src/glbedit.js, used when a local AI result is saved) and Metallic 0 in `rig/build.py`.
- A CHECK RENDER THAT OVERRIDES MATERIALS HIDES BUGS: `walkscene.html` forced metalness 0, so our clip looked right while the studio did not. No overrides in check renders.
- ODD STANDING = the picture's pose. Rigging cannot fix it. Ask for: one subject, full body, standing, facing front, arms slightly out, nothing held, plain background (dog: all four legs visible, standing).
- Never approve/lock a My World version on the user's behalf (it was done for items 125/126 and undone: they are drafts).
- Still missing for a production character: picture generation step, other views, mesh clean-up (hands, hair, feet; props fused to the body), face (blink, expressions, lip sync), finger bones, automatic joint placement, in-studio quality gate.
- A server started before a route was added returns 404 for it (Local gallery stuck on "Loading"): restart the studio server after a server change.

## Second try: the user's standing cartoon pictures (7 Dec 2026, toon boy + dog)
- Steps: cut out background (rembg, upscale first) -> `make.mjs shape` -> LOOK from the side -> `make.mjs texture` -> measure joints (`rig/dump.py` + `plot.py`) -> add a skeleton in `rig/skeletons.py` -> `rig/build.py` -> check walk/run (`viewer/rigview.html`) and studio moves (`viewer/moves.html`) -> Local gallery. My World only after the user's OK (`publish-to-world.mjs` now creates DRAFTS only).
- A FLAT CARTOON DRAWING CAN GIVE A CARDBOARD CUT-OUT (depth/height 0.12) while the front view looks perfect. Always check the side. Fix: try variants (`variants.mjs`); guidance 7.5 + 50 steps gave the best boy; guidance 3 stayed flat; one seed gave floating blobs.
- ARMS DOWN AGAINST THE BODY = sleeves moulded onto the jacket: walk/run/idle/nod clean, wave/clap stretch the jacket. Cutting the sleeves along the crease was tried and was WORSE (ragged, shredded). Ask for a picture with arms held well out from the body (A-pose).
- Walk code fixed: foot/leg angles are offsets from the rest pose (feet were forced to point down); body bob is converted to the bone's axes (it moved bipeds forward/back); big heads are rigid on the Head bone (`rigid` in the skeleton); a visible tail gets weights (`tail_weighted`); a model facing sideways is turned with `yaw_deg`.
- RAM: shape/texture need ~18-19 GB free plus the 4 GB margin. With 20 GB free the queue waits forever; for a single job the margin was lowered with LOCAL_AI_RESERVE_RAM_GB=1 (no crash).
- Boy texture failed 3 times with "fetch failed" then worked; cause not established. Status polling now tolerates missed checks (app and `make.mjs`).
- Git Bash also rewrites paths inside env vars (QS="boy=/rig/..."): use relative URLs.

## Playground: ask a character to move and make faces (7 Dec 2026)
- My World > Playground (`client/src/pages/Playground*.jsx/js`): typed requests or buttons; studio moves, walk/run clips, pretend-play acts with props, drawn-on expressions. Characters come from `storage/media/localai/playground/` (`node tools/local-ai/to-playground.mjs`). The command reader is word matching, NOT an AI: only listed actions work.
- EXPRESSIONS WITHOUT FACE BONES work: draw eyelids, brows, mouth, tears in the material shader at positions measured in the mesh's rest coordinates (`viewer/faceprobe.html` to measure, `viewer/facesheet.html` to check every expression). Boy: clean. Dog: eyes only. This is Playground-only; videos don't have it yet.
- Test EVERY button, not a sample: one run found jacket "wings" on most raised-arm boy moves, sitting legs through the floor, and (an overloaded variable name) characters vanishing.
- For this boy: arm moves default to 15% in the Playground (switch to Full to see what a video would do); acts swing arms forward and raise them sideways only a little. The real fix is a picture with arms held out.
- `buildClip` also accepts a move object ({params, make}), so acts need no entry in the engine's MOVES list.

## 7 Dec 2026 (evening): local studio foundation (docs/local-studio/)
- **Licences first.** Hunyuan3D outputs may not be shown in the EU, UK or South Korea: not usable for public YouTube. rembg's default model is BRIA RMBG (non-commercial): always pass a model name (`birefnet-general`, patch in `tools/local-ai/patches/`).
- **MPFB works headless on Blender 5.3** (`tools/local-ai/install-mpfb.sh`, `human/build_human.py`): rig with fingers, 52 ARKit shapes + visemes. Looks semi-realistic, not our cartoon style yet.
- Three export faults that every automated check passed and only a picture showed: (1) MPFB materials export as alpha BLEND, so teeth and sockets draw over the face; (2) three.js turns `mixamorig:LeftArm` into `mixamorigLeftArm`, which `analyseRig` does not match, so only the hips move; (3) eyes, teeth, lashes are stored with head weight 0.2 of 0.2: scale by the SHARE of bone weight, not the raw weight. Rule: render `viewer/acceptance.html` and look before calling a character working.
- Git Bash rewrites `/bin/...` inside env vars for node: use `MSYS_NO_PATHCONV=1` with `viewer/shoot.mjs`.
- The engine is not bit-exact between renders (ep 43: up to 7 of 48 shot hashes differ, worst SSIM 0.984). Regression = `tools/studio/regression.mjs` (SSIM >= 0.98), not hashes.
- Tests must not rebuild `client/dist` (other sessions and servers use it): build to a private folder and set `CLIENT_DIST`.

## Ep 44 Jingle Bells (7 Dec 2026): first film cast from our local builder
- Five characters (adult, three children, pony) built by `projects/ep44-jingle-bells/chars/build_jingle.py` (copy of the Studio-Next builder plus bobble hat, earmuffs, mittens, tights, trims): 53-62k triangles, 28 morphs, seconds each, publishable (our own geometry). They are NOT in My World until the user approves them.
- Rims or rings made from short cones look toothed in close-ups: build one smooth tube. A hat over a hair style with a quiff or tuft shows the tuft through the hat: skip the tuft when the hat is on.
- The engine can pose them with no clips: two-bone IK for arms and legs, shape keys for faces, every frame a function of song time (`client/src/engine/JingleActors.js`). A quadruped is scaled on its holder, with `toLocal`/`toWorld` dividing by that scale.

## Dressing up the local cartoon builder (ep 45, 8 Dec 2026)
- Our own Blender builder takes costume and animal parts as spec flags (beard, hat, coat, mittens, antlers, puff tail): Santa and reindeer came out publishable with no external model. Copy the builder into the project before extending it.

## Natural people from MPFB (ep 44 version 2 "Moonrise Hill", episode 46, 8 Dec 2026)
- User feedback on version 1: the cast looked the same apart from dress colour and hair; wanted unique, natural (not cartoon) characters and a Santa-like lead. MPFB (CC0) with different macros per person, our own garments, beard and hats gives that: `projects/ep44-jingle-bells/v2/chars/build_cast.py` + one spec per person. Rule: a cast differs in age, build, face, skin, hair and silhouette, not in colours.
- SHAPE KEYS ON ADDED MESHES (beard, moustache): they exported with weight 1, every face shape on (distorted beard, hidden mouth). Use `shape_key_add(name, from_mix=False)`, set `value = 0`, check the glb mesh `weights` are all 0, and zero them on load too.
- CHILDREN'S CLOTHES MUST HIDE THE BODY: garments shaped from the body surface kept chest bumps through several softening passes (they only showed in close renders). What worked: rebuild the front of the finished coat mesh as one even rounded wall (`plain_front`), sleeves excluded by bone weight. Check every child front-on, close, before any scene render.
- MPFB `height` macro is strongly nonlinear: tune it per person. The tongue asset sticks out through the lips: leave it off. Bare boots show toes: add convex-hull toe caps. A beard needs a cleared oval round the lips. A toddler needs less jaw (0.52).
- MPFB rests in an A-pose with a bent elbow: upper and lower arm need their own rest directions in IK.

## Wardrobe and hair on the local builder (ep 45 v2, 8 Dec 2026)
- A hood ring hides a beard: open it at the front and drop it. Head hair over the eyes: raise the hairline (0.075).
- Painting a pattern on a garment must copy the material first, or every garment sharing it changes (collars turned white).
- Code-made strand or shell hair on an old woman looked spiky; a builder hair asset recoloured silver plus a bun worked.
- Added shape keys exported with weight 1: create them with `from_mix=False` and set `value = 0.0`.

## Sweet spot between natural and toddler (ep 44 version 3, episode 47, 8 Dec 2026)
- User on version 2: liked the ideas, style and move toward realism, but our films are for babies and toddlers: sit between version 2 and "What's Beneath the Christmas Tree" / "Little Bunny, Little Robin".
- What did it on MPFB people: head BONE scale in the engine (Santa 1.10, 9y 1.16, 5y 1.22, 2y 1.24; update head centre and radius), MPFB eye-scale and eye-height targets, a repainted eye texture (iris 1.5x plus two catchlights), vertex-colour blush multiplied into the skin, glasses off and a shorter beard so the mouth shows, held smiles (.55) and a little eyeWide.

## Cartoon builder as a whole-film cast (ep 45 v4)
- A jumper built as a capsule over the hips reads as a bodysuit: flatten its lower edge to a straight hem (opt-in with the `xmas` spec block, `projects/ep45-up-on-the-housetop/v4/chars/build_cartoon.py`).
- Scale from the spec height, not the bounding box (hats and hair inflate it).
- Quadruped pets from the same builder pose well in code: diagonal-pair walk, sit and lie by folding the legs.

## A rounder Santa and pets (ep 44 v4)
- build_cast santa(): "belly" is metres of extra cloth (.19), "round" widens the coat all round (.05). Hands must then be pushed forward onto the tummy and elbows held out; cast the belt rays from the centre outward or they hit the sleeves.
- Pets without Meshy: projects/ep45-up-on-the-housetop/characters/build_cartoon.py (quadruped puppy works with the Quad class).

## Big body and a matching pet (ep 44 v5)
- "Fat only in the stomach": pad arms, chest, legs and boots too (puff, legs, chest), fit the skirt to the coat, and iron MPFB chest shapes out of the cloth. The armslegs fat targets I tried do not exist: check missingTargets.
- A pet must share the cast's making: build_puppy.py (fused forms like the horse, painted coat, fur tufts, glossy eyes with catchlights) replaced the flat cartoon puppy.

## Pets that do not look artificial (ep 52 v2)
- Markings are thin shell patches over the body mesh (not recoloured faces); eyes lift in strict layer order (sclera, iris, pupil, highlight); the collar radius is taken from the neck mesh, never a guess; roughness ~0.9, metallic 0 (names containing gold/brass/bell get metalness 0.8 in the engine, so name materials safely). Floppy ears and a patched coat read as "real puppy"; a bell and green eyes read as kitten.
- Village folk (round bellies, spectacles, scarf, satchel) reuse the same builder with a `belly` spec key and freckle strength; give each a different silhouette, skin tone and hair so no two background people look alike.

## Ep 50 v4: realistic colourful people and pets (MPFB builder reused)
- The Deck the Halls cast (Auntie, Teddy, Pia, Bo, Noor) was rebuilt with the Jingle Bells MPFB builder (`projects/ep50-deck-the-halls/chars/v4/build_cast.py`, specs in `specs/`). The 26-bone rig and 28 morphs match the older Mixamo-style cast, so the stage loaded them unchanged except the head calibration (`hr` per person, `headHalf` and `headPoint` from `<name>.head.json`).
- A rig with fewer bones can be baked by merging bone weights (MPFB's 52 bones -> 26). The head scale and the repainted eyes can be baked into the glb instead of left to the engine. Leg-length targets lift the feet off z=0: shift the whole figure back to the ground.
- Procedural curly hair (fused spheres) beats the MPFB hair assets for afro/curls. A Fair-Isle pattern can be painted as a 6 cm tile through the box UVs. Render check stills with the Standard view transform (the default washes colours out).
- A toddler must not look fat: snug long-sleeve top + small-bib dungarees (Bo), not a chunky jumper with a big bib.
- **bmesh colour layers**: tuft colours written through a bmesh vertex layer exported as a white COLOR_0 (real colours in COLOR_1), so the fur showed as white flecks. Attach the colours to the mesh after conversion. Fur is now only tufts at chest, ears and tail (about 1,950), not all-over clumps.
- Weak points still open: neutral faces depend on the engine's held smile; hair and fur trims are shapes, not strands; pet eyes are still stylised.
