# Context for the creative director: "Where Is Santa?" Version 2 (30 Nov 2026)

## Your task
Develop the Version 2 direction. The user's full feedback and requirements: `BRIEF.md` (this folder). Read it completely.
Version 1 evidence: `v1-review/sheet1.jpg`, `sheet2.jpg` (one frame every 3 s), `../CUE-SHEET.md`, `../QA-REPORT.md`.
My World description: `v1-review/MY-WORLD.txt`. Standards: `docs/standards/STUDIO-STANDARDS.md`. Lessons: `docs/learnings/` (scenes, movement, faces, story).
Capabilities: `docs/guides/PRODUCTION-CAPABILITIES.md`. Camera and style libraries: `server/src/standards/libraries.js`.

## Timing (song seconds; the song is untouched, 144.16 s). Video adds a 5 s intro before and a 5 s end card after.
| Time | Section |
|---|---|
| 0-8.2 | instrumental intro |
| 8.2-17.7 | chorus 1 ("Where is Santa? Where, oh where? / Can you spot him over there? / Ho, ho, ho! The bells are near, / Look who's coming! Santa's here!") lines at 8.2, 10.66, 13.04, 15.0 |
| 19.75-26.9 | verse 1: Footprints in the fluffy snow (19.75) / Which way do those footsteps go? (23.44) |
| 27.45-36.75 | chorus 2 |
| 38.0-45.9 | verse 2: Red hat, black boots, what a show (38.0; "black boots" 39.1) / Santa waves a big hello! (42.35) |
| 46.75-55.7 | chorus 3 |
| 57.2-65.15 | verse 3: Two long ears peek round the sleigh (57.2) / Santa's reindeer munching hay! (60.98) |
| 65.2-74.68 | chorus 4 |
| 76.0-83.9 | verse 4: See that mitten, soft and red? (76.0) / Santa pats a reindeer's head. (80.23) |
| 83.94-93.96 | chorus 5 |
| 93.96-112.12 | instrumental (a wordless pitched line 95.3-106.4) |
| 112.12-124.2 | final chorus; "Look who's coming" 118.24-119.56, pause, "Santa's here" held from 121.96 |
| 124.2-144.16 | outro (voice tail ends about 127.5) |

## Vocals (measured, not heard by ear)
ONE high lead voice (310-350 Hz; woman or child cannot be told) sings every line, including every "Ho, ho, ho". No separate child, echo or Santa voice.
Existing rule: a character must not mouth a solo the song does not support. The user now requires visible lip-sync: propose a defensible singer map
(for example one on-screen character as the lead, or children singing along as a group on lines where that is believable) and say why.

## Root cause already found for part of V1
- The V1 brief asked for a hide-and-reveal at one sleigh; the build kept three characters on fixed marks, hid Santa low behind the rail (hip height hack), used separate boot, sleeve and mitten props through a cut opening instead of posing Santa's real rig, and a code-built reindeer.
- Intro/end card were omitted because the V1 brief said "only if it fits within the finished track". They are now mandatory.
- V1 checks measured overlaps, head speed and foot slide, but nothing about staging variety, character performance, story progression or beauty.

## What the engine can do
- Browser three.js renderer; one continuous performance posed from scratch every frame as a pure function of song time (`setting.<name>`), shots only choose keyed cameras. A new V2 engine file can build anything in code: sets, sky, snow, lights, flying sleigh, articulated animals, props.
- Lighting: key/fill/rim, soft shadows, contact patches, grade, bloom, depth of field. No global illumination, volumetrics, fur or cloth simulation. Blender is NOT installed. Laptop with 7.6 GB RAM, integrated GPU: keep geometry and lights moderate (instancing, few shadow-casting lights).
- Biped characters (`Performer` in Glow.js): two-bone solver for arms and feet, walk, sit, kneel possible, finger curl, head look, blinks, brows, painted lip-sync mouth, mood expressions (wonder, delight, joy, curious, calm). No jaw bone, cheeks or face blend shapes.
- Quadrupeds: either code-built with named joints (full control of 4 legs, neck, ears, tail, lids, jaw) or a generated model with a four-legged rig whose joints the studio maps by skin weights (needs movement tests).

## Existing approved assets (reuse)
- Meadow Santa (new for V1; 68-joint biped rig with finger bones; bare hands, mittens must be added in code; approved only as a working asset).
- Glow Girl, Glow Boy, Glow Mommy (66-joint rigs with fingers).
- Intro: assets/brand/v2/07-intro (5 s). End card B "Enjoyed the song? Subscribe..." (5 s). Brand lettering for the title, two watermarks.
- No existing reindeer, sleigh, mitten, Christmas tree or house model worth reusing except code from earlier sets (Winter.js, Xmas.js, V1 SantaSet.js).

## Meshy (paid)
No call may be made without the user's approval. Usual cost: preview image 3, image-to-3D 30 per model, rig about 5 per character. Say for each asset you would want: what it adds over a code-built version, whether it needs a rig, and the code-built fallback. Be sparing.

## What to return
1. Honest critique of V1 and the root causes of the regression (include problems the brief does not list).
2. At least 4 genuinely different direction options (including one of your own), short, scored on story, learning, emotion, beauty, feasibility on this engine and asset cost; then one chosen (combinations allowed).
3. World plan: story zones with a rough top-down map in metres, time of day, lighting per act, ambient motion, what stays clear.
4. The resolution of the "Santa's here" versus reveal conflict.
5. Singer map and listening/reaction behaviour; character arcs for girl, boy, mother, Santa, reindeer(s).
6. Shot list covering 0-144.16 s: start, end, lyric, location, who does what (walks with start/end places, gestures, gaze, expression, singing), camera (size, move, angle), light, transition, learning aim, and the risk to check. Walks must be physically possible (about 0.35 m/s for toddlers) and spatially continuous.
7. Design notes for sleigh, reindeer, harness and mitten; the pat and the flight/landing choreography in physically workable steps.
8. The most likely ways this plan will look bad on this engine, and how to avoid each.
