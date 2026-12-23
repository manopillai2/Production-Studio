# Learnings: Characters and faces

## 3. Characters and Meshy 3D models

- **Pipeline:**
  1. Claude drafts the prompt from World Style and the card.
  2. Meshy makes a **preview image** (about 3 credits). Look at it before paying for 3D.
  3. **Image-to-3D** (about 30 credits).
  4. **Rig** (about 5 credits), with walking and running clips. Choose biped or **quadruped** (dogs, cats) for the rig.
- **Prompt composition (`meshyPrompt`).** Two bugs taught us:
  - Scenery and prop prompts received the *character* part of World Style ("big eyes, fur, cheeks…"), and Meshy then added faces to flowers. Character words are now filtered out for non-characters.
  - Prompts were cut mid-sentence, and the cut removed "No animals, no creatures". The prompt is now fitted by whole sentences, and sentences starting with No, Never, Without or Only are always kept.
- **Stray islands.** Image-to-3D sometimes keeps a piece of the background, such as a floating slab behind Mira. Use `node tools/assets/remove-islands.mjs in.glb out.glb 0.1`, which removes detached pieces smaller than 10% of the largest. It works on rigged GLBs. Check its output: balloons legitimately have 2 pieces (the balloons and the bow).
- **Details the user dislikes, such as Mango's long tail, need a regeneration, not a fix.** Put the wanted detail in the description ("a short fluffy pom-pom tail") and make a new version. Saving to My World then creates a new version of the same item, so other projects keep the old one.
- **Look check** (Stage 3 → Look check) asks Claude whether the model matches the card. Run it before approving, because name and model mismatches happen (project 15 had a "bear" that is a bunny). Fixing such a mismatch is the user's decision.
- **Approval rules.** An approved card can't be deleted; un-approve first. Removing reused cards: un-approve, delete, then point every shot's `setting.card_id` / `actors[].card_id` at the new card (`projects/ep16-up-and-down/round2-approve.mjs`).
- **Scale.** A new scenery model may be a different size from the one it replaces. Tune `setting.scale` per shot (the Rainbow Flower Meadow needed 0.75).

## 4. Faces: eyes and singing mouths

`client/src/engine/FaceRig.js` finds the face on the character's texture and draws blinking eyelids and a singing mouth attached to the head bone.

- **The bug: the mouth was drawn on Mira's stomach.** Two causes:
  1. Two unequal texture blobs, such as a button and an eye, were accepted as an "eye pair".
  2. The mouth search had no lower limit, so it found a dark spot on the overalls.

  Fixes:
  - Eyes must be about the same size (`min/max size ≥ 0.4`), 0.15–0.75 head-lengths apart and level.
  - The mouth must be in a **zone between the eyes and the chin** (`chin = max(eyeY − 0.9·sep, headY − 0.55·L)`), close to the face centre line.
  - A **sanity check** returns `null` (no overlay) when the result is more than 1.1 head-lengths from the head or below it. **No mouth is better than a mouth in the wrong place.**
- **Disproved hypothesis.** We first thought the head was turned in the rest pose. Measuring the yaw from the `headfront` bone gave 0. Measure before fixing. Yaw handling stays in for models that do turn.
- **How to verify.** Render close-ups and medium shots with `tools/preview/shots.mjs` and look at them. The debug info in the browser console reports the eye and mouth positions and `found: "texture"`.
- **Still open.** In some close-ups the mouth overlay shows a small dark mark at its right corner.

### Round 5 lessons (the singing mouth)

