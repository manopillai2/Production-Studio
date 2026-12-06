# Context for the creative director: "Ring Your Little Bells" Version 2 (30 Nov 2026)

## Your task
Develop the complete Version 2 direction. The user's requirements: `BRIEF.md` (this folder). Read it completely.
V1 evidence: `v1-review/sheet1.jpg`, `sheet2.jpg` (one frame every 2 s of the delivered 4K), `high-low.jpg`, `left-right.jpg`, `grips.jpg`; `../CUE-SHEET.md`, `../QA-REPORT.md`, `../PLAN.md`.
My World description: `docs/world-style/world-style-2026-11-27.txt`. Standards: `docs/standards/STUDIO-STANDARDS.md`. Lessons: `docs/learnings/` (story, scenes, movement, faces). The parallel "Where Is Santa? V2" brief has the user's newest permanent learnings: `projects/ep33-where-is-santa/v2/BRIEF.md` sections 35-43 (read those).
Camera and style libraries: `server/src/standards/libraries.js`. Capabilities: `docs/guides/PRODUCTION-CAPABILITIES.md`.
Where Is Santa? V2 is being directed as a blue-hour-to-starry-night snowy village with a tree that lights in bands. This film needs its OWN identity (different time of day, palette, layout, tree treatment).

## Timing (song seconds; the song is untouched, 139.68 s, ~95.7 bpm, beat 0.627 s, first beat 0.569 s)
Video = 5 s official intro + song + 5 s official end card ("Enjoyed the song? Subscribe..."). A "Merry Christmas" greeting may be drawn inside the song's last seconds.
| Time | Section | Lines (start-end) |
|---|---|---|
| 0-6.5 | instrumental intro: 8 bell-like tones, high 0.61, 1.42; mid 2.73, 3.05; low 3.66, 4.35; high 4.99; mid 5.29 | |
| 6.5-16.8 | chorus 1 | Ding-a-ling 6.50-7.95 / ding-a-ling 7.95-8.70 / Hear our little bells all sing 8.70-11.45 / Ding-a-dong 11.45-12.98 / ding-a-dong 13.10-14.15 / Come and ring your bell along 14.15-16.78 |
| 16.8-21.6 | instrumental, bell answers | |
| 21.6-27.3 | verse 1 | Little bell, so bright and small 21.60-24.30 / Can you hear its gentle call? 24.90-27.30 (quiet tail to 28.0) |
| 28.0-29.4 | short instrumental | |
| 29.4-39.65 | chorus 2 | Ding 29.40-31.00, 31.20-32.10 / Hear 32.10-34.65 / Dong 34.65-36.24, 36.30-37.35 / Come 37.35-39.65 |
| 39.7-45.4 | verse 2 | Ring it high, then ring it low 39.70-42.40 ("high" ~40.4, "low" ~42.0) / Now be still and hear it go 42.45-45.38; quiet listening window 43.1-47.35 |
| 47.4-57.84 | chorus 3 | Ding 47.40-48.96, 49.15-50.18 / Hear 50.55-52.82 / Dong 53.15-54.15, 54.15-55.34 / Come 55.40-57.84 |
| 57.84-67.9 | instrumental, ~10 s (bell answers) | |
| 67.9-73.3 | verse 3 | Ring it left and ring it right 67.90-70.30 ("left" ~68.7, "right" ~70.0) / See the Christmas stars shine bright 70.35-73.32 |
| 75.2-85.35 | chorus 4 | Ding 75.20-77.05, 77.05-78.08 / Hear 78.45-80.45 / Dong 80.45-82.02, 82.10-83.20 / Come 83.25-85.35 |
| 85.4-90.72 | verse 4 | Ring it softly, smile with me 85.40-88.05 / By the twinkling Christmas tree 88.10-90.72 |
| 93.4-103.24 | chorus 5 | Ding 93.40-94.48, 94.70-95.76 / Hear 96.00-98.65 / Dong 98.65-99.72, 99.75-100.80 / Come 100.80-103.24 |
| 103.24-123.2 | gentle instrumental, ~20 s, tuned bell answers | |
| 123.2-134.28 | final chorus | Ding 123.20-124.75, 124.75-125.60 / Hear 125.60-128.15 / Dong 128.15-129.80, 129.80-130.80 / Come 130.80-134.28 |
| 134.28-139.68 | outro, ~2.2 s of instruments after the voice; ends quickly about 139.4 (no long decay) | |

## Vocals (measured by separation, pitch, stereo width and transcription; not heard by ear)
- ONE warm lead voice (about 200-440 Hz) sings every line, including chorus 1 entirely, all verses, every "Hear..." and "Come...".
- In choruses 2-6 the "Ding-a-ling / Ding-a-dong" lines are wide, stacked voices (stereo width 0.4-0.7 vs 0.1 for the lead). Whether those are children is uncertain.
- No separate child echo exists. V1 map: lead off screen; all three friends sang the stacked "ding" lines only.
- The user now wants a defensible vocal responsibility map with visible lip-sync. Propose one (for example: one friend as on-screen lead for some lines? the three as a group on stacked lines? call and response split across the three where the stacked lines allow?) and say why it is honest to the recording. Rule: no character mouths a solo the song does not support; the heard singer stays in the picture when a mouth sings.

