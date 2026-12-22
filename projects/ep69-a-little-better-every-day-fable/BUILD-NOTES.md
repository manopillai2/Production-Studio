# Ep 69 build notes (Sonnet builds from the Fable plan PLAN.md; keep this file current: it survives context loss)

## Decisions (22 Dec 2026)
- Episode 69 (app no. 56) is a NEW production; ep 68 v1-v3 untouched. Plan by Fable 5.2 (PLAN.md, saved unchanged, corrected resend: pyjama swap cuts shot 44 in / 47 out).
- Engine: opt-in stage `setting.fable69` = clone of the Better67 modules renamed Fable69* (client/src/engine/Fable69*.js, data fable69-data.json = same song words). SceneEngine registered (import + stage select + glow list). Better67 files are NOT touched.
- Reused as code libraries only: rig/face/gaze/hands/bunny/sky/lights/flora/kit and the house shell with rooms (BE, BA, KI, KR in a row, dollhouse south side). The story, world dressing, flower week, shots, choreography and cameras follow PLAN.md only.
- World map (x east, z south = lens side): house z -3.4..2.2 (rooms west to east: bedroom, bathroom, kitchen, playroom=old living room); south facade at z 2.2 with a NEW front door at x 2.0 (hole 1.55..2.45) and a step; garden = the strip south of the house; Week Flower Bed: planter x -3.9..1.34, z 2.7..3.2, soil top 0.30, stations x = -3.5 + 0.74 i at z 3.0, bud/bloom centre y 0.52, signs 0.30x0.34 on stakes at z 2.88 bottom 0.62 (Monday at the WEST = left from the lens); fence moved south (YARD.z1 10.6); oak and sapling on the lawn east of the door.
- Walking: MotionCast legs (see ep 68 dbg9.mjs for the recipe), kids <= 0.55 m/s.
- Pyjamas: Teo swaps only inside shot 43 insert (123.9-125.7): ALT_T 124.4, back at 137.14.
- Remove look.number_cues for ep 69 (signs carry the day names, flowers carry the count).

## Milestones
1 world (Layout, House door, Garden fence, flower bed + signs in Props, playroom decor, bath vanity/step bench/toddler tower, kitchen child table) 
2 Lab scenes + walks 3 Hands/Gaze/Face re-script 4 direction.mjs 57 shots 5 checks, paperwork, build, render v1, report.
Status log below (append, newest last):
- M1a done: Layout (FB, SPOT, PLAY, FRI, YARD z1 11), House facade door + leaf (H.fdoor), Props rewritten (flower bed, signs, can, bunting, wash stand w/ taps, toys, foam/mud, carry(t,handOf,pts), update(t,pts)). TODO next: Set.js hookup, Decor (playroom, bath, kitchen, bed), Stage (Fable69.js: pts, ALT_END, no mom), Lab scenes, Hands jobs, Gaze, Bunny script, direction.mjs