- **Judge faces at full resolution.** 1080p crops showed problems that 780-px thumbnails hid: a mouth twice the width of the painted smile, pointed corners and a thick outline.
- **Match the character's own design.** The singing mouth should be about the painted smile's width: a cute "D" shape (nearly flat top, round bottom), dark inside, pink tongue, a soft band of upper teeth and no hard outline. A sudden bigger mouth reads as a strange grin.
- **Use a colour test patch to find what's what.** Painting the cover bright green, then painting every mouth triangle green, proved the remaining red "horns" were the painted smile reaching beyond the cover.
- **Meshy carves painted features into the mesh.** The smile is a groove. Its walls face up or down and are seen edge-on from the front, so:
  - include those triangles (don't filter by "facing the camera" only);
  - give triangles that project to slivers a flat colour instead of skipping them;
  - start the drawn mouth just below the groove.
- **Upload only small patches, from CPU canvases.** The face triangles are scattered over the texture. Group them into connected 32-px cells, so you upload 18 small patches instead of one 1900×1900 rectangle. Draw the never-changing skin cover once. Create the canvases with `getContext('2d', { willReadFrequently: true })` so `copyTextureToTexture` doesn't stall reading a GPU canvas. The result: ~150 ms → ~25–33 ms per singing frame.
- **Profile before optimising.** Timing each step showed drawing took 2.4 ms and uploading took 87 ms.
- **Memory on an 8 GB laptop.** Background apps (Edge startup boost, WhatsApp, Copilot) and Claude Code's low-memory reaper can stop long exports. Close them before exporting. An export stopped half-way leaves its job "running", which blocks the next export.

### Singing mouth, round 6 (27 Nov 2026): a mouth layer instead of painting into the texture
- **Why the painted singing mouth looked bad:** it was painted into the skin texture triangle by triangle. Meshy cuts that texture into many small, scattered pieces around the mouth (about 600 triangles), so the edges came out ragged and torn, and the low texture resolution made them jagged. It also sat on the chin, below the carved smile groove, and looked nothing like her own smile.
- **The mouth layer (`FaceRig.mouthLayer`):**
  - a COPY of the character's own face triangles around the mouth;
  - the same material, uvs and bone weights (a SkinnedMesh bound to the same skeleton), so where nothing is drawn it is pixel-identical to the face, and it moves exactly with the skin;
  - a second set of uvs laid flat across the mouth carries a sharp canvas picture (cover + mouth), blended into the material's colour and glow in the shader.
- **What didn't work (and why):**
  - a DecalGeometry sticker on its own material: Meshy skin is a MeshPhysicalMaterial driven by metalness, roughness and emissive maps, so a plain material rendered as dark metal ("brown moustache");
  - attaching it rigidly to the head bone: the chin skin bends with the neck, so the edges tore.
- **Traps on the way:**
  - The carved smile groove is deeper than expected: include deep triangles.
  - Copy only triangles that lie WHOLLY inside the mouth area. One that reaches outside smears the picture across it and lets the skin texture show through (a red wedge at the corners).
  - The geometry's `position` is in the BIND pose. To move a vertex to a measured (posed) place, invert that vertex's own skinning with `applyBoneTransform`.
  - `computeVertexNormals()` reuses a shared normal attribute: clone it first, or the whole face goes black.
- **How to debug a face:**
  - paint the cover bright green (`globalThis.__mouthCover = '#00ff00'`);
  - hide the real face (colorWrite off) or turn the layer's skin texture blue, to tell "layer" from "model";
  - render close-ups with `peek.mjs` using `{face: 0}`.
- **The cover's skin colour** is sampled from a ring around the mouth (the forehead's colour was wrong). The cover stays below the nose and fades out before the layer's edge.
- **The same layer for blinking:** the old eyelid was a separate small dome with its own colour and material. It showed as an orange patch with a black bar over part of the eye. Now each eye gets a copy of the skin around it, with the closing lid drawn on it: skin sampled around the eyes, a curved lid edge, and a soft curved lash line when closed. The lid starts at the top of the eye, so the eyebrows stay visible. Test any lid position with `globalThis.__forceBlink = 0..1`.
- **Check the finished video's frames, not only the preview.** The round 4 render looked right in the singing close-ups, but frame-by-frame extraction of another close-up caught the broken blink.
- **Mouth design:** her own smile opening. The top edge sits on the painted smile line with the corners slightly raised, the corners are rounded, the bottom is round, and there's a tongue and a soft band of teeth. Closed, it is the smile line itself.

