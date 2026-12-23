# Learnings: Movement, hands and animals

## Ep 62: smoothing a glTF mesh
Weld vertices by position before smoothing: glTF splits them at seams, and smoothing the halves separately opens cracks. Check every changed model close up, not only small in the film.

## 5. Body animation and gestures

- **Engine.** `MoveMaker.js` makes procedural moves (wave, clap, jump, nod, bow, spin…). `SceneEngine._body` mixes them per character with the rig's walk and run clips.
- **"Waving doesn't work / copy-paste".** We measured that the wave did work (the right hand rose above the head). The perception came from three things:
  1. tiny characters in wide shots;
  2. **identical performances** every time;
  3. the misplaced mouth.
- **Fix: per-performance variation**, seeded per character and shot so the preview and the export are identical:
  - `energy` 0.86–1.14 scales the rotations and offsets of the move;
  - tempo ±7%;
  - waves 2–4 times.

  It is implemented in `SceneEngine.js` (`params.energy`, `params.waves`, `params.seconds`) and `MoveMaker.js` (energy applied after `sampleKeys`).
- **Rule.** Anything random must come from a **deterministic seed**, never `Math.random()`, or the MP4 export will differ from the preview.

## 13. Round 3 lessons: making movement and singing feel real

- **Lip-sync = shapes, not just opening.** A mouth that only opens with loudness looks like a puppet. Real lip-sync needs:
  - **visemes**: ah, eh, ee, oh, oo, lips closed for m/b/p, teeth on the lip for f/v, pursed lips for w;
  - **syllable timing**: syllables from the lyric text, snapped to the loudness peaks of the vocals;
  - **smoothing**: the lips move slightly before the sound.

  See `syllables()`, `syllablePlan()` and `mouthShape()` in `FaceRig.js`.
- **The drawn mouth must replace the painted one.** A drawn mouth smaller than the painted smile reads as a hole in a fixed grin. While singing, cover the painted mouth with a soft skin-coloured patch and draw the full-size mouth (lips, teeth, tongue). The face finder anchors on the **bottom** of the painted mouth; the smile line sits about 0.3 mouth-widths above it.
- **Don't stop at every keyframe.** Easing each segment (smoothstep) makes the speed zero at every key, so moves look robotic. Interpolate through the keys with a spline (Catmull-Rom, tangents scaled to 0.85 to avoid overshoot) and keep zero speed only at the first and last key, where the move blends with the idle.
- **Characters need a life layer on top of every clip.** It covers breathing, looking around, and, while singing, head bobs on loud syllables, a head tilt per line and a small body sway. Apply it after the mixer as a rotation in the character's frame, compute everything from song time (deterministic), and scale it down while a big move plays.
- **Check that the motion type means what the lyric says.** `rise` = comes up into place from below (a sun). `float` = floats up and away (balloons). Claude's prompt now spells out the difference. Time the lift-off to the lyric line (delay = line start − shot start).
- **Landscape pieces must not intersect.** The river ran under the hill rings and seemed to start in the middle of a hill. When one feature crosses another, carve space for it: the hills now open a valley along the river.
- **Titles look better as styled letters than as a box**: rainbow letter fills, a white outline and a dark edge, a staggered pop-in and a gentle wave.
- **Verify motion with frame sequences** (e.g. 6 frames 0.15 s apart, cropped on the mouth), not single stills. Several crops were needed before the mouth was framed correctly.

### Round 4 lessons (deep review)

