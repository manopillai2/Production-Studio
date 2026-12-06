# Pass B (performance), "Where Is Santa?" episode 4 (Opus creative director, 6 Dec 2026)
Pass A (concept, set, shots) wins conflicts. All gates are targets for the build; none measured yet. Times from `music/timing.json`, `phrases.json`, `beats.json` (112.35 BPM, beat 0.534 s).

## Timing frame
- Intro instrumental 0-8.20. Six choruses of 4 lines. NO sung verse 5: 93.96-111.28 is a wordless bridge (phrase 95.28-106.38; run singers.py voice check; if a voice, girl hums closed-mouth `hum6`, else all mouths closed). C6 has a held 2.9 s gap between "coming" (ends 119.56) and "Santa's" (122.48): the reveal. Outro 124.28-144.16 (phrase to 127.51).
- Choruses (where / spot / ho-ho-ho / bells / look / Santa's / here ends): C1 8.20 / 11.22 / 13.04-13.76 / 13.96 / 15.00 / 16.68 / 17.66; C2 27.32 / 30.32 / 32.18-32.84 / 33.04 / 33.92 / 35.60 / 36.72; C3 46.78 / 49.28 / 51.06-51.72 / 52.00 / 53.10 / 54.52 / 55.66; C4 65.20 / 68.22 / 70.04-70.72 / 70.92 / 71.74 / 73.12 / 74.68; C5 83.94 / 87.22 / 89.12-89.76 / 89.94 / 91.00 / 92.74 / 93.96; C6 111.28 / 114.68 / 116.26-117.18 / 117.38 / 118.24 / 122.48 / 124.28.
- Verses: V1 19.32-26.30, V2 38.06-45.92, V3 56.80-65.20, V4 75.76-83.94. Silent gaps (mouths closed): 17.66-19.32, 26.30-27.32, 36.72-38.06, 45.92-46.78, 55.66-56.80, 74.68-75.76, intro, outro.

## Global limits (gates)
- Root speed (0.2 s windows, tools/checks/motion.mjs): children <= 0.50 m/s (skip burst <= 0.60 for <= 1.2 s, once per 8 s); Mommy <= 0.55; Santa <= 0.60, stride 0.3 x height, never runs; reindeer 0.35 (limit 0.40). Excitement = vertical (child hop 4-6 cm, Mommy toes 3.8 cm). Move time >= distance/speed. Foot slide <= 2 cm/step. Head turn <= 140 deg/s, look keys >= 0.8 s, head <= 70 deg off body. Path walkers start facing the path.
- Reach (arm lengths from shoulder): child 0.6-0.85, held objects never above shoulder (belly <= 0.5 m); Mommy 0.7-0.85; Santa 0.75-0.85 + spine lean <= 15 deg.
- Hands: gesture hand = the side of the target; elbows >= 16 deg, standing knees 5-10 deg; no wrist roll (forearm <= 35 deg, 75 hold/touch, 89 clap; wrist <= 34 deg); free arm 0.7 reach with beat sway; named idle poses. Run anatomy.js and check-x.js per character.
- BANNED near face: hands on cheeks, finger to lips, hand over mouth, beard stroking. Allowed with clearance: visor hand (palm 0.6 head radii above brow, 0.8 forward), cupped ear (0.3 outside), antler/bunny-ear hands (1.0-1.2 head radii from temples/crown). No finger poses in the engine (whole-arm points only). Copyable gestures face the viewer, mirrored.

## Characters
- GIRL (singer, leader): curious, wrong brave guess (bunny ears, V3), gentle (V4), joyful finder, first present. Head tilt on each question; faces the lens on "Can you spot him over there?"; visor hand. Walk 0.40, burst 0.55-0.60.
- BOY (low spotter): shy -> proud pointer -> mimics Santa's pat on his own head (V4) -> pats the reindeer himself (C5) -> hugs his present. Heel-toe rock, hands clasped. NEVER behind Mommy or the girl. Walk 0.35-0.45; 5 cm two-foot hop on each discovery.
- MOMMY (knowing ally): kneels to the children's level at each clue; knowing smile/nod at Santa's hello; hand on heart at the reveal. Mouth closed always. Beside/behind with >= 0.5 m on-screen offset from each child; never between camera and a child.
- SANTA (playful hider who wants to be found): hidden -> shows parts (hat, boots, wave, mitten) -> kind (pat) -> revealed -> generous (presents). Peek-lean (<= 20 deg, head out <= 0.25 m), sneaky tiptoe <= 0.40, belly-bounce chuckle (2 cm/beat, closed smile), wave in front beside face, kneel for pat and presents, turns <= 90 deg/s. At most 3 on-screen walks of <= 4 s, front 3/4. steadyCoat() required.
- REINDEER (hungry, shy; gives Santa away): ear flick every 3-5 s (seeded), sniff, munch, lean into pat, nod 0.05 m. Diagonal-pair walk 0.35. Antler tips >= 0.40 m from human heads, >= 3 cm from hands. During the reveal (119.56-124.28) out of frame or >= 1.5 m behind the group; may return behind Santa's shoulder for the outro.

## Singer map
Girl sings every sung word of lines 0-31 (word-timed mouths); closed in all gaps. Mommy, Boy, Santa, Reindeer: sing5:false and listen:0 in EVERY shot. Reindeer jaw moves only for munching 63.36-65.20; boy rubs tummy instead of chewing. Gate: girl's face 3/4 or better and in frame >= 75% of sung time and >= 50% of every sung line; clue close-ups <= 2.0 s then her face within the same line.

## Choruses (anchor: ho-ho-ho belly bounce, hands 0.05 m in front of belly, 2 cm per "ho"; grows C1 girl, C2 +boy, C3 +Mommy, C4 all whispered half-amplitude crouched, C5 reindeer nods, C6 Santa's own bounce is the recognised clue)
| Pass | Purpose | Gesture | Payoff on "Santa's here!" (A decides) |
|---|---|---|---|
| C1 8.20-17.66 | Ask: start the game with the viewer | Visor hand; head to screen-left on "where" 8.20, right on 10.28 (1.0 s keys); faces lens on "spot" 11.22 | Only bells heard; palms-up shrug grin at 17.12 |
| C2 27.32-36.72 | Follow: the search begins | "Sneaky feet" tiptoe on beats 27.3-31.9, hands at chest | Glimpse leading into "red hat"; kids freeze/gasp, arms back, no hands to face |
| C3 46.78-55.66 | Answer Santa's hello, hurry after | "Jingle hands" at shoulder height 52.00-52.78 (start 0.12 s early); two-hand wave on "Santa's" 54.52 | Santa slipped away; one skip burst toward clue |
| C4 65.20-74.68 | Hush: don't startle the reindeer | "Antler hands" 66.48-67.62, crouched/kneeling | Red mitten glimpse at 73.12 (sets up V4) |
| C5 83.94-93.96 | Be gentle, be brave | "Pat-pat" belly height on hos 89.12-89.76; boy pats reindeer's neck 89.94-90.84 | Almost: Santa's coat/belly seen, not his face |
| C6 111.28-124.28 | Find and celebrate | Freeze+lean on "look" 118.24; tiptoe hold 119.56-122.48; "Big V" arms up + 5-6 cm jump on 122.48; Mommy hand on heart | Belly bounce 116.26-117.18 recognised; Santa comes out during held "coming" and opens arms (below shoulder) at 122.48; girl sings "here" 123.68-124.28 facing lens with Santa visible |
Default: on "there" girl points with the target-side hand, starting 0.15-0.3 s early, reach 0.8; on "look" spine leans 10 deg toward the source.

## Verse and outro actions
- Intro 0-8.20: girl enters, looks to lens ~6.0, waves in front of face; boy beside (>= 0.6 m offset); Mommy behind/side; Santa and reindeer hidden.
- 19.32-22.60 "Footprints in the fluffy snow": boy spots first, crouches 19.32, points down 19.6; girl kneels 21.26, presses palm into snow 21.84; Mommy kneels.
- 23.44-26.30 "Which way do those footsteps go?": girl sweeps gaze along trail (<= 70 deg, 1.0 s), steps boot into a print at 25.44; boy hops print to print; Mommy open-hand points the trail; Santa hidden.
- 38.06-41.62 "Red hat, black boots, what a show": girl gasps 38.06, points on "hat" 38.52; boy low point on "boots" 39.24; both bounce and clap 40.70 and 41.00; hat and boots visible.
- 42.74-45.92 "Santa waves a big hello!": girl sings facing lens; Mommy knowing nod 44.6, hand on heart; Santa waves 3x from 43.08 to 45.6 (in front, elbow >= 16 deg, camera-side hand).
- 56.80-60.96 "Two long ears peek round the sleigh": girl WRONG GUESS bunny-ear hands on "ears" 58.16 with a giggle; boy tiptoes 60.10; reindeer ear tips rise 0.12 m over 0.6 s at 58.76, one twitch 59.4; only ears show.
- 60.96-65.20 "Santa's reindeer munching hay!": girl laughs, open-hand point 62.70; boy rubs tummy; reindeer head turns into view 62.70 with hay; >= 3 chews 63.36-64.56.
- 75.76-79.50 "See that mitten, soft and red?": girl points on "see" (75.90), soft palms-down press 78.42-79.50; mitten enters on "mitten" 77.08 along a visible side path.
- 79.50-83.94 "Santa pats a reindeer's head": Santa pat 1 contact 81.35, stroke, pat 2 at 83.70; boy pats his own head 82.5-83.6 (0.05 head radii above hair); reindeer eyes close from 81.2, leans 0.05 m into hand; Mommy hand on heart.
- Bridge 93.96-111.28: follow-the-leader beside the reindeer (leads 0.35 m/s), girl small hops ~96.6, 100.9, 105.2; Santa final hide; 108.1-111.28 all cup an ear (bells).
- Outro 124.28-144.16: girl walks <= 1.0 m to Santa 124.3-126.5, receives present 1 at 128.6 with both hands; boy present 2 at 129.5-133.0; Santa kneels ~1.0 s, lifts present 1 from sack 126.6-127.6, hands over 128.2, present 2 at 131-132; reindeer back behind Santa's shoulder after 130; 133-136 gentle gift shake at belly height; 136-141 everyone waves goodbye at own tempo; 141-144.16 hold.

## Clue gates
1 Footprints: >= 3 prints fully in frame, each >= 4% frame width, visible 19.32-22.60; print length >= 1.8 x girl's boot; boy's point within 20 deg of print line; palm on snow +-1 cm at 21.84; boot in print within 3 cm at 25.9.
2 Red hat 38.06-38.76: 100% of hat in frame, >= 6% frame height, 38.0-39.0; target-side hand.
3 Black boots 39.14-39.66: both 100% in frame, >= 4% frame height, 39.1-40.0; claps palm gap <= 4 cm at 40.70 and 41.00.
4 Long ears 58.16-60.96: both ears in frame 58.76-60.96, rest of reindeer hidden until 62.70; bunny hands >= 6 cm from head; munching jaw 6-12 deg, >= 3 chews, hay touching mouth <= 1 cm.
5 Red mitten 77.08-79.50: 100% in frame, >= 4% frame height; from its first visible frame the camera ray to its centre is unblocked and the wrist stays at torso z >= -0.05 m (in front of torso plane).
6 Pat 81.12-83.94: mitten-to-skin gap 0-15 mm at 81.35 and 83.70, overlap <= 5 mm; >= 3 cm from eyes/ears/antlers; Santa reach 0.75-0.85; hand and head in frame with a reaction face; RE-MEASURE after any Santa move.
7 Boy pats reindeer 89.94-90.84: palm-to-neck <= 15 mm, reach <= 0.85, antlers >= 0.40 m from his head.
8 Presents 126.6-135: sack in front on giving-hand side >= 0.2 m in front of torso plane, within 30 deg of facing; box 100% in frame and camera ray clear every frame from lift to receive + 1 s; hand-over <= 0.5 m height, <= 0.85 child arm; deterministic hand-over; then both child hands on box sides <= 1 cm.
9 Hiding: whenever Santa is hidden, check-hide.js finds 0 windows (50 deg head cones, 9 body points, real set as occluder); re-run last.

## V1-V6 defects designed against (gates)
Heads overlap/hiding: check-vis.js score 0 on every group frame in sung lines (singer 0 of 9 points blocked, others <= 1), no "by design" exceptions. Coat/belt wobble: steadyCoat(), belt tilt <= 3 deg, hem swing <= 2 cm over 8 close-ups from behind. Fingers through cheek: face-touch banned, hand-to-head mesh >= 1.5 cm every frame. Hands from behind: wrist torso z >= -0.05 m every 0.1 s in wave/point/pat/present/mitten. Present out of view: item 8. Non-singer mouthing: mouth-open sample of every non-singer in sung lines = 0.

## Dependencies and next actions
Glow performer with word-timed girl mouth + hum6 + singer override (Santa6 pattern); new self-touch poses (visor, antler/bunny-ear, belly bounce, soft press, head pat) via touch layer; steadyCoat copied into the new opt-in module; reindeer ear/jaw/eye/head-lean motion (check rig bones). Checks: check-vis, check-hide, v3/check-v3 (pat), check-x, anatomy, motion.mjs, check-frame (singer facing), check-actors-in-frame, check-camera-obstruction, check-all. Next: voice check on 18.83-19.47, 95.28-106.38, 124.28-127.51; run glb-inspect on the reindeer; measure cast heads and arms; merge with passes A and C.

## Learnings applied (named by the director)
movement.md: Little by Little V5 (speed, reach in arm lengths, deterministic hand-over), Bells V3 (head turns), Hands V4 (no wrist roll), Hand side and arm crossing, Project 06 round 5, Generated four-legged animals, animal rules, Tree V5 (gift shake, kneel, no finger poses), Santa V4 (held objects). faces.md: Santa V3, Bunny and Robin V2 (ear vertices). scenes.md: Santa V2/V3/V5/V6 (hiding measured, check-vis, steadyCoat, present in front), Bells V2 (singers face the lens). export.md ep 40 v4 (sing5:false, listen:0).

## ADDED BY THE BUILD SESSION: new learnings adopted (6 Dec 2026, from ep 2: `projects/ep02-little-by-little-hq/PLAN-B-C-NOTES.md`, `docs/learnings/export.md`)
- **G-HEAD (the user caught baby fingers through her cheek at 100.8 s in ep 2):** for every actor, every frame of every shot, NO hand or finger vertex inside ANY head mesh (own or another's). 0 frames allowed, measured on skinned surfaces at 30 fps. This replaces the softer "hand-to-head >= 1.5 cm" gate: both apply. It covers the bunny-ear, antler, visor and cupped-ear gestures, the boy patting his own head, Mommy's hand on heart, Santa's pat and the reindeer's antlers against every head. Fix by pose change, never by camera angle.
- **Check the whole frame at 100%:** every contact sheet and proof still is looked at on every face and hand before anything is called good. A visual gain is claimed only after that.
- **Measured rest-pose sizes (ep 2 probe, same Glow rigs; Santa not probed):** Mommy H 1.56 (shoulder 1.094, arm 0.486, head radius 0.148, head centre 1.352); Girl H 1.02 (shoulder 0.576, arm 0.253, standing reach 0.829, tiptoe 0.867, head radius 0.168, head centre 0.760); Boy H 0.94 (shoulder 0.499, arm 0.240, reach 0.740, tiptoe 0.778, head radius 0.160, head centre 0.623). Child hand-overs and reaches sit at <= 0.80 m. Convert every "arm lengths" gate above with these numbers; probe Santa and the reindeer with `probe-heights.js` before building.