## 18. Christmas version 3: audit and code-built characters (28 November 2026)
| What happened | Cause | Lesson / fix |
|---|---|---|
| Grainy faces in versions 1-2 | The prompt asked for felt fibres; baked into the one colour map | For smooth skin, ask for smooth materials; grain in a raster render is texture, not noise |
| No eyebrows or real expressions | Generated models have no shapes or face bones | Expressive faces need separate eyes, lids, brows and mouth (built in code or modelled) |
| Code-built characters looked usable in a few passes | Head from a deformed sphere, features placed by ray cast | `v3/character-preview.html`; check lids against eye glints, and texture seams at the front of lathe shapes |
| A scalp cap made by shrinking vertices had a jagged hairline | Step between neighbouring vertices | Build the cap row by row down to a smooth hairline function |

### Version 3: studio-built characters in the engine (29 November 2026)
| What happened | Cause | Lesson / fix |
|---|---|---|
| New characters worked with every existing move at once | They are skinned onto the existing model's skeleton (`Toon.js`, `actor.toon`) | Replace the surface, keep the bones: no retargeting |
| Fingers stretched into sticks | Stray finger bones on one rig | Use finger bones only when the hand has four or more chains |
| Upper bodies vanished in some shots | A name ('leo') in a gaze list added after names were converted to numbers gave NaN bone turns | Override scripts use actor numbers; the engine now ignores invalid targets; look at every shot after any direction change |
| Soft faces looked cross | Eyebrow rotation sign inverted | Check one close-up of each soft expression |
| Preview loading took far longer with new characters | Ray casting the head and re-modelling hair per shot | Solve the surface mathematically and cache geometry; preview load is still about 2 minutes (shader compiling) |
| Hair poked through hats; steam covered a face; feet under the train | Geometry not checked from the camera side | `shots.mjs` now reports heads cut by the frame; check head-on and side views of rides |
| 4K render took 2,112 s | Measured | About 35 minutes for this length with the new characters |
| A file edit script run inside a shell heredoc failed to parse | Long mixed quoting | Write edit scripts as files |
| An approval gate before the big build avoided rework | Characters were previewed as stills first (`v3/character-preview.html`) | Preview new character designs, get approval, then connect them to the engine |
| First render estimate (60-90 min) was far too high, then too low mid-render | Estimated before measuring | Give an estimate from the first progress reading of the actual render |
| Memory was tight (about 2 GB free of 8) during captures and renders | Browser and note apps open | Close unneeded apps before long captures and renders |
| 4K videos cannot be pushed to GitHub | About 280-300 MB each; the limit is 100 MB | They are ignored by git: back them up separately |

## Where Is Santa V3 (1 Dec 2026): word-timed mouths
- Mouth shapes follow each measured word (closed in gaps and between words); children's mouths are 20% wider so a toddler's face reads at medium distance. Done in `Santa3.js face()`.
- Not measured: a correlation between the sound and the rendered mouth. Judged on stills only; say so in the report. Eye-direction movement and an iris trial are still not built.
- Faces at the emotional moments (about 1:12, 1:26, 2:10-2:18 of Version 2) needed new cameras, not new faces: reverse shots from the clue's side, and a finale restaged to face the viewer.

