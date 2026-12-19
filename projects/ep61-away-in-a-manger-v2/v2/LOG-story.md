# Ep 61 v2: workstream STORY log (17 Dec 2026)

User feedback item 5: "Reduce repetitive staging after 1:30. Introduce meaningful, gentle interactions using existing assets, such as
presenting gifts, watching the baby, petting animals, praying and sitting quietly. Maintain the peaceful lullaby atmosphere. Do not
introduce rapid camera transitions, unnecessary props or excessive gestures."

Everything below is measured in the node stage (check.mjs load61 / the gate replica) unless marked PREDICTED. No preview, vite,
check-clipping or render was run (brief). Edits are marked `v2-story` in the code.

## What was wrong (measured, v1 / before this stream)

After the third gift (198.3, 3:18) nobody started a new action for 90 s: from 199 to 289 the only new body actions were Joseph's point
(203.6), Mary's tuck (228.7), Teo's yawn (230.5) and three waves (262.4-264.1). 166-190 had no action either (the shot list described
"Teo steps to the west shelf" 174.54 and "Teo hugs the toy and steps back" 178.0, which were never staged: he stood still). The camera
showed "everyone standing at their marks" wides at 199.6, 203.0, 217.9, 236.3, 240.7, 247.0 and 262.4.

A real bug found on the way: `lookPoint('cow')` and `lookPoint('lamb')` returned the animals' GROUP positions (+1.0 / +0.4 m), and both
groups stay at the world origin (the beasts move inside them). Every person's look at "cow" or "lamb" (GAZE_EXTRA 187.28 and 253.24 for
Ama/Pip/Teo, Teo's 192.5 look at the lamb in Ama's table...) aimed at (0, 1.0, 0) / (0, 0.4, 0), 6.6 m south of the manger.

## The beat map after 1:30 (no gesture repeats in two consecutive 20 s stretches)

| stretch | beats (people) | animals |
|---|---|---|
| 1:30-1:50 | walk in, bows (1:47-1:50), shh at the kitten (1:53) | kitten, cow low 2:01.7 |
| 1:50-2:10 | baby smile 2:10.8, Mary looks round, rocks (2:23-2:27) | |
| 2:30-2:50 | Pip's gift (2:33-2:36), Mary's hand on heart 2:35.5, Pip nods 2:37.9 (NEW) | |
| 2:50-3:10 | Ama's gift (2:40-2:44), Ama nods 2:46.8 (NEW); **PRAYER 2:51.5-2:58 (NEW)**: Ama and Pip, palms together, heads bowed, eyes closed; Joseph watches them, smiles | lamb comes 3:06 |
| 3:10-3:30 | Teo shows the toy to the lamb (3:10), his gift (3:15-3:18), hearts (3:20.6), Joseph points (3:23.6) | lamb lies down 3:29-3:31 |
| 3:30-3:50 | **PETTING (NEW)**: Teo turns to the lamb 3:32.3, toddles over, squats 3:35.6, strokes its head 3:36.2-3:39.6, back to his gift 3:41-3:45; Mary tucks 3:48.7 | lamb lifts its head to him, two ear flicks, eyes half-close |
| 3:50-4:10 | Teo yawns 3:50.5, **SITS DOWN on the rug 3:56.2 (NEW)**, stays sitting (leaning back on his hands) to the end; everyone looks up at the beam 3:53.7 | dog asleep |
| 4:10-4:30 | **PETTING (NEW)**: Ama turns to the cow 4:10.7, strokes its face 4:12.1-4:13.9 while it lows softly, back to the manger 4:14.9; the girls' tiny waves 4:22.5 (Teo, sitting, smiles sleepily: his wave is dropped) | cow lowers her head to Ama, eyes open for her, then sleep again |
| 4:30-4:49 | climax 4:26.9, dawn, the baby sleeps | |

Gestures per stretch: bow, shh, smile/rock, gift+nod, prayer, show/gift/heart/point, stroke+tuck, yawn+sit, stroke(cow)+wave,
stillness. "Stroke" appears in 3:30-3:50 and 4:10-4:30 (not consecutive; different child and animal).

## Fix table

