# Learnings applied: episode 64, preview v2
One line per rule: what was measured or looked at and the result, or "n/a: <why it cannot apply to this film>".
NEW = each new lesson of this round and where it was written (topic file, and INDEX.md if permanent), or "none".
After user feedback: every feedback item becomes a lesson, or write "none: <the rule id that already covers it>".

PROC-06 (Creative plans (new and rework) come from the Op): Creative plan for this rework = Opus creative director (bunny-meadow-creative-director), PLAN-V2.md; builders were general-purpose agents (no bunny-meadow builder type is registered here); lead Sonnet 5.5.
PROC-07 (Direction mode): Cinematic direction kept; the user rejected v1 so this is a direction rework by the user's own words (PLAN-V2 flags the PROC-07 conflict; the user's words win).
PROC-08 (Keep a numbered feedback register): Numbered feedback register in PLAN-V2.md section 0 (5 items: day look, Granny purpose, black mass, one garden, more cast/houses/lamps), each answered.
PROC-09 (Times the user gives): n/a: the user gave no timestamp in the feedback.
PROC-10 ("Fixed" needs a measurement against a real rule): Measured before claiming: black frames via ffmpeg blackdetect (none mid-film); willow mass found by stills; v2 night gate run on 47 stills (report logs/ep64-twinkle-twinkle/v2/night-gate-sweep.json, 42 of 47 FAIL at its strict thresholds: sky-band luma and star count; NOT fixed by darkening, disclosed); dark-region flood fill implemented (v2/night-gate.mjs).
CAST-06 (Human-shaped (MPFB) characters in shell clothes): n/a: no new human-shaped body; Ama and Pip reuse ep 61 v3 rigs, Teo/Granny unchanged outfits; pyjama re-dress for Ama/Pip not done (they wear their ep 61 clothes, seen small).
CAST-08 (Faces for kids (user, Ep 55, 57)): Drawn cartoon faces kept; Teo and Granny faces looked at in close stills (sweep2 rows 2, 7, 8). Ama and Pip have no face animation (Lab bodies only).
CAST-09 (Costumes read as real cloth): Close stills of Granny cardigan/dress and Teo pyjamas in sweep2 look like cloth; unchanged from v1.
CAM-01 (Cameras face the faces): Lenses re-placed on Teo's east/south-east side in 14 shots after the first sweep; shot 42 lens moved out of a house. Park shots 13 and 17 still have Granny large beside Teo (disclosed).
CAM-02 (Camera obstruction is measured): n/a for measurement: check-camera-obstruction not run in this round (time limit); stills checked by eye on all 47 shots.
CAM-03 (Every shot shows every character in the scene, f): Every sung shot has Teo in frame (compiler gate direction-v2.mjs); Granny shown in most; Ama/Pip only in window shots.
SCENE-02 (White light, not orange): Near-white sources only (compiler gate); colour comes from house/lantern surfaces; night sky is blue-violet, whole-frame red/blue under 1.5; no orange cast seen in 47 stills.
SCENE-03 (Look at close stills of every object class the u): Close stills of lamps, lanterns, houses, flowers, pole, bench, quilt viewed in the sweep; houses use vertex colours only (no plaster textures) - disclosed.
SCENE-04 (Hiding is measured): n/a: no hiding or peeking scenes.
SCENE-06 (A character emerging from an opening (chimney, h): n/a: nobody emerges from an opening (Ama only stands at her door/window).
SCENE-08 (A thing the lyric names (star, moon, tree) is la): Star and moon unobstructed in the sky shots (keep-clear rule in plan); big hero star and 5-degree moon in sweep2 rows 6-8; checked by eye.
MOVE-01 (No clipping reaches a preview): NOT MET. Clipping gate on the v2 build after 6 fix rounds: FAIL 30 visible faults (9 high, 18 medium, 3 low), down from 72; remaining mainly Granny's left arm/hand vs her torso and Teo's head, Granny's left foot vs the nest bolster, bunny vs cot/plinth. Declared: 10 contacts (pole grip <=3 cm added; no declaration masks >2 cm otherwise). This is a DRAFT, not the delivered v2.
MOVE-02 (People move from the feet up): Granny walks walk_relaxed at rate 1 (0.30 m/s), Teo toddler walk at rate 1; no speed scaling; turn speed deviations from v1 remain (turns x1.5) - disclosed.
MOVE-04 (Hands): Hands: Granny pole carry and lamp raise via hand IK (palm error 0 cm); Teo count fingers still single-finger point (no 1/2/3 clips) - disclosed.
MOVE-05 (Adults are not machines): Granny has a start-to-end job (lamps at 5.2, 114.4, 160.4 s, sits, tuck-in, lantern down); breathing/idle from the Lab; no 12 fps strips watched (time limit).
FACE-01 (Zoom on every singer's face while singing (a bro): Teo's face seen large in close stills on sung lines (sweep2 rows 2, 7, 8); no zoom video review done (time limit).
FACE-02 (Lip-sync uses the voice, not only word times): Teo is the only singer; his mouth uses the vocal envelope (twinkle64v2-data.json env); v1-validation singer file updated for v2; check-lipsync not run - disclosed.
GATE-01 (All gates run on the draft before the delivered): Gates run on the build before the delivered preview: clipping, v1-validation, learnings; draft not rendered separately (time limit, one render only).
GATE-03 (Before a delivered preview run `node tools/check): NOT RUN on the v2 build (time limit; clipping gate failed first); no delivered v2 made.
MOVE-09 (The user's repeated complaints are measured on e): User's repeated complaint = Granny's purpose unclear; measured by her scripted job and lamp events in stills (three lamps lit, sit, tuck, lantern down).
MOVE-11 (After any change of cast or rig, look at frame s): Frame stills of all 47 shots after the rig/cast change viewed (sheet-sweep2.jpg); the first sweep showed Granny's T-pose arm, fixed (v1 lap-rest rows dragging the pole arm) and re-checked.
MOVE-13 (Hands are judged in close stills from the front): Hands judged in close stills for Granny's pole carry and Teo (sweep2); not every hand pose checked from the front - disclosed.
MOVE-14 (A held tool or given object drives both people's): Pole: grip 0.25 m from the bottom, tip stops 0.10 m below the lamp glass (measured by the cast builder at three lamps); hand-hold palm gap 0-0.1 cm at four tested times, falls back to no contact when shoulders are over 0.82 m apart.
MOVE-15 (Human motion (user 17 Dec 2026): Lab baseline clips used (walk_relaxed, sit_chair_down, sit_chair_idle_b, wave clips); no damping; played-vs-raw amplitude not reported this round - disclosed.
MOVE-16 (A declared touch or hold puts the palm on the su): Declared contacts C1, C2, C5, C11 via contactsV2(); palm gaps from cast builder: pole 0 cm, knob 1.4 cm; 3.5 cm and 9 cm gaps at hand-hold ramp-in (disclosed).

NEW: (1) a night film needs a dark dome with screen-space stars and practical lights; a day preset reads as day; (2) the adult's purpose must be one visible job with a goal and an end action; (3) gate dark connected masses (<28 luma, >3% frame) on every still; (4) v1 touch rows left in a copied stage fight the new hand job and cause a T-pose arm: remove them when copying a stage. Written to docs/learnings/scenes.md and story.md (this round). 