## Ring Your Little Bells, Version 3 (1 Dec 2026): real jaw, lip and cheek movement from the character's own mesh
- **What is possible locally.** Generated rigs have no face bones or blend shapes, but four morph targets can be built from the mesh itself at load time (`addFaceShapes` in `Bells3Performer.js`): 0 brow lift, 1 jaw drop, 2 lip rounding (corners in, lips forward), 3 cheek lift. They are measured from the eye positions and the lip plane FaceRig finds (`face.lipsPlane`), so they follow each model. The lip layers share the face geometry, so the drawn mouth moves with the skin.
- **How they are driven.** Jaw = mouth opening of the sung vowel, rounding = the vowel's round value (scaled by opening), cheeks ease between moods (joy 0.85, smile 0.5) and rise a little with a wide mouth. Amplitudes stay small (jaw 0.2 of the lip width): large ones made faces rubbery.
- **Check.** Close-ups of each character singing at 3 angles (`v3/views.js` face views). No distortion was seen, but the effect is subtle; say so, do not claim full facial animation (no tongue, no real lip closure, no per-viewer correction).
- **Not a substitute for framing.** Singers still face the camera on their lines; `v3/check-frame.js` lists the sung moments where they do not.

## Little by Little, Version 5 (1 Dec 2026): face shapes ported to the Little by Little performer
- The jaw / lip-rounding / cheek shapes from Bells3Performer were copied into Glow5.js (addFaceShapes), with strengths per character (girl 1.1/0.6/0.6, boy 0.8/0.9/0.35, Mommy 0.95/0.7/0.5, Daddy 0.8/0.5/0.45, baby 1.0/1.0/0.7) and Daddy's jaw capped at 0.6 on group lines. The generic rule: scale shapes by character, not one global strength. Faces were judged on contact sheets only, not in motion.

## Christmas Tree, Version 5 (1 Dec 2026): jaw and word-timed mouths on the procedural toon head
- The studio-built head (Toon.js buildHead) already has lips, cheeks and dimples that move; the jaw was missing. New toon ids only (`mira5`, `leo5`, flag `jaw`): the lower face (vertices below the mouth line) drops 0.05 x mouth opening, about 0.2 of the lip width at most, inside the same cheek function. `wideMouth` makes a child's mouth 20% wider. Ids already in use run the same numbers (x1, minus 0, same early return), so delivered videos do not change.
- Word-timed mouths in the normal scene path: the server's timing carries lines only, not words, so the measured words are copied into `xmas5-data.json` (Xmas5Perform.js `wordMouth5`, closed between words, jaw scaled for a sleepy line). Hooked with one line in SceneEngine `_poseFaces`, only for `mira5`/`leo5`.
- Singer map comes from the card usages (one line per character); a listener who is alone in a shot would sing by the engine's fallback (nobody owns the line), so listeners get `sing5: false` where Mira is not in the picture. Not measured by ear: say so.

## Christmas Tree V5 "The Lantern Tree" (2 Dec 2026)
- New ids mira_den / leo_den: the fine head without hats; hair is visible and curly; same word-timed mouths and jaw as mira5 / leo5. Skin stayed readable in the den by one warm point light per nook plus a key light; L* was not measured.

## Bunny and Robin, Version 2 (2 Dec 2026): toons holly6 / sunny6, bunny ears, voice check
- New toon ids `holly6` / `sunny6` (jaw, wider child mouth for Leo) with the word-timed mouth of the song's own measured words (`oak6-data.json`; the Christmas Tree data file holds a different song). `actor.hum6 [[from,to]]` gives a closed-mouth hum. Leo and the bunny get `sing5:false` so a line without its owner is not sung by the engine's fallback.
- **Voice check by measurement** (demucs on CPU about 2 min, `singers.py`): one lead voice, 220-390 Hz on all 32 lines, no second or low voice. So Holly sings every line and Leo only listens; not verified by ear.
- **Bunny ears on a Meshy rig**: the ear vertices (mesh y above 0.56 in a 0.75 tall model) are turned outward about a root at x = +-0.075 from the untouched bind positions, with a 0.25 s lag, driven by song time (1.0 flat -> 0 up at 42.30). Cheeks and brow lift were not added; the face stays the painted texture.

## Sleeping is for the kitten only (Christmas Tree V6, 3 Dec 2026)
- A child who stays awake while the pet sleeps keeps their eyes open: do not use `sleep_from` on the children in the goodnight shots; let the pet sleep. Baby smiles in the final chorus use the `smile` mood (gentle), not `joy` (wide mouth).