| id | time | what was wrong | cause | fix | before | after | unresolved |
|---|---|---|---|---|---|---|---|
| S1 | 2:51-2:58 | 166-190 no action; "Teo steps to the shelf / hugs the toy" shots described actions never staged | the beats were planned in the shot list only | prayer: TOUCH 'pray' both hands (Manger61Hands gestureTarget 'pray', palms 9 cm apart at the measured chest front), head bow 0.22 rad (neck 40 % / head 60 %), eyelids 0.92 in face() (STORY.pray); Joseph's look and smile | still | palms reach 0.0 cm miss, palms 8.5-9.4 cm apart (palm centres) 2:51.5-2:58 | none in the window gate (see W2) |
| S2 | 3:32-3:45 | 199-289 Teo stood still | no beat | Teo turns, walks 0.54 m, captured squat (m61_crouch_greet: down 0.71 s, settle held, up 0.92 s), strokeTarget along the lamb's posed crown (1.7 s strokes, 2.5 cm lift between), lamb look at Teo 212.8-219.7, ear flicks 216.7/218.5, eyes x0.45 | still | palm miss 0.0-0.5 cm whole stroke; lamb head 0.292-0.296 (no jitter) | gate W1: forearm into own head 3.4 cm, hand into lamb 5.3 cm at 3:41.8 -> fixed in W2 (see below) |
| S3 | 3:56-4:49 | Teo stood still | no beat | r60_sit_down_wide (rate 0.85) then r60_sit_floor_wide act for 51 s (pingpong); no idle fill (his alternate idle is a standing one) | standing | hips 0.22 -> 0.055 m over 0.75 s, peak down speed 0.30 m/s, no bounce > 1 cm after; hips stay 0.058-0.060 to 4:45 | the sit clip is CMU's "all fall down" family played at 0.85: gentle in numbers, watch the strip |
| S4 | 4:10-4:15 | Ama stood still 2:46-4:22 | no beat | Ama turns to the cow (80 deg), strokes down its nose bridge (strokeTarget 1.25 s strokes), cow look aimed 3 m out along the line to her hand (lowers its head to 0.71-0.77 m), cow eyes open 0.7 then close again, ear flick 252.8 | still | palm miss 0.0-0.1 cm, hand 32-39 cm from her face, cow head >= 43 cm from her head | W1 (cow at face height): hand through her own head 11.5 cm, cow head into hers 9 cm -> fixed in W2 |
| S5 | all film | looks at "cow"/"lamb" aimed 6.6 m south of the manger | lookPoint used the beasts' group positions (stay at origin) | lookPoint returns the beasts' posed headPoint; poseLamb/poseCow moved before the people's look/hands in pose() | aim (0,1,0) | aim at the head | changes the 187.3 and 253.2 reaction looks of Ama/Pip/Teo (PREDICTED better: they now turn to the cow) |
| S6 | 4:10-4:15 | cow head nodded 2 cm at 2 Hz under a close look target | Manger58Beast aims from the PREVIOUS frame's headPoint (stateful feedback), target 40 cm away | aim the cow's look 3 m out along the same line | +-2 cm alternation | 0.957 / 0.950 steady; history dependence 1.6 cm after a 0.25 s jump only | Manger58Beast is not this stream's file: noted for the animals stream |
| S7 | 2:57.6 | Ama's glance at Teo at 176.0 fell inside her prayer | | moved to 179.0 | | | |
| S8 | 2:53-2:54 | Mary's added look at the girls moved her left forearm 2.4-3.0 cm into Joseph's right hand (W1, 173.9-174.5) | the chest turn of the look | Mary's added looks removed (she keeps singing to the baby) | | W2 | the same pair hits at 236.5-237.2 in the baseline (not this stream) |
| S9 | 3:57.4 | Teo's head 1.9 cm into the manger's west end as he sat facing 40 deg | the sit-down leans forward | he walks back to (-1.14, -6.22) facing 15 deg (the front) | | W2 | |

## Gate replica (TAU 1.5 cm self/body/set, 2.5 hand-hand; declared contacts skipped)

