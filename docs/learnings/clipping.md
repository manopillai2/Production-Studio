# Clipping and collision

## Clipping and Collision Findings — Permanent Learnings
Source: ep 57 We Wish You a Merry Christmas, preview v3 (14 Dec 2026). Frame review plus 3-D measurement found 13 obvious and many smaller problems that the old clearance check reported as "nothing". Gate: `docs/standards/CLIPPING-GATE.md`, `node tools/checks/check-clipping.mjs <ep>`. Applies to every film.

**Why they reached a preview:** clearance was checked with simple capsules on a few body parts, head size was assumed (0.19-0.21 m; real heads with hair, hats and glasses are 0.25-0.32 m), stills were taken at chosen moments, and no check covered clothes, props, set pieces or animals.

### 1. Character to character
- Observed: heads merging at a table (Teo, Pip, Ama), one child walking through another (Ama through Pip), arms into an adult's shoulder.
- Root cause: marks set closer than the real head widths; walks crossing with no separation; partner poses placed by body centre.
- Fix: separation solver using measured body and head radii; heads and chests lean out of each other.
- Prevention: marks from measured radii, never from height formulas; every route goes through the solver.
- Validation: mesh test between all people on every frame.

### 2. Self-intersections
- Observed: dance hands and bells inside own head; forearm into own dress; a seated adult's arm inside their own coat; fingers into cheek.
- Root cause: arm targets chosen without the person's own head, torso or coat volume; short arms with a very round coat.
- Fix: hands and forearms kept out of the measured head; elbow swings out around the coat.
- Prevention: design raised-arm and seated poses against the real mesh per character; a round coat needs its own seated arm pose or a narrower front.
- Validation: self test per person per frame. Open on ep 57: seated Santa.

### 3. Hair, hats, braids, clothing and accessories
- Observed: hats into faces, braids into eyes, hair buns merging, a fringe covering eyes on a head tilt, far spectacle lens outside the face.
- Root cause: accessories were not part of any collision volume; some are model faults that no pose can fix.
- Fix: include them in the head volume; fix model faults in the builder.
- Prevention: cast check in neutral, head-down and head-side poses before animating.
- Validation: mesh test; close stills for model faults (the gate cannot see a fault already in the bind pose).

### 4. Character to environment
- Observed: adult inside a kitchen counter, walking inside a hedge, a head inside a gate lantern, sunk into a bench, hands into the oven frame.
- Root cause: marks and walk points typed by eye inside the object; hedge leaves stick out 6 cm past the nominal outline; doorsteps and lamp posts ignored.
- Fix: set outlines measured from the meshes; a point leaves an obstacle on the side its path is on; steps are stood on.
- Prevention: place marks only after the set outline is measured.
- Validation: mesh or measured-volume test against every set piece near a person.

### 5. Character to prop
- Observed: chin into a dough bowl, an icing bag through a head, sleeve through a tray, candy canes through walkers.
- Root cause: props placed with no keep-out for the people behind them.
- Fix: rest places beside the worker, heads lean off props, path props outside the walking width.
- Prevention: table and path layouts include head and elbow room.
- Validation: every prop against every person it is not declared to touch.

### 6. Prop to prop and prop to environment
- Observed: tray cutting the oven door frame and sitting on dough, lantern sunk into a counter, piping bag sunk into a cookie.
- Root cause: rest heights typed, not derived from the surface; openings modelled solid; objects stacked on one spot.
- Fix: a real oven mouth and chamber; rest heights from the surface under the prop; no shared spots.
- Prevention: clear or move what the story no longer needs.
- Validation: prop-prop and prop-set pairs on every frame where either moves.

### 7. Animals
- Observed: puppy's face through a skirt; antlers near a tree.
- Root cause: pets followed fixed paths with no radius.
- Fix: pets join the separation solver; animal outlines tested against tree and people.
- Prevention: every animal has a measured radius from its first draft.
- Validation: same mesh tests as people.

### 8. Handling, gripping and handover
- Observed: glove into a child's face at each bell, hand-over through a gate post and wreath, the gift vanishing into a coat, fingers through fingers.
- Root cause: the hand-over point was a fixed or averaged point, never checked against reach, heads or what stands between.
- Fix: one `exchange()` that picks a point clear of both heads, within both reaches and over fences; separate giver and taker grip sockets.
- Prevention: no hand-over with a typed world point; distances come from arm length.
- Validation: contact declared in the manifest with an allowed depth; anything outside it is flagged.

### 9. Walking, dancing, sitting and turning
- Observed: dance arms into neighbours' heads, a child backing into an adult while turning, a sitter without a lap.
- Root cause: dance moves authored per person with no neighbours; seated pose sinks the thighs.
- Fix: a hand stays on its own side of each neighbour; hips at the measured thigh height; spacing widened by a smooth offset field.
- Prevention: a new move is tested on the whole group at full amplitude.
- Validation: full trajectory scan, not dance keyframes.

### 10. Intermediate frames
- Observed: passes lasting under half a second (crossings, a raised hand on the way up through a fence).
- Root cause: checks sampled every 0.5-1 s or only key poses.
- Fix: test every rendered frame and sweep between frames.
- Prevention: check the path into a pose, not only the pose.
- Validation: 24 fps plus swept steps (gate).

### 11. Spacing and movement paths
- Observed: files of children overlapping, routes through hedge, counter and gate.
- Root cause: routes drawn without the set or the other walkers.
- Fix: solve all routes together; bend walks sideways only, move held marks as a whole (no jumps).
- Prevention: route test at blocking time, before cameras.
- Validation: separation and set gate on the blocking, before the first draft.

