# LOG v2b-beasts (draft-11, 17 Dec 2026), stream COW-SHEEP-MODELS

## Built
- New models, for ep 61 only: storage/media/episode-61-cast/cow61.glb (1.98 MB, 39k tris) and lamb61.glb (1.88 MB, 35k tris), plus .info.json and tex61/ normal maps. Built in Blender headless by projects/ep61-away-in-a-manger-v2/chars/beasts61.py; stills script beasts61_stills.py.
  - Each body is one continuous metaball surface with flat soles.
  - Cow: chest, barrel, hook and pin bones, udder and teats, dewlap, knees, hocks, cloven hooves, tail with tuft, soft pink muzzle, horn nubs, big ears, brown patches on cream, lighter belly, short-hair normal map.
  - Lamb: about 190 overlapping wool tufts with a curl normal map, dark muzzle, slim jointed legs, dark hooves, small tail.
  - Both: drawn eyes (white, iris, pupil, glint) with lid caps and lashes. Morphs: blinkL, blinkR, breathe.
  - Bones: Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Tail1.., and four bones per leg (FrontUp/Lo/Can/Hoof, RearThigh/Shin/Can/Hoof).
- client/src/engine/Manger61Beasts.js (new): Beast61. It has the stage interface of Manger58Beast and the Actor interface the checks read (paw aliases point to the hoof bones).
  - Hooves are planted by IK.
  - Root sits on the lowest support under the hooves.
  - Breathing is the flank morph, driven at the stage's bpm.
  - Cud: a sideways grind.
  - Ears flick at irregular times and on cues.
  - Head yaw is limited to 0.9 rad (cow) and 1.0 rad (lamb).
  - Tail: swish (cow), wiggle (lamb).
  - The lamb walks with diagonal pairs and world-anchored hooves along lambPath, and lies down with its legs folded.
- Manger61Pets.poseBeast: one line, v2b-beasts. It hands M.v61 beasts to pose61.
- Manger61.js (v2b-beasts): imports Beast61 and creates both beasts with it. **The old path is behind M61_BEASTS_OLD=1** (or opts.beastsOld). Backups: *.bak-2026-12-17-v2b-beasts. Note: the Pets backup was taken after the one-line edit; use backups/v2-start or ep61-perf-fix for the pre-edit file.

## Measured (node, v2/beasts/: before.txt, film-after.txt, film.mjs, belly.mjs, rest.mjs)
- Heights (old, then new): cow 1.205-1.224 m, new 1.21 (scaled 0.843). Lamb standing 0.449, new 0.453. Lamb lying 0.344, new about 0.26 above the pad.
- Cow hooves: 0 to 0.14 cm from the floor in every frame (4624 hoof-frames, 0.25 s steps).
- Lamb hooves:
  - Walking stance: -1.4 to +1.8 cm (worst FL +1.8 at 189.75).
  - Lying: lowest vertex 0.12 cm into the pad.
  - Standing: 0.00.
- Head limits: cow yaw -24.5 to +20.1 deg, pitch -27.6 to +14.2 deg. Lamb yaw -13 to +51 deg, pitch up to 69 deg (the stage's nibble dip).
- Breathing: width peak to peak about 17 mm (cow) and about 9 mm (lamb, predicted after the last 0.2 setting).
- Head and nose points moved against the old beasts (affects Ama's stroke on the cow at 252 and Teo's on the lamb at 216). Cow head point is about 15-20 cm further forward. Not re-measured against the hands.

## Not done / not viewed
- Never viewed in the scene or in a render. Only Blender stills of the bare models were viewed (v2/beasts/still_*.png).
- validator --only animals: the first run failed (X.pos missing; added pos()). The second run was still going at the freeze (v2/beasts/validator-after.txt).
- No in-scene check of the cow's breath puff (the new cow has none), the stroke contacts, or the camera framings.
- If anything looks wrong: run with M61_BEASTS_OLD=1.