- BEFORE, whole second half 90-288.9 s at 4 fps (module before any v2-story edit): 33 frames with hits, 22 pairs, 25 ranges, deepest
  4.5 cm (Teo's forearm into his head 199, not this stream). `v2/story/out/gate-before.txt/.json`
- W1, 24 fps + the in-between moment of every frame pair (`v2/story/win.mjs`), 170.5-179, 211.5-226, 229.5-242, 249-256 (first
  version): `v2/story/out/win-1.json`. 18 pairs: Ama hand/head 11.5, cow/Ama head 9.0, Teo hand/lamb 5.3, Teo forearm/head 3.4,
  Mary/Joseph 3.0 (pre-existing pair), Teo head/manger 1.9, Teo torso/floor 1.5.
- W2 after fixes S4/S8/S9 and the Teo look/lamb timing: see below.
- W2 (172-176, 215.5-223, 235.8-240, 250.5-256): 7 pairs. The cow pairs, Ama hand/head, Mary/Joseph at 174 and Teo head/manger are gone. Left:
  Teo hand/lamb 5.1 (221.8-222.1), Teo forearm/head 2.4, Ama hand/torso 1.8 (arc), Mary/Joseph 236.4-237.2 3.0 (same as baseline 2.7).
- Fixes after W2: Teo squats at x -1.54, the stroke path is 4 cm nearer him, the palm stays on the fur between strokes, his gaze is
  aimed just beyond the lamb ([-2.5,0.62,-6.15]), he watches it settle and only turns at 222.3 (a quarter turn to the front first),
  and the pet arc is wider (0.22 x height).
- W3/W4 (Teo 216-224, who=teo): 0 pairs in 216-220 after the last change; 216-224 before the gaze change had only the forearm/head 2.1.
  Teo's stroke miss during contact: worst 1.7 cm (palm hovering at the far end, 216.9-218.9). Ama W3: hand/torso 1.6 cm at 254.07
  (one in-between frame) before the arc was widened to 0.22; not re-gated since.
- FINAL window gate (157.5-159, 166.5-168, 170.5-179, 211.5-227, 229.5-242, 249-257, 260-268): still RUNNING when the lead stopped the
  stream; it writes v2/story/out/win-final.txt/.json.
- direction.mjs DRY=1: gate ok (75 shots, shortest 2.20 s, interior 43 %, eight sky places, words framed incl. 220.16 manger in the new
  petting lens and 253.24 cowHead). Notes printed: lens repeats 121.0/159.8 (existing) and 189.6 B vs 178.0 C (new 178.0 lens).
  shots.json written with JSON_ONLY=1. NOT done: positions61.json re-dump (backup made, not re-run) and the camera AUDIT, so the
  audit's framing of the new beats is PREDICTED only. NOT run: v1-validation, amplitude, foot-slide (lead stopped the stream).
- FINAL window gate result (finished after the report):
    window gate (24 fps + in-betweens): 1339 frames in 157.5-159, 166.5-168, 170.5-179, 211.5-227, 229.5-242, 249-257, 260-268 in 2612 s; pairs 7 (declared skipped)
      3.0 cm  n   14  at 236.688  cc|joseph (right hand) / mary (left forearm)  @[0.034,0.7,-6.916]  236.521-237.042
      2.4 cm  n   38  at 236.688  cc|mary (left forearm) / joseph (right hand)  @[0.059,0.701,-6.935]  236.438-237.208
      1.8 cm  n    1  at 231.25  self|teo (right forearm) / teo (torso)  @[-1.201,0.433,-6.152]  231.25-231.25
      1.8 cm  n    1  at 254.083  self|ama (right hand) / ama (torso)  @[1.523,0.666,-6.59]  254.083-254.083
      1.7 cm  n    1  at 254.063  self|ama (right forearm) / ama (torso)  @[1.527,0.691,-6.574]  254.063-254.063
      1.5 cm  n    1  at 212.833  self|teo (left foot) / teo (right foot)  @[-1.041,0.054,-6.162]  212.833-212.833
      1.5 cm  n    1  at 157.833  cs|mary (right hand) / set (manger61)  @[-0.521,0.611,-6.597]  157.833-157.833