- **The three.js mixer skips bones whose animated value didn't change.** Anything you add on top of an animation (a look-at turn, breathing, head bobs) must be recorded and undone before the next `mixer.update`. Otherwise it piles up every frame whenever the clip holds still or the bone has no active track, and you get Mango's head spinning round. Test it: render the same moment 3 times; the pose must be identical.
- **`rig.map` bones belong to the analysis copy of the skeleton.** Pose the character's own bones (look them up by name in `body.obj`).
- **Units.** `motionAt` rotations are radians. A "6" meant as degrees rocked the balloons 340°.
- **Walk cycle and position must share one speed curve.** An eased path with a constant-speed walk clip gives sliding at the start and walking on the spot at the end.
- **Paint mouths into the texture, not on a floating plane.** Overlays on curved, textured faces float, cut through and light differently. Map each face triangle (3D position → mouth-plane coordinates; UV → texture pixels) and draw the mouth canvas into a copy of that texture region, then upload only that region with `renderer.copyTextureToTexture`. Meshy UVs are cut into many small pieces, so a regular grid can't be used: work per triangle.
- **Measure before fixing.** Each "it looks wrong" in this round had a different measurable cause, found by printing bone angles in the running app and rendering the same time twice.
- **Rig limits to tell the user about:** Meshy biped rigs have no finger bones (hands can't curl); quadruped rigs have a jaw bone (usable for barking later).

### Project 06 round 2 lessons (riding poses, more movement)

- **One sitting pose doesn't fit every ride.** Check where the legs go for each piece of equipment:
  - seesaw: astride (a leg each side of the plank);
  - merry-go-round: at the rim facing out, legs over the edge;
  - slide: legs straight along the chute;
  - swing: legs free.

  Verify with a camera placed right next to the rider's hips (a custom close-up in the running app), not just the shot camera.
- **Show how a child gets onto equipment:** a ladder climb before the slide (`ride.climb`). Make the shot long enough for climb + sit + slide, about 3.5 s.
- **"Only walking" means locomotion variety is missing.** Use run chases, skipping, climbing, kicking a ball, twirls, and for animals roll-overs, leaps and zoomies. A move played while the actor travels a path replaces the walk clip, so `skip` + `path` gives a skipping journey.
- **Circle runs:** pick the start angle so the run ends towards the camera. Keep the speed believable for the running animation: 0.5 lap in 2.5 s, not 0.85.
- **Camera inside the place, not outside its ring.** A wide camera standing outside a diorama's rim gets the edge pieces (lollipops, rocks) in the foreground. Use `size: full` with `distance` instead.

### Project 06 round 5 (28 Nov 2026): the user's screenshot review
The user reviewed the round 4 video and saved screenshots in `screenshots/`. Each problem, its cause, and what we learned:

| Problem the user saw | Real cause (found by testing, not guessing) | Lesson / fix | Status |
|---|---|---|---|
| Swing and seesaw legs "completely broken", "very artificial" | The automatic **limb solver** pushed legs out of the equipment by twisting them (knees jammed up, legs bunched). A render with the solver switched off (`globalThis.__noLegSolver = true`) showed natural legs. | **Don't fix a pose by searching for any angle that clears the equipment; fit the equipment to the body.** The solver is now off for rides (opt-in `ride.solve`), and the clearance check verifies the result. | Fixed and seen in close-ups |
| Legs through the swing seat | The seat (32 cm) was deeper than a small child's thigh, so the shins hung through its front edge. | Size equipment to the character: a shallow seat (19 cm), the child sitting at its back, knees at the front edge. Tuck less on the back-swing. | Fixed; small 3–4 cm grazes left to check |
| Mira's shins rubbing the seesaw | Thighs not spread enough for the plank. | Straddle wider (47°). | Small grazes left to check |
| Puppy floating above his seat / sitting off it | Two lifts stacked (the solver's "settle" plus the "sit on top" rule), and a nudge (`back: -0.1`) moved him off the seat. Bone positions understated his chubby legs. | **Seat a character from real skin points against the equipment's exact shapes**, in both directions: lift if sinking, lower if hovering, to a few mm of contact. Avoid nudges that move a rider off the seat. | Fixed and seen; seesaw nudge removal in progress |
| Puppy blurry in most shots | Background blur focused on ONE distance (Mira's), so Mango was out of focus a step nearer or farther. | **Blur needs a focus band covering every character in the action** (nearest to farthest plus their depth). Only what's beyond them blurs. | Built; render check pending |
| Thin black line above Mira's mouth | The mouth drawing had a dark outline; with the white teeth under it, the top edge read as a separate line. | Draw the teeth flush under the lip; no dark outline. | Built; check pending |
| Mouth "completely broken" in medium shots | Smoothing for small sizes (mipmaps) was off, so a mouth a few pixels wide broke up into jagged bits. It had been switched off to stop a smear in close-ups, which flattening the groove later fixed properly. | **A texture fix for close-ups must also be checked in medium and wide shots.** Mipmaps are back on. | Built; check pending |
| Ball bouncing "very artificial" | The bounce moved along \|sin\| arcs spread over the WHOLE shot, ignoring when it was kicked: a slow, weightless ball floating at chest height. | Real physics: rest until kicked, gravity arcs, each bounce about 55% as high, squash on landing, spin while travelling, roll to a stop. **Moving props need real physics; children notice floaty motion.** | Built; render check pending |
| Elbows not moving; standing legs robotic | Poses left elbows locked straight (raised arms) and knees locked while standing and gesturing. | Every pose: elbows never lock (at least 16° of bend); standing knees stay soft (~5–10°). Cheer bends the elbows. | Built; check pending |
| "Wave hello", but the hands hidden or coming from behind the ears | The close-up cropped the hands, and the wave raised the arm up and *back*, behind the head. | **A gesture the lyric names must be framed so it's visible** (a medium shot for waves). The wave hand comes up in FRONT, beside the face, with the elbow bent. | Pose built; shot change in progress |
| Kite behind the children | They faced the camera with the kite behind them; the string didn't reach a hand. | Characters face what they play with: profile or three-quarter view toward the kite, the kite in front of them, the string to the raised hand (new `holdKite` move). | In progress |
| Balloons not fully in the picture | The shot was framed on the characters; the balloon bunch was above the frame. | **The object the lyric names must be fully in frame** while it is sung about. | In progress |
| Actions not matching the words | Actions were placed by eye, not on the words. | Time actions to the words: estimate each word's time from syllables across the sung line; jumps on each "up", nods on "yes", the seesaw at the top on "up" and the bottom on "down" (an action `offset` starts a repeating ride part-way into its cycle). | In progress |

| Jump height, crouch, nod count and kite tugs ignored | The engine passed only `seconds`, `repeats` and `hand` to the moves; every other per-action setting was silently dropped. Lengths were also randomly varied ±7%, which would make a ride drift out of step with its equipment. | Pass every setting the move defines; keep exact lengths for rides (`hold`) and `exact` actions. **When a setting "does nothing", check that it reaches the code that uses it.** | Fixed |

| Kite above the frame once raised; tail bows lying on the ground | The camera framed only the characters; the kite's 9-bow tail (~2.5 m) reached the ground. | The camera now fits the kite (and balloons with `frame: true`) into the picture. Kite tail length is a setting (`tail`). Low camera, kite in front of the child. | Fixed and seen |
| Ball sinking into the ground while rolling | Props have their origin at the bottom, so spinning about it swung the ball through the floor. | Roll about the centre: compensate the position for the spin. **Check where a model's origin is before rotating it.** | Fixed and seen |
| Preview never loaded after a small edit | A scripted edit added a `//` comment in the MIDDLE of a line, commenting out the code after it. The syntax check passed, but it failed at runtime. | Put comments on their own line in scripted edits; after any engine edit, render one frame (not just `node --check`). | Fixed |

| Last 2–4 cm seat contacts after the refit | The back of the knee resting on the swing seat's front edge; Mango's tail tip and hock resting on his seat. | A GENTLE solver (only a small outward leg swing, at most ~17°, found continuously) plus equipment sized to the body. Judged at normal shot size: it reads as resting ON the seat, not through it. **Contact is fine; passing through is not. Look at it as the viewer sees it.** | Checked in the shots |
| Two Claude sessions in one repo | A Project 07 session was editing the same engine files and restarting the same server, and one commit swept in the other's unfinished work. | Check `ListAgents` before restarting the server or rebuilding the client; message the peer with which files you're editing and when an export runs. | Coordinated |

General lessons from this round:
- **Review the finished video the way the user does:** full frames at normal size, every shot, against the lyric. Close-up checks alone missed the medium-shot mouth, the blur on Mango and the hidden wave.
- **An automatic "fixer" can create worse problems than the one it fixes.** Always compare with and without it before keeping it.
- **Close unneeded apps before heavy work, and keep them closed.** Edge, Teams and Phone Link restart on their own.

### Project 07 rounds 2–4: gestures, contact and indoor staging
| What we saw | Cause (measured) | Lesson / fix | Status |
|---|---|---|---|
| Sips, sofa pats, waves and the kneeling hug never played | The engine gave all the blend weight to the first action listed; a held posture (sit, kneel, hold cup) came first. | Blend gestures BEFORE held postures. **After adding a move, render the exact frame where it should be visible.** | Fixed, seen |
| Seated legs went 28 cm through the floor during a sway | A gesture's own leg keys overrode the sitting posture. | On a base posture, the posture owns the lower body; gestures only move arms, head and spine. | Fixed, clearance |
| A seated adult's feet 8 cm into the floor | Adult leg longer than the sofa height; toes pointed down. | Angle the shins forward and set the adult's seat lift (0.09 m) separately from the child's. | Fixed, clearance |
| The cup stopped at the chest on "sip" | A fixed arm pose can't know a toddler's arm length. | A small two-bone reach toward the mouth on each sip time (`hold.sip_at`, `_reachMouth`). | Fixed, seen |
| Eyes open while "going to sleep" | Faces only blinked and sang. | `actor.sleep_from` (song time) closes the eyes and rests the mouth. | Fixed, seen |
| The camera saw over the walls and past the floor's edge | Rooms were only as deep as their layout. | Walls 4.4 m tall; floor, side walls and ceiling extend 7 m past the open front. | Fixed, seen |
| A footboard hid the child on the bed | The bed's long axis pointed at the camera. | Turn a bed side-on; the adult stands behind it, facing the camera. | Fixed, seen |
| A recap shot left the fan out of frame | A `distance` below 1 zooms past the `include` box. | Keep distance ≥ 1 on shots that must show named objects. | Fixed, seen |

## 21. Little by Little, Version 2: the family kitten (29 November 2026)
User brief: one pet in the family, reused if good enough, meaningful but never the centre of attention, believable animal behaviour; no soundtrack change; Meshy only with approval.
| What happened | Cause | Lesson / fix |
|---|---|---|
| The approved kitten had always been animated as a still model ("46 unnamed joints") | The engine matched bones by name only | Map an unnamed skeleton by **what each joint moves** (weighted vertex centres from the GLB): legs, head, ear, tail, paws. No regeneration needed (`GlowPet.js`) |
| Paws did not follow the legs | In this rig the paws hang from a separate ground joint | Re-apply each paw's rest relation to its leg bone every frame |
| Pet cut by the frame in tight shots | Floor is outside medium shots | Check every shot for a partly visible pet; open room shots downward slightly, leave it out of close and teaching shots (`solo`) |
| New version without touching the delivered one | — | Duplicate the project, make the feature opt-in (`setting.pet`), keep Version 1's files |

### Permanent animal animation rules (add to every pet)
- Diagonal-pair walk with the stance paw moving back exactly as fast as the body goes forward; calm speed (about 0.35 m/s).
- Sit (chest up, back legs folded, face kept level), curl up (legs forward, tail wrapped), sleep (eyes closed, slow breathing); blinks, an occasional ear flick, tail sway.
- It looks at what the story shows (neck limits, nothing behind), arrives before it matters, and is out of the picture at the emotional climax.
- Measure its clearance to people's feet and every piece of furniture over the whole film (`projects/ep25-27-little-by-little/check-pet.js`).

### Hands turned backwards: root cause found (29 November 2026, Little by Little V2)
| What the user saw | Real cause (measured) | Fix | Check |
|---|---|---|---|
| Wrists reversed or broken on nearly everyone, in many shots | The engine assumed every model's palms face forward in the rest pose. By anatomy (thumb position) Daddy and both toddlers were 160–177° wrong, Mommy 39°: hands turned over, fingers curled backwards | Palm normal from chirality (left: fingers × thumb; right: thumb × fingers); wrist rotation measured from a neutral thumb-up hand and limited to ±85°, vague or impossible requests fade to neutral | `check-hands.js` (error 0° on all), `check-gestures.js` pose sheet. **Run both for every new character.** |

**QA lesson:** my still-frame sheets at normal size called these hands fixed twice. Hands must be checked with a measurement against anatomy and in close-ups, not by glancing at contact sheets.
| Toddler's chin and cheeks looked shattered while singing (0:37) | Generated mesh stores separate normals per texture patch, so soft skin lights as flat triangles (worst on the girl: 46,885 vertices for 31,190 triangles). Not the mouth layer: the facets stayed with it off | Smooth normals by shared position (angle-weighted, crease 80°) before the face is built (`smoothNormals` in `Glow.js`) | `check-chin.js` close-ups |

## 22. Little by Little Version 2 rework (29 November 2026): permanent lessons
| Problem | Cause found | Fix (opt-in; Version 1 engine frozen in `client/src/engine/glow1/`) |
|---|---|---|
| Changing the engine would change the delivered Version 1 | Version 1 used the same files | Freeze the delivered engine before a rework and pick it per shot (`setting.version`); prove it with a frame comparison |
| Awkward silence (1:33) and thin passage (2:23) | Music added from a vocal-free stem that falls to −65 dB in places | Measure every added section's loudness floor; use the song's full instrumental parts (`music/extend2.py`) |
| "Daddy" lines heard as a young girl | No male voice exists in the song; lyric tags were trusted | Never let a character mouth a solo line the song does not support; confirm with a voice-embedding comparison and the user's ear (`music/voices2.py`); keep the heard singer in the picture |
| Hands "pushed out of a face" ended up in the middle of it | A vector was overwritten before it was used | Check collision fixes with the same measurement that found the problem (`check-v2.js`) |
| Clapping did not read | Palm direction and finger direction uncontrolled | Open → meet palm to palm on the word → part; wrist may bend about 40°; baby smaller and uneven |
| Switch, counting bulbs and carpet looked staged | Teaching props sized for emphasis | Household scale: small hand remote, counting bulbs barely larger than the rest, carpet under the action only |
| Claps missed or passed through | The hand solver oscillated between orientation and position | After orienting, settle the palm on its target with small arm turns; measure palm gaps at every clap word |
| Jumper still stretched on a toddler | Weight fix alone is not enough when short arms go high | Move chest weight off the arm bones, lift the collar bone, and keep children's free gestures near shoulder height |
| Children's torsos entered the tree while hanging | They leaned in after being pushed clear | Hang children's ornaments on branch tips; push bodies out of the tree by body volumes |
| Heads whipped round near held objects or on new walks | Gaze angles to very close targets; walks restarting from an unblended facing | Fade gaze for close or behind targets; start each walk from the facing actually shown |
| A requested pet moment (rubbing a leg) happened off screen | It was timed inside shots that leave the pet out | For every moment the brief asks for, name the shot that shows it and look at that frame |
| Long static branding at the end | The end card started right after the last line | `look.end_seconds` keeps the card to the last seconds (needs a server restart when first added) |
| Characters showed little emotion | Generated faces have no brow bones | A shape added to the face mesh above each eye lifts the painted brows (`addBrows`); cheeks and jaw still cannot move |
| Light string visible before the story brought it | Lights were always on the tree | Show story objects only from their cue |
| Export log showed an error although the render succeeded | `export.mjs` prints the error text of an older cancelled job | Check the jobs table and `ffprobe` the newest folder |

### Tools for every character-based project
`check-hands.js` (palm anatomy), `check-v2.js` (mesh in tree, hand in face, claps, contact, clothing stretch), `check-motion.js`, `check-faces.js` / `check-mouth.js`, `check-pet.js`, via `tools/preview/evalpreview.mjs`.

### Process lessons from this project (29 November 2026)
- Keep a numbered feedback register from the moment feedback arrives, and end with a status for every item, saying plainly which are only partly done.
- "Fixed" needs a measurement against a real rule (anatomy, collision, loudness) plus close-ups from the rendered file; normal-size contact sheets passed broken hands twice.
- Measure on the posed mesh, not only on bones, for penetration and clothing.
- Still open after Version 2: armpit stretch (worst on Daddy at 2:13), brief fast head turns, slight brushing between characters and the small table, sharp needles close up, no cloth motion, cheek or jaw shapes, bounced light or new textures.

## Hands: the regression in "Little by Little" and the rule (29 November 2026, Version 4)
| What the user saw | Measured cause | Fix |
|---|---|---|
| Wrists backward or twisted, claps not meeting, only in this rhyme | `Glow.js` set each hand's rotation from a "palm should face" wish, up to 85° from an assumed thumb-up neutral, and left half of it on the wrist: wrist roll up to 90°, the girl over limit about 85% of the time. Projects 6-24 (`Perform.js`) never rolled the hand: wrist roll under 26°, forearm under 43° | Keep the model's own bind pose carried by the arm; a gesture may only turn the forearm (35°, 75° for hold/touch, 89° for clap); wrist has no roll and bends 34° (49° in clap) |

**Rules for every new animation code:** never assume a neutral hand; measure against the bind pose. Run `tools/checks/anatomy.js` (every character, whole film) and compare with an earlier delivered episode before any delivery; also photograph claps from the front and measure palm facing (adults within 20°).

## Generated four-legged animals (Where Is Santa V3, 1 Dec 2026)
- A Meshy quadruped (preview, image-to-3D, rig; about 38 credits) beat the code-built reindeer clearly. Prompt for legs apart, mouth closed, thick antlers, no harness.
- Asset gate first: `node tools/assets/glb-inspect.mjs <rig.glb>` (texture size, named joints, mesh pieces), then close stills in the film.
- Drive the new rig through the OLD animal's pose interface (head point, hoof targets): the whole performance carries over. See `Santa3Deer.js`.
- Fit harness and bells from slices of the bind mesh and attach them to bones; never reuse the old animal's radii. Paint closed lids into a copy of the texture for blinks.

- Meshy rig bone names: three.js drops the dots (`frontUp.L` becomes `frontUpL`), so look bones up by the sanitised names printed by `glb-inspect.mjs`. Legs: two-bone IK to planted hoof targets; neck: aim the head by turning the neck bones in turn.
- Measure contact on the surface, not the wrist origin: the mitten's vertices against the animal's skinned vertices (`getVertexPosition`). Pat gap measured 4-24 mm; the plan's 5 mm was met only in part of the goodbye pat. A small per-frame nudge of the animal's head toward the hand closes the last centimetres without moving the hand.
- A character must not be routed through an animal or the sleigh: check every walk path against their positions. A short walk that adds a head turn can read as a snap: remove it if the character can simply stand.
- Fast head turns (over 140 degrees a second) also happen at hidden moves; list them with `v3/check-v3.js` and only review the ones on screen.

## Ring Your Little Bells, Version 3 (1 Dec 2026): bells, grips, free arms, turns, teaching left and right
- **Bell grip.** Keep the hand's own bind pose and aim the handle across the palm; do not blend the handle's axis toward world-up (that was what pushed handles through fists in V2). Close-ups per character (`views.js` hand views) before animating the film.
- **Heights are measured, not assumed.** `check-v3.js` samples the bell at the words "high" and "low": the high bell must clear the shoulder (V2: 5-9 cm; V3: 9-14 cm) without entering the head (an arm pose straight up put the bell inside the head: the outward component must stay large), the low bell goes below the hip line (3-4 cm is what the arm reaches; a real 15 cm needs a squat).
- **Head turns come from three places:** body turns (smooth them: average the facing over a short window, `bodyRy`, because a 180 degree turn flips direction near pi), look keys (give every look key a duration of at least 0.8 s; 0.4-0.5 s keys produced 300-450 deg/s), and cuts (ignored by the measure). A change of look target that is behind the body also snaps because the "behind" weight flips.
- **Free arm.** A hanging hand needs a bent elbow (reach 0.7 of the arm, not 0.85) and a tiny beat-linked sway; give each idle moment a named pose (heart, cupped ear, balance, open hand) rather than leaving 'down'. Walking swing stays.
- **Left and right for toddlers.** Teach it facing the viewer, mirrored: the picture's left is each child's own right. Turning the hips (feet stay planted) and moving the arm in the turned torso's frame shows the direction without a cross-body reach. Callbacks later must keep the same meaning or use a different word (high/low).
- **Two characters walking to one spot:** start the later one earlier so the lines never cross (21 cm apart in V2 became clear in V3).

## Little by Little, Version 5 (1 Dec 2026): walking speed, reach, hand-over
- **A move takes at least distance / speed** (children 0.5 m/s, adults 0.7): a 1.8 m walk scheduled in 1.4 s arrived 3 s late and the hand-over missed its words. Plan positions near each other or start earlier.
- **Reach is measured in arm lengths from the shoulder.** A child's shoulder is only 0.6 m high: a hand-over point at 0.95 m was 16 cm out of reach. Put the shared point where the shortest arm reaches (and bend the tall person down), then check palmOf against the target.
- **Deterministic hand-over**: do not read the held object's position from the last frame. Compute it from both characters' local points (toWorld) and give the hands the same local points; the prop then follows by a ramp.
- Tiptoe = feet raised 3.8 cm with 0.6 rad toe pitch while the body rises the same amount (heel lift measured 3.9 cm). Tree leaning: rotate the whole tree about its base and let the trunk-hold target follow the lean.
- Tap on a held bell: the palm target must stop short of the bell by the finger length (about 0.025 m for the girl, 0 for the boy) or the fingertip lands 5-9 cm past it. Measure the fingertip (deepest index bone), not the palm.
- Palm-facing of claps measured with my own formula (angle between one palm normal and the other negated) was 33-42 degrees at the nearest-palm moment, above the plan's 20/25; the older check-v2 only measures the gap (2-4 cm, passes). A clean facing measure still needs one agreed definition.

## Christmas Tree, Version 5 (1 Dec 2026): real body sizes, kneeling, poses as targets, the kitten layer
- **`H` (holder scale x model height) is not the character's height.** Leo: H 0.98 but head centre 0.47 m standing / 0.40 kneeling; Mira: H 1.55, head centre 0.84 H standing / 0.44 H kneeling. Camera fits and `touch.self` shares written as "0.86 of H" put the target above the head. In v5/direction.mjs poses are written in head radii or adult metres (`pz`) and converted per character and posture; camera fit heights are mapped the same way. Measure the head first (probe script in the preview), then write the shot.
- **A gesture on a kneeling character needs `base: 'kneel'`** or the character stands up for the gesture (present, point, clap, yay). The direction script adds it automatically.
- **Poses through the existing touch layer** (hand to a place on the body, or to another character's bone): shh, cupped ear, hand on heart, shrug, chugging arms (a target wobbling in opposite phase), whisker trace, hand on the other's back. No new bone code. Palm orientation is not controlled, so "palms up" and "palms facing" are not claimed.
- **One finger** was not built: the hand has finger bones but no finger poses exist in the engine; a raised hand stands in and the claim is dropped.
- **Harder shake** is a third value in the shake window `[from, to, k]` (Perform.js carry and Xmas5 gift5 agree); start the window 0.12 s before the word so the peak is on the word.
- **Kitten layer** (`Tree5Pet.js`, actor `kitten5`): the approved kitten's joints (joint_09 body, 33 head, 34 neck, 38 ear, 22-25 tail, legs 17/20/28/31 with separate paw joints) are reset to the rig's rest each frame and posed: sit or curl, look at a target, tail flick, ear twitch, head lift, yawn, purr, sleep, and a head that leans toward a hand. Paws must follow their leg joint by matrix, or they stay behind.
- **Path walkers** turn to face their path at the start of a shot: give them the heading as `rot` or the first frames show a 400 degrees/s turn.

## Bunny and Robin, Version 2 (2 Dec 2026): lift ride, ribbon on hands, robin path
- The basket is an equipment item with `seats.a`; the bunny rides it with `ride:{equip, seat:'a'}` and `sitRelax` held; the basket height is keyed over shot time. The rope pull uses the existing `touch` layer with a target (`p`) and a vertical wobble in opposite phase for the two fists.
- The ribbon is a strip between two points that Oak6Perform places every frame on the actors' hand bones (`ribbon.A/.B` = {actor, hand}), so the ends follow the hands and the hand-over is computed, not read from a pose.
- Robin: rest spots with `fly:true` keys (0.3 m arcs, wings), taps and chirps as time lists, a perch on a body bone (`perch:[{actor, bone, off}]`) set after the actors are posed.

## Little by Little, Version 6 (2 Dec 2026)
- The pull cord replaces the remote: the fist target is a function of time (bead drops 8.5 cm and returns), so the hand and the bead cannot disagree and no object position has to be read back from the last frame.

## Hand side and arm crossing (ep 39 rework, 2 Dec 2026)
- Root cause of "left hand reaching the right side": `point` and `present` take `hand:` as "the side the object is on", and the direction hard-coded right/left per shot. Use a helper `HF(actorPos, yaw, target)` (left = (cos yaw, -sin yaw) . (target - pos) > 0) so the hand on the target's side is used; measured by the formula on every point/present (6 of 7 were on the wrong side in v1).
- Sway/lean: a torso lean gain of 1.0 tilts the hat visibly (about 14 degrees); for toddler imitation use 0.7 on the standing cast, keep 1.15 only for a seated rider, and stand the two singers apart (x -1.0 / +1.15) so the tree is between them and not hidden.

## Little by Little V6, Ring Your Little Bells V6, Santa V4 (3 Dec 2026): hands that read as an X, accessories, held objects
- **"Crossed like an X" is judged on the picture, not on the skeleton.** The body-frame crossing check missed what the user saw. `projects/ep25-27-little-by-little/v6/check-x.js` projects every character's two arms to the screen (shoulder to hand, shoulder to midpoint) for every shot every 0.2 s and flags a proper intersection; it is too sensitive on side views (arms at rest overlap), so confirm each flag on a frame. Fixes that worked: a steadying hand on the trunk with the other hand relaxed (two arms reaching forward at different heights cross on screen from the front); `spreadHand` targets chosen by the side the target is on relative to the person (Mommy's left hand had been sent to her right side: swap, then check from her own frame).
- **Hats, scarves and any accessory that follows a bone are placed AFTER the final head/neck pose of the frame**, not after the arms. Bells3 placed the boy's beanie before the head look was applied: up to 0.83 head radii and 59 degrees of error (check: `projects/ep34-ring-your-little-bells/v3/check-dress.js`, now 0 / 0). Any new dressed character gets this check.
- **A held object needs contact, not hovering.** The star stood on an open palm (0.085 above the hand). The star's peg now sits in the closed hand (star centre 0.16 above the palm, curl 0.62). Carrying a baby: both hands at the baby's sides (`baby: sideL/sideR`) for the whole carry, not one hand under and one at the side.
- **Turn the audience toward what they watch before the carry starts**: the girl had been left facing the other way (body yaw -1.6) while Daddy carried the baby to the tree; give her a yaw move toward the tree before the action (the look target alone leaves the body turned away).
- **Replace an awkward hand-over with a prop the child can use alone**: Daddy crouching to give the remote looked artificial in any framing. A small floor switch beside the tree, the girl kneels and presses it, reads clearly and needs one body, one hand, one target.

## Where Is Santa? V7 performance round (ep 42, Santa9.js, 6 Dec 2026)
- REACH IS MEASURED PER GESTURE: kids' arms are 0.25 m shoulder-to-palm (girl, shoulder y 0.57), Mommy 0.50, Santa 0.48. A target farther than that is silently stretched ("hand from nowhere"). Probe `projects/ep33-where-is-santa/v7/perf/measure.js` compares each contact gesture's target with the real palm (gap in cm) over its contact window; fix by moving the BODY (step up to the glass, kneel, lean 0.2-0.4 rad via `lean9`), not the target. Glass trace: the girl walks 0.2 m along the glass and uses the hand on the trail's side; hand = side the target is on.
- Moves are eased (smoothstep): peak speed is 1.5x the average and the first/last 20% barely move, so two walkers on one door line need ~0.4 s more spacing than a linear estimate (kid-kid 0.27 m in the first plan timing, 0.6+ after delaying). Measure pair distances over the window, never estimate.
- A plan mark that sits inside a keep-out circle (Santa 3.6 m from the plaza tree, switch post at 3.1 m) needs a forward lean to reach the prop; lean is applied after the legs, on the spine only.
- Moving a character a plan says "stays" can be required by an interaction: Santa's gift hand-over reaches 0.48 m, so the boy cannot wait 1.1 m away; he waits, then steps in (check the gift hand gaps after any mark change).
- Mommy's look at the lens: use the exact head angles for that window (the stage's 8% undershoot + wobble gave 3-5 deg); measured 0.6 deg, head yaw <= 17 deg.
- 6 Dec 2026 (ep42 V7): easing makes peak speed ~1.5x average, so pair gaps at doors must be measured, not planned; shot-48 mark moved to (12.2,-0.8) to clear shop collider H6; Santa9 hide measured: invisible to camera/kids from 45.8 s.
- 6 Dec 2026 (ep42 V7 round 2): (1) A gesture contact gap must be measured after the blend finished (hand key time + its duration), else the ramp-in looks like a 22 cm miss. (2) Door queues: two walkers 0.6 m apart on a smoothstep path pass at 0.45 m; stagger by waiting marks, not by speed. (3) Hedge ring r 2.95 + half width 0.18 + body radius 0.2 means marks need >= 3.4 m from the trunk; a route "behind Santa" hits it, so send kids round the FRONT (check sack >= 0.45 m). (4) A stage with no `line(t)` cannot run check-lipsync; Santa9Stage.line(t) now exists but the mouth is a decal shape (shape.open), and the gate script must read it (v7/perf/lip.js).

## Ep 5 v5 (7 Dec 2026): user feedback on gliding, doors, hands
- A full-body action (wave, point, cheer) overrides the walk clip: the character glides. Start actions after arrival; to wave while walking use an arm-only touch {self}.
- A straight path clips a door jamb: walk through the door centre with motion.via; one behind the other.
- A hand target on the other side of the body sends the arm through the torso (ep 5, 43 s): use the hand on the target side; guard9 (Oak9.js) keeps hands outside trunk and head; gate: tools/checks/check-hand-body.js (0 samples over 1 cm).
- Getting into a basket or seat is a jump (actor.hop9: crouch, arc, tucked legs, landing squash), never a walk.
- Walkers keep their travel heading at the end (backs to the work): set actor.endYaw9.
- motion.end is ignored by the engine; the walk length follows distance and pace.

## Ep 43 v2 (7 Dec 2026)
- Shared poses on several children read as robots: give each child its own move schedule.
- Raised hands stretch knit tops: cap children hands near shoulder height (judged by eye, not measured).
- A giver sliding a box across a table steps to stand square to it and shifts the hips with it; gate palm-to-box gap (reach must stay under arm length).
- New joy or gift moves: run check-hand-head.js BEFORE the delivered preview (in v2 it ran after and found 5 hand-in-head events).

## Ep 43 final (7 Dec 2026): hands snapped into heads
- `target.copy(c).add(target.clone().sub(c).setLength(n))` is WRONG: target is overwritten before the argument is read, so the offset is zero and the hand goes to the head centre. Compute the offset first. The same line is still in Bells.js to Bells5.js (left unchanged: delivered videos); never copy it into a new engine.
- A lifted gift lid moves up and away from the face, never toward the child.

## Ep 5 final (7 Dec 2026): measured movement faults and fixes
- Short walks that go away from the work and turn back snapped heads at 1200-1500 deg/s (motion.mjs). Do not walk a character a few steps for blocking: stand them on the new mark across the cut. actor.turn9 slows turns.
- A gaze target behind a walking character flips the head: start the gaze after arrival.
- Small walkers slid 25-32 cm with the shared pace 1.1*scale: actor.pace9 (boy 0.52, girl 0.75, mother 0.85) cut it to about 13-19 cm. Not zero; keep such walkers far from the lens.
- check-hand-world.js (hands in other characters or solid meshes) found arms in the fir, trunk and railing that check-hand-body could not see. Held things (ribbon, cord handle) show as hits: read the list, do not gate on zero.

## Ep 43 final v2 (7 Dec 2026): "the shopkeeper looks very robotic and artificial" (Bells6Toy2.js, opt-in camera.bells6.toy2)
- ROBOTIC IS MEASURABLE: v1 hands jumped up to 9.1 m/s (poses switched on if-windows with no blend) and the head flipped at 1225 deg/s (gaze target switched by `t < x ? a : b`). v2: 3.8 m/s and 255 deg/s. Gate on a new adult performance: step 30 fps, record palm speed and head angular speed; a gaze or pose chosen by a time condition must be blended.
- One keyed hand track per hand with minimum-jerk easing, a curved path, one hand leading by 0.07 s; never separate if-windows that each overwrite o.r/o.l. A key placed after the next key silently cancels it (right hand 52 cm off the box): measure palm-to-prop after every timing change.
- Giving to a child over a low bench: bow from the hips (spine ~0.9 rad total, hips down ~0.2 m, one foot back), eyes up to the child, LIFT the box in a small arc and set it down, then an open palm and a nod. The v1 deep squat with both arms shoving read as a machine.
- Wave: hand above shoulder (0.5 arm lengths up, 0.6 out) swinging with elbow pole out; at 0.2 up it read as a pointing hand. Arrive first, then wave.
- Judge the acting with a close camera on the performer before judging it in the shot. A camera that sees the giver's back makes any hand-over look stiff: show giver and receivers in three-quarter side view.
- A character who waves goodbye must be wholly in frame (v1: cut by the picture edge); re-mark across the cut.

## Ep 39 v7: a living kitten and a stroke that lands (7 Dec 2026)
- User: "the cat is robotic". Posture plus breathing is not enough. Opt-in `kitten5.alive9` (Tree5Pet.js): head tilts and turns that move then HOLD (uneven periods 1.7 / 2.3 / 2.9 s), weight shift, kneading paws while purring, travelling tail wave, ear flicks, head rub into the hand; `actor.alive` adds blinks. `kitten5.t0` = shot start keeps idle motion running across cuts. Judged on frame strips, not by the user yet.
- A touch with `short: 0.7` stops the hand 0.7 of a hand length before its target: use about 0.05 for a stroke, and place the child within arm's reach.

## Gaze and turns on built characters (ep 45, 8 Dec 2026)
- Blend a gaze change as an angle from the head, not as a straight line between two points (the line can pass through the head and flip it).
- Fade the look-at out when the target is behind, or nearly overhead or touching (horizontal distance under about 0.5 m): the yaw there is not steady and pops.
- Cap turner speed (105 deg/s average) in the helper itself, so no schedule entry can ask for a snap.
- Keep snow and other particles out of about 2.6 m in front of the lens (sprites there read as big white blobs).

## Horse on uneven snow (ep 46, 8 Dec 2026)
- Pitching an animal from two ground samples jumps when a sample crosses a sharp bank edge (neck moved 0.22 m in one frame): average the ground over the body length. Blend, never switch, between road-following and flight. The 30 fps jump check (relative to the vehicle) found both.

## Natural walking and climbing (ep 45 v2, 8 Dec 2026)
- User: "make the walking more natural" and "characters are like jumping, not getting over". Plan footfalls from distance walked; the standing foot stays where it landed. Put prints at (step index + 0.4) step lengths so the standing foot is under the hips; without the offset a walk looks like lunges.
- Gate stance-foot slip on every build (`projects/ep45-up-on-the-housetop/checks/gates2.js`). It found Santa and Mia skating at a median 1.09 and 0.67 m/s because an optional foot hook (a stamp, a swing over a rim) replaced the footfalls. Extra foot moves are added on top of the walk, never instead of it. After the fix: median 0.000.
- Climb in stages with a hand or seat on something: step up, sit on the rim, swing the legs over, lower away. A single arc over the obstacle reads as a jump.
- Heading: turn time grows with the angle (110 deg/s), walks that run on from each other keep one heading across the join, steps under 0.45 m do not turn the body, and a re-mark hidden by a cut happens exactly at the cut with an instant heading.
- Gaze: compose every earlier gaze change in order, so a new target that arrives before the last blend finished cannot snap the head.

## Boarding by footfalls, short-legged cast (ep 45 v4)
- Root arcs read as flying (user, Jingle Bells and here). Author the climb as a list of footfalls [start, end, foot, place]; each foot stays until its turn and the root follows the average of the feet.
- Design the vehicle for the legs: three 13 cm steps, an opening in the side wall and two hand rails; no rim to cross.
- Hand keys written for long-legged people must be remapped by hip, shoulder and arm length, and pushed outside the belly and the big head.
- Walk step = hip height x 0.76-0.86. A longer step drops the hips until the coat hides the boots (Santa at a path corner). Measured slip median 0.000 m/s.
- Contact props after a recast: re-measure (the carrot stopped 30 cm short of the reindeer; moved the reindeer, 8 cm).

## Walking and climbing aboard (ep 44 v4, user feedback 8 Dec 2026)
- User: the walk "is not normal" and people getting in "are like flying". Causes: gait cycle .50 m at 1.35 m/s (5 steps/s); boarding was a position lerp with a sine arc.
- Rule: boarding is always a staged climb on real geometry: doorway in the side, two treads, handrail; each foot planted on a tread or swinging between two; hips follow the standing foot; sit down last. One side-on shot per climb with feet in frame.
- Walk: cycle about .65 x height (child 1.32 m: .86 m), heel-to-toe pitch, arms opposite at the same rate, body height from the ground UNDER the walk (snow banks), eased to the step height over the last metre (else a one-frame 40 cm drop). Measured: standing knee 16 deg average, median foot slip 0.
- Robotic dancing: add arcs to hand paths, blend a lagged copy of the pose (.09/.18 s), and let hips, chest, head and wrists follow at different delays.

## A fall and a tipping vehicle (ep 44 v5, user feedback 8 Dec 2026)
- User: the fall "is more robotic"; those still aboard must feel it. Cause: an eased line from seat to snow with a sine lift; the others were glued to the sleigh.
- Rule: a tip has a warning (lurch, false recovery) before it goes over; a fall is gravity from the seat (v0 from the airtime), arms and legs react, a hand lands first, the body sinks, bounces, rocks back. Everyone else slides, grabs a real rail, leans against the tip and shows it on their face; give them their own shot.
- Place the body by its hips with the SAME rotation it is drawn with, or it jumps 20-40 cm on leaving a tilted seat (measured 8.1 m/s, then 5.1).
- Cameras: look down into the landing (a low lens hid it behind the snow bank); drop reins when the hands let go.

## Planted hooves and a present for everyone (ep 45 v5)
- Natural team walk: gait driven by distance walked, four beats, each hoof held in the world while planted, small body bob, roll and neck nod. Hoof slip median 0.01 m/s.
- Gift sharing: giver kneels by an open sack, one receiver at a time steps to the same spot, the box follows the owner's hands, the others hold theirs facing the camera. Turn the giver about 35 deg toward the lens (60 deg showed the side and back of the head).
- Moving the finale to the yard needs every route re-checked for people walking through each other (body gate), and end headings that keep faces to the camera.

## Hands backwards / palm flips (ep 52 v2)
- Cause (measured, 21 events on v1): two-bone IK uses shortest-arc rotations, so the forearm/hand roll is whatever the arc leaves; when the target crosses the body the palm snaps 100-170 degrees in 0.1 s. Wrists never bend, so it reads as "hands moving backwards".
- Fix: after every arm IK call `palmLevel(A, side, m, want)` (`client/src/engine/Nick7Hands.js`): project the current and the wanted palm normal perpendicular to the forearm axis and twist the hand about the forearm. Default wanted palm = inward and slightly down/forward in the character frame. Gate: palm turn per 0.1 s inside one shot < 60 degrees; hand-behind-body and reversed-elbow checks in `check-clearance.mjs`.

## Ep 52 v4 walking and emotions
- Chibi legs: cadence-capped strides (per child steps/s), walk stance 62%, run stance 32% with a flight phase, feet planted for the whole stance; crouch depth <= 0.5 x hip height (0.3 x body height exceeded the legs and reversed knees 100-150 deg); a leg pole with an up component flips the knee when the foot is behind the hip; a seat/lie state that never resets after waking causes squat runs.
- Whisper that is not robotic: cup hand beside the mouth, lean the whole upper body, tip-toe in bursts, glance left/right, giggle into the hand, mouth shapes ~55% and jaw 75% of speech.
- Gift discovery: each child a different emotion track (gasp, glee, squeal, shy, pride) with brows/eyes/jaw and own timing; keep the route spacing >= 0.45 m (self-test grid-search departure times before the gate).

## Ep 52 v5 walking, pace, lip sync (user feedback on v4, 10 Dec 2026)
- A walk's PHASE relations matter more than amplitude: left arm forward when the left leg is back (arm swing = -cos for the left side), pelvis yaw -cos(phase) and roll +sin(phase), bob peaks at mid-stance (|sin|). The old person() walk had all three 90 deg off: every character "walked strangely".
- `ramp()` in Hill45Rig is already smootherstep: ease(ramp()) double-eases (turns of 150 deg in 0.5 s, a "gentle" descent at 1.5 m/s). Use clamp() plus one explicit curve.
- Heading: the stock Journey turned the body in 0.5-1.3 s (up to 1000 deg/s) and started walks facing 165 deg away from the path. One planner must rate-limit heading (~90 deg/s), hold the walk start until the body faces the path (<= 0.9 s), pre-turn, and expose forced-heading windows (bench, stool, bed). The 'SKATE' gait (toes out, crouch) used outside skating looked like a strange walk.
- Pace for toddlers: nothing the viewer must follow moves > 0.6 m/s (walk) / 1.0 m/s (hands); entry/sit-down 2.5-3 s each; measure hips AND hands, horizontal and vertical separately.
- A "frozen doll" idle (blink only) reads as a frozen frame to viewers; keep a relaxed alive pose (breathing, head tilts toward the speaker, nods, hand on belly/elbow on arm roll, chuckles) and direct the story (here: Santa pretends to nap and peeks) so the child understands why he sits.
- Lip sync: scaling the whisper mouth to 55% made it look like no lip sync; keep >= 85% of the sung amplitude plus rounded 'oo' visemes; give every child their own wish lines at 85% and nobody moves their mouth in silence; measure jaw-vs-envelope correlation per line.
- Pets: pin the cat to the lap/forearm/bed with a support probe (lowest vertex within 5 mm of a support) and make jumps arcs; a teleport to a lap pose floats.
- Staging: put all children in a readable arc from the CAMERA's side (a row seen end-on hides one child: Nelly was exactly behind Susy at 1:12).

## Ep 52 v6 walking, bed, morning
- A step-length cap tied to leg length forces a high cadence at speed ("frantic patter" on a toddler): set cadence directly (speed / 3 steps per s) for slow gaits; split a walk at a doorway with a short pause instead of re-timing speed.
- Natural getting into bed: walk to the side, crouch, hoist onto the edge with hands on the mattress, sit and kick, swing legs up one after the other, lie back, wriggle to the pillow dent, both hands pull the blanket edge to the chin, tuck, sigh, eyes close; the blanket is one smooth cloth fed by the real hand positions (no flung sweep, no pop).
- Arc visibility is a camera-bearing problem: space neighbours >= 4 deg from every planned camera; skate loops pass in front of the group.

## Ep 52 v7 slow walking for babies (user: legs too fast)
- Measure route length / time window BEFORE slowing: a rule like <=0.45 m/s needs 25-30 s for the bedtime and morning routes. Only VISIBLE segments must be slow; walk parts behind walls (corridor, bedrooms) can run ~0.9 m/s with a normal gait, and a hard cut may teleport characters when nobody is visible at the old spot (needs a `jump` walk, a heading snap and no one on screen).
- Hearth-to-door at 0.5 m/s is 15 s: redesign the ending with two cuts (hall, then porch) instead of stretching it.
- Chibi legs (0.16-0.24 m) force 2-3 steps/s at any walking speed; a longer stride makes the hips drop 4-8 cm per step: choose cadence over bounce. Slow walkers in one lane overlap: separate lanes or leave 2.4 s apart; a toddler may have to go last.
- Count ankle contacts with ankle horizontal speed, not ankle height (heel/toe pitch moves a planted ankle 2 cm).
- Slowing Santa's gift run needs the whole schedule: the pet-gift trip alone (7.7 m) is longer than the gift cycles leave; wide hard-coded times (flags, hand keys, gaze keys, camera cuts) must follow the new walk times.

## Ep 52 final polish (4K handover)
- Pelvis that follows the legs' reach frame by frame inherits every foot-target discontinuity (3-6 cm hip pops, "jumping/pushing"): make the hip drop a smoothed upper envelope of the need (hold the max over +-F of a step, then box-average over the same width), keep any foot-height term continuous across toe-off, round route corners with quadratic curves (side-slip 0.4-1 m/s -> 0.02-0.25), and finish root-override lerps (sit to stand) before the journey's walk start. Judge by head vertical speed (0.66-0.84 -> 0.05-0.14 m/s).
- A gift carried to the floor cannot be placed in front of the belly: arm reach ~0.5 m vs torso radius 0.26 m: hold at the near face with palms close, crouch <= 0.2 (hips = crouch x height), start arm retreat keys before the body walks off, hand keys in world-down + lateral (not body-frame) when the torso leans, release from the live palm (IK target is the wrist).
- A walker hiding a seated character is judged by ANGULAR overlap from the real shot camera, not 3D distance; fix by re-routing, not by camera. Left-edge/top cuts (Santa, star) are almost always a look point 0.3-0.5 m off.

## Ep 54 v3: recurring user complaints about bodies (11 Dec 2026)
Hands must have five fingers (cast built with v2 hands); no limb inside floor, sofa, bed, table or stool (3-D joint check); walking is slow, straight and faces where it goes (max 0.6 m/s with a toddler, turn limit 95 deg/s: still not met in ep 54 v3, peak 0.70 m/s and 145 deg/s; treat as open); sits are staged (stool, lift, turn, sit); a held cup is gripped by both hands; singers move on the words and on the beat. Detail: scenes.md "Ep 54 v3".

## Ep 56 Joy to the World: turning, carrying, followers (12 Dec 2026)
- A turn-rate limit alone made characters walk backwards or sideways (measured 99-167 deg between travel and facing): the walk started before the turn was done. Generate the turn key BEFORE each walk (angle / 85 deg/s), turn back afterwards, and gate on travel-vs-facing <= 75 deg while moving.
- An item picked up or laid down snapped the hand at 3-4 m/s because "carry" switched on and off in one frame. Ramp carry in and reach out over ~0.9 s at both ends; gate hand speed.
- Followers on one path overlap at the start and at the end: stagger starts by 1.5 s or more and check each route past anyone already standing at their mark.
- `check-all.mjs` prints "nothing to report" for a one-stage toy film (shots have no actors[]): that is not a pass. Write stage gates that read the posed rigs (walk, turn, hands, heads, hidden heads): `projects/ep56-joy-to-the-world/check.mjs`.
- Copying an older cast builder silently brought back mitten hands (the MOVE-09 complaint). Take `build_cartoon.py` + `v2lib.py` from the newest film, set `v2hands`, and check a close crop; on big-head toddlers also `handScale` 1.4 and `handOut` 0.3 or the sleeve swallows the hand (`projects/ep56-joy-to-the-world/chars/`).

## Ep 55 v3: natural movement (user: "Correct all the movements of characters.. walking, turning, dancing, every movements...")

- **What looked wrong in v2 although every number passed.** Footfalls came from a fixed formula: at wide steps the hips dropped into a lunge; a standing turn spun the whole body on planted feet; hips bobbed high at double support (inverted); arms straight; a kneel slid both feet; "dance" was a spine wobble; all three kings gestured in the same frame.
- **Fix (`client/src/engine/Kings3Gait.js`, `Kings3Move.js`, opt-in `setting.kings1Move: 'natural'`).** Footsteps are simulated once from the route at 60 Hz (planted or swinging, landing where the body will be mid-stance); hips, arm swing and lean are derived from the feet; head leads chest leads feet in a turn; gestures offset about 0.1 s per person with a small overshoot; step-touch on the beat.
- **Measure what the eye sees.** Walk speed, turn rate and foot slip all passed in v2. A side-view skeleton plot of 13 frames (`stage-check.mjs sticks`, no GPU) showed the lunge at once. `stage-check.mjs planted` gives planted-foot travel (now 0.00 m/s).
- **Looking straight up.** Near the zenith the look yaw is unstable (head snapped 3000 deg/s): suppress yaw when the target is overhead, AFTER the target-behind suppression.
- **Camels** pace (both legs of one side nearly together) and need a phase offset each, or a caravan steps as one.

## Ep 56 v3 (user: "correct all the movements of characters: walking, turning, dancing, every movement", 12 Dec 2026)
v2 swapped short-legged cartoon people (leg 0.17-0.30 m) for natural ones (0.36-0.75 m) and kept the walker. Every speed gate passed; the film still lunged, barely danced and made claw hands. It had only been checked on stills.
- Walk: step was speed/1.3 up to 0.8 of hips height: crouched lunges. Now speed/2.3, at most 0.6 of the leg, hips raised to 0.997 of leg length. Planted-foot travel: median 0.000, 95th 0.003 m/s.
- Arms: a straight lerp of the hand target passed through the chest. Now an arc about the shoulder, elbow pole by pose, wrist straightened, palm turned, fingers opened round the true palm normal.
- Turns: feet rotated with the body. Now alternate step-turns, head and chest leading. Kneel: back foot steps first, then the body lowers; lengths from thigh and shin.
- Dance: 3 cm of sway could not be seen. Knee bounce 14% of leg, sway 8.5% of height, step-touch, joined hands swinging. Gestures offset up to 0.2 s per person.
- Pup: belly vertices bound to leg bones sagged when trotting; leg weights limited to the leg columns at load.
- Frame strips: a follow camera, 8-12 frames per clip, one sheet per movement. Code `client/src/engine/Joy3.js`. A lighter alternative for feet: `Kings3Gait.js` (Ep 55 v3).
- The earlier lesson "never change cast and movement in one version" (Ep 50 v5) was known and the walk sheet was skipped.

## Ep 56 v4: less robotic (user: "it still feels like robotic", 12 Dec 2026)
- v3 had correct steps and arcs but: the same A-shaped arm hang on everyone, frozen held poses, mirrored two-hand gestures, one dance for five children, heads turning on still shoulders, one face.
- Fix (`client/src/engine/Joy4.js`): changing resting habits (clasp, behind, wrist, skirt, pockets), weight on one leg then the other, chest takes 45% of the look yaw, damped-spring gesture ramps with 17% elbow bend mid-way, second hand 0.09 s late with small offsets and drift, shoulder rises with the arm, five dance styles.
- Forearm twist over 1.9 rad pinches the wrist to a spike: clamp it and give the forearm 72%.
- Raised hands still read claw-like: changing the open-curl from -0.55 to -0.2 made little visible difference, so the cause is elsewhere (likely the mesh rest curl; not yet measured). Checks on the v4 build: peak hand speed 1.63-1.96 m/s (guide 1.6).

## Ep 57 v2: hands, props and the dance (user feedback on v1, 14 Dec 2026)
- Broom floated: the prop was aimed at the palms and nothing drove the hands. Fix: grip points on the prop, hands placed on them (grip 0.4 cm).
- Hand-overs failed because contact points were further than the arm (up to 2.26 arm lengths). Set distances from arm length; still 1.16 worst in v2 draft (limit 0.98).
- "Very joyful dance": the first v2 pass (41 distinct moves) still read as standing still at 640x360. What worked: wide staggered group, hands overhead, jumps, spins, side slides, closer moving camera. Cost: hand speed to 3.9 m/s and turns to 280 deg/s, above the 1.6 m/s and 95 deg/s guides for walking and gestures.
- Faces: preset expressions on a per-line timeline plus per-character strength read far better than one constant smile; lip correlation rose from 0.47-0.54 to 0.52-0.57.

## Human motion quality (user, 17 Dec 2026, after ep 58 "natural" upgrade looked like a puppet)
Full text: `projects/ep61-away-in-a-manger-v2/HUMAN-MOTION-RULES.md` (10 points). Ep 58's upgrade passed every numeric check (no foot slide, locked elbows or clipping) yet the user saw no change: safety layers (limits, clearance padding, smoothing) had damped the capture and we judged by numbers and stills. Start from the Motion Lab, lively clips, no damping, 12 fps strips watched and written up, readable cameras, Lab test first, per-frame geometry defects, before/after of the same moment on reworks, honest open limits.

## Motion Lab findings (user feedback, 16-17 Dec 2026; rules in `docs/animation/MOTION-RULES.md`)
- Why the "natural" ep 58 upgrade looked unchanged: ep 59's slowdown was noise and clamps, not reduced amplitude. Its walk was jagged (elbow pinned on its clamp with spikes), head and pelvis bounce were cut to about a third, and its source clip was weak (`walk_slow`, 14 deg arm swing). The Lab plays `walk_brisk` on every bone: torso twist 19.8 deg = 1.00 of the raw clip, arm swing 39.9 vs 40 deg, head bob 3.2 cm, pelvis bounce 3.1 cm. The user: "the motion is very good".
- Capture quirks to check on every clip, not only total swing: the CMU brisk walk bends the elbow only 11-31 deg (a real brisk walk 20-70, more on the forward swing) and swings the arms unevenly (left 52-105 deg, right 54-64). Add a phase-coupled elbow layer and balance the two arms; measure min/max per arm.
- CMU marks a foot flat late, so landing feet skated: lock the foot where the heel is really down; lift a foot skimming the floor fast by 1 cm (foot-slide criticals 294 to 23). Smooth the pelvis hitch at a clip's loop point (1.4 cm every 2.5 s). Ease the head between look targets.
- Real motion exposes clipping the damping had hidden: with the swing intact, hands pass inside the robe/cloak (Joseph 80-111 of 120 frames, up to 4.3 cm; Mary 43 frames). Fix by swinging the upper arm out only when a hand would enter the body (swing amplitude untouched), measured per frame against the body and robe surfaces (`projects/human-motion-lab/handscan.mjs`), never by clamping the swing.
- Object holds: a prop that follows the midpoint of the hands at the body's heading hangs beside a hand. Centre it between the palms, palms on opposite sides facing in, fingers curled, hands settle on the resting object 0.4 s before the lift and leave 0.4 s after the release; check palm-to-surface (max 0.4 cm), fingertips inside the object, drift per frame (`gripcheck.mjs`).
- Limits still open: robes hide the legs so a run reads as a shuffle from the front; run clips are short loops; no hug clip; the baby is a rigid prop; eye-look morphs move the iris about 3.5 mm (a v4 eye rig would be needed); no step-climb clip.

## Ep 60 relaxed-tempo review (17 Dec 2026): tune by motion class, never stack multipliers

Draft-6 (one global pass) was liked; draft-8 (a second pass on top) was rejected as "excessive motion suppression". The cause was compounding: 0.75 gesture x 0.5 idle x a heavy gaussian x rests multiplied to 0.35-0.37 in idle and walk stretches, and the "frequency" proxy still did not fall.

- **Tune per class, once.** `client/src/engine/human/MotionTuning.js` (shared, opt-in, never imported by default) has one multiplier each for idle, walk, dance, gesture, choreo (spin/jump/crouch/sit/rise, untouched) and contact (hand-in-hand, clap, kneel-hold, offer, shelter: untouched). Starting values from the user: gestures 70-80 %, idle 50-65 %. Ep 60 measured effective values: idle 0.54-0.64, walk 0.88-0.94, dance 0.83-0.93, gesture 0.72-0.77.
- **Report the EFFECTIVE multiplier, measured** (`projects/ep60-.../tune-measure.mjs`: played / raw, per class), never the configured one. Amplitude (RMS angle from the 1 s local mean), angular speed and cycle frequency (zero-crossings) are three separate numbers.
- **Do not chase a frequency target with smoothing.** A wider gaussian lowers amplitude and raises the high-frequency share, so a speed-based "frequency" proxy goes UP. Lower cycle frequency at the clip level instead (slower idle clip rate, fewer repeated gesture cycles) and keep meaningful movement.
- **Calm is not still.** Rests are shallow (the pose relaxes 30 % toward its local mean); breathing (chest pitch 0.9 deg, 0.27 Hz), blinking, gaze and a slow pelvis weight shift keep running through them.
- **Contact poses are excluded from amplitude cuts** (weight 1): a smaller arm swing moved Bea's hand off Nico's back and opened new 5 cm faults in draft-7.
- **A foot-contact claim needs a measurement**, not "legs unchanged": hip bounce and lean changes feed the foot lock.
- A perch binding needs clearance along the animated head's forward axis while arriving and leaving; shifting the bind window only moves the collision to another timestamp.

## Ep 61 v2 (17 Dec 2026)

Workstream BABY: Mary carrying and laying the baby (0:21-0:32) and the living baby (`client/src/engine/Manger61Baby.js`). Measured with `projects/ep61-away-in-a-manger-v2/v2/baby-measure.mjs` (node, no render); log in `v2/LOG-BABY.md`.

- **Carrying a baby: aim the palms at his real underside, not at a guessed point.** v1 grips were set 2-3 cm below the swaddle, so the bottom palm hovered 3.4 cm under him for the whole carry while the other hand's fingers were 2-3 cm inside him. Read the underside of the prop's shape (`undersideY(x)`: lowest inside point) and put the palm 4 mm below it, fingers nearly flat (curl 0.12) and across him. Measured: palms 0.35 / 1.1 cm, deepest finger 0.84 cm.
- **One hand under the neck and base of the head, one under the bottom.** A "cradle forearm" aimed at the head left the forearm 11 cm off it. Hand under the neck at body x -0.18, hand under the hips at +0.10. Keep the head above the hips through the whole carry and lay (v1: 15 cm, dropping to 7 cm too early; v2: 15-17 cm until the body is down, then the head is lowered last, over 0.6 s).
- **The lay path is fixed in the world, not carried by her body.** When her knees bend, a baby tied to her hold dips below the hay before he is over it. Cache the hold at the start of the lay and move him on a time path: over the rim, bottom down first, head 40 % with it, then the rest. Her palms follow him.
- **Lowering = legs, not waist.** v1 laid him with a 26 deg waist curl, knees 36 / 7 deg, pelvis 1.3 cm down. Added over the captured pose (never damped): pelvis down 4 cm and back 2.5 cm, a 12 deg hip hinge, an 8 deg spine lean, legs re-solved to the locked ankles, knees out 6 cm (without it her robe thighs met, 2.4 cm in the gate replica). Measured at placement: knees 63 / 54 deg, pelvis 5.3 cm down, trunk 29.5 deg, hips 3.3 cm over the feet.
- **Hands leave after he is down.** v1 lifted the hands 7-17 cm off while he was still settling 1.7 cm. v2: he rests 2 cm up on her palms and settles as they slide 16 cm out toward her, dipping 1 cm into the hay at mid-slide (a real contact: declare it).
- **Hay under a laid prop must be carved, and measured face-by-face.** The hay was never tested against the baby (set vs set is not in the clipping gate): 1689 hay points inside him, 7.35 cm deep, 391 through his upper half. `nestHay()` at stage creation lowers whole straw strands near him (axis sampled, 13 mm margin, shape kept) and pushes the lump's vertices down; the lump's ~6 cm triangles still cut him at the collar (0.9 cm) until faces were sampled too. Now 0 points inside him in 64 poses over the film.
- **A stroke or tuck target must lie on the surface, and the hand must arrive over an arc.** v1 stroke/tuck palms were 4.9-10.8 cm off the linen at full weight; she stood upright out of reach. v2: palm targets on the swaddle (with its breathing), she bends to him (the same leg/hinge layer), fingers along his surface tangent (fingers aimed below it went 4-5 cm in), the left tuck hand along his legs (fingers down his side put the little finger 3.5-5.4 cm in). A weight-blended IK swing went 3.8 cm through him on the way in; the palm now travels at full IK weight from the captured hand over a 15 cm arc (as the rim touch). Measured: 0.27-0.97 cm palm gap, deepest finger 1.45 cm.
- **A rigid baby reads as a doll; motion has to be in the surface.** v1 breathing was a uniform scale (0.98 mm, 18/min). v2: chest-weighted vertex displacement of the swaddle (34 / min, +-3 and +-2 slow wander, skewed inhale, occasional sighs), 1.66 mm half-amplitude; slow eyelid flutters to 30-44 % while asleep (5 in a minute), sucking, a slow head roll, a foot kick bump, a hand that peeks out later. The clipping gate caches set geometry, so mm breathing is invisible to it: measure it yourself.

## Ep 61 v2 pass (17 Dec 2026)
Validation stream: lessons from the user's v1 feedback (items 1, 2, 6, 8), measured by the new V1 validation (`tools/checks/v1-validation/`, README there) on the v1 stage code (v2-start backup; report `logs/v1-validation/episode-61/baseline-v1-start/`). Each line: lesson -> fix.
- **Speed-scaling a capture is not a child's walk.** v1 played the adult `walk_happy` at x1.31 (Ama) and x1.41 (Pip) and Teo's toddler-styled clip at x1.35 (4.3 steps/s = 257/min, toddler band 2.2-3.4) at 0:53-1:40; user: "do not merely reduce animation speed", "adults and toddlers distinctly different". -> Fix: an age-right capture or a stride retargeted to the leg, play rate within 10 % of 1; `movement.mjs` speed-scaled-capture, age-of-capture, cadence-for-age.
- **Steps must fit the leg** (Froude: step = 1.15 x leg x Fr^0.3). v1: Ama and Pip 1.62-1.66x the prediction (0:56-1:24), Joseph 1.64x (1:30-1:36); routes squeezed the captured stride by 31-53 % (Pip 2:32, 2:38; Ama 2:40, 2:47). These rigs have short cartoon legs (hips at ~35 % of height), so the prediction uses the rig's own leg. -> Fix: route length = captured distance (k 0.9-1.1); more steps, not stretched or squeezed ones.
- **A planted foot must stay put: measure the drift from the plant point, not the summed motion** (summing sub-mm jitter over a 60 s stance reads as metres). v1: Teo 124 of 144 left-foot stances drifted over 1 cm (worst 17 cm), Pip 70 of 106; small characters lift the ankle 4-5 cm while the toe stays down and skids. -> Fix: lock heel and toe, lift the toe in a step in place; gate: drift <= 1 cm per stance (critical >= 5 cm).
- **A flat foot that turns 10-130 deg on the floor is a spin, not a pivot** (v1: 109 high, 59 medium, all five humans in idles and turns in place). -> Fix: step the turn (lift, place) or pivot on the ball with the heel raised; gate: flat planted yaw <= 10 deg.
- **Crouch = hips down AND knees bent together** (user: Joseph 1:23-1:26). -> Fix: a hip drop over 20 % of the leg needs >= 50 deg knee flexion, >= 0.4 s descent, hip height and knee angle correlated >= 0.7 (`crouch-*`).
- **Lockstep reads as robotic** (v1: 10 runs where two walkers' foot strikes fell within 2 frames for 6+ strikes). -> Fix: offset walk phase and cadence per person (+-5-10 %), different idle clips per person.
- **Animals: v1's sitting dog had a front paw 3.5 cm over the floor (0:00-0:57, 1:20-2:30, 3:54-3:58) and head speeds up to 1347 deg/s; the kitten's head was turned 135 deg from its body for most of the film.** -> Fix: ground each paw by its own bone every frame, cap head speed (dog 250 deg/s), keep head-to-body turns within the species range (cat 100 deg); `animals.mjs`. v1 breathing: no measurable dog breathing (0:00-0:58, 1:19-end; v1 set no breath rates for the dog), kitten 20, lamb 29, cow 16 per minute (cow range 26-50); the v2 working copy keys species rates (dog 24, cow 25).
- **Validation is data-first.** Every check above runs on the draft in plain node (Manger61 adapter, about 1.5 min for 4:49): `node tools/checks/v1-validation.mjs <ep>`. It is mandatory from ep 62, and a delivered preview needs a current report. It does not replace the 12 fps strip review.

## Ep 61 v2 (17 Dec 2026)
Workstream LOCOMOTION (user item 1): gaits, foot planting, crouch, idles. Code in `client/src/engine/Manger61Gait.js` and the `v2-locomotion` parts of `Manger61Lab.js`. Measured with `projects/ep61-away-in-a-manger-v2/v2/gait61.mjs`; log in `v2/LOG-locomotion.md`. Nothing below has been watched yet; the figures are skeleton measurements.
- **Retarget a child's walk with cadence and stride per leg length, not with a play rate.** Set cadence from age norms (3 y about 150-180 steps/min, 5 y about 145-160, 7 y about 135-150) and stride in L (Teo 1.38, Pip 1.52, Ama 1.60). Scale each ankle's fore-aft offset from its hip by strideK, and lay the root at the same scale. Teo went from 255 steps/min at 0.9 L (a scurry) to 165 steps/min at 1.4 L. Without a child capture the clip is still played faster in time; say so, do not call it solved.
- **Geometric versus dynamic similarity is a choice, so make it explicitly.** At the rig's miniature scale (Teo's leg 0.17-0.21 m), a Froude rule at real gravity predicts 4+ steps/s. That is exactly the scurry the user rejected. We treat the world as a scaled-down real world with unscaled film time: cadence and stride/L as for a real child.
- **A foot-floor fix must not fold the knee.** v1's soleFloor lifted the whole foot whenever a toe tip (taken along the foot, so pointing down in swing) was low: swing knees 95-122° against a raw 70°. Take the tip along the toe bone, lift the leg only for a toe joint below the floor, and bend the toes for a low tip.
- **Lock a pivoting foot at the ball, not the ankle.** If the foot turns more than 12° in one stance, lock the toe joint and let the heel swing round. Split long stances (stop, turn, idle) wherever the lock point drifts 3 cm, with a 5-frame re-plant. Locking the mean ankle of a long stance asks for an unreachable target at its ends (0.307 m against a 0.219 m leg), which gave 5-12 cm slides.
- **Hold any "feet apart" push constant within a stance.** A push that turns with the heading drags a planted foot through every turn (12.5 cm on Joseph).
- **Add weight transfer toward a share of hip width, adaptively.** A fixed multiplier gave 8-10 cm of pelvis sway. Set the added amount from the captured lateral travel (measured relative to the root, over stride windows) up to 0.22-0.34 × hip width, and feed it to the springs so the chest and head lag it.
- **Measure counter-rotation as a correlation of chest yaw against pelvis yaw.** v1's children were +0.5 to +0.8 (in phase, puppet-like). A toddler's trunk is legitimately en bloc (about +0.4).
- **A crouch needs a squat capture, held at the bottom, not a slowed bend.** CMU 22_14 alternating squats: down ×0.85, hold ×0.03, up ×0.85. Pelvis drop 0.18 → 0.37 L, knee 82 → 124°, trunk pitch 45 → 29°. Hands on the thighs pushed the forearms 10-13.5 cm through a cloak hanging in front of the thighs: check costume clearance before adding a body-contact pose.
- **Desynchronise idles at three levels:** rate per person, random start offset, alternate clips on long fills, plus a breathing period per person with an irregular phase. In-phase share went from 0.61 and 0.42 to at most 0.10. A new idle clip changes head positions: re-check close pairs (Pip's alternate idle put his head within 8 cm of Ama's bow).
- **Turn order is head, trunk, then feet** (Hollands, Patla & Vickers 2002; Akram 2010): a 0.2-0.3 s head lead and a 0.1 s chest lead.
- **An absolute floor-contact threshold is wrong for small characters.** A 2 cm contact band is 7-9 % of a child rig's leg, so natural toe clearance (about 1 cm) counts as a planted, sliding foot. Scale contact and swing thresholds with leg length, and measure slide at the lock point.

## Ep 61 v2 (17 Dec 2026): animals (stream ANIMALS; measured with `projects/ep61-away-in-a-manger-v2/v2/animals/animals-check.mjs`)
- **Plant every weight-bearing paw by IK on the real support, every frame, and keep it level.** Posed fold angles hovered a sitting dog's paws 1-3.5 cm and put a lying dog's folded legs 7-9 cm into the ground. Front elbows bend back, hind stifles forward (v1 bent all four "forward").
- **Anchor stance paws in the world, not in the body frame.** Give the path a gait coordinate (metres walked + ~0.12 m per radian turned) and put each stance paw where the body was at touchdown. A body-frame foot slides whenever the body turns: v1 slid 11-16 cm on every turn and posture change.
- **Rate-limit animal headings.** Path headings that jump to the next segment's direction snapped the dog and the lamb 30-60 deg in one frame at the start of each walk.
- **Never switch a look off with a boolean (`if (!sniff)`, `hd < 0.5`), and never cut a pose with `t < x ? pose : 0`.** Both snap the head: 960 deg/s (dog, 150.4 s), 620 deg/s (dog stands up, 56.6 s), 409 deg/s (lamb's dip handed back to its look, 193.6 s). Blend weights, and blend look targets as DIRECTIONS from the head, not as positions (a near and a far target lerped through the head swings it).
- **Never write `sin(t * f(t))` for a rate that changes.** The tail wag "sin(t*(2+wag*8))" chirped to 30-50 Hz whenever the wag changed. Cross-fade fixed-frequency oscillators, and integrate breath rates (phase = integral of the rate).
- **Breathing must be drawn where it shows: the ribcage, at the species rate.** Lateral Chest scale with the children counter-scaled (no joint moves), plus a small chest lift. v1's chest pitch gave 0.5 mm, and the Kings1 beasts bobbed the whole body 10 mm at a fixed 16/min (cow) / 29/min (lamb). Merck resting ranges: dog 10-35, cat 20-30, cow 26-50, sheep 16-34 per min.
- **Clockwork idles read as robotic:** the beasts' ears flicked every 4.05 s and the cow's tail swished every 6.5 s exactly. Use seeded irregular schedules (gaps uniform in [a, b]) per ear and per animal.
- **A support is not always `ground()`.** The lamb stood 5.2 cm inside its nest's straw pad and the kitten lay 4.4 cm in its hay or floated 3 cm above it. Give each animal its real floor (nest pad, hay bed), and checks must use the same floor.
- **Check that a pet fits its bed.** The curled kitten (45 cm) was wider than the basket's inside (39.8 cm): forepaws 3.5 cm in the wicker. A tighter forepaw tuck fixed it.

## Ep 61 v2 (17 Dec 2026): look layer and the chest (stream FACE-GAZE)
- **The chest share of a look keeps neighbours apart.** Removing the chest turn whenever another body was within 1.3 m let Joseph's captured chest sway carry his right hand into Mary's forearm 43 times (gate replica). Keep the chest share and switch it off only under a hand-placing touch (heart, rim, tuck, stroke), not under a point.
- **Body snaps in the capture show up as head snaps.** Examples: Teo's hips turn 57 deg in 2 frames at the turn event at 3:13.6, and Ama's bow ends with a 66-deg snap upright at 1:49.8. A look layer holding a target at part weight cannot hide them. Fix them at the source (locomotion), not with head damping.
- **Never let an idle fill shorter than its blend sit between two actions.** act → 0.13 s idle → turn breaks the blend chain (the turn blends only from the idle): a one-frame snap of 57° hips and 22° lean (Teo 3:13.5). Hold the act's last pose up to the next event instead. Likewise, never cut a bow (`dur` shorter than the clip) at its deepest point: play the whole clip faster.
- **Start a random idle offset at a calm moment of the clip** (hips near the clip's mean yaw). A start mid-swing blends in as a 250°/s hip sweep.
- **Body layers and the gaze layer must not both lead the head.** A 12° chest-and-head turn lead crossed a gaze threshold and flicked Ama's head 27° in 2 frames. Leave the head to the gaze layer (eyes, then head), and keep the body lead small (about 6° of chest).

## Ep 61 draft-11 (17 Dec 2026)
- **Hands on animals and held toys: put the palm ON the surface, measured.** The palm anchor (Manger58Hands.rigHands) already sits on the palm skin; adding a "hand radius" of room on top left Teo's palms 3.7-7 cm off his toy lamb and read as floating. Offset by an absolute 1 cm (skin just pressing soft wool), and for a stroke snap the path onto the animal's posed mesh with a ray (Manger61Hands.surfaceSnap) so it survives a mesh swap. Probe palm-to-surface every frame (v2/measure/pets-probe.mjs) and also the arm skin inside the object, since closer palms bring forearms and fingers into the wool.
- **Measure the played arm against the raw capture before blaming the clip (v2b-joseph).** Joseph's arms were held about 36 deg out from the body in every frame of his walks AND his idles, while the raw retargeted capture holds them 4-7 deg out. The splay comes entirely from the sleeve clearance against his cloak: the cloak is 26-34 cm from his body axis at hand height, his shoulder joint 12 cm, his sleeve radius 9 cm, so a hanging sleeve needs about 30-36 deg of abduction to stay out of it. Lowering the clearance cap only moved the problem into the gate: a 10 deg cap per pass gave 24 deg and sleeves 7-9 cm in the cloak (141 frames). When a costume forces the splay, the fix belongs in the asset or the cloth (a narrower cloak at hand height, sleeves under the cloak, or cloth that the arm pushes), not in the arm.
- **Check that both arms swing.** `walk_brisk` (CMU 81_04) swings the left arm 49-58 deg peak to peak but the right only 23-25: on screen one arm looks held. `walk_happy` (CMU 142_08) swings 59 / 53, both opposite the legs (correlation with the opposite leg 0.87 / 0.90). Measure each arm on its own, not the larger of the two.
- **A new walk clip changes the trunk layers' result.** With `walk_happy` the same chest counter-rotation gain (0.7) fell from -0.37 to -0.07 correlation, because that capture's chest turns with the pelvis. It needed a gain of 1.5 to reach -0.48 / -0.39. Re-measure every added layer after a clip swap.

## Ep 60, rounds 11-29 (17 Dec 2026): what the user asked for and what worked
- **Hook in the first 30 s:** the user wants the motion the babies love (kids holding hands and rotating) from the first second, not mid-song. Ep 60 now opens with the ring turning two full turns 0.3-18.3 s.
- **Props need a source and a sink:** roses must come from somewhere (a basket at the ring centre, taken at "down we go", tossed back later), never appear or vanish. Roses must stay away from heads and only be held when hands are free.
- **Seated adults:** feet on the floor, seat low enough (hip y about seat + thigh), hands folded on the thighs; legs in front, not down through the seat.
- **Floor-sitting kids:** spread the legs apart so they read long from the front.
- **Dogs:** planted-foot diagonal trot, spine counter-rotation, tail with lag, sniffing head. Measured paw slide 74% -> 1% of frames. Not yet judged in motion by eye.
- **Resting arms:** a bent elbow (130-160 deg), not straight; seated adults rest hands on the thighs.
- **Motion Lab dropped for this film (user, 17 Dec 2026):** do not use the Lab clips or tuning on ep 60; it runs on the original Rose60Stage motion.
- **Close-ups:** fov x0.72 on selected kid shots keeps all faces in frame; keep the rest of the frame covered for scenery (shops, rainbow).

## Ep 64 v1 (Twinkle Twinkle, 18 Dec 2026)
- **Plan walks at the real toddler clip speed (~0.32 m/s at rate 1) and size the route to the window**, never raise cadence to 1.45x to hit a time (v1-validation 'speed-scaled-capture'; MOVE-02). Shorten routes / start earlier instead. Check with `node check.mjs` that every walk arrives by its `by`.
- **Event times are not move times:** the Lab adds a ~1.2 s lead-in before a walk event; compare against the check table windows, then still the shot that frames the walker.
- **Clipping rounds must be followed by a stills sweep of every shot**: five rounds removed 70 faults but also made Granny stand, moved a walk out of frame and turned the sleeping bunny into a stick. Never accept 'gate PASS' without looking.
- **Declared contacts mask real clips**: cap at 2 cm; a deeper clip is a geometry/pose fix. Garment/arm-mesh seams of the Granny GLB (<= 2.5 cm, 6-17 px) are declared as sleeve overlaps and disclosed.
- **The bunny's lying height comes from the stage `support()` function, not `ctx.ground`** (posePet reads `S.support`).
- **v1-validation page adapter has no singers/vocal data**: every sung mouth is flagged 'mouthing'; the film's only singer needs `meta.singers` in the adapter (tool follow-up, not an engine fault).
- **Timing is the user's to approve:** lyric line timing stays unapproved until the user says so.

## Ep 62 draft 5 (18 Dec 2026): the walk the user liked, and the runners
- User compared two moments of Nico's walk in draft 4: 3:14 ("awkward") and 3:15 ("walks best"). Cause (measured with Farm62Stage in node: `lab.B.nico.segs`): 193.97-195.77 s was the captured start_walk_b clip, from 195.77 s the walk_happy cruise cycle. Rule: ALL people (also MacDonald and the toddler) use the cruise clip walk_happy only, no start / stop clips: `spec.startStop = false`, `spec.walkOnly = true` (Farm62Lab.compile ignores a per-walk clip). Side effect: walks are shorter, people arrive earlier, so re-check spacing (check.mjs) after the change.
- Foal canter (4 independent leg phases, hoofs 0.3 m up, forelegs thrown high) read as a mess in a close still. Fix: canter and pronk are mapped to a trot (diagonal pairs FL+RR / FR+RL, stance 0.5, lift as the Jingle Bells horse in Jingle5.js poseHorse: duty 0.48-0.62, small body bob). Always look at a close still from the side (`tools/preview/stills-cam-tmp.mjs` with CAM) before keeping a new gait.

## Ep 63 draft-3 feedback (18 Dec 2026): sitting adult, kid beside the animal, hat grip, sheep gait
- User: Granny "bending for no reason", kid movement "awkward, is he dancing?", kid sings about the sheep but never looks at it, sheep walk and jump awkward, hat held wrongly. Cause of the "bending": a captured sit or stand idle carries its own forward trunk lean (about 11 deg for the toddler, 12-30 deg for seated Granny). Measure hips-to-neck lean from vertical per frame (median, p90, max) and cancel it in the Spine/Spine1/Spine2 chain only (head turned 60% of the correction to keep the gaze); legs and feet untouched so nothing slides. Ep 63 result: Teo median 11.7 -> 1.0 deg, Granny 11.6 -> 2.6 deg. Keep real bends (Ama 43 deg crouch stays).
- An adult's job in a scene is ONE clear action with hands only (knit at chest height, small nod); no torso flourishes. The user cannot tell what a fussy action means ("is he dancing?"): every kid move must have a visible intent (walk beside the animal, point at it, clap, wave); remove arm-open ta-da, knee bobs, small hops and wiggles that serve no lyric.
- When a lyric is about a creature, the singer moves WITH it and looks at it: follow route behind/beside the animal, gaze targets on the creature for the whole line, camera follows both (shot lens moves with the route: re-dump positions63.json, retune lenses). The Lab turn clips delay a walk by about 3 s: drop a turn event placed just before a walk. A run clip captured at 3 m/s cannot be played under the 0.6 m/s walk cap: use the brisk toddler walk, say so, and let the animal run ahead.
- Tap or touch a target with the hand on the SAME side as the target (a right-hand tap on a peg at his left put the forearm 6.6 cm into his own torso at 1:05).
- Hat grip: held by the BRIM (fingers outside, thumb on the rim), crown and pom out in front of the fist, never by the pom ("plunger"); the receiver of a hand-over takes the opposite side of the rim; rest scale equals in-hand scale (no size jump); pose searched against head and torso capsules with dome and rim points (>= 6 cm).
- Four-legged hop (sheep, lamb): crouch (knees bend as the body drops), push off with nose up, feet drawn in under the body (hind legs tuck more) at the apex, nose down on landing, bounce. Feet pinned at their extended anchors in the air read as a pogo stick and tear the skin. Walk and trot: body bob each diagonal pair, body roll toward the stance pair, chest counter-twist, head bob. Test a gait through a standalone 12 fps strip page with 25 cm ground ticks before any full build (10 minutes, found three faults a code read missed).

## Ep 64 draft-3 feedback (18 Dec 2026): keep adults simple, hands really touch
- **Companion adults only walk, stop, look (head only), sit, nod.** Keyed arm flourishes (lamp raises, elbow "hang", gold lift), chest pitch while walking and ankle/elbow bends read as artificial. Measure chest pitch RAW clip vs PLAYED per frame; if played leans more than raw find the layer that adds it (IK, gaze, robe, lean). Never damp the capture.
- **Held hands touch.** Parallel routes at a spacing from measured shoulders and reach (e.g. 0.57 m for a 1.45 m adult and 0.9 m toddler), matched speeds within 5%, hold point at the adult's natural hanging hand height, palm gap <= 1.5 cm on EVERY hold frame, release 0.6 s before turns and stops (a hold released during a turn swings the IK target through the body: clipping at ep 64 shot 24). Routes never cross while holding (crossing = forearm in the child's head, shot 23). A fade-out of the hold with distance reads as "almost holding".
- **Final seated shots are simple:** sit, rest a hand on the pet, nod. Toddler floor-sit facing the sky or lean on a bolster; no complicated moves.
- **The singer is the whole film:** full-strength mouth from the vocal envelope, and he looks at what he sings about.
- Ep 63 draft-5 (user: 'the grandma movement is still there'): a seated knitter whose hands sit low and far forward (0.2 x height forward, 0.15 x height above the hips, elbows out) reaches and bows her head even with the trunk lean cancelled. Put the hands at the lower chest (0.15 forward, 0.25 up, tucked elbows), keep look-downs under 2 s, and check the FIRST shots of the film at 3, 9 and 30 s, because the user watches from the start.
- Ep 63 final round (18-19 Dec 2026): a toddler RUN. Teo's Lab leg unit is ~0.21 m, so `run_jog` at its own speed gives only ~0.65 m/s; rate 1.2 with stride 1.5 gives ~1.1 m/s (route scale k ~1.4); start the run from a spot that already faces the heading (no turn clip: the Lab turn costs ~3 s), blend 0.55 (0.3 slid the first stance 12 cm), and let the animal run ahead on a matching loop. Measured: foot drift max 4.6 cm (verse 1), 9.4 cm at the verse-3 stop (open: needs a run_stop or longer ease-out). Route the runner clear of other walkers (Teo at x 1.2 crossed Nico at x 1.4 -> head-head 15 cm; moving the line to x 0.3 cleared it). Release a hand-hold BEFORE the partner turns away (Nico's forearm swung into his torso 8.8 cm at 108.7-110.4).
- Fix-round discipline: an agent that cannot fix a high in one try should revert and say so; moving a character to dodge one overlap created Berry/flower overlaps (ep 63). Fix at the cause or declare a real intended contact (hat pulled over curls) instead of shuffling marks.

## Ep 63 v2 (19 Dec 2026)
- Held object (Teddy): place it from the holder's BODY frame (Spine2, chest, pushed clear of the clothes) and aim the palms at it by IK. Placing it from the captured palms and then aiming the palms at it is circular: the hands hang in idle and the object floats beside them (Teddy hung at the hip, 9 cm off the hands). To judge a hold use a camera 0.9-1.3 m from the holder's Spine2; shot cameras are too wide.
- A short locomotion segment blended straight from idle moves the root while the idle's planted feet are still locked: give runs the start and stop clips (ss flag in the Lab walk event). Start a chase a beat before the leader's leap so the follower is not idle.
- Garments weighted to the thigh bones swing out behind the pelvis in a bend: keep the rear panel on the Hips and make the back narrower than the front (outfit63.py thigh_w_back). A sheep skin-blend offset/exponent alone does not remove a shoulder smear: needs per-vertex front-leg weight cleanup (still open).


## Ep 62 v3 horse and spacing (user, 19 Dec 2026)
User, twice: use the Jingle Bells horse and its walk. Foals Ginger and Pebble are now Horse62 (client/src/engine/Farm62Horse.js): the Jingle5 bramble.glb rig, sleigh tack hidden, Jingle poseHorse leg cycle (phase from distance / 1.7 native m, duty 0.62 walk to 0.48 trot, diagonal pairs at the trot, lift 0.13 + 0.12 * trot), scaled 1.15 / 1.5. Never swap in a different horse mesh.
Clipping causes: MacDonald walked down x = -3 through the cows feeding at the first station (start moved to (-1.6, 3.1), no walk past the cows); Patch slept at (3.05, 4.9), inside the kennel wall (now (3.15, 4.6) at the door).

## Ep 63 v3 (19 Dec 2026)
- Hat give: check the giver's arm length against the receiver's head first (a 1 m gap makes a flying hat whatever the path). Drive the hat from the PALMS (brim sides as palm targets) and after IK seat it at the midpoint of the actual palms; hands stay on the brim until it rests on the head, then slide off sideways.
- Freeze a seated idle with a single held captured frame (rate 0): Spine2 moves <= 5 mm. Never hide a prop at weight 0 (needles, knitted piece): keep it and blend its position between lap and hands; hiding is the pop the user sees.
- Chest-vs-hips twist: measure Spine2 yaw minus Hips yaw per frame before judging by eye (mocap turns and walk starts reached 60-130 deg). A soft cap of 12 deg shared over Spine/Spine1/Spine2 with the head keeping its look (up to 75 deg off the chest) is cheaper than re-timing turn clips; skip spot-turn clips for changes under 45 deg and let the walk arc at <= 60 deg/s.


## Ep 62 v4 animals (user, 19 Dec 2026)
User: the Jingle Bells horse walks and looks right (perfect walk, shiny coat); build the farm animals the same way. Done: projects/ep62-old-macdonald-farm/chars/build_farm62.py (cow, calf, pig, dot, ewe, puff, cloud), build_foal62.py (Ginger, Pebble: the ep 44 v5 horse without tack, own coat), build_dog62.py (Biscuit, Patch: the ep 44 v5 puppy, own coat), exported to storage/media/episode-62-cast/j/. Pose: client/src/engine/Farm62Animal.js (Animal62): Jingle Quad rig, leg cycle from distance / (1.9 x leg length), diagonal pairs at the trot, lying / sitting / rolling / grazing postures, jaw bone for moo, bleat and chew. Native heights scale each model to the plan H. Cue "hop" in animalCues62 is a gait factor (1), not metres: it lifted every animal 1 m until it was ignored for non-dogs.
Patch slept inside the kennel wall and clipped the picket on his way out; he now lies at the door and leaves through the 0.7 m gap of the garden fence (x 2.4, z 3.6-4.3).

## Ep 63 v4 sheep, the Jingle way (user, 19 Dec 2026)
- User pointed at the ep 62 feedback: animals must be built like the Jingle Bells horse (own geometry, Quad rig, distance-driven leg cycle, shiny coat). Ep 63 Berry, the white ewes and the lamb now use storage/media/episode-63-cast/j/{berry,ewe,lamb}.glb (chars/build_sheep63_j.py) and client/src/engine/Sheep63Animal.js (copy of the Farm62Animal ideas; old Beast63 kept behind ?sheepOld=1). Hops are separate timed events blended over the walk: crouch, hind push-off, tuck, front feet land first; raise the foot targets with the body in flight or the IK stretches to the ground.
- Rebuilding a model on a new rig must be compared with the previous delivered look in a stage render before wiring: the first rig build lost the fluffy cute look (pig snout, flat clumps, red-brown wool) and needed a second model pass. Verify the colour in the stage light, not in Blender.

## Ep 64 v5: elders hold hands (user, 19 Dec 2026)
- Couple walk: the partner's route is the lead's route moved ~0.56 m sideways, same start time, speeds matched (rate ~0.94 for the taller one); palm gap <=1.5 cm on held frames.
- Release the held hands 0.6 s before any turn over 30 deg and re-take them 0.5 s after; seated, one hand rests on the seat and the other lies over it (no crossing).
- Reactions of non-singers: head/eye turns and nods only, closed smiles.

## Ep 64 v5 feedback: couples (user, 19 Dec 2026)
- Walking partners need ROOM: ~0.85-0.95 m apart centre to centre, the child >=0.9 m from each adult, so no shoulder merges or overlaps.
- Do not hold hands all the time: walk free with natural arm swing, hold in chosen windows, release before turns and at stops.
- A hand-hold must look human: relaxed elbows slightly bent, hands at hip height, fingers lightly round each other; stop the frame and look at it before delivering.
- Supporting characters must not look away from the action: default look is at the child or along the walk, never behind.


## Ep 62 v5 (user, 19 Dec 2026)
Sheep looked like they moved without moving their legs and the puppy legs ran fast while it moved slowly. Cause: stride and lift were set per leg length, and pigs / dogs have very short chains (0.13 / 0.19 m); a 2 m/s puppy made 4.9 cycles per second. Fix: stride x leg length raised (ewe 2.7, pig 3.0, dog 3.2), lift about 0.3; race arcs shortened. Watch a gait at 12 fps before delivery.

## Ep 63 v5 (19 Dec 2026)
- Seat height comes from the rig's measured knee-to-floor height, not human furniture: cartoon adults have very short legs (Granny knee ~0.27 m; cushion top 0.22). An unreachable sit IK target silently leaves the feet floating and the thighs through the cushion: read hip/knee/ankle world positions and look from a low camera ~2 m away.
- Kids: a chest-twist cap alone leaves owl heads. Limit head against the chest softly after all lean layers: yaw <= 68, down <= 32, up <= 26, side tilt <= 12 deg (22 for a cheek or sleep). Arm limits in look() do not reach IK-driven hands: fix those at the hand target (Ama's arms still go ~75 deg back at the 121-131 s grabs, open). One-hand face gestures read as a broken arm in wide shots: relaxed arms plus a look.
- Low pegs/props: never use lean_pick_low / lean_pick_up (head hits the ground at a 0.45 m peg); use squat_pick_up, or raise the peg. Check a clip's lowest head point >= ground + 0.55 m.


## Ep 62 v6 (user, 19 Dec 2026)
Cattle, sheep, pigs and dogs walk in the lateral sequence: left hind, left fore, right hind, right fore. The shared Jingle offsets stepped them in the diagonal (primate) order; only the foals keep those (the user likes them). Older Beast62-rig models walk on the Quad cycle after chars/to_quad.py renames the bones. Compare existing studio models before building new ones.

## Shared motion package (19 Dec 2026)
- Extracting code: prove it with numbers, not renders. `tools/motion/parity.mjs` bakes and poses both versions in node in about 10 s; it caught a lost variable and one wrong breathing period that looked identical in the baked foot tables. Compare posed bones, not only baked tables.
- Ankle twist: measure foot heading against shin heading. A quaternion twist about the shin axis overstated it (93 deg where geometry showed 13 deg).
- Rolling a bent thigh to fix an ankle swings the shin and drags the planted foot: re-aim the shin at the same ankle point after every leg rotation (19 Dec, slide 3.2 cm to about 0).
- Clamp the ankle in anatomical joint angles (swing and twist of foot against shin), always, even when the leg alignment step is skipped.
- Passing numeric checks did not catch cut-off framing, floating pram wheels or an unreadable gesture: say what was not looked at (rule 0c: no AI picture review unless asked).
- A version that reuses an older version's code must fingerprint both in the lock.


## Ep 66 Silent Night: loops, end turns and Lab focus (20 Dec 2026)
- A captured idle played as `(t * rate) % length` pops at every wrap (head 1.84 m/s every 6.9 s). Play it forwards then back (ping-pong); after the change the worst head step was 1.27 m/s.
- A walk's `face` turn only starts after arrival, and a 150-180 deg turn clip takes about 3-4 s. A sit or kneel that starts sooner snaps round and swaps the feet (planted slide 1.4 m/s). Dump `lab.compile()` walk and turn times per track and compare them with the next track switch; also a late turn pushes the next walk and squeezes it to about 1 m/s.
- A Lab scene `focus()` must return `{x, z, height}`; a bare Vector3 leaves the camera distance undefined.

## Ep 65 package motion on large-headed cast, 20 Dec 2026

- v2 idle and walk sink soles 4-7 cm on these bodies (v1 1-2 cm): use v1 for walks and idles.
- idle_stand_a swings the body through 99 deg: stand with talk_listen_idle or idle_stand_b. Turns and walk ends can leave both feet up to 9 cm off the floor.
- A look aimed at a held prop must not read the prop position from the previous frame.

## Ep 65 v1 feedback, 20 Dec 2026

Standing Mama and one child looked bent; at 1:23 Mama's hand was tilted backwards; a standing man's back looked bent at shot 50; children passed through their mother (3:31, 4:57) and near the baby (2:45, 4:09, 4:33-4:44). Our checks measured soles, turns, mouths, palm gaps and head spheres only: nothing measured spine lean, wrist angle or body-against-body overlap below the head. Measure all three before the next preview.

## Ep 65 v2: causes measured on the v1 stage, 20 Dec 2026

- Bent backs came from the captures, not only the idle: half kneel held at 45-46 deg forward, seats 29-30 deg, floor sit 28 deg; reachLean added up to 45 deg. Level the pelvis and the spine after every held sit or kneel (`holy65bposture.upright`) and cap reach lean at 12 deg.
- Backward hand (1:23): a palm-down target on a child's shoulder gave wrist twist 82-116 deg, bent back 14-22 deg; almost every v1 hand-job frame was outside wrist limits. Measure the wrist against the bind-pose forearm and limit it with a forearm roll (`holy65bwrist`).
- Walk-through (3:31): exit routes crossed a kneeling or rising adult (child-to-adult root distance 0.19 m, 21 cm body overlap). Check capsules on every exit walk.
- On these rigs a standing adult shoulder is 1.09 m and the arm 0.52 m: a kneeling adult cannot reach a lamb back below 0.32 m, and a seated adult cannot reach a cradle rim 0.57 m ahead (0.24-0.40 m is reachable).

## Ep 65 v2 late walk starts, 20 Dec 2026

In the package cast, a walk that needs a turn of 2.6 s or more before it starts is not moved earlier: it starts late by the turn. Check the realised walk times against every posture and pick-up time (a sheepskin grip was 10.7 cm off).

## Ep 66 rework (20 Dec 2026)

Moving marks and walks left two hand jobs running: Joseph stroked a donkey 3.4 m away and held an awning loop 4 m away. check.mjs showed it. After any re-staging, check every scheduled hand and prop job against the new positions.

## Ep 66 v3: lying animals and flights (20 Dec 2026)

Seating a lying donkey by its lowest vertex (a hoof) left the belly in the air (user: flying). Seat by belly and chest skin on a visible bed. For flying characters, check the ground along the whole path; the first host path went under the ridge.

## Ep 66 4K: an angel that hovers a hand's breadth over the ground (20 Dec 2026)

User (straight to 4K): the angel floats "a small inch from the floor" with her wings open while she sings, in 2-3 shots, walks and sings in the rest, and circles the cradle when the crowd fills the cave. Done as three more flights of the same `fly-glide-child` (hover: a looping spline 10-30 cm up that starts and ends on her mark and heading, so the cut to the walk plan is a short blend, not a slide).
- A flying pose that trails its legs puts toes 5-6 cm under the floor when the lift is under about 8 cm (measured at take-off and landing): after the pose, lift the whole body by the lowest foot/toe vertex under the ground (`feetOnGround` in Silent66Lab.js; skinned `getVertexPosition` on the foot meshes). Result: lowest vertex 0.0 cm.
- Measure a hover like any new movement class (MOVE-11): lift, hip speed (<= 0.7 m/s), clearance of every body, wing and crown vertex to people, baby, animals and set (`check-angel.mjs`), and baby visibility with all bodies as blockers (`probe-baby-vis.mjs`). The baby was 100% visible in every cave shot before and after.
- Lifting a character moves her head: re-run `frame.mjs` (it measures the real heads) or the close shot cuts her head off (shot 4 did at 19 cm of lift; four shots reframed, nothing else moved).
- Hand jobs (clasp, open arms) keep working in the flying pose; wing keys and the fast wingbeat come from the flight list, so every new flight needs its own wing key pair.

## Ep 68 v2: seated children and held food (21 Dec 2026)
- `sitPose` with a seat taller than the leg length makes `reachHips` sink the hips toward the floor: check the sitting hip height (world y) against the seat top after any new chair; seat ~ knee height of the SMALLEST child.
- Reach a held object by a hand goal that follows the lyric (plate, chest, mouth twice, plate; cup, mouth, cup) and measure palm-to-object gap and object-to-head distance (check-dine.mjs).

## Ep 68 v3 (user: "only hands moving", short child lifted to the basin, half heads at shot 9)
- Toddlers at a basin: every child gets a stool whose height equals the missing reach (STOOL[kid]) and stands on it with a smooth rise before the brush; nobody is lifted by an invisible support. Measure head heights against the mirror and brush at the mouth.
- When one child shows and the others listen, the presser stands beside the target facing along it so the arm is visible (Left hand when facing east), listeners stand 0.75-1.4 m behind in 3/4 to the lens, with small nods/lifts; a hand-only gesture is not a performance.
- Back-of-head is measured: head forward vs lens cos < -0.2 flags a shot (check-faces.mjs). Fix with side angles, turning the child toward the lens on the line, or a see-through mirror view, not by hiding the heads.
- Adults beside toddlers: Mom kneels at table height and sits on the bed edge so her hand reaches (jug 0.03 m, hair 0.16 m); a standing adult cannot touch a floor-sitting child.

## Ep 67 v2 (21 Dec 2026): a travelled route needs lane planning, not only speed limits
- Walking three children along one route on the posture skill: the speed (<= 0.6 m/s) and turn (<= 95 deg/s) limits are easy (widen the walk windows); what failed first was OVERLAP: three tracks that each looked fine overlapped at 0.01 m when one child overtook another or passed a child who was holding a gate. Measure the closest pair over the whole film (smoke-v2.mjs: min child distance >= 0.38 m) and give each child a lane (z) and an order before writing any waypoint.
- A held gate or door fixes a standing child within arm reach of the handle (child arm ~0.45 m, hand target 0.2 m lower than the shoulder: horizontal reach <= 0.4 m). Plan the free lane past the holder first (pergola posts widened to +-1.25 m), then the passers.
- Kneeling (halfKneel) pairs facing each other need >= 0.64 m between hips; the object between them must be <= 0.35 m from each kneeler.
- Star/prop events chained 0.1 s apart can jump: an option that lasts longer than the next event's start (lean 0.7 s vs next event at +0.5 s) cuts off non-zero (1.5 m in one frame). Make option windows end before the next event, and never start a "group" event while a member is still mid-flight (Pink 452 m/s jump).

## Ep 69 v2 (22 Dec 2026, user consolidated feedback on Fable v1): objects, seats, spacing
- Flying teddy and toys: the v1 hold table lerped each object from a fixed REST point to the hand over the whole hold window, so it travelled through the air before the hand arrived. Fix: per-object tracks `[from, to, mode, args]` (rest, palm, both, handles, hug, fn) with grab/release easing in world space (position and quaternion) only once the hand job has reached the grip; reach goals start 0.3-0.5 s before the grab. Measured: 22 grab/release events, worst palm gap 2 cm (v2check.mjs).
- Captured sit clips lean the trunk 30+ deg forward once the hips are placed: `sit_chair_idle` put the neck 21-31 cm ahead of the hips and every child's chest inside the table edge (36 of 40 samples). `sit_stool_idle` with lean -25 sits them upright (neck 8-12 cm ahead). Measure trunk capsules against the table edge, not just thighs against the underside.
- Children 0.45 m apart crossed arms during claps; at 1.05 m (arm reach 0.34-0.45 m each) nothing intersects outside the hug; closest 6.8 cm. Walk routes that cross (door entry at 35.8 s) need staggered starts and separate lanes: re-check after any route edit.
- Teddy: eyes buried inside the head sphere read as "missing eyes"; place facial features on the surface (radius + half the feature size).

## Ep 69 v4 (22 Dec 2026, user V4 corrections): face targets, the stretch, the comforter
- Brushes "at chest height": the mouth point came from head-bone ratios (Head + 0.095 H forward, -0.07 H down) and sat 13-16 cm BELOW the real lips (Teo 0.81 vs lips 0.97 on the stool), i.e. at the chest, for the big-headed toon children; brush, apple and cup all aimed there. Fix: `lipsOf(A)` in Fable69Hands = the centre of the m_mouth_lips mesh stored once in the Head bone frame. Measured after: brush head 1.7-1.8 cm from the lips for all three, apple 4.5 cm, cup rim 1.6-3.9 cm.
- Singing while brushing: the face timeline let Ama mouth the lyric with the brush at her lips; nobody mouths during the brushing window now.
- "Reach your fingers to the sky": armsUp put the hands at 0.89 arm length forward and out (elbows bent). A stretch goal rises from the sides over 1.2 s to 0.97 arm length straight above the shoulder with curl 0 (open fingers), holds, then lowers.
- The comforter tent: the height field fell off at a straight 1.3 slope from every bone capsule including Spine2-Neck, so an upright sleeper made a cone. Now: legs and hips only, height capped 17 cm over the mattress, a smooth falloff, the top edge 5 cm in front of Spine2 (8-12 cm under the shoulders), and the cover dips under Teddy (he sits on it).

## Ep 69 permanent learnings: bodies, objects and furniture (user, 22 Dec 2026, permanent learning update after ep 69 V4 "Perfect"; canonical text: other files point here)
Tags: build, check, rework (plan for spacing and furniture sizes).
- **EP69-L02 Contact targets are anatomical.** Eating, drinking and brushing aim at the animated lips surface (lipsOf in Fable69Hands.js: the lips mesh, cached in the head frame), never a head-centre or head-ratio point; grips use the palm and finger points, the wrist turned to the object; subtract the object's radius. Ep 69: the apple first reached Teo's nose and eye. Check: target-to-lips distance in cm over the action.
- **EP69-L04 Each child has a performance area.** Set the areas before the choreography, from each child's MAXIMUM animated reach over the shot (open arms, clap, dance, turn, stretch, jump, walk, the Grow move, waving). Use the frame's width; adjust camera distance and staging together; never shrink the children to fix it. Hugs, hand-holding and high-fives may touch; nothing else intersects. Check: closest body-to-body distance over the shot.
- **EP69-L08 Objects always have an owner.** Approach, contact, grip, lift, carry, place, release, withdraw. No teleporting, unsupported floating, wrong parent, sudden rotation or passing through a body; the world pose is kept when the owner changes. Check: hand-to-object gap at grab and release, object height over its support.
- **EP69-L09 Furniture is sized from the measured cast.** Measure the children first (hips, knees, elbows, reach), then build seats, tables, basins, beds, pillows and blankets: seat height, knee room, table top under the elbows, reach distance, basin rim under the elbow, mattress and pillow contact, blanket clearance. Never let a body pass into furniture to hide a wrong size.
- **EP69-L10 Sleeping is a supported pose.** Head on the pillow, shoulders and torso reclined, the comforter following the body (no triangle or tent shapes), teddy resting on something, hands relaxed. Never sleep upright or inside the bedding.

## Ep 70 sample round (22 Dec 2026)
Tags: build, check.
- Cups on authored world paths with the hands solved onto them (skills/friends70.js `cupGoal`) never jump between owners; hand-to-cup 0-4 cm. The children's reach is only 0.40 m: put the thing within 3-12 cm of the table rim and add 25-30 deg of lean before touching the cup path.
- A look at a friend with a full head turn (over about 45 deg off the lens) shows only a bob haircut. In singing or group shots give glances as a fixed yaw of 18-26 deg, or aim at a point between the friend and the lens.
- Joined hands of a tall adult and a toddler: with the grip shared by arm length it sits in front of the toddler's face. Use `share` 0.42 and 0.62 m between them.
- Two people walking behind two adults disappear: give each pair its own bearing from the lens (7 deg or more apart at the walking distance), not just its own lane.
- Raised arms and flowers held "up" cover the face: hand at least 0.68 arm length out to the side.
- `facecheck.mjs` (ep 70 folder) measures hands, cups, flowers and other heads over each face on screen; run it before the first sample render, it would have caught 4 of the 7 faults seen on the sheet.
- White pictures on a cream word card cannot be read: a light blue panel behind them.
- After a text edit of a CRLF file from Python the whole file shows as changed: write bytes back with the original line ends (SceneEngine.js).

## Ep 70: legless animal (22 Dec 2026)
Tags: build, check.
- `Farm62Animal.js` pose62 calls `foot(leg, dz)` without its z, so `ground(x, z)` gets NaN; a real terrain function returns NaN, all 12 leg bones become NaN and the graphics card silently drops the legs (the user saw "no legs"). A flat test ground hides it. The shared file is used by delivered films and stays as it is: a new film wraps `ground` (see Auld70Tam.js). Check EVERY rig in the film (animals too) for non-finite bones on the REAL ground, and every mesh for an empty geometry (`mergeGeometries` returns null when indexed and non-indexed parts are mixed: all daisies vanished without an error). Both are in ep 70 `smoke.mjs`.

## Ep 71 (Deck the Halls, New Year Edition), 22 Dec 2026
- **Putting on a hat with short arms and a big head**: no palm reaches the crown. Hold the hat before the chest, raise it above the brow, then a short toss (0.28 s) while the body leans and the head nods (`hatPath`, `twoSides` in `skills/holly71.js`). Measured: palms within 4.6 cm of the brim while lifting.
- **Full film around approved sample shots**: keep the approved windows on their own scenes, walks and jobs and play a separate score between them (`Deck71Score.js`). Dump all joints in the approved windows with the old and the new engine and compare; this found unwanted overlaps (an extra clap by Grandpa, a puppy cue, a gaze target); what remains is the first 0.3 s of a head turn after some cuts.
- **Walks after a cut** start 0.45 s before the cut, so nobody starts from a stand.

## Ep 71 v1 feedback (22 Dec 2026): "the hands of that red dressed character is missing"
- **The standing idle capture (`stand2`, idle_stand_a) folds the hands behind the back**, so a person with no hand job seems to have no hands. Give idle hands a place: `restHands` (beside and in front of the body) and `lapHands` (seated, kneeling) in `skills/holly71.js`, switched in by `body.standing(n, t)`. Check every shot with `projects/ep71-deck-the-halls-new-year/handview.mjs` (rays from the shot lens to both hands of everyone).
- **A raised hand near big hair disappears in it.** Measure the hair half width (`hair.mjs`), hold on its outside (`holdHead`) or wave in clear air (`waveWide`). Neighbours wave with hands that do not meet.
- **A prop inside a box**: test its vertices against walls, floor and lid over the whole lift (`bellclear.mjs`); stand it upright, lift straight up until it is clear, only then move sideways.

## Ep 70 full build (22 Dec 2026)
- A baked walk whose start heading differs from its route spends its time on a turn clip, then the person slides to the end (Mae: 1.24 m in 0.4 s). Start every on-screen walk facing its route, and measure the END: the distance between hips and the route's last point (projects/ep70-auld-lang-syne/arrive.mjs), not only the speed.
- Walk to stand: blend the hips in the WORLD, the other bones locally. The baked walk and the standing pose keep the hips in different spaces.
- After an approved sample, prove that new shots do not move it: dump all bone, cup and prop positions with and without the new shots and compare (frozen.mjs). It caught two approved shots that had changed (15, 43) and one more (22).
- Two pieces of code that both place a prop: the later one wins without an error (the daisies went back to the soil). One owner per time window.

## Ep 70 v2 (user, 22 Dec 2026): "a general movement should be unique to each other, because that's how the human nature is"
- Cause: all five people stood in the same captured idle; only the numbers for lean and sway differed. The user saw copies in shots 22-25 and 29, and a missing hand in shot 3 (the captured arms hang behind the back).
- Fix: Auld70Person.js: per person an own clip, weight shift and period, foot turn-out, trunk lean, resting hands and reaction delay; then one table with a different act, side and time per person per shot. Shared moves only where the song asks for them (swing, toast, clink, joined line).
- Fade resting hands in and out over 0.4 s around a walk, or the hands jump (12 m/s measured).

## Ep 70 v2: what was still not solved (22 Dec 2026)
Tags: plan, build, check.
- **Everyone still walks with one clip.** Stance, hands and actions are now personal, the walk is not. Next film: give each person an own cadence, arm swing, trunk and foot turn-out within the measured limits of MOVE-02, planned in the movement table and tried in the Motion Lab first.
- **The per-person stance lives in the film (`Auld70Person.js`), not in the motion package.** The same fault (idle hands behind the back) was fixed separately in ep 71 (`restHands`, `lapHands` in holly71.js). Next film: make ONE package skill from both, through the Lab, instead of a third copy.
- **A head shake for "no" or "never" looked wrong (user).** Say it with an action: a hand on the friend's arm, a finger to the temple.
- **Short arms:** a hand on a shoulder or a fingertip on a cheek was out of reach for this cast. Measure the reach before planning a touch; plan a clap or a hand to the chest as the fallback.
- **Cup and pot hands were up to 11 cm (once 15 cm) off** while reaching over a table. Put the person's mark nearer to the table before adding lean.

## Ep 70 v3 (user, 22 Dec 2026): floating cup, twisted ankles, a sway that is not together
Tags: build, check.
- **A cup hung in the air for 2 s** because its grip named the hand that already held a friend's hand; the later action wins without an error. When two actions want one hand, give the prop to the free hand (`'free'` in the HOLD list of Auld70Film.js). Contact checks that only list named grips miss it: `audit.mjs` (ep 70 folder) measures every prop off its support against every palm over the whole song.
- **Ankles twisted 100-155 degrees** where a walk ended facing another way than the next pose: the body swung round in 0.4 s and the feet followed late. `turnAt` in Auld70Person.js turns the body at about 98 deg/s while the feet step round one after the other, each step under 45 degrees. Candidate for the motion package.
- **A group sway needs one phase.** Lags of 0.2-0.5 rad plus a personal weight shift for each person read as five separate wobbles. For a joined line: one phase for all (lag at most 0.2), side to side over two beats, feet planted, personal shift off.
- A lifted foot points its toes down (paddle, stomp); kept flat it folds against the shin.
- A slide measure must know a step from a slide: for walkers take the slower foot, for standing people only feet that are down.

## Ep 71 v3: walking out of a doorway (user on v2, 22 Dec 2026: "when all the three of them are coming out of the house, there is some clipping issue")
- Cause: three people side by side in a 1.2 m door, arms open near the jambs, an adult overtaking a child. Body against set had never been measured, only hands and props. Up to 16 cm inside.
- Fix: the smallest leads through the middle, the others start clear of the frame and spread out only outside, the adult crosses with folded hands (a swinging adult arm needs 0.6 m each side), 0.6 m between people at an arch.
- Rule: every doorway, arch or gate passage is measured with `projects/ep71-.../clip.mjs` (skin vertices against frame, leaf, posts and other bodies; 5 s for the whole passage).
