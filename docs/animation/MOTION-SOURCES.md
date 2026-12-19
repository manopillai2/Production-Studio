# Human Motion Library: sources, licences and plan

Researched 16 Dec 2026. Not legal advice: it is a careful reading of the licence texts. Each row says how the
licence was checked: **read** (licence text read this round), **partly read** (official page fetched but some of
the text missing), or **second-hand** (search results only; the page blocked automated reading). Read the
second-hand rows yourself before relying on them.

Our use case: stylised cartoon humans in monetised YouTube films. Motions are retargeted in Blender 5.3 and
baked into clips that the Three.js engine plays. The question for every source: **may the finished, monetised
video contain motion derived from it?** A second question: may the raw files sit in our repo? The Git remote
`origin` may be public (not verified), so treat anything that forbids redistribution as **private storage only**.

Verdicts: **USE** = safe for monetised films. **USE WITH CARE** = allowed, but with conditions (login, credit,
caps, no redistribution, unclear wording). **AVOID** = non-commercial, unclear provenance, or paid.

---

## 1. Motion-capture data and animation packs

| Source | What it is | Licence text | Monetised YouTube films? | Keep files where | Credit | Format / skeleton | Quality for our needs | Size | How to get | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| **CMU Graphics Lab Mocap DB** (read) | 2,600+ optical mocap trials, 144 subjects (2001-08) | http://mocap.cs.cmu.edu (home: "free for all uses"; usage box: "You may include this data in commercially-sold products, but you may not resell this data directly, even in converted form."); FAQ http://mocap.cs.cmu.edu/faqs.php: "may be copied, modified, or redistributed without permission" | **Yes** | Repo is OK legally, but don't sell or give away the files as a product. Private repo preferred (153 MB) | Not required for films; acknowledgement text requested for published papers | Original ASF/AMC, 120 fps | Best free coverage: walks, turns, sit/stand, pick-up, carry, gestures, waves. Noisy in places, no fingers, **all adult performers**, no hug | Full set ~2-3 GB as BVH | Direct (no login) | **USE** (downloaded) |
| **cgspeed / Bruce Hahne "MotionBuilder-friendly" BVH** (read) | CMU converted to BVH, MotionBuilder joint names, T-pose added on frame 1, 120 fps restored | Release page https://www.sites.google.com/a/cgspeed.com/cgspeed/motion-capture/the-motionbuilder-friendly-bvh-conversion-release-of-cmus-motion-capture-database ("The files are free to use worldwide for any purpose."); READMEFIRST "USAGE RIGHTS": "I (Bruce) place no additional restrictions" | **Yes** | Same as CMU | None | BVH, 31 joints (Hips, LeftUpLeg... no real fingers) | As CMU. Truebones says some conversions have errors (e.g. 01_01 left forearm) | ~2.5 GB in 17 zips | MediaFire zips (links on the page), or file by file from the GitHub mirror https://github.com/una-dinosauria/cmu-mocap (no login) | **USE** (we use the GitHub mirror) |
| cgspeed Daz-friendly / 3dsMax-friendly BVH | Same data, other joint names | Same page family | Yes | Same | None | BVH | Same | Same | MediaFire | Not needed |
| **Adobe Mixamo** (Additional Terms read; FAQ second-hand) | Online auto-rigger + ~2,500 hand-cleaned mocap clips on a standard humanoid | Additional Terms (23 Jun 2021): https://wwwimages2.adobe.com/content/dam/cc/en/legal/servicetou/Mixamo-Addl-Terms-en_US-20210623.pdf ("You will not ... use the Services ... (or any content, data, output ...) to directly or indirectly create, train, test, or otherwise improve any machine learning algorithms or artificial intelligence systems"); General Terms https://www.adobe.com/go/terms; FAQ https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html (blocked automated reading; per search, royalty-free for personal, commercial and non-profit projects incl. films and games) | **Yes**, royalty-free | **Private only**: raw character/animation files must not be distributed | Not required | FBX (binary/ASCII) or DAE; Mixamo skeleton (65 bones incl. fingers) | Very good for hug, wave, sit, carry, pick-up, cheer, talking. Clean and game-ready. Adult proportions | Per clip ~0.1-2 MB | **Adobe ID login required** (user step) | **USE WITH CARE**: no ML training on its output, no raw redistribution. Enterprise/Federated IDs excluded |
| **ACCAD Open Motion Project** (OSU) (partly read) | Optical mocap: walks, runs, gestures, dance, martial arts | https://accad.osu.edu/research/motion-lab/system-data: "licensed under a Creative Commons Attribution 3.0 Unported License" | **Yes** | Repo OK (CC BY allows sharing) | **Yes**: "Open Motion Project by ACCAD/The Ohio State University" in the video description | BVH, C3D, AMC | Good walks/gestures; no sitting listed | Male2_bvh.zip (149 files), Female1 (81), Male1 (69) | Direct zips (no login) | **USE** (next download candidate) |
| **100STYLE** (Mason et al.) (partly read) | 100 locomotion styles (walk/run, many "character" styles) | Zenodo https://zenodo.org/records/8127870 : "Creative Commons Attribution 4.0 International" | **Yes** | Repo OK | **Yes** (CC BY 4.0: name the dataset and authors) | BVH (skeleton/fps not stated on the page) | Great for stylised walks (happy, sneaky, old, proud...); adult; locomotion only | 100STYLE.zip 1.5 GB (+14.8 GB processed, not needed) | Direct: https://zenodo.org/records/8127870/files/100STYLE.zip?download=1 (no login) | **USE WITH CARE**: large; add credit |
| **Quaternius Universal Animation Library 1 and 2** (partly read) | 120+ / 130+ hand-keyed game animations on one humanoid rig (idle, walk, sit, carry, wave, push, crawl...) | https://quaternius.itch.io/universal-animation-library and https://quaternius.itch.io/universal-animation-library-2 : "Creative Commons Zero v1.0 Universal ... Free to use in personal, educational and commercial projects" | **Yes** | Anywhere | None | FBX + GLB (Standard, free); .blend only in paid Source tier | Keyframed, game-like, not mocap: good for idles, carry-walk, wave; less natural for film close-ups | Standard zips 13-17 MB | itch.io "Name your own price": $0 download, no account needed, but needs a browser click (no direct URL) | **USE** (user clicks the $0 download) |
| KayKit Character Animations (OpenGameArt) | CC0 game animations | https://opengameart.org/content/kaykit-character-animations (CC0, per search) | Yes | Anywhere | None | FBX/glTF | Game-like, chunky style | Small | Direct | USE (low priority) |
| **BONES-SEED** (Bones Studio) (read) | 288 h, 142k optical mocap motions on the SOMA skeleton, ages 17-71 | https://bones.studio/info/seed-license : commercial rights only for startups with < US$1,000,000 annual revenue, "solely for Licensee's internal research, development, and commercialization activities"; Results owned by licensee; no raw redistribution, no public upload; no generative motion models; attribution mandatory ("Motion Data by Bones Studio") | **Probably yes** if the studio is under US$1M revenue; anyone else gets no rights | **Private only**, never GitHub | **Mandatory** ("Motion Data by Bones Studio", failure = material breach) | BVH (SOMA uniform/proportional), CSV | Huge and modern, very likely the best data for everyday motion. Adult/teen only | Very large; pick packages | **Hugging Face login + accept licence** (user step) | **USE WITH CARE**: user must confirm revenue eligibility and accept terms |
| **Truebones** (second-hand) | Commercial mocap packs; some free promos | Product pages e.g. https://truebones.gumroad.com/l/eZRYS : "absolutely royalty free and can be used for any and all purposes even commercial"; "Re-Distribution or ReSale ... strictly prohibited"; "Please provide credit to Truebones" | Yes | **Private only** | Requested | FBX, BVH | Mixed; some packs are reworked CMU data | Varies | Gumroad checkout (email; free code may have expired) | **USE WITH CARE** (user step; checkout counts as "buying" even at $0, so user decides) |
| **Mocap Online free packs** (second-hand) | Sampler pack (walks, idles, combat) | https://mocaponline.com/pages/license and https://mocaponline.com/pages/free-pack : Standard License, commercial use incl. films; pages conflict on a 1M users / US$1M revenue cap; AI use needs written consent | Yes, within the Standard licence | **Private only** | Not stated | FBX, Blender, BIP | Professional quality, small sampler | Small | Email + $0 checkout | **USE WITH CARE** (user step) |
| **ActorCore (Reallusion) free motions** (second-hand) | Free mocap clips in the ActorCore store | Content EULA https://www.reallusion.com/Content/EULA/EULA.htm ; staff say rendered commercial video is fine; export to non-Reallusion formats is the grey area | Rendered video: likely yes | **Private only** (no resale even edited) | Not stated | FBX via ActorCore/iClone | Good everyday motions | Small | **Reallusion account** | **USE WITH CARE** / low priority |
| **Bandai Namco Research Motion Dataset** (read) | ~3,000 styled everyday/fight/dance clips | https://github.com/BandaiNamcoResearchInc/Bandai-Namco-Research-Motiondataset : datasets "CC BY-NC 4.0" (Blender scripts MIT) | **No** (NonCommercial) | n/a | n/a | BVH | Excellent styled walks, but unusable for us | ~420k frames | Direct (GitHub) | **AVOID** (non-commercial) |
| **Ubisoft LAFAN1** (read) | 4.6 h, 77 sequences (walk, run, obstacles, get up) | https://github.com/ubisoft/ubisoft-laforge-animation-dataset : "Creative Commons Attribution-NonCommercial-NoDerivatives 4.0" | **No** (NC and ND) | n/a | n/a | BVH 30 fps | High quality, unusable | 137 MB | Git LFS | **AVOID** |
| **AMASS** (read) | 40+ mocap datasets unified as SMPL parameters | https://amass.is.tue.mpg.de/license.html : "sole purpose of performing non-commercial scientific research"; prohibits "production of other artefacts for commercial purposes" and training "for commercial use" | **No** | n/a | n/a | NPZ (SMPL+H) | Very large, unusable | GBs | Login | **AVOID** |
| **SMPL / SMPL-X body models** (read) | Parametric body models used by almost every research tool | https://smpl.is.tue.mpg.de/modellicense.html , https://smpl-x.is.tue.mpg.de/modellicense.html : non-commercial research only; "production of other artifacts for commercial purposes" prohibited; commercial licence via Meshcapade (paid) | **No** (without paid licence) | n/a | n/a | PKL/NPZ | n/a | n/a | Login | **AVOID** |
| **HumanML3D** (read) | Text labels for AMASS + HumanAct12 motions | Code MIT (https://github.com/EricGuo5513/HumanML3D); motion data must be rebuilt from AMASS ("Due to the distribution policy of AMASS dataset, we are not allowed to distribute the data directly") | **No** (AMASS terms) | n/a | n/a | NPY (263-dim features) | n/a | n/a | Needs AMASS login | **AVOID** |
| **Motion-X / Motion-X++** (read) | 81k SMPL-X clips from video + datasets | https://github.com/IDEA-Research/Motion-X/blob/main/LICENSE : "solely for your non-commercial research purposes" | **No** | n/a | n/a | SMPL-X NPZ | n/a | n/a | Form/email | **AVOID** |
| **mocapdata.com** (Eyes, JAPAN) (unverified) | 4,000+ clips (2010) | Site licence not reached; 2010 press says "Creative Commons"; a newer card for the same data says CC BY-NC 4.0 | **Unknown, likely no** | n/a | n/a | BVH, FBX, C3D | Mixed | n/a | Site registration | **AVOID** until the licence is read |
| **Sketchfab** animations | Per-model licences (CC0, CC BY, CC BY-NC, Standard...) | Each model page | Only CC0 / CC BY / Standard items | Per item | Per item | glTF/FBX | Very mixed | n/a | **Login** to download | USE WITH CARE, item by item (low priority) |
| **OpenGameArt** | No dedicated CC0 mocap BVH pack found; mostly re-hosts of CMU | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a | Not needed (we have CMU direct) |
| **Rokoko free mocap assets** | ~150-263 free clips on rokoko.com | Not read this round | Unknown | n/a | n/a | FBX | Good | n/a | Rokoko account | Unverified; skip for now |
| **Blender Studio Open Movie rigs** (second-hand) | Production character rigs (Sprite Fright "Ellie", Charge "Huginn", "Snow", "Mikassa") | Asset pages, e.g. https://studio.blender.org/characters/ellie/ : CC-BY ("(CC) Blender Foundation \| studio.blender.org") | Yes (CC BY) | Repo OK | **Yes** | .blend | **Rigs, not motion**: useful as rig-design reference, not as a motion source | 10s of MB | Free download (page blocks bots; may need a free Blender ID) | USE WITH CARE (reference only) |

### Child and toddler motion

No public, commercially usable child or toddler mocap set was found.
- **CMU**: every performer is an adult. The "child" material is adults acting: 142_01 "Childish" walk,
  subject 133 "Baby Styled Walk", 111_03 crawling, 1/39/43 playground climbing (adult on playground
  equipment), nursery rhymes (24-32), hopscotch, peek-a-boo, ring-around-the-rosie. "Carrying a baby" exists
  only as 79_89 "holding a baby" (imaginary baby, no prop data).
- **Multi-shape Inertial MoCap Dataset (MID)**: 10 children aged 5-10, BVH/FBX (Noitom IMU). Licence not
  found: **unknown, do not use** until it is read.
- **Children and adolescents gait/GRF dataset** (Nature Scientific Data 2026, https://www.nature.com/articles/s41597-026-08140-z):
  43 participants aged 13-18, CC BY 4.0 per search, but C3D marker data (needs solving onto a skeleton) and
  teenagers, not small children. Second-hand: USE WITH CARE, low priority.
- **SFU Mocap**: research use only: AVOID.
- Practical route: take adult clips (CMU, Mixamo) and make them childlike in retargeting: shorter stride,
  higher cadence, bigger arm swing, head bob, rounder posture. Or record an adult acting childlike on video
  (MediaPipe route below). If real children are ever filmed, written parental consent is needed and the footage
  must never leave the machine.

---

## 2. Retargeting and rigging tools

| Tool | Licence | Notes | Verdict |
|---|---|---|---|
| **Blender built-in BVH importer + Rigify** | GPL (bundled with Blender 5.3). Your rigs and animations are not GPL-bound | Rigify for our humanoid control rig; BVH importer brings CMU in | **USE** |
| **"Blender Animation Retargeting"** (Mwni) https://github.com/Mwni/blender-animation-retargeting | `blender_manifest.toml`: `SPDX:GPL-3.0-or-later`, v2.4.0, Blender >= 4.4 | Free bone-mapping retargeter with IK correction and baking; mappings can be saved. 5.3 compatibility to test | **USE** (first choice for Blender-side retarget) |
| **Rokoko Studio Live for Blender** https://github.com/Rokoko/rokoko-studio-live-blender | LICENSE.md is LGPL-3.0 (README badge says MIT: inconsistent, both permit use) | Has a free retargeting panel. Live streaming needs a paid Rokoko plan. Whether retarget works without signing in: **unknown**, test | USE WITH CARE |
| **Auto-Rig Pro** (Superhive) | Paid: US$25 core / US$50 full (Remap retargeter is in the full tier) | We may not buy | **AVOID** |
| **three.js `SkeletonUtils.retarget` / `retargetClip`** + `BVHLoader` | MIT (three.js examples/jsm) | Retarget in the engine at load time; good for previews, but bake in Blender for final films | **USE** |
| **pymotion** https://github.com/UPC-ViRVIG/pymotion | MIT | BVH read/write, forward kinematics, rotation maths in NumPy/PyTorch: good for our own batch tools (trim T-pose frame, resample 120 to 30 fps, contact detection) | **USE** |
| **orangeduck Motion-Matching** https://github.com/orangeduck/Motion-Matching | MIT | Reference implementation of motion matching (C++); copy the ideas, not needed now | USE (reference) |
| **JLPM22 MotionMatching** (Unity) | MIT | Reference only | Reference |
| **THREE.IK** (MIT, unmaintained since 2023), **fullik** (MIT) | MIT | Foot locking and reach IK in JS. For films, do foot locking in Blender (IK constraints + baked contact pins from our own script) | USE WITH CARE |
| **Cloth** | Blender cloth sim (GPL tool, output ours) | glTF cannot carry a cloth point cache. For engine clips: either bake cloth to a few helper bones in Blender, or run a small verlet/spring-bone pass on skirts, ears, scarves in three.js (our own ~100-line code). Blender cloth bake is better for close-ups | Both OK |

---

## 3. AI text-to-motion models

**Key point: training data, not code licence.** Most research models have MIT/Apache code, but their published
weights were trained on **HumanML3D / KIT-ML**, which come from **AMASS** (and HumanAct12). They also usually
need **SMPL** at run time to make joints or meshes.

Reading of the AMASS and SMPL licences: they grant only "non-commercial scientific research". They prohibit
"production of other artefacts for commercial purposes" and training networks "for commercial use". The model
authors were bound by those terms when they trained, and an MIT licence on their code cannot pass on rights they
never had over the weights. We are not AMASS licensees, so whether the contract reaches us is legally unsettled.
So is whether motion sampled from such a model is a derivative of the training data. But the Max Planck
licensors explicitly ask for a commercial licence for commercial uses, and a monetised film is a commercial
artefact. **Treat all AMASS/HumanML3D-trained weights as non-commercial. Do not use them for anything that
ends up in a published video.** Unknown: there is no court ruling or licensor statement on outputs of
HumanML3D-trained models, and most of these weight files carry no licence of their own.

| Model | Code licence | Weights / data | Commercial films? | Verdict |
|---|---|---|---|---|
| MDM (GuyTevet/motion-diffusion-model) | MIT | HumanML3D/KIT (AMASS); README: depends on SMPL, SMPL-X and "datasets that each have their own respective licenses" | No | **AVOID** |
| MoMask (EricGuo5513/momask-codes) | MIT | HumanML3D/KIT; same SMPL note | No | **AVOID** |
| T2M-GPT (Mael-zys/T2M-GPT) | Apache-2.0 | HumanML3D/KIT | No | **AVOID** |
| MotionGPT (OpenMotionLab) | MIT | HumanML3D/KIT; SMPL | No | **AVOID** |
| MotionLCM (Dai-Wenxun) | Custom: "educational, research, and non-profit purposes only" | HumanML3D | No | **AVOID** |
| OmniControl (neu-3dvi/OmniControl) | MIT | HumanML3D | No | **AVOID** |
| GMD guided-motion-diffusion | MIT | HumanML3D | No | **AVOID** |
| **Kimodo-SOMA-RP v1.2** (nv-tlabs/kimodo, NVIDIA) | Apache-2.0 | Weights: **NVIDIA Open Model License** (https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/): "Models are commercially usable", "NVIDIA claims no ownership rights in outputs". Trained on the proprietary Bones Rigplay mocap (700 h). Model card: "ready for commercial use" | **Yes** | **USE WITH CARE**: see below |
| Kimodo-SMPLX-RP | Apache-2.0 | NVIDIA *R&D* model licence (research only) + SMPL-X | No | **AVOID** |

Kimodo conditions, in plain words:
- The weights download with no login (`nvidia/Kimodo-SOMA-RP-v1.2` is not gated). But its text encoder is
  `meta-llama/Meta-Llama-3-8B-Instruct` through LLM2Vec, which is **gated**. The user must log in to Hugging
  Face, accept Meta's Llama 3 licence and create a read token. I did not read the Llama 3 licence text this
  round. It is generally known to allow commercial use under 700M monthly users, with naming duties when
  Llama itself is redistributed. Read it before accepting.
- About 17 GB VRAM on GPU. Our 16 GB card needs `TEXT_ENCODER_DEVICE=cpu`, which loads an 8B model into system
  RAM (roughly 16 GB in bf16). With 31 GB that often runs low, run it alone with nothing else open.
- Output: BVH on the SOMA 77-joint skeleton (exported from the demo), with built-in foot-skate clean-up.
  Retarget to our rig like any BVH.
- Never feed Mixamo clips into Kimodo as constraints for fine-tuning (Mixamo AI/ML clause). Never fine-tune on
  BONES-SEED (its licence bars generative motion models).

---

## 4. Video to motion (record a performer, get animation)

| Tool | Code licence | Weights / body model | Commercial films? | Verdict |
|---|---|---|---|---|
| **MediaPipe Pose Landmarker / BlazePose GHUM** | Apache-2.0 (google-ai-edge/mediapipe) | Model cards on Hugging Face `litert-community/MediaPipe-PoseLandmarker-{Lite,Full,Heavy}`: apache-2.0, not gated. Outputs 33 landmarks incl. "3D keypoints ... in real-world meters". **No SMPL** | **Yes** | **USE**: needs our own solver from landmarks to bone rotations, plus smoothing and foot locking. Works best for upper body and gestures; depth is weak |
| BlendArMocap (cgtinker) | GPL-3.0 | Uses MediaPipe, drives Rigify | Yes | USE WITH CARE: last update Dec 2025, Blender 5.3 untested |
| FreeMoCap | AGPL-3.0 | MediaPipe-based, multi-camera | Yes for internal use (AGPL obligations only if we distribute or serve it) | USE WITH CARE (multi-camera setup) |
| MMPose (open-mmlab) | Apache-2.0 | Weights vary: 2D COCO models are common in commercial use; 3D models trained on Human3.6M are research-only | 2D only | USE WITH CARE (2D only) |
| ROMP / BEV | Apache-2.0 | Outputs SMPL; needs the SMPL model | No | **AVOID** |
| WHAM | MIT | SMPL + AMASS-trained | No | **AVOID** |
| 4DHumans / HMR2.0 | MIT | Needs SMPL (registration); checkpoints have no licence | No | **AVOID** |
| TRAM | MIT | Needs SMPL + SMPLify registration | No | **AVOID** |
| GVHMR | "Project Registration License": "We do not currently license other commercial uses, including general-purpose motion capture services and animation production for entertainment." | SMPL / SMPL-X | **No (explicit)** | **AVOID** |
| MotionBERT | Apache-2.0 | Trained on Human3.6M / AMASS (research-only) | No | **AVOID** |
| Rokoko Vision (browser) | Online service, account | Would upload footage | n/a | AVOID (external upload rule) |

---

## 5. Recommendation: the smallest good combination

1. **Now, no login:** the **CMU BVH set** (done: 118 clips, 153 MB, `tools/motion/raw/cmu/`, see `INDEX.md`).
   Next public downloads when wanted: **ACCAD BVH zips** (CC BY 3.0, extra walks and gestures) and the
   **100STYLE.zip** (CC BY 4.0, 1.5 GB, stylised walks). Both need a credit line in the video description.
2. **Tools, free:** Blender BVH importer + **Rigify** + the **Blender Animation Retargeting** add-on (GPL) for
   the retarget. **pymotion** (MIT) for batch clean-up scripts. three.js `SkeletonUtils` + `BVHLoader` (MIT)
   for quick engine previews. **MediaPipe Pose** (Apache-2.0) for our own video-to-motion later.
3. **User, login-gated, recommended:** **Mixamo** for what CMU lacks (hug, clean waves and cheers, sit loops,
   carry loops). Use the default Mixamo character, so **no studio asset is uploaded**.
4. **User, optional:** **Kimodo-SOMA-RP** (commercial-OK AI motion), after accepting the Llama 3 licence.
   **BONES-SEED**, only if the studio's revenue is under US$1M and the user accepts its terms.
5. **Avoid:** AMASS, SMPL/SMPL-X, HumanML3D, Motion-X, LAFAN1, Bandai Namco, and every HumanML3D-trained
   generator (MDM, MoMask, T2M-GPT, MotionGPT, MotionLCM, OmniControl, GMD). Also every SMPL-based video tool
   (WHAM, 4DHumans, TRAM, ROMP, GVHMR, MotionBERT), mocapdata.com (licence unread) and Auto-Rig Pro (paid).

### Licence risk in plain words

- **CMU / cgspeed:** very low. Free for commercial films. Only "don't resell the data" applies, so don't sell
  or publish the motion files as a pack.
- **ACCAD, 100STYLE:** very low, as long as we credit them.
- **Quaternius / KayKit (CC0):** none.
- **Mixamo:** low for films. Do not share the downloaded files publicly, and never use them to train or
  fine-tune any AI model. Adobe can change its terms; the terms that apply are the ones live when you download.
- **Kimodo-SOMA-RP:** low-to-medium. The weights are clearly commercial and NVIDIA claims nothing in the output.
  The extra dependency is Meta's Llama 3 licence for the text encoder (not read this round). The bigger cost is
  memory, not law.
- **BONES-SEED:** medium. It is only for companies under US$1M revenue, credit is mandatory and missing it is a
  breach, the data must stay private, and it must not be used to train motion generators.
- **HumanML3D-trained generators and SMPL-based video tools:** high. The licensors forbid commercial artefacts.
  Don't use them even for "just a reference" in a published film.

---

## 6. What the user does by hand (login-gated)

### Mixamo (no studio character upload)

1. Open https://www.mixamo.com and sign in with a personal Adobe ID (free; Enterprise/Federated IDs are excluded).
2. Leave the default character (**Y Bot**). **Do not** use "Upload Character" with our characters unless you
   decide to approve that separately. Y Bot is enough, because we retarget in Blender anyway.
3. First download, once: pick any idle, then **Download**: Format **FBX Binary (.fbx)**, Skin **With Skin**,
   Frames per Second **30**, Keyframe Reduction **none**. This gives the rest pose and mesh for setting up
   the bone mapping.
4. For every other clip, **Download**: Format **FBX Binary (.fbx)**, Skin **Without Skin**, Frames per
   Second **30**, Keyframe Reduction **none**. In the clip's settings panel:
   - **In Place: ticked** for loops the engine moves itself (walk, run, carry-walk, sneak cycles).
   - **In Place: unticked** for anything that travels on its own (walk-to-sit, pick-up-and-carry, start/stop,
     turns, hug approach). Keep the root motion.
   - Leave the Overdrive/Character Arm-Space sliders at defaults unless a clip clips through the body.
5. Save the files to `tools/motion/raw/mixamo/` with the Mixamo clip name. Keep that folder **out of any public
   Git remote** (add it to `.gitignore`).
6. Suggested first list: Hug, Waving, Waving (two hands), Sitting / Sit To Stand / Stand To Sit, Carry Walk,
   Picking Up, Happy Idle, Talking, Clapping, Cheering, Shrugging, Thinking, Kneeling Down / Kneeling Idle,
   Crouch To Stand, Sneaking Walk, Skipping, Jumping (child energy).
7. If you ever want our own characters auto-rigged by Mixamo, that is a separate decision (it uploads a studio
   asset): export the mesh only, as **FBX binary, T-pose, no armature, Y-up, single mesh, textures embedded**,
   and upload it. Not recommended: we already have Rigify.

### Kimodo (optional AI motion)

1. Create or sign in to a Hugging Face account. Open https://huggingface.co/meta-llama/Meta-Llama-3-8B-Instruct,
   read and accept the Llama 3 licence, and wait for access.
2. Create a read token at https://huggingface.co/settings/tokens/new?tokenType=read. Tell the studio session
   it exists; the session runs `hf auth login` locally (the token stays on this PC).
3. Then the studio session can install Kimodo in its own venv and run it with `TEXT_ENCODER_DEVICE=cpu`.

### BONES-SEED (optional, large)

Only if the studio's annual gross revenue is under US$1,000,000. Log in at
https://huggingface.co/datasets/bones-studio/seed, read https://bones.studio/info/seed-license, and accept it.
Keep the data private. Credit "Motion Data by Bones Studio" (link https://bones.studio/) in every film that
uses it.

### Quaternius (no account)

Open https://quaternius.itch.io/universal-animation-library-2, click **Download Now**, then **"No thanks,
just take me to the downloads"** and download the Standard zip. Put it in `tools/motion/raw/quaternius/`.

---

## 7. Open questions / unknowns

- The Mixamo FAQ page blocks automated reading: its royalty-free wording above is second-hand. Read it
  once after signing in.
- Whether the Rokoko Blender add-on's retarget panel works without a Rokoko login.
- The licences of the Llama 3 encoder (for Kimodo), the MID child dataset, mocapdata.com and Rokoko's free
  assets were not read.
- No ruling exists on whether outputs of AMASS-trained models are "commercial artefacts" of AMASS. We avoid
  them rather than test it.
- Repo visibility: `origin` = github.com/manopillai2/Production-Studio, visibility not verified. Licences
  that forbid redistribution (Mixamo, BONES-SEED, Truebones, Mocap Online, ActorCore) require those folders
  to be git-ignored before any push. CMU files may legally be redistributed (not resold), but 153 MB of BVH is
  heavy for Git. Consider ignoring `tools/motion/raw/` too.
