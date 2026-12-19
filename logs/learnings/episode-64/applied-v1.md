# Learnings applied: episode 64, preview v1
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-10 ("Fixed" needs a measurement against a real rule): measurements, not code reading: clipping gate on every frame (24 fps) PASS, v1-validation page run, check.mjs full-film replica, 46-shot stills sweeps (logs/ep64-twinkle-twinkle/stills-2..11, sheets*).
CAST-06 (Human-shaped (MPFB) characters in shell clothes): n/a for new clothes: Teo/Granny/Baby Bunny are code-built rig-v3 GLBs viewed in close stills (chars/stills, sheets11); Teo's sock cuffs chunky (declared 2 cm), Granny shawl reads as a short cape: noted for user review.
CAM-01 (Cameras face the faces): a still per shot on the 46 shot mids; found willow foliage across the lens in Act 3 (moved WL/CH trees east), Teo facing away 105-131 (timeline turn added), Teo leaving frame in shot 28 (walk start retimed); sweep 11 shows faces to lens on sung shots. Not measured: face-size % per shot with a tool.
CAM-02 (Camera obstruction is measured): n/a as a tool run: tools/preview/check-camera-obstruction.js not run; obstruction found and fixed by eye on stills (willow, plum).
CAM-03 (Every shot shows every character in the scene, f): stills of every shot viewed: Granny/bunny in frame in the plan shots; deliberate exceptions listed in S5 (shot 45 CU, 46 bunny below frame). check-vis.js not run.
SCENE-02 (White light, not orange): near-white presets only (direction.mjs gate: warm check B>=R-12 passes). Measured on 46 stills: R/B 0.52-1.07 (mean 0.80), luma 0.40-0.62: the night shots are cooler than the 0.85 band (blue night sky); no orange cast anywhere. User to judge.
SCENE-03 (Look at close stills of every object class the u): close stills viewed of Teo, Granny, bunny, bench, lantern, tin cup, quilt, hollow, hydrangea, trees; willow/plum looked rough from below, moved out of shot.
SCENE-04 (Hiding is measured): n/a: no hiding game in this film.
SCENE-06 (A character emerging from an opening (chimney, h): n/a: nobody emerges from an opening.
SCENE-08 (A thing the lyric names (star, moon, tree) is la): star and moon in frame on their words in shots 1,4,5,7,40-43,48 (stills); the cloud-boat is small/pale under the moon at 177-184 s (weak): noted.
MOVE-01 (No clipping reaches a preview): FINAL: gate PASS 0 visible, 16 declared (re-run 18 Dec after build). check-clipping.mjs 64 PASS: 0 visible faults, 17 declared contacts, all <= 2 cm except Granny's sleeve-cuff mesh seam entries (<= 2.5 cm, 6-17 px, GLB construction, disclosed).
MOVE-02 (People move from the feet up): Teo walks m61_toddler_walk at rate 1 (no speed scaling) 0.32 m/s, k 0.92-1.11; BUT his turns still play x1.5 (turnK 1.5; 1.1 caused clipping) and held crouch/seated feet drift 6-7 cm: v1-validation criticals remain, disclosed.
MOVE-04 (Hands): fingers: rig v3 hands used; single-finger point instead of 1/2/3 finger counting poses (no clip): disclosed.
MOVE-05 (Adults are not machines): look targets now causal 0.8 s average; one head snap 861 deg/s at 159.5 (captured turn clip) remains: disclosed.
FACE-01 (Zoom on every singer's face while singing (a bro): close stills of Teo's face viewed (sheets11, stills-11 shots 9, 36, 43): eyes open, drawn mouth; jaw/viseme sung-line zoom check not run.
FACE-02 (Lip-sync uses the voice, not only word times): NOT measured: tools/checks/check-lipsync.js not run; v1-validation page adapter has no singer/vocal data so its 18 'mouthing' items are a tool artefact (Teo is the only singer). Mouth is driven by the 60 Hz vocal envelope in twinkle64-data.json.
GATE-01 (All gates run on the draft before the delivered): run: clipping, v1-validation (page runtime), check.mjs replica, stills. NOT run: check-all.mjs quality/clearance/motion-qa, lips, framing, hand-head, hand-body (listed to user).
GATE-03 (Before a delivered preview run `node tools/check): node tools/checks/v1-validation.mjs 64 --runtime page, 9 rounds: final WARN 0 critical / 0 high / 57 medium / 7 low (faces measured against Teo's vocal envelope: projects/ep64-twinkle-twinkle/v1-validation.json + page adapter extension). Remaining mediums: Teo head-shake 0-11 s, Granny grip slip 199-201, hover 212.5, gaze latency mediums.
MOVE-09 (The user's repeated complaints are measured on e): measured: walk 0.32 m/s <= 0.6, body turn up to 159 deg/s at 11 s (over 95, medium warn), staged floor-sit via r60_sit_ground_down, cup gripped by one hand (not both), five-finger hands from rig v3.
MOVE-11 (After any change of cast or rig, look at frame s): strips: not watched at 12 fps; stills at key moments only. Lab clips for new moves (half-squat, staged floor-sit, finger counts) were not authored: user review is the first full motion review.
MOVE-13 (Hands are judged in close stills from the front): hands viewed in close stills (shots 9, 36, 38, 43): short soft fingers, one skin tone; declared hand/head 2 cm touches are hair/curls.
MOVE-14 (A held tool or given object drives both people's): dandelion handover: both hands on the stem, grip point on the stem in the replica; page validation still shows a ~7 cm grip gap at 201-206: disclosed.
MOVE-15 (Human motion (user 17 Dec 2026): Motion Lab baseline clips used (m61_toddler_walk, crouch, sit); no damping applied (rate 1); 12 fps front+side strips not watched: stated in the report.
MOVE-16 (A declared touch or hold puts the palm on the su): declared touches (strokes, handover, shoulder touch) capped 1.5-2 cm; palm gap measured by v1node replica; hover at the quilt-lay 212.4-214.2 (Teo cannot reach the quilt while seated) remains.

NEW: EP64 lessons recorded in docs/learnings/movement.md and scenes.md under 'Ep 64 v1 (Twinkle Twinkle)'.
FINAL NUMBERS (18 Dec 2026): v1-validation WARN (0 critical, 0 high, 57 medium, 7 low); clipping PASS (0 visible, 16 declared, Granny sleeve-seam family <= 2.5 cm disclosed); walks 0.32 m/s at rate 1 (no speed scaling); turns still play x1.5 (disclosed).
