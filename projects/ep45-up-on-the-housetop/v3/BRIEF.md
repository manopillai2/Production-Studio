# Ep 45 "Up on the Housetop", version 3 (user feedback, 8 Dec 2026)

## The user's words
See `USER-FEEDBACK.txt` (verbatim). In short: "upgrade this version to next level, retain version 2. We are moving close to reality... I like your ideas and style. But go and look back to our videos, the latest What's Beneath the Christmas Tree and Little Bunny, Little Robin. These are for babies and toddlers... find a sweet spot between these two and give me version 3."

## What the build lead saw on the frames (read the sheets yourself)
Contact sheets (20 frames each): `C:/Users/manop/AppData/Local/Temp/claude/s/786939493988/scratchpad/ref/ep5.jpg` (Little Bunny Little Robin), `ep39.jpg` (What's Beneath the Christmas Tree), `ep43.jpg` (Ring Your Little Bells). Version 2 of this film: `.../scratchpad/v2-sheets/all.jpg`.
- References: big heads and very large expressive eyes, round soft shapes, saturated cheerful colour, bright even light, characters fill half the frame or more, centred compositions, mostly facing the viewer, one simple action at a time, large chunky readable props, a pet or animal friend, yellow karaoke captions, brand intro and end card (those two are added only at final export).
- Version 2: natural proportions, muted colour, dim blue night, many wide shots with small figures, a story with many places and small actions; reindeer, trees and snow look plain; Santa's face looks stern.

## Required
1. A SWEET SPOT between version 2 and the references. Not a copy of either. Keep version 2's story idea, richness and craft (varied buildings and trees, natural walking, staged climbs, continuity) where it helps a toddler; make the characters, faces, colour, light, framing and clarity clearly closer to the references.
2. Toddler-first: a 2-year-old can tell who is who and what is happening in every shot without reading.
3. Characters stay unique from each other (age, build, face, hair, silhouette), and appealing: soft, round, warm faces. Santa jolly, never stern.
4. Song untouched: `storage/media/songs/Up on the Housetop.mp3`, 170 s, one male voice 8.18-62.46 s, the rest has no voice. Times: `../music/timing.json`. The wordless 108 s must stay clear and playful.
5. Near-white light (permanent): no orange cast; warmth only on small things. A brighter night or snowy twilight is welcome.
6. Version 2 must keep rendering unchanged (new engine files, opt-in per shot).
7. Natural walking, no sliding, no unexplained jumps, nobody appears from nowhere, nothing passes through anything.

## What can really be done (plan inside this)
- Our browser three.js engine; one continuous stage posed by code as a function of song time (two-bone IK, face shapes plus visemes, gaze); shots only choose cameras. PBR, soft shadows, ambient occlusion, bloom.
- Version 2 engine: `client/src/engine/Hill45.js` (performance), `Hill45Set.js` (world), `Hill45Rig.js` (walker with planted feet), `Hill45Deer.js` (code-built reindeer). It can be copied and restyled; this is the cheapest route.
- Characters: our local Blender builder (MPFB/MakeHuman, CC0): `../v2/chars/build_cast.py` and `specs/`. MakeHuman targets can enlarge the eyes and head, round the cheeks, shorten limbs; the engine can also scale bones. Own garments, hair, beard. This is the way to a stylised-but-believable look.
- Alternative: toon characters already in My World (used in the reference films) may be reused at no cost; say whether to, and which, with the trade-off against uniqueness.
- Animals are built in code (or an existing My World animal reused). A rounder, cuter reindeer with big eyes can be built.
- No paid generation (Meshy credits approved: 0), no Hunyuan, no new downloads unless CC0.
- One continuous build of limited size: prefer fewer places, fewer props and bigger, better ones.

## Rules that apply
`docs/learnings/INDEX.md` "Always true"; movement.md and faces.md latest sections.