## Dark patch around the eye and black scratches at Santa's nose (ep 42, 6 Dec 2026)
- **Root cause (measured):** `FaceRig.mouthLayer` copies of the face (eyelid layers and the mouth layer) were created with `receiveShadow = true` while the real face mesh has `receiveShadow = false`. The copy lies on the surface of the head that casts the shadow, so it is shadowed by its own head: a dark, polygon-shaped patch around one eye (86 s: 17433 px differed in a 640 px close-up; toggling the layers' receiveShadow off removed it). Same on Mommy, the boy and Santa. Fix: copy the face mesh's `receiveShadow` (Santa8.matchLayerShadow). A diagnosis trick: render the close-up twice with a property toggled and count differing pixels.
- **Black scratches near Santa's nose:** the eyelid layer also copies the nose side walls (steep triangles) and its pushed copy shows their dark texture edges as thin black lines. Fix: opt-in `FACE_FIX.eyeFacing` leaves out layer triangles turned more than 60 degrees from the lid plane. A depth cut (`eyeZMax`) was tried first and failed: it either left the scratches or emptied the lids of the other characters (13 triangles on the girl at -0.4).

## Ep 42 V8 (7 Dec 2026)
- A black stripe by a big nose in profile = the mouth overlay copy seen side-on; prove it by switching layers off one at a time, then show the overlay only in front views.
- A "joy" mood that only opens the mouth for 1 s reads as no emotion; hold a smile and add happy squints for non-singers.
- The Santa2 `attachScarf` on Mommy reads as a white bar at her neck from the front: check scarves close-up.

## Ep 5 4K v2 (7 Dec 2026, user: "eyes closed most of the time", "mouth and jawline completely messed up")
- **The toon jaw drop broke the mouth.** `cheeks()` moved lower-face vertices straight down (z unchanged), so the chin skin came in FRONT of the lower lip and dark inside: only the mouth corners showed (red "fangs") and the jaw outline notched. Rule: never move the skin under a drawn mouth unless the mouth layers move with it. New ids `holly9` / `sunny9` (no jaw, smaller opening, lips 14 mm proud). `holly7`-type ids with `jaw: true` still carry the fault: check them before reuse.
- **Closed eyes came from moods.** `joy` = `laugh` draws shut arcs for the whole mood (`dur: 60`). Opt-in `actor.eyes9` keeps eyes open; `actor.close9 [[from,to]]` allows a chosen moment.
- **Earlier rounds missed both** because faces were judged on full frames and contact sheets. For every singer, render head crops at several singing moments (zoom the engine frame on the head bone) and look at the mouth at 100%.
- (ep 42 final) Thumbnail "all eyes open": do not hunt for a blink-free second; render the engine frame with `face.pose(..., forceClose = 0)` on every character (film unchanged). A `forceClose` value also skips the mood eyelids.
- (ep 42) Switching a character's lids off to hide a defect removes blinking: fix the real layer and restore the lids.
- (ep 42) A "bye" the song does not sing can be mouthed silently; say it is silent.

## Ep 39 v7 (7 Dec 2026, user: "mouth is breaking" again, same character family as ep 5)
- Every toon id with `jaw: true` carries the broken mouth: mira5 / leo5 did. New ids `mira9` / `leo9` (no jaw, mouth7 + mouth9) plus `eyes9`. Still to check before any reuse: mira_den, leo_den, holly6, sunny6, holly7, sunny7.
- Fixing a fault on one film means checking every other id that shares the code at that time, not waiting for the user to see it again.
- The studio mouth also looks broken seen side-on. A singer turns to the lens for sung lines: scale the body yaw down and move the gaze to 'front' just after the line starts (ease about 1.1 s, 0.7 s snapped the head).
- An upward gaze with eyes9 low lids reads as smug: keep gaze targets near eye height in close shots.

## Ep 44 Jingle Bells (7 Dec 2026): lip-sync on our local characters
- **Word times alone are not lip-sync.** Visemes timed only from faster-whisper words on the full mix measured lead-singer correlation median 0.32, lags up to 0.2 s. Blending in the vocal-band loudness (about half word shape, half loudness on `viseme_aa`, lips read 0-90 ms ahead, closed when the voice is silent, lips-together shapes kept) gave median 0.77, worst full line 0.54. Check: `projects/ep44-jingle-bells/checks/lips-contacts.js`.
- A transcriber can place a whole line 0.4 s early (line "Jingle all the way", third chorus). Find it with the per-line correlation, then read the real entry from the loudness and override it in `music/engine-data.mjs`.
- A lip check must read the mesh that has the `viseme_*` keys; the first morph mesh of these characters is not the mouth and the check silently passed.
- Children sing only once they are aboard and not while walking to a task; a line they join late will measure low for them and that is expected.

## Singing mouth on MakeHuman faces (ep 45 v2, 8 Dec 2026)
- Visemes and jawOpen add up: at viseme 0.96 plus jaw 0.84 the tongue stuck out. Scale visemes by 0.6, keep jawOpen at 0.34 or less, darken the tongue material. Checked on close crops, not correlated to loudness.
- A bearded singer under a hat reads stern: raise the inner brows (about 0.3), open the eyes a little (0.2) and keep some smile while singing.

## Storybook look on MakeHuman faces (ep 45 v3, 8 Dec 2026)
- The `eyes/*-eye-scale` targets barely read. `v3/chars/build_cast.py` `toon_eyes` grows eyeballs, lids and every shape key about the eye centres (spec `toon.eyes`; inner 0.27 / outer 0.74 of the eye gap). A narrow falloff or factor 1.6 left spectacle-like rings or broke the face.
- 1.3-1.45 is the usable range, with head-bone scale 1.16-1.28 in the engine. Adults: remove the eyelash asset (it becomes a black ring); wide-lid weights above 0.3 look staring.
- Eyes fall into shadow under brows and hats: give the eye material its own map as a low emissive (0.32).
- Check the exported parts list: an empty `"whiteBrows": {}` is false in Python, so Santa had no eyebrows in v2 (part of why they looked stern).
- Limit: this base still reads far more natural than our toon children. For a real toddler face use the toon characters, or model a stylised head.

## Young, relaxed faces (ep 45 v4, 8 Dec 2026)
- User on v3: "reduce the tension on the faces"; natural MakeHuman adults still looked mature after eye and head scaling. Recasting the whole film with our own cartoon builder (round head, big eyes, small mouth) fixed it in one step; head ratio .31 adults to .43 toddler.
- Part of the tension was ours: lids held wide and inner brows raised on every frame. Use a calm base (smile .6-.7, cheek .22, eye squint .08, wide 0, inner brow .03, outer brow .12) and short surprise peaks.
- Same rig names (Mixamo bones, ARKit and viseme shapes) let one performance file drive either cast.

## Eyes and faces on MPFB children (ep 44 v4, 8 Dec 2026)
- GLTF loading removes the dot in mesh names ("Human.high-poly" -> "Humanhigh-poly"): match eyes with /high-poly/. The v3 iris repaint never ran although it was reported as done. Always confirm a face change in a close crop of the film.
- Fur trim built on every boundary loop of a hood put fur rings over the toddler's eyes and mouth (v2, v3). Trim only the widest loop; look at every hooded face up close.
- MPFB eyelashes export white: tint them dark.
- Less "mature / tense": eyeWide 0, brows down, soft held smile with squinting eyes, head-age-decr .1-.3 (0.7 makes puffy faces).

## A Santa babies like (ep 44 v5)
- User: Santa's face must be likeable to babies. Stringy strand beard + old-man skin reads as a real old man. Better: smooth young skin, white hair says "old"; eyes x1.36 (toon_eyes), little squint, eye emissive .32 and teeth .28; beard, moustache and brows as fused rounded locks (soft_beard/soft_brows in ep44/v5 build_cast.py) with a short fuzz, following the face shapes.

## A friendlier cartoon Santa (ep 45 v5, awaiting the user's view)
- Smaller eyes set a little wider, blue iris, bushy arched brows, large rosy nose, apple cheeks, smile lines, one smooth beard with curls, curled moustache, hat brim raised so the brows show.

## Ep 52 v2 cast upgrade (9 Dec 2026): detail without touching faces
- Same builder, new `v2/cast/` copy (v2lib.py helpers, v2outfit.py per-character outfits). Faces, bones (26), 28 morphs, heights untouched; new people-only parts: hands with four fingers, thumb, nails (finger gaps need pitch >= 2.5 x finger radius and voxel <= 0.28 x radius), ears, vertex-colour skin (blush, nose, knuckles, lighter palms on deep skin), knit/denim/fleece textures with normal maps, lathes for cuffs/hems/collars, ray-cast appliques (pockets, patches, buttons, stitches), hair as a smooth-hairline cap plus tapered clumps and wisps, tube glasses.
- Material names containing brass/iron/gold/buckle get metalness 0.8 in Nick6.js: name yellow metal-looking parts otherwise (claspYellow).
- Blender images: set colorspace BEFORE writing pixels (changing it reloads the buffer to black). Ray origins must be inside the ray_cast distance. Section rays for a leg must aim at the leg's own centre, not x=0.
- Triangle budget: eyes/decals rings 7 to 4 and extra decimation of Santa's big blobs saved ~40k; draw-call count is high (hundreds of small meshes), merge if the engine slows.

## Ep 61 v2 pass (17 Dec 2026)
Validation stream: user feedback item 4 (faces and gaze) and item 2 (baby), measured by the new `tools/checks/v1-validation/` on the v1 stage code (report `logs/v1-validation/episode-61/baseline-v1-start/`).
- **Random saccades are not eye tracking.** v1's Manger61Face baked eye moves at random: eye yaw vs the target's direction correlated -0.22 to 0.11 for all five people; Mary's eyes were on her declared target (12 deg) in 3 % of settled frames, Teo's in 28 %. User: "implement target-based eye and head tracking". -> Fix: the eyes lead to the declared look target, then the head follows (eye-head shift 0.2-0.8 s); small saccades only around the target. Gate: `gaze.mjs` eyes-not-tracking (corr >= 0.3), hit rate >= 80 %.
- **Head snaps and head shaking.** v1: head speeds 714-1196 deg/s outside cuts (all five), 47 head-snap findings, 73 short shake runs (3 reversals of >= 3 deg in 1.5 s). -> Fix: head angular speed <= 300 deg/s, damp idle noise on the neck, ease look-target switches over 0.4-0.8 s.
- **A frozen face reads as a mask.** v1: Joseph's expression did not change for 83 s, 78 s and 101 s; Ama and Pip for 20-21 s (0:12-0:34). -> Fix: expressions follow the moment (gentle smile at the baby, brows at a gift), small changes every 5-15 s; `faces.mjs` frozen-face.
- **Lip-sync measured, not assumed.** v1 Mary: best lag 42 ms early, corr 0.94: inside ITU-R BT.1359 (45 ms early / 125 ms late). Keep the measurement in every singing film (`faces.mjs` lip-sync-*).
- **A baby that only breathes looks like a doll.** v1: no head, face or hand movement for 198 s (1:05-4:23), breath 18 per minute (newborn range 30-60), no blinks. -> Fix: sleeping baby: slow head roll, a hand flex, lip and brow twitches every 6-15 s, breath 30-60 per minute; an awake baby blinks.
- **Eye direction from shape keys is an estimate** (15 deg per unit weight): an eye-only miss with the head on target is medium; confirm on a close still.

## Ep 61 v2 (17 Dec 2026)

Stream FACE-GAZE (`client/src/engine/Manger61Gaze.js`, `Manger61Face.js`; log `projects/ep61-away-in-a-manger-v2/v2/LOG-face-gaze.md`).
- **Aim the head in the BODY's frame, not the holder's.** Captured idles turn the hips far from the holder heading (Mary's carry idle faces 130-160 deg away). v1 measured look yaw against the holder, so most looks faded out and pitched about the wrong axis: Mary's eyes were on the baby 2-4 % of the time. Use the hips' yaw averaged over about +-0.6 s from the baked table. It must be averaged every frame: sparse samples stepped the frame by up to 8 deg when one crossed a body snap.
- **A target directly below has no yaw.** Fade the yaw with the horizontal/vertical ratio, (h/|dy| - 0.3) / 0.6. With a weaker fade, a posy held 65 deg below swung Ama's head at 300-600 deg/s.
- **Judge "is the target behind me" from a slow body heading (+-2.4 s).** When the instantaneous heading was used, a target near the fade edge faded in and out with every hip sway, and Teo's head swung at 340-390 deg/s every 2-6 s for 90 s.
- **Eyes lead, the head follows.** Do a saccade first (35 ms + 2.2 ms per degree). The head starts 70 ms later and moves with minimum jerk over 0.35-1.2 s. The head takes 85 % of the yaw and 80 % of the pitch, plus whatever leaves the eyes past 15 deg yaw or 10 deg pitch. Shifts under 5-20 deg are made by the eyes alone (head economy). Glances that would need a big head swing fade back to the main target; that was the "head shaking".
- **The iris range is an ellipse, not a square, and keep the eye-look weight at or below 1.3.** At +-1.6 weight on both axes the iris crossed the white's outline by 3-4.5 mm. With an elliptical range and a 1.3 cap the overshoot was 1-2.2 mm, and the head takes everything past 15 deg yaw and 10 deg pitch.
- **Blinks: 160-240 ms, with about 17 % held shut.** A 150 ms blink is one closed frame at 24 fps and reads as a pop. Children's intervals are 2.8-6 s and adults' 2-6 s. Allow no two blinks within 2 s. Some gaze shifts trigger a blink (always for the star).
- **Cap the summed smile softly and add the drift AFTER the cap.** Story-mood peaks (0.85-1.0) plus a joyful preset reached 0.96-1.0. With a soft cap of 0.84 at 0.7 and the drift applied inside the cap, the drift was flattened and the face froze for 19-21 s (v1-validation frozen-face).
- **Lip-sync:** keep closed lips on m/b/p: scale the jaw and vowels by 1 - 0.8 x (PP/0.42). Before, the jaw was open on 21 of 33 PP frames; after, on 6 of 136. Mouth-to-vocal lag stayed 33-50 ms early on every line (inside ITU 45 ms early / 125 ms late). No vocal stem exists, so the envelope is from the mix.
- **Hair hidden under a covering is skinned to the Head bone only.** Ama's spring hair chain (Hair1-3, up to 50 % weight) is a candidate for pushing through her scarf. The 18-20 mm "through the scarf" readings were a measurement artefact (a far covering vertex at the edge). Test only against a covering vertex within 1.5 cm.


## Ep 65 layered eyes, 20 Dec 2026

A bigger iris on layered eyes can swallow the pupil; check the layer order with a ray test.

## Ep 65 v2 layered eye decals, 20 Dec 2026

Layered eye decals on a curved head need a per-layer order check (a ray from each upper-layer vertex must miss the layers below). The domes let the white cover 37% of the iris while the face-coverage check passed, because it excluded the eye parts.

## Ep 70 v2: one voice, one mouth (user, 22 Dec 2026)
- A song sung by one voice has one singing mouth, in the choruses too. The others listen, nod, clap late, tap a foot.