## Root causes already found (V1, my own production)
- V1 brief prescribed "colourful outdoor Christmas market, geography in the opening shot"; I copied the Little by Little "one continuous performance on one set" mechanism, which made a single stage with three fixed marks. No walking existed in the Bells engine at all.
- No direction-quality gate: checks measured contact, wrists, clearance, head speed; nothing measured story progression, position variety, use of scenery, character individuality, chorus variety.
- The user's newest learnings (Where Is Santa? V2 brief) reached the other session during my production and were never in `docs/learnings/`, so nothing loaded them.
- Intro/end card omitted because the V1 brief said "intro/end card only if within the track"; now mandatory.
- Review of frames was by stills; no continuous viewing.

## What the engine can do (be realistic)
- Browser three.js renderer; one continuous performance posed from scratch every frame as a pure function of song time; shots only choose keyed cameras (from/to/look, fov, solo characters, cut). A new V2 engine file can build any set in code: village, shop interior/counter, snow, lamps, garlands, wreaths, tree, presents, fences, bridge, instanced snowfall, glow.
- Lighting: key/fill/rim, soft shadows, contact patches, grade, bloom, depth of field. No global illumination, volumetrics or cloth simulation. Blender NOT installed. 7.6 GB RAM laptop, integrated GPU: moderate geometry, instancing, few shadow lights. 4K renders take about 30 min.
- Characters: Glow Girl, Little Leo, Glow Boy (generated toddler rigs with finger bones). Two-bone solver for arms and feet; planted-foot WALKING between marks exists (Glow.js, about 0.35-0.5 m/s for toddlers; must start from the current position, turn gradually), head/eye look, blinks, painted brows that lift, mood expressions (wonder, delight, joy, curious, calm), painted lip-sync mouth (syllable-based visemes, no jaw or cheeks). Sitting/kneeling possible but untested on these three.
- Hands: bind-pose hands; forearm may turn about 35-75 degrees, wrist no roll, bend about 34 degrees. Hands reach about shoulder height comfortably; high above the head stretches the knitwear; cross-body reach is weak (right hand to the left side). Reliable grip: fist around a handle held vertical-ish.
- Clothing: only recolouring and code-added accessories (scarf, hat, mittens would be code-built shapes on bones; small risk of clipping). Garments themselves cannot be remodelled.
- Bells: code-built (lathe profile, clapper, coloured handle and ring). Can be improved locally (proper lip, thickness, clapper swing, metal material). Bell swing/inertia/settle can be simulated per frame from hand motion.
- Text: lyrics captions at bottom; optional emphasis words possible.

## Existing assets (reuse)
- Characters: Glow Girl (curly pigtails, mustard snowflake jumper, navy trousers, red boots), Little Leo (curly black hair, blue overalls with a star, yellow T-shirt, red trainers), Glow Boy (brown hair, blue striped jumper, plum trousers, green boots). Personalities not yet defined for this trio (V1 gave none).
- V1 set (`client/src/engine/BellsSet.js`): simple market ground, bell stall with hanging bells, pastel box stalls and houses, cone trees, stacked-cone Christmas tree with stars. Low quality; V2 should build a new set file.
- Intro (5 s) and end card B (5 s) are approved files added after the render.

## Meshy (paid)
No call without the user's approval (the only checkpoint). Usual cost: preview image 3, image-to-3D about 30 per model, rig about 5. For each asset you'd want: what it adds over a code-built version and the code-built fallback. Be sparing; the user prefers local building but will not accept poor quality to avoid a call.

## What to return (one complete plan, compact Markdown)
1. Honest critique of V1 with root causes (include issues the brief doesn't list).
2. At least 4 genuinely different direction options (including your own), scored on story, learning, emotion, beauty, feasibility on this engine and asset cost; then the chosen one (combinations allowed) and why.
3. Personalities and arcs for the three friends (who discovers, who leads which teaching move, who observes), and who rings which bell (colour and pitch range: high, middle, low).
4. World plan: zones with a rough top-down map in metres, walking distances per transition (must be physically possible at toddler pace in the time available), time of day and lighting per act, ambient motion, what stays clear for the teaching moves, the tree treatment and reveal.
5. Vocal responsibility map and listening behaviour, line by line.
6. Shot list covering 0-139.68 s: start, end, lyric, location, who does what (walks with start/end, gestures, gaze, expression, singing), camera (size, move, angle, lens), light, transition, learning aim, and the risk to check. Each chorus planned independently. The instrumentals have purposes.
7. Teaching-move design: high/low, left/right (choose own-left with a rear/over-shoulder view or mirrored follow-along, and keep it consistent), soft, be still; exact poses in terms of what the hand can do.
8. Bell design and mechanics notes (silhouette, size vs hand, clapper, swing and settle), and how the bells are obtained in the story.
9. Winter clothing additions (if any) that are safe to code-build.
10. The most likely ways this plan will look bad on this engine and how to avoid each; a short list of gates (measurable checks) to add.