### Rules for fixing
- Fix the cause (spacing, reach, volumes), never a timestamp patch.
- Never move a camera to hide a clip; camera changes are for framing only.
- A fix must not create floating objects, jumps or snaps: check speeds after fixing.
- Screen overlap is not clipping: confirm in 3-D before "fixing" it.
- Re-run the gate after every animation change.

### Engine root causes found with the gate (ep 57 v4c, 14 Dec 2026)
- **Body outline must follow the spine.** A rest-pose outline tested in the hips' frame stays upright while the back bows, leans or turns, so arms solved against it sink into the coat whenever someone bows (taking a parcel, carrying a tray). Take the point back into the rest pose through the torso bone that carries it (Xmas57Space `toRest`/`insideBody`).
- **Pose the head before the hands.** Turning the head (gaze, nod) after the arms are solved puts the head onto a forearm that was clear a moment before (children bowing over a table).
- **Use the hand's real width.** Clearance with a 1 cm sample radius let 4-6 cm wide cartoon hands sink 2 cm into a table edge; use the measured half width at the sides and half the thickness over the top.
- **Never average two different escape choices.** A wrist target averaged over time samples, some lifted over a table edge and some pushed back, lands inside the edge. Choose the exit by a smooth rule (height blend; the face toward the owner; small children's hands rest on the top).
- **Search the elbow all round** the shoulder-wrist line (soft minimum over depth in clothes, head, lap and furniture, small cost for leaving the natural elbow) instead of nudging it one way.
- **Feet stand on the ground under the whole sole** (heel, toe, both edges), not under the ankle point: toes sank into drifts and doorstep edges.
- **Dance steps: each foot lands on its own side** of the other and swings round the planted one; a side slide moves the body ~0.45 m between plants and crossed the legs.
- **Seated figures: the pelvis stays square on the seat** (turn the chest and head toward people); a body that turns on the seat while its feet stay put twists the thighs into the slats. Rising: slide to the edge first, then come down.
- **A wrist-loop prop hangs outside the arm**, not straight down along a raised forearm.
- **Reach must be checked at design time.** Santa (1.40 m, very round, arms 0.47 m) cannot reach bells on the sides of his own belt while seated: no arm pose avoids the coat; the object must be placed within reach, a lean is not the answer (it put his head into the children's).
- **Proportions limit poses.** His hip joint stands 0.38 m high, the bench seat is 0.36 m: seated, his boots cannot reach the snow. Check seat heights against each sitter's leg length before building the set.

### Engine root causes found with the gate (ep 57 v4e pass, 14 Dec 2026)
- **A hand pushed back from a table edge folds the forearm into the owner's coat.** The refrain gesture sent children's hands forward into the table's face; the "push out toward the owner" exit drove the elbow into the chest (Pip 30/44-48 s, Ama 58 s). Fix: when there is no room between the owner's front and the obstacle (less than about two hand widths), the hand goes over the top instead (Xmas57Space `handOutOfBox`, the `room` rule). Future: plan seated or standing marks with the hands' gesture space in front of the table edge, not on it.
- **The elbow search must see other people's heads and held boxes.** Granny's forearm went into Teo's head (13 s) because only her own body and furniture were in the elbow cost. Fix: `elbowOut` adds others' heads and oriented held-prop boxes; a final `handOutOfHeads` pass after contacts. Future: at blocking, keep a forearm's length between a standing adult's shoulder and a child's head beside her.
- **Pair exemptions hide arm crossings.** Neighbours at a table were exempt from the "keep to your own half" rule, so their forearms crossed (Teo/Pip). Fix: the halves rule applies to every pair closer than 0.8 m. Future: seat children at least a shoulder width plus 0.15 m apart.
- **A loose prop beside a hand is a solid.** Ama's hand rested in a bag that lay where her gesture went. Fix: nearby free props are added as sphere solids to the hand clearance; the bag's rest moved off her gesture path. Future: at layout, keep props out of the hands' gesture zone or have the person use them.
- **Turning while taking something crosses the arm through the body.** A walk that started before the hand-over ended turned the child away with the hand still on the bell (129/133 s). Fix: the walk starts after the grab's release. Future: plan hand-overs as take, then turn, then walk.
- **Held props follow the chest, not the hips.** A tray held from the body's heading sat in the arms when the chest turned. Fix: `held()` reads the chest yaw. Future: any carry pose is authored in the chest's frame.
- **Carry within reach, from below.** Granny's arms are 0.46 m; a tray held 0.44 m out by its end handles put the hands 0.57 m from the shoulders, so the forearms folded through the tray (7.6 cm, 35-42 s). Fix: the tray rides on both palms under its near half at bust height, 2 cm off the cardigan, and the oven hand-off uses the near hand on the handle. Future: at design, check every carried object's grip points against the carrier's measured arm length; wide trays get carried from below.
- **Model the set as built.** The oven slab and arch columns stood 4-13 cm proud of the box the hands avoided, so the idle forearm rested inside them (36-45 s); a big box over the whole dome made it worse (head and forearm pushed into it). Fix: boxes only for the parts that stick out (slab, sill, two columns), and her mark moved 0.1 m off the oven face. Future: give each set piece an accurate collision box list at build, not one bounding box.
- **A prop must enter an opening level with it.** The tray blended straight from chest height to the oven floor and hit the arch's top (41.9 s). Fix: a "low" key at the mouth's height in front of the opening before it goes in and after it comes out. Future: plan in/out paths through openings as level moves.
- **Automatic pre-turns fire while the hands are still busy.** A 0.53 m return walk got an automatic 'face the path' key 1.9 s before it started, so Granny turned with the tray still in her hands and swung it into the oven's arch (41.9 s). Fix: the re-mark is a 0.35 m side step (no pre-turn). Future: at blocking, a walk after a hand task starts only after the release plus its turn time, or is kept under 0.45 m.
- **The automatic pre-turn is the commonest hidden cause of "turned away while still holding it".** Any walk longer than 0.45 m gets a 'face the path' key `turn/85` seconds before it starts (up to 2 s), and it deletes the person's own face keys in that window. It turned the bell-takers (125-134 s), Granny with the tray (41.9 s) and Granny setting the lantern down (117-118.6 s) while their hands were still on the object. Fix: start each such walk at (release + turn time); keep the facing key for the hand task before the pre-turn. Future: at blocking, every walk after a hand task is scheduled from its release time plus the turn it needs, and the planner warns when a pre-turn overlaps a grab.
- **A hand-over point must lie in front of the taker.** Children took Santa's bells at a point 35-50 deg to their left with their right hands, so the right forearm crossed the chest (Teo, Pip, Nico 125-134 s). Fix: they face the hand-over point (Santa) while taking. Future: stage each hand-over with the taker's free hand toward the giver.
- **A reach estimate must match the pose the body really takes.** The hand-over search credited seated Santa with 0.2 m of forward lean he never does (leaning put his head into the children's), so the green parcel was placed 0.64 m from his shoulder; his 0.47 m arms stopped short and both forearms lay in his coat (116 s). Fix: lean 0.08. Future: hand-over planning uses the same lean limits as the pose solver.
- **An unreachable rest pose stops short inside the body.** A rest target out of reach is shortened along the shoulder line, which can end inside the coat (Granny's 'skirt' hand 9 cm in her belly, 81 s). Fix: the shortened target is pushed out of the body outline. Future: rest poses are defined relative to the shoulder and the arm length, not to the hips.
- **Round bodies: hands go on the flanks, and things are held by their ends.** Palms on the peak of Santa's belly, cupping a parcel under its middle and a cookie just off the moustache all made his short forearms lie along his coat or beard (116-124 s). Fix: belly palms 40 deg round to the flanks; parcels held by their ends; food offered from his left a hand's width off the beard. Future: for a round character, author every hands-to-front pose at the flanks and check it at design time.
- **Collision boxes must be the parts as built and include props that lean on walls.** Mr Ono's hand entered his wall and flower box (82, 89 s) because the house had no hand box and his broom's knob was 2.5 cm inside the wall. Fix: wall and flower-box boxes; the broom leaned on the face, gripped lower. Future: every wall a character stands against gets hand boxes at build; leaned props are placed on surfaces, never in them.
- **Hold poses need a forearm's room.** Mr Ono held the red parcel 0.22 m in front of his chest; both forearms folded into his coat (87-91 s). Fix: 0.31-0.37 m. Future: hold distance >= belly depth + about 0.15 m.
- **Seated reading: short legs reach forward.** Santa's shins hung straight down under his belly, so at 640x360 he read as standing in front of the bench. Fix: the shins angle 40 deg forward with the toes up; boots out in front of the seat. Future: for a seated short-legged character, check the silhouette at thumbnail size before animating.
- **Joined hands between thick sleeves.** Ono and Granny's palm-to-palm swing put the two wrists 4 cm apart while their cuffs are about 9 cm thick, so a cuff always went through the other's wrist (161-163.4 s). Standing them 0.84 m apart (not 0.7) separated the elbows, but the cuffs still meet: stacking the hands only moved the clash. Still open. Future: at asset stage, give characters who hold hands cuffs that end short of the wrist, or plan the hold as one hand around the other's wrist.
- **A hand-over point needs a forearm's room off each front.** The hand-over search kept only 1.35 x the front depth plus 4 cm between a parcel and a person's coat; Bea's forearms folded into her coat taking Nico's parcel (101-102 s). Fix: at least front + 0.15 m. Still open there: her chest turns 30 deg toward Nico and brings her shoulder to the parcel. Future: the receiver faces the giver before the hand-over starts.
- **Switches and buttons: put the palm on the face as built.** Bea's lamp-switch point was 3.5 cm inside the lamp housing (99-102 s). Fix: point moved onto the face. Future: contact points are measured from the built mesh, not typed.
- **Fixes interact: re-gate the whole film, not only the target range.** Pushing an out-of-reach rest target out of the body fixed Granny at 81 s but swung her forearm into Teo's head at 13 s (found only by the full run). Fix: no push when another head is within 0.6 m, and the 'skirt' rest pose itself is kept within reach. A lower broom grip and moving the broom's foot fixed the wall clip but put the stick in his forearm and feet; reverted. Future: run a full gate after every engine-wide change.
- **Side steps set the feet across the body, not across the path.** For a short step (under 0.45 m, body keeps its heading) the feet were placed across the path, so one foot went in front of the other and the legs crossed (Granny 43-45 s). Fix: `stepFeet` uses the body heading for short side walks. Future: re-marks under half a metre are side steps.

### Asset fixes for three engine-proof faults (ep 57 v5, cast `episode-57-cast-v4`, 14 Dec 2026)
- **Belt bells out of reach.** Cause: the four bells hung at +-34/+-68 deg on the front of a 0.31 m belly; 0.47 m arms cannot get round it, so every pose put a forearm in the coat (128-133 s, up to 12.7 cm). Fix: bells at +-78/+-102 deg, on the belt's sides under the shoulders (`outfit57.py` santa); the engine reads their places from the nodes (`Xmas57Props` BELT yaw updated). Result (gate 108-141 s): bell 2 at 128-129 s 8.9 cm visible -> 5.8 cm hidden; bell 1 at 126.4-127 s 7 -> 11 cm; bells 3-4 unchanged (10-14 cm): his left hand unhooks them and passes them across the belly to the right hand, because Ama and Nico stand on his right. Tried and reverted: the left hand giving them itself (21 cm) and a pass above the belly (18-20 cm). Still open: needs the takers on the side the bell hangs, or a seated hand-over arm pose. Lesson: moving the object into reach is not enough if the taker stands on the other side; plan the giver's hand, the object's side and the taker's place together. Planning-stage prevention: anything a character takes from his own body is placed where the arms already hang (check the shoulder-to-object distance and the straight path against the body outline in the cast check, before the outfit is approved).
- **Joined hands through cuffs.** Cause: Granny's and Mr Ono's sleeves ended 2 mm short of the wrist joint at 1.13 x limb radius (about 13 and 10.5 cm across), while palm-to-palm hands keep the wrists ~4 cm apart: a cuff always enclosed the other's wrist. Fix: `sleeve57(..., snug=(0.010, 0.88))`: the sleeve stops 1 % of height before the wrist and narrows to 0.88 x limb (the hand's wrist stub is 0.62 x limb), rib band and buttons moved up so the look is unchanged. Result (gate 158-166 s): Granny/Ono high 5.9 cm over 161.3-163.4 s -> one medium 5.4 cm at 163.1-163.3 s, which is now Granny's fingers on Ono's sleeve at the end of the swing (a pose issue, not the cuff). Planning-stage prevention: when the script has two people hold hands, give both snug cuffs that end short of the wrist at the asset stage (the cuff's radius, not the hand, sets how close two hands can be).
- **Seated feet in the air.** Cause: Santa's hip joint sits 0.48 m up when seated (seat 0.36 + thigh 0.12) and his legs are 0.315 m: the soles cannot get below ~0.28 m without tilting the thighs into the seat edge. Fix: a footstool in the bench's colours (`Xmas57Set` `FOOTSTOOL`, top 0.285 m, 0.215-0.46 m in front of the seat); the shin angle is solved from its top so the boots stand flat on it; his standing mark (STAND) moved from 0.45 to 0.70 m so his heels come down in front of it when he rises. A first try (front edge 0.46, STAND 0.58) put his standing coat hem 3 cm into the stool top (137-141 s): the hem of a round coat reaches ~0.3 m behind the root, so a footrest also has to clear the standing hem, not only the heels. Result: no Santa/stool or Santa/bench faults in 108-141 s. Planning-stage prevention: for every sitter compute sole height = seat + thigh radius - leg length at set design; if it is above the ground, build the seat lower or a footrest into the set from the start, and keep the rise path's landing clear of it.

## Design it out before V1 (read at plan, assets and build; ep 57, 14 Dec 2026)
- Plan: set marks from measured radii (heads with hair and hats are 0.25-0.32 m); leave elbow room at tables; no walk through a gate, hedge or doorway without a measured width.
- Assets: before approving a cast, pose each person arms-down, hands-to-chest, arms-up, head-turned and sitting; check reach to their own belt and face. Short arms with a round coat cannot reach the front of the belly.
- Assets: size seats and tables to the cast (a seat must be lower than the sitter's hip so feet can plant: ep 57 bench 0.36 m, Santa hip 0.38 m).
- Build: hand-overs, holds and dance moves are computed from reach and clear of heads, never typed points; run the gate on the first blocking, not only at the end.
- Every gate run: add any new cause here with its fix before the round is reported done.

### Performance pass causes (ep 57 v5 WP-C: dance, faces, hands; gate 140-185 s, 14 Dec 2026)
- **Straight arms are stiff and reach into neighbours.** v4 dance targets went to 1.0 arm length (WV, SW, FP, JV), so elbows locked and the hand swept the widest arc. Fix: every dance target clamped to 0.88 arm length from the shoulder (Xmas57Dance `at()`); `reachPalm` stops the wrist where the real upper-arm and forearm lengths leave a 15 deg elbow bend (was 0.992 x arm, ~7 deg). Planning-stage prevention: author gestures in arm lengths with the 0.88 cap from the first draft.
- **A foot that moves while planted is a slide; a trailing foot that passes the leading one crosses the legs.** The v4 side slide moved the body 0.34 m with both feet down; an automatic stepper that alternates feet on a sideways move landed the trailing foot past the leading one (Santa and Ono walking to their partners, children side-stepping home: L-R gap down to -0.22 m). Fix: `danceFeet()` gives each move its own footfalls (step-touch, march, hop, stepping spin with 6 plants per turn) and steps elsewhere only when the body has moved 1.5 cm off a foot; sideways, the leading foot goes first and the trailing foot closes up to it, never past (aim shortened by bisection). Every move ends where it started, so a bar change never drags the feet. Planning-stage prevention: test each move numerically (planted foot still, left foot left of right, body over the feet) before it reaches the gate.
- **Hands-to-front on a round coat, again.** Santa's belly bounce used G.belly (palms 40 deg round from the front); the short forearm still lay across the coat (11.7 cm, 163.5-164.5 s, also high in v4 with the wave). Fix: hands on the sides of the coat's widest band, a quarter of the belly forward (hands on hips). Future: for Santa every both-hands pose is hands on hips or out to the sides; nothing in front of the belly.
- **A held prop follows the hand, so lowering a gesture lowers the prop into the body.** Lowering Teo's high five (to cap the reach) brought the bell in that hand into his chest (4.1 -> 8.6 cm, 160 s). Fix: the high five stays high and out within the cap (0.66 out, 0.55 up). Future: when a hand holds something, check the prop's hang, not only the hand, against the owner's body. Final: out at shoulder height (0.8 out, 0.2 up): a 0.9 m child with a 0.4 head ratio has no room for a hand beside his face (0.66 out / 0.55 up put it in his cheek, 8.9 cm).
- **A palm move with no wrist target falls back to the rest pose on the way in and out.** The stage blends palm contacts in and out over part of a bar; with only a palm, the wrist went to the rest pose meanwhile, so Teo's hand rose through his head and Santa's, letting go of the hug, came back in front of his coat (10.4 cm, 163.5-164.1 s). Fix: every palm move also returns a wrist beside the palm (hug: the hip the next move goes to). Future: any contact move names where the hand comes from and goes to.
- **Faces: fixed eye glances fight the gaze.** The curious preset carried eyeLookLeft 0.25 and presets were added on top of the gaze, so watchers' eyes drifted off what they watched. Fix: the gaze sets the eye keys (a preset is only a floor); eyeLookDown reaches 0.5 sooner because table head pitch is capped at 15 deg. Blinks every 2.5-5 s, also in eager faces (v4 skipped blinks in W/O moods: a waiting child went 7 s without one), never in a hand-over's eye contact.

### Props and set causes found in the v5 props pass (ep 57 WP-B, 14 Dec 2026)
- **A "set" fault names the set's origin, not the piece.** The dough bowl "2.4 cm into the table" (10-185 s) was a sprinkle pot under its rim; raising the bowl would not have fixed it. Fix: pot moved to the east end. Future: find the touching piece by footprint before changing heights.
- **Plan coordinates are not checked placements.** The plan's lantern spot sat in a canister and the egg bowl, its icing-bag rests hung over the table's edge, its bench spot put the lantern in the armrest. Fix: each place checked against the built footprints (decor moved or removed, bags inside the cloth, lantern 9 cm in from the armrest). Future: a typed place is checked against every footprint within 0.3 m before use.
- **A container must be sized from what goes in it.** The v4 box (0.092 deep) could not take a 0.12 m cookie. Fix: 0.136 deep; hug, pocket and hand-over distances moved out by the extra half depth. Future: size boxes, bags and trays from their contents at design.
- **Hinged lids sweep a volume.** Front and back flaps swung the near one up through the packing child's forearms (4.3 cm). Fix: side flaps that open down outside the walls. Future: check a moving part's whole sweep against the hands that work it.
- **Laying into a deep box pulls the forearm through its wall.** Fix: let go just above the rim and let the object settle the last few cm. Future: a hand never goes below a container's rim unless the forearm fits inside.
- **Two hands on one socket clash.** Fix: separate edge sockets (`brkL`/`brkR`). Future: every two-handed hold names two points at least a hand width apart.
- **A prop riding on another prop must be posed after it in the same frame**, or it follows the last frame's pose (the boxes are now posed before the cookies).
- **Out of reach is out of reach, even for a hand-down.** Seated Santa cannot reach his footstool (shoulder ~0.75 m above it, arm 0.47 m). Fix: he lets the half go at his knee and it falls onto the stool. Future: check the giver's reach to every place an object is put down.
- **A grip beside a wall needs the hand's thickness plus room.** Mr Ono's fingers round the leaned broom went 6 cm into the wall. Fix: a steeper lean puts the grip 0.1 m off the wall face; the bristle fan is turned along the wall's normal, away from his feet and the step. Future: a leaned prop's grip point is at least 0.1 m from the surface it leans on.
- **Lift before carry.** The dough bowl went from the counter top straight to a hold below the top, through the counter, with her forearms. Fix: a straight lift key first. Future: every pick-up starts with a vertical lift clear of the surface.
- **The carry grip sets the forearm's line.** A palm-down, fingers-forward grip on a lantern ring laid the forearm level over the cap (6.4 cm). Fix: fingers hook down through the ring, the lantern hangs at her side. Future: choose the grip direction so the forearm leaves the object, not over it.

### Blocking causes found in the v5 blocking pass (ep 57 WP-A, 14 Dec 2026)
- **An automatic pre-turn deletes the face keys inside its window.** The journey pre-turn turned a child toward the exit while still holding the bell (the "turned away while holding" fault). Fix: walks can be marked `own` (no automatic pre-turn) and carry their own turn key after the release. Future: any turn that must follow a contact is authored, never derived.
- **A hidden re-mark under a cut still has to be a walk.** v4 teleported everyone to the dance places at the cut; with the cut gone the same marks crossed paths (Pip and Ama swap sides). Fix: real staggered walks from where each stands, sequenced so no two routes cross in the same second. Future: draw every route before the cut is removed.
- **The spacing solver moves marks you did not ask it to move.** A planned mark 0.4 m from a prop's box came out elsewhere, next to another child. Fix: read the solved roots back (v5/marks.json) and put the marks where the solver leaves them. Future: check solved positions, not the typed ones.
- **A head clearance rule needs the solver's room, not only its own.** The solver's body radii pass at 0.5 m between two heads that bow toward each other. Fix: 0.73-0.85 m kept between heads in holds; a pair may declare a planned closeness (`allow`) only for the contact itself (Biscuit at the footstool). Future: probe pair distances against the head rule after each re-block.
- **Plan coordinates for marks are not checked placements either.** The plan's Granny oven mark was pushed 0.12 m east by the oven box (0.64 m from Teo's head). Future: test each planned mark against the obstacle boxes before writing it.

### Causes found in the v5 gate pass (ep 57, 14 Dec 2026)
- **Feet planted on the terrain sink into raised paving.** The lane cobbles stand 1.3 cm proud. Feet were placed at terrain height, so they went 2 cm into the stones along the whole lane (many lows, 67-125 s). Fix: `ground57` returns the cobble top inside the lane strip. Future: anything drawn on the ground that a foot can reach is part of the ground function.
- **The over-the-top rule for tall boxes.** `handOutOfBox` lifted Mr Ono's hands, and his parcel, onto the top of a 2.2 m wall. Fix: lifting over the top only applies when the box top is near or below shoulder height. Future: a hand is never lifted onto a surface above the shoulder.
- **A rest pose out of reach.** A clasp placed below the reach of long-bodied, short-armed Bea stretched both arms straight down her coat front. Fix: the clasp rises until the elbow can bend, by at most 12 cm. Future: every habit target is checked against arm length for each character.
- **A wide tray at bust height cuts the upper arms.** A 0.52 m tray held 0.355 m out went through Granny's upper arms. Lowering it to waist height was worse. Fix: carry it 6.5 cm further out. Future: a carried object's near corners must clear the upper arms, not only the chest.
- **A light switch placed inside a wreath ring.** Fix: the switch moved below the wreath. Future: check fixtures a hand must reach against the props hung on the same wall.
- **Turning while reaching through a window frame.** Mr Ono turned while his hand was on its way to the switch, and his hand passed through the frame. Fix: he finishes turning before he reaches. Future: no reach starts during a turn.
- **A path past a standing adult.** Pip's lane route squeezed past Granny and pushed Granny's hand into her coat. Fix: a waypoint routes Pip round Granny's other side.
- **A relaxed hand pushed out of a head lands in the next object.** Granny's hanging hand met a child's head and the head clearance pushed it into the dough bowl (5.4 cm, 26.6-29.1 s and 52 s). Fix: her hand at her chest while she watches beside the bowl. Future: run the clearance pushes against props as well as people.
- **A refrain gesture over a hold.** Generated 'wish'/'year' gestures now skip a singer whose hands are on an object.
- **A one-handed take.** Santa's right hand on the parcel's far end folded his forearm into his torso. Fix: he takes it with his left hand only.
- **Pockets forward of the side seam.** Bea's short forearm went inside her round coat on its way to the pocket (8.4 cm). Fix: the pocket sits at the side seam, a hand's width out.
- **A waving hand near a wall lamp.** Bea's waiting mark 0.25 m from her door lamp put her wave through it (14.7 cm). Future: check gesture reach, not only body radius, against fixtures beside a mark.
- **A bend while lifting folds the front onto the forearm.** Fix: a shallow bend (0.1). The free hand goes out to the side, not straight down into the bent front.
- **Comment syntax in arrays.** A sed edit that put `// comment` before an array comma turned `[a] [b]` into a member access, and the code still built. Future: never end an edited array element with a line comment unless the comma comes before it.
- **Moving a mark can put a character inside a camera.** Bea's new waiting mark was 0.25 m from shot 18's camera, and the back of her head filled the frame (75.9-78 s). The clipping gate does not test cameras, and `CHECK=1` reads the stale marks.json. Future: after moving any mark, refresh v5/marks.json and test every camera position against every body over the shot.

### Ep 57 closed (15 Dec 2026): what to carry into the next film
- Final gate on draft-14: 0 high, 49 medium, 56 low (from 10 / 49 / 80). The episode was closed with these mediums open. Most of them have one of three causes, so start the next film with them:
  - **Forearms in round torsos** (Granny, Santa, Bea, Ama): habit and gesture targets need to account for belly radius and arm length for each character. Test them per character before staging.
  - **Hands 2-3 cm into table tops beside cutters and cookies:** HANDBOX lifts need a margin that grows with the hand's speed.
  - **Mr Ono's feet and broom:** the sweep pose and the foot plant are solved separately. Solve them together.
- Fixing one high often caused another: a moved mark or carry made a new fault somewhere else in the film. After every mark or carry change, re-gate every time range that the character or object appears in, not only the range you were fixing.
- A camera placed close to a mark breaks when the mark moves. See "Moving a mark can put a character inside a camera" above.

### Ep 58 v1 gate pass (Away in a Manger, 16 Dec 2026): 73 faults to 0 in 13 scans
- **Path:** 73 visible (51 high), 47, 29, 33, 21, 17, 9, 6, 6, 6 (0 high), 2, 1, 0. The film passed with 5 declared contacts (3 Mary's hand in loose hay at the lay-down, the lift and the second lay-down, max 10 cm each; 2 stage contacts) and 13 hidden ranges.
- **Simplify, do not tune.** The same few faults (finger grip into the baby, forearm against forearm at the climax, a lantern hang) survived five rounds of small offsets. They went away when the gesture was cut (no finger grip, both arms hang at the climax) and the pose was left plain. Future: after two rounds on one fault, take the plan's cut-first list.
- **People stand, they do not kneel or sit in long robes.** Rigid robes clip into any bale or stool (the builder's first plan had them sitting). Future: for robed adults use standing poses and a bow of at most 0.3.
- **A character change moves faults that were already fixed.** A new Joseph cloak (loft +2.2 cm) put his lantern-carrying forearm inside the cloak all through 0-29 s (five ranges of 3-4.5 cm). Future: re-measure every arm offset after any garment rebuild, and widen the carry offset by the same amount.
- **A hand target that flips between two faces of a box.** The avoid step snapped Joseph's hand between two faces of the manger for 0.1 s (3.4 cm blip at 72 s). Future: blend the choice of face over 0.5 s.
- **Fix one, the problem moves a beat later.** The lift reach-in fault moved from 150.4 s to 151.2 s when only the timing changed; the real cause was a sideways pull cancelling the outward approach. Future: trace the hand against the baby every 0.05 s through the whole window, not only at the failing time.
- **The node self-scan under-reports.** Every agent self-scan was clean while the real gate still found 6-21 faults. Future: only the real gate counts; run it alone (4 workers, no dev servers: it finished in 40-95 s on a free machine and was killed 6 times for memory when run beside `npm run dev`).

### Ep 60 v1 gate (Ringa Ringa Little Roses, 17 Dec 2026): 142 faults to a short list in four rounds
- **Path (real gate, 4 children + 2 adults + 2 animals, 35 shots):** 142 visible, 83, 77, 81 (a bench fix traded for a floor-sit fix) and falling after the declared garment contacts. The node proxy (`projects/ep60-.../mesh-gate.mjs`, the gate's own geometry core on the real skinned GLBs, no server) found the arm faults in 75 s and matched the real depth within 1.5 cm; it cannot see set meshes the camera sees, so the real gate still decides.
- **Arm-through-torso/head came from the pose, not the clip.** 100 of the 142 were forearms and hands through the child's own torso or head (squat, hand-to-head "me/you", spin, sit, crane wave). Fix: a body keep-out (`Rose60Body.js`: elliptical slices fitted to the real mesh, the arm swung about the shoulder just enough, never damping the clip). Future: build the keep-out into the Lab stage from the start and measure with the proxy at the first draft.
- **A set that is "obviously fine" can hold solids you did not draw.** "Bea shin / set at (-4.2, 0.1, 0.3) 11.5 cm" was a border of small flower pots (solids 8 cm wide, 0.3-0.43 m high) on the walk line, not stones (a test with the stones removed did not change it), not a bush. Future: before moving anything, dump the solids at the fault point (`DUMP=x,y,z`) and test by removing a suspect, do not guess.
- **Grass tufts are solids to the gate.** 1100 clover tufts (0.16-0.24 m) gave 4-7 cm "faults" for feet on the gate walk and Biscuit's trot. Future: keep ground cover out of every walking corridor (mark-to-mark polylines + 0.55 m) or make it tiny.
- **A bench is three clearances, not one.** The seat mark was at the plank's centre with the backrest 0.24 m behind: Granny's back clipped it 14.9 cm for the whole film. Future: give a seat mark >= 0.45 m behind it before the backrest and a hip height above the plank top (+6 cm), an open leg space under the front edge, and a seated leg pose made for a bench (thigh over the edge, shins hanging), not the low-chair clip.
- **Fixing the legs of a floor-sit moves the foot slide.** Spreading overlapping legs raised the planted-foot slide (Ama 104 cm/s at 105.5 s) from a 31-frame baseline to 177 frames. Future: fix leg overlap by moving thigh/hip and keep feet planted; re-run the foot-slide measure after every leg fix.
- **Hand-hold pairs need a hand each.** Side-by-side children facing the lens cannot reach both neighbours' hands without the arm crossing the body: one inner hand each, not two.
- **A butterfly that perches on a moving nose must follow the real head for the whole perch.** Binding only 98.18-101.22 left the static nose point 10 cm inside Nico's head at both joins. Bind earlier and later and blend over 0.25 s.

## Ep 61 (Away in a Manger redesign): causes found while taking the gate from 252 to 0 faults (17 Dec 2026)
- A long curved open ribbon (a stream) gets closed by the gate with a fan to its average point and becomes a false lid over the banks and bridge ("feet in the water" 25 cm). Cut such ribbons into short flat pieces, keep the water height off the walkers' ground(), and keep bridge kerbs off oblique approach paths (the real fault was a straight leg cutting through the kerb: add a waypoint so the walker enters along the bridge axis).
- headPoint() in this rig is the middle of the head mesh, not the top. A head-centre of headPoint() minus half the head height is the chin.
- A fault that lasts one frame at an odd time is usually a jump in the pose between two frames, not a bad pose: a look target behind the person flips the clamped turn at plus/minus 180 degrees; a rule that picks the holding hand by shoulder side flips a carried prop from one side to the other; an arm-clearance step that switches between two fixes makes the wrist jump 14-20 cm.
- A gate "torso" hit can be a braid skinned to the spine, which arm clearance does not see. In a bent pose a local-z arm turn moves the hand forward, not out: swing the upper arm about the chest's forward axis.
- Thigh-on-thigh robe hits in a knock-kneed reach are fixed per knee, turning each knee outward about its own hip-to-ankle axis (ankles, pelvis and hands stay as captured), not with a symmetric knee gap.
- Wide objects (toy lamb) held in one hand: grip the outer side and keep the object in front of the body; a round loaf must not spin 180 degrees when lifted; carry objects about 4 cm in front of the clothes.
- Declared contacts must honour a depth limit, and the replica check must use the gate's own matcher or it reports false faults (lamb in nest).

## Ep 61 v2 pass (17 Dec 2026)
Validation stream: user feedback item 3 (clipping, hovering, floating, attachment); what the V1 validation (`tools/checks/v1-validation/`) adds next to the clipping gate (the gate stays the authority). Numbers are from the v1 stage code (report `logs/v1-validation/episode-61/baseline-v1-start/`).
- **Hovering is as wrong as penetrating.** User: "Mary's hands intersecting or hovering above the baby", "floating objects and incorrect attachment points". v1 during declared touches: Mary's right palm 13 cm above the baby (0:29-0:31) while the left was ~4 cm inside him, her left palm 16-26 cm above the manger rim (0:32, 1:05-1:09, 2:23-2:27, 2:43-2:46), Pip 19 cm above the loaf (0:09), Teo 16 cm above the toy (0:13). -> Fix: a declared touch drives the palm onto the surface (gap <= 1.5 cm); if the solver cannot reach, move the body or the object instead of declaring it. Gate: `contact.mjs` contact-hover / contact-inside.
- **A carried object must sit in the hand.** v1: Teo's toy was 3.9-7.1 cm outside his palms while held (0:14-3:16). -> Fix: grip points on the object's surface, palm offset = palm half thickness; `attachment.mjs` grip-gap <= 1.5 cm (critical > 6 cm).
- **A carried baby's head needs a hand or forearm under it.** v1: nearest support 18.5 cm from the head (0:00-0:29). -> Fix: hand under the neck and base of the head; gate: <= 8 cm (high > 12).
- **Objects put down must rest on the surface.** v1: the loaf rested 4.2 cm and the toy 3 cm above the surface under them (2:34-end, 3:18-end; raycast onto the set, straw tufts may not count, confirm on a still). -> Fix: drop each placed object onto what it rests on (raycast at place time).
- **The clipping gate classed the lamb, cow and kitten as "person" (unclaimed skinned model).** Their paws and hooves were then checked by the person rules. -> Fix (open, clipping stream): claim every skinned animal model by name in the gate's actor map; meanwhile the V1 validation checks paws and hooves against the floor (v1: kitten paw 3.3 cm below the floor 1:53-1:56).
- **Hand-object lag is an update-order bug**, not an animation choice: an object updated before the hand trails it by a frame. Gate: object-lag (velocity cross-correlation, best lag must be 0 frames).

## Ep 60 Ringa Ringa Little Roses, rounds 11-29 (17 Dec 2026)
- **Fix order (user): change the shot angle or move the object/path first; fix the pose only when the shot needs the character holding it nearby.** Worked: Pip's walk rerouted around the rose basket cleared two high faults; moving the shot-9 lens so Bea falls out of frame cleared her 24 s arm-into-torso. Did not work: flipping shot 11's lens cleared Pip's 33.5 s fault but hid the kids' faces, so it was reverted. A camera change must keep the faces.
- **Props the kids touch must be sized to the cast.** A 0.2 m radius basket at the ring centre gave 7-9 cm hand and shin faults; 0.14 m radius cleared them.
- **Seat height must match the leg:** a bench plank at 0.45 m put the adults' hips 13 cm too high (they looked standing and the legs ran through the plank). Seat top 0.12-0.2 m with feet on the grass fixed it. A skirt radius (thighR 0.19) must be capped for seats, or the pelvis rides too high.
- **Never change a shared hand-offset constant globally** (a sed on `thighR + handR` pushed standing hands 10 cm into the torso). Change it per posture.
- **Rotating ring:** the planted-foot cadence drives the pelvis drop: 7/4/3 cm at 1.0/0.75/0.6 x beat. Use 0.6 x beat for a full 360 turn; hip height stays within 2 cm.
- **Rose skirt contact on a bench (Granny/Bea, 2.5 cm) is a natural contact that still needs the user to declare it;** never waive it alone.

## Ep 62 draft 5 (18 Dec 2026): entrance clipping, designed out (user)
- Cause 1: MacDonald stood on the street beside the bus ramp and the kids walked through him. Rule: do not fix by pose; place the adult INSIDE the farm, off the children's route and out of the lens line of the arrival shots (checked: kids' path vs his station >= 1.5 m, no shot camera line through him). The door then opens by itself.
- Cause 2: a girl's head showed through the CLOSED bus door because the seats were 0.3 m behind the wall: keep riders >= 0.55 m behind a wall and door (BUS_IN).
- Cause 3: a cream belt stripe ran across the doorway, so after the door opened a white bar stayed at the children's waists and they 'crossed' it. Rule: trim decorative bands at every opening; the door carries its own piece.
- Cause 4: a leader walked straight through the children's arc (171.9-176 s, 0.1 m from Teo). Route round the end of the arc.

## Ep 63 draft-3 -> draft-4 (18 Dec 2026)
- Draft-4 scan: 123 visible (21 high) from 159 (25 high). User's "clipping at 66" was 1:05-1:06 (shot 18): Teo's left forearm into his torso 6.6 cm, cause = tap across the body (use the same-side hand); the new hat-stand beam also met Teo's cheek (73.5) and Berry's head met a stand post (60): move marks/lens, not the pose. "Shot 66" does not exist in a 52-shot film: read as a time (PROC-09) and report the interpretation.

## Gate policy: major only (user, 18 Dec 2026)
- User: "restrict the clipping gate to only fix major issues; small things are fine; record it in the tool and tell the other sessions." The gate (tools/checks/clipping/gate.mjs) now fails only on visible undeclared HIGH findings (>= 40 px, or 25 px for 0.75 s, or >= 8 cm), a partial scan or a scan error. Medium and low are accepted and listed. CLIPPING_STRICT=1 restores strict. gate.mjs is excluded from the scanner hash so existing reports stay valid. Still design clipping out at plan stage and fix cheap ones; do not spend rounds on low/medium rows.
