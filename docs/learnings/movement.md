# Learnings: Movement, hands and animals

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
