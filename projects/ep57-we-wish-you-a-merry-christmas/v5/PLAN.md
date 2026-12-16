# Ep 57 v5: correction plan for the 18-item register (Creative Director, 14 Dec 2026)

Corrections only. Kept: characters, costumes, sets, village, snow, decorations, the cookie-sharing story, lyrics and song timing (184.8 s), tree and layout. Sources: v5/FEEDBACK.md, v4/OPEN-FAULTS.md, v4/FINDINGS-RESOLUTION.md, docs/learnings/clipping.md, PLAN.md (story), direction.mjs, engine `client/src/engine/Xmas57*.js`, preview-v4 contact sheets.

**Already in flight (open-faults stream, do not redo):** cast v4 (Santa's belt bells on the belt's sides, snug cuffs for Granny and Mr Ono), Santa's footstool (`Xmas57Set.js FOOTSTOOL`), the new `STAND`, `BELT` angles of +-78/102 deg, each hand giving the bells on its own side. Xmas57.js, Props.js, Set.js and Space.js were edited 18:37-18:43. **All three work packages start from that stream's final state.**

## 0. Spacing rules every mark below follows (head radius 0.25-0.32 m incl. hair, hats, glasses)
- Centre distance: child-child >= 0.75 m; adult-child >= 0.80; adult-adult >= 0.85; giver to taker at a hand-over 0.78-0.90 (the `exchange()` search needs this room).
- Any person is at least 0.45 m from a set box or post, measured to the body centre. Pets: pup 0.22 m radius, deer 0.2 m half-width, 0.55 m nose to centre.
- During a bow, the head moves forward about 0.55 x bow (rad) metres: no bow over 0.25 rad while another head is within 0.9 m.
- Arms: no gesture target farther than 0.88 x arm length from the shoulder, so the elbow always bends at least about 30 deg. Children's arms are short: hand targets stay within 0.30-0.40 m of the shoulder.
- No path passes within 0.70 m of a standing child. A walk after a hand task starts at release + turn time, or is a side step under 0.45 m (learnings: automatic pre-turn).
- Starting marks are given to +-0.15 m. WP-A confirms them with the spacing solver and `CHECK=1 node direction.mjs` after updating its `W` table.

## 1. New shot list: 70 shots become 40 (register 15; median 4.2 s, no interaction cut under 4 s)
| # | Time (s) | Content | Camera (fam) | Replaces v4 |
|---|---|---|---|---|
| 1 | 0.00-6.00 | HOOK: the three children wave at the lens at the table, Granny smiles; the camera pulls back and rises to show the pavilion in the snowy village | P to H: from (0.1,1.05,-9.9) look (0,0.8,-12.7) fov 38 to (1.6,3.2,-6.2) look (-0.6,0.9,-11.5) fov 44 | 1 |
| 2 | 6.00-12.00 | Granny brings the dough; Biscuit trots in from the east (pan right at 9.4) | G, look2 (0.8,0.6,-11.6) | 2+3 |
| 3 | 12.00-16.22 | Teo pinches the dough from his own place, Granny sees and smiles; Pip goes to the rope | P | 4+5 |
| 4 | 16.22-18.40 | Granny starts the wish, singing to the children | C | 6 |
| 5 | 18.40-23.30 | Rings 1-2; Teo and Ama wish to each other | W from (2.4,1.5,-8.4) look (0.4,1.6,-12.6) fov 46: rope, roof bell and table in one frame | 7+8 |
| 6 | 23.30-25.50 | Ring 3; the neighbours look up and wave | W | 9 |
| 7 | 25.50-34.00 | Cutting, west to east: Teo, Ama, Pip, then all lift their shapes to the lens | C dolly (-0.75,1.1,-10.8) to (0.75,1.1,-10.8), look x follows | 10-13 |
| 8 | 34.00-38.50 | Granny takes the tray and slides it in on "cheer" | G from the SW (-0.4,1.6,-10.6) look (-1.0,0.8,-13.0) fov 40 | 14+15 |
| 9 | 38.50-42.40 | The children count, turned toward the oven; "shine bright" glow | G, faces 3/4 toward the oven (camera left) | 16+17 |
| 10 | 42.40-46.82 | Teo squeezes green and licks his finger; Ama starts the pink dots | P dolly west to centre | 18+19 |
| 11 | 46.82-50.88 | Pip drizzles yellow, then a crane up to a 45 deg high angle: the three iced cookies with the three faces (no top-down) | P to high | 20+21 |
| 12 | 50.88-53.08 | Icing on Teo's nose, they laugh | C | 22 |
| 13 | 53.08-55.02 | The first star | S | 23 |
| 14 | 55.02-59.26 | Granny wishes everyone; Ama holds the heart to her chest | G | 24+25 |
| 15 | 59.26-64.00 | Pip, then Teo, put their own cookie in their box, fold it, tie it, hug it | P 3-shot | 26+27 |
| 16 | 64.00-67.98 | Ama packs her heart; Granny lights the lantern; they set off | P | 28 |
| 17 | 67.98-75.94 | Down the lane, the arch wakes | L, one tracking move ahead of them | 29+30 |
| 18 | 75.94-82.46 | Mr Ono sweeping as they arrive | G | 31 |
| 19 | 82.46-88.90 | Ono turns; Pip offers; the hand-over with eyes, thanks, the sniff | P side-on 2-shot, push in from 87.5 | 32-34 |
| 20 | 88.90-92.70 | Porch lamp one; goodbye wave | W | 35 |
| 21 | 92.70-97.20 | To the yellow house; Nico comes out of the gate | L | 36+37 |
| 22 | 97.20-102.04 | Ama gives Nico; Bea lights her lamp; Nico gives Bea (see item 7) | P from (-3.95,1.35,1.9) look (-4.05,0.85,-0.45) fov 36, push to z 1.6 | 38+39 |
| 23 | 102.04-109.40 | Biscuit and Teo find the prints, everyone follows along the hedge | I to L, one move | 40+41 |
| 24 | 109.40-114.00 | Round the hedge: the gasp, sleepy Santa | G push-in | 42+43 |
| 25 | 114.00-118.20 | Teo gives his bundle | P profile, camera east (0.65,1.1,4.75) look (-1.4,0.85,4.0) | 44 |
| 26 | 118.20-122.60 | Santa opens it, bites, chews, laughs, breaks the rest in two | C | 45 |
| 27 | 122.60-126.34 | One half to Clover, one to Biscuit; friends arrive | W | 46+47 |
| 28 | 126.34-134.26 | Four bells, one turn each, held | G, bench-axis camera: bench frame (0,4.0) = world (-2.79,1.25,7.02), look (-1.31,0.85,3.85) fov 38, slow push 0.3 m | 48-51 |
| 29 | 134.26-136.54 | Santa rises; the children's first ring wakes the tree, cause and effect in one frame | W | 52 |
| 30 | 136.54-140.60 | Mr Ono leads the wish | G | 53 |
| 31 | 140.60-142.575 | The star blazes; Santa beckons; everyone walks into the dance lines (visible, no hidden re-mark) | W | 54 |
| 32 | 142.575-146.70 | Dance bars 1-2 | I | 55 |
| 33 | 146.70-150.88 | Bars 3-4 | G | 56+57 |
| 34 | 150.88-155.06 | Snow: everyone looks up; spins staggered | G | 58 |
| 35 | 155.06-159.24 | Bells; Teo and Santa step together | P to G | 59+60 |
| 36 | 159.24-163.42 | High five, then a lateral move to Ono and Granny joining hands | P lateral | 61+62 |
| 37 | 163.42-167.60 | Bells to the lens; "shine bright", the star twinkles | G to W | 63+64 |
| 38 | 167.60-173.87 | "Merry Christmas everyone", then the farewell: Santa waves and leaves, everyone waves him off | G | 65+66 |
| 39 | 173.87-178.05 | Cheer jumps, then bunny hops | P | 67+68 |
| 40 | 178.05-184.80 | Sway, the last spin and jump, rising over the lit village | G to H | 69+70 |
Light keys, DOF and `hq` stay as generated by `direction.mjs`; only `S` changes. Cuts are kept at 34.0, 42.4 and 59.26, where props legitimately change place (time ellipsis; see item 16).

## 2. Register items: change, time, file, package
**1. Opening (0-6).** Shot 1 opens on the faces. HANDS: `pip/teo/ama R(0.3,1.9,G.wave)` staggered 0/0.15/0.3 s. GAZE: kids `'cam'` 0-2.6, then the pup at 9.4. MOOD: kids `0 G`, Granny `0 P`. Files: direction.mjs, Xmas57.js (WP-A).

**2. Activity sections (kitchen 6-68).** The kitchen becomes seven beats of 4-10 s, each with its own camera axis and action: dough (A, SW 3/4), bell (B, east, Pip moves), cutting (front dolly), oven (SW, faces toward the oven), decorating (dolly, then a crane), star and wish (sky insert, then the front), packing (3-shot). A physical move of the group was rejected: the 1.36 m aisle behind the table holds Granny, the oven tray and three children (clip risk). WP-A.

**3. Look at the task or the partner (12-34 and throughout).** GAZE edits (Xmas57.js, WP-A):
- 15.4 Teo `'cam'` becomes `'granny'`; Ama at 16 `'cam'` becomes `'granny'`. 16.22-18.9: Granny looks at pip (16.3), then teo (17.2); all kids look at Granny.
- 20.2-23.3 (Teo and Ama's line): Teo to ama at 20.4, Ama to teo at 21.0, Pip to the rope at 20.2 and to BELLCOTE at 21.0.
- 25.5-31.96: each child looks at their own cutter only from 0.5 s before their press until the lift, then up at a neighbour ("look, mine!"): Teo to ama at 27.6, Ama to pip at 29.7, Pip to teo at 31.8. Watchers look at the cutting child's hands, never at the lens. The lift to the lens (32.4-33.6) stays.
- Head pitch at table tasks is capped at 15 deg down. The rest comes from `eyeLookDown` up to 0.5 (gaze solver in Xmas57.js; key weight in Xmas57Face.js, WP-C). This fixes the faces hidden under hats at 25-50 s.
- Hand-overs: see items 6-8. Singing to someone: the singer looks at the addressee; the lens only on "Merry Christmas everyone" (55.0, 167.6) and the bell-to-lens beats.

**4. Each child's own action (43-64).** Kitchen marks re-spaced and re-ordered west to east, **Teo -0.70, Ama 0.00, Pip +0.70** (z -12.74); v4 had 0.41-0.45 m between children. Teo now sits next to the dough bowl and pinches from his place, with no walk behind Ama. That removes the cause of the 0:14 head clip. Order of solo actions, west to east, singers following the actor (`singersOf` R2/R3 lines: teo, ama, pip):
| Beat | Teo (west) | Ama (centre) | Pip (east) |
|---|---|---|---|
| Cut | press 27.1 (tree, patch x -0.5) | press 29.2 (heart, patch -0.12) | press 31.4 (star, patch 0.46) |
| Ice | 43.3-45.3, green iced 43.95; licks his finger 45.0-45.6 | 45.3-47.4, pink iced 46.1 | 47.4-49.6, yellow iced 48.2 |
| Watching | claps softly for Ama's dots | hands on the table edge, leans to Pip's star | holds her bag ready, bounces |
| 55-59 | wipes his nose icing with a sleeve (51.0-52.0), sings to Granny | heart to her chest 57.5 | star to the sky 53.1-56.1, back on the cloth |
| Pack | box 61.0-62.6, hug 62.94 | box 63.1-64.7, hug 65.04 | box 58.9-60.5, hug 60.84 |
Files: Xmas57.js journeys (Teo `start [-0.70,-12.74]`, delete the 10.7-16.9 sneak walk; Ama `[0,-12.74]`; Pip back to `[0.70,-12.74]`; delete the 41.3/41.6 re-marks), HANDS, BOW (Teo 13.0 pinch bow 0.34 becomes 0.2), singersOf (WP-A). CUT_ kinds and patches, bag rests, cookie spots: Props.js (WP-B, item 16 table).

**5. Collect the cookies before leaving (59-68).** At the 59.26 cut each child has an open paper box in front (Teo (-0.70,-12.45), Ama (0,-12.45), Pip (0.70,-12.45)) holding two plain cookies, with their own iced cookie on the cloth beside it. On screen each child picks up their iced cookie (0.4 s), lays it on top (0.4 s), folds the two flaps (`open` 1 to 0, 0.4 s) and twists the ribbon with both hands (bow grows under the hands, 0.4 s), then hugs (existing hug times). Ama has held her heart since 57.5 and puts it straight in. The tray is at TRAY0 by Granny after the cut (consistent ellipsis). Shot 16 ends with the children turning to leave at 66.6 (walk east behind the table), and the lane at 67.98 continues it. Files: Props.js and Set.js (WP-B); the walk at 66.6-67.97 is in Xmas57.js (WP-A).

**6. Hand-over with eye contact and thanks (Pip to Ono, 82.5-88.9).** Pip's mark is (-4.85,-4.00), 0.81 m from Ono at (-5.60,-4.30) (v4: 0.67). Ono's bow at the take goes from 0.4 to 0.25 rad and his crouch from 0.12 to 0.08. Sequence: 83.2 eyes meet and Ono smiles; 84.75 Pip offers, looking at his face; 85.3-85.9 both glance at the parcel for the grip; 86.1 eyes back on each other; Ono nods (BOW 0.15, 86.2-86.7) with face `T`; Pip `P` and a little bounce. 86.8 sniff `B`; 87.6 Ono looks at Pip again and puts his free hand on his heart (left hand to `G.heart`, 87.6-88.4); Granny, Ama and Teo look at Ono and smile. Files: Xmas57.js marks, GAZE, BOW, CROUCH, HANDS (WP-A); Face MOOD (WP-C).

**7. Giving scene clear of foreground (93-104).** On the open lane between the hedge and the fence: **Ama (-3.30,-0.60) facing -90; Nico (-4.10,-0.60) facing +90**, 0.80 m apart. **Bea in her gate opening (-4.95,0.15)**: she lights the lamp at 100.3 with her left hand, then steps to (-4.70,0.05) at 100.6-101.0. Nico turns to her (98.3-99.9, about 133 deg at 85 deg/s) and gives at 101.6 through the opening. The hand-over line crosses the fence line at z 0.04, inside the opening, 0.34 m from the post. Bea's bow drops from 0.4 to 0.3. Onlookers stand north of the exchange, out of the lens line: Pip (-3.35,-1.75), Teo (-2.60,-1.55), Granny (-3.75,-2.60); Biscuit at the prints (-3.9,-1.55). Shot 22 camera: nothing between lens and hands; hedge and fence fall outside the 36 deg frame. Removes v4 highs at 97-102 s (Bea's forearm) and 103.4 s (Bea's hand in her house). Nico's 103.9-106.1 mark moves to (-5.10,0.00), 0.57 m from the kitten (v4: 0.26, his hand in the kitten). WP-A; Bea's switch point and exchange: WP-B.

**8. Santa: one turn per child, space, no crowding (109-134).** Seated Santa keeps his pelvis square on the bench (heading -25). Two hand-over spots used alternately, so each is free for 4 s. Bench frame: x = Santa's left, z = forward; world = (-1.1 + 0.906x - 0.423z, 3.4 + 0.423x + 0.906z).
| Spot | Bench (x,z) | World (x,z) | Use |
|---|---|---|---|
| G_L | (0.41,0.78) | (-1.06,4.28) | Teo parcel 116.58, Teo bell 127.02, Ama bell 131.16 (left hand) |
| G_R | (-0.41,0.78) | (-1.80,3.93) | Pip bell 129.10, Nico bell 133.14 (right hand); Biscuit's half 122.95 |
| Teo watch | (0.30,1.10) | (-1.29,4.52) | Teo 117.6-126.3 |
| Wait_L | (1.00,1.45) | (-0.81,5.14) | Ama 114-129.9 |
| Wait_R | (-1.00,1.45) | (-2.62,4.29) | Pip 114-128.0; Nico 130.0-131.9 |
| Done_L / Done_L2 | (1.60,0.50) / (1.40,1.30) | (0.14,4.53) / (-0.38,5.17) | Teo after 128.1 / Ama after 132.3 |
| Done_R | (-1.70,0.60) | (-2.89,3.23) | Pip after 130.2 (path keeps 0.77 m from Wait_R) |
| Clover feeding | nose (-0.47,3.70), body to (0.55,3.85) | | walks 0.6 m west on its own heading 121.0-122.4, stays beside Santa until 140.2 |
| Biscuit | waits (-3.0,4.75); eats at the footstool's right end (-1.46,3.65) | | trots in 122.3-122.9 via (-1.95,4.45), back 124.0-125.0 |
| Adults | Granny (-3.35,3.95), Ono (-4.20,4.60), Bea (-3.35,5.35); Nico beside Bea until 129.6 | | arrivals route along x <= -4.2, then east |
Per bell (T = 127.02 Teo, 129.10 Pip, 131.16 Ama, 133.14 Nico): walk in from the wait spot T-1.75 to T-0.5 (0.75-0.93 m, at most 0.62 m/s). Santa offers at T-0.45 with the hand on that side; the child takes at T. "Thank you" from T+0.1 to T+0.6: nod (BOW 0.15), face `T`. Show the bell from T+0.5 to T+1.1: a quarter turn to the lens, bell lifted to the chin line, `H` accent. Exit after Santa's release, with pre-turn, to the Done spot. Nico instead side-steps 0.4 m outward at 133.7-134.2, clear of STAND before Santa rises at 134.3. Santa's bow at each give drops from 0.45 to 0.15 rad (head clearance 0.03 m at 0.45). His chest turns at most 20 deg toward the taker. **Bell ownership changes so each child gets their outfit colour:** bell3 green to Teo, bell1 red to Pip, bell4 purple to Ama, bell2 blue to Nico. Props.js exports this as `BELL_ORDER`. Files: Xmas57.js journeys, faces, BOW, GAZE, belt-bell visibility times from `BELL_ORDER` (WP-A); Props.js BELLS, `lap`, lantern rest (WP-B).

**9. Eating progresses (118-125).** Santa eats **Teo's tree cookie** from Teo's green box (the star stays Pip's, see 16). Stages: 117.8 out of the box; 118.4 bite 1 (stage 1, crumbs 4); chew 118.5-119.4 (jaw 3 cycles, `B`); 119.8 bite 2 (stage 2); chew 119.9-120.4; laugh 120.5-121.7, holding the remaining 55 % piece away from the beard; 121.9-122.6 breaks it with both hands into two bitten halves. Then the left hand gives halfA to Clover's nose (122.75); the right hand lays halfB on the footstool's right end for Biscuit (122.95, Santa's bow 0.45 allowed: nobody within 0.9 m of his head). Clover chews 122.8-124.0 (head bob 2 Hz); the half shrinks in three steps (1, 0.6, 0.25, 0) with crumbs. Biscuit eats 123.0-124.0 the same way. Nothing scales to zero in one move. Files: bite meshes and crumbs in Set.js; `eatAt(name,t)` schedule in Props.js (WP-B); jaw and chew in Face.js (WP-C); the stage applies `eatAt` in place of the line `halfA/halfB scale 123.45-123.9`, removes the star-clone halves, and adds pet head bobs (Xmas57.js, WP-A).

**10. Motivated transitions and a shared farewell.** 134.26: Santa rises with open arms ("let's ring!"); the children ring and the tree's first tier lights in the same frame (shot 29). 140.0-140.6: Santa beckons; 140.2-142.5: everyone walks visibly to the dance places (`HOME57`), staggered in this order to avoid crossings: Teo 139.8, Santa 140.0, Pip 140.2, Ama 140.35, Nico 140.5, Bea 140.6, Granny 140.7, Ono 140.8; Clover 140.2-142.7 to (2.35,3.9). This **removes the hidden `DANCE_CUT` re-mark** (Xmas57.js `J()`; `solveJourneys` stopAt and `solveField` start move from DANCE_CUT to BAR1 in Space.js call sites, WP-A). Farewell bars 14-15 (169.69-173.87): everyone turns to Santa as he walks east; children take two steps after him and wave (`BY`); Granny blows a kiss; Bea waves with both hands at shoulder height; Ono waves and bows slightly. Faces `A` (fond). Gaze EXIT from 169.9 for all. Dance.js (WP-C) and Xmas57.js gaze (WP-A).

**11-12. Dance: varied per person and over time; staggered turns with real steps.** See section 3. Dance.js (WP-C).

**13. No foot sliding, robot walk, stiff elbows or snap turns; gestures use the whole body.**
- Feet: any root move over 1.5 cm from the planted-foot centre (solver nudges, `solveField`, dance offsets) triggers a step. The side slide `SL` (0.34 m with feet planted) is removed. Dance moves supply their own footfalls through `danceFeet(n,t)` (Dance.js exports it, WP-C; the Xmas57.js stepper uses it, WP-A).
- Walk (Xmas57.js overlay, no change to the shared Hill45Rig): pelvis yaw +-5 deg, chest counter +-4 deg, arm swing 18 deg opposite the legs with 20 deg elbow bend, a 1.5 cm heel-strike dip, head steadied.
- Elbows: every target is clamped to 0.88 arm length (Dance.js `at()`, WP-C; Xmas57.js `rel()`, `G` and habits, WP-A); `reachPalm` keeps a minimum 15 deg elbow bend (Hands.js, WP-C).
- Turns: the head leads by 0.12 s, the chest by 0.06 s, then the hips. Face keys get duration >= angle / 90 deg/s (Teo's 161.3 key 0.45 s becomes 0.9 s). Spins use stepping pivots (6 plants per 360 deg).
- Whole body: each arm gesture adds 30 % chest follow toward the hand, a 2-3 cm knee dip on accents and a 5 deg head tilt (Xmas57.js pose pass, WP-A).

**14. Expressions follow the activity.** See section 4. Face.js (WP-C).

**15. Holds.** Section 1: 40 shots; hand-overs held 4.2-7.9 s. WP-A.

**16. Props keep look, place and owner across cuts.**
| Prop | Owner | Fix | Pkg |
|---|---|---|---|
| Cutters | per child | no `hidden` at 34.0 (that time is now inside shot 7); they rest on the cloth until the 42.4 cut. Kinds: Tree rest -0.72 press -0.5 (Teo); Heart rest 0.1 press -0.12 (Ama); Star unchanged (Pip) | B |
| Dough on the board, extra cookies | table | dough hides at the 42.4 cut (not 34.0, mid-shot); the 6 extras are on the tray from 0 s (no pop-in at 33.0) | B |
| Named cookies 32.5-34 | per child | the children lay them on the board at 33.6-33.95 (no jump at 34.0); they go into the oven by the cut at 34.0 on the tray | B |
| After baking (42.4 cut) | | heart on the tray at -0.12 (in front of Ama); tree on the cloth (-0.62,-12.47); star on the cloth (0.62,-12.47); Granny re-marked at the table (-1.36,-12.56) on the same cut (v4 left her at the oven while the tray was on the table) | A+B |
| Icing bags | per child | rest from 42.4: pink (-0.33,-12.58), green (-0.95,-12.66), yellow (0.36,-12.58); no TIDY jump at 59.26 | B |
| Boxes (bundles) | Red Pip, Green Teo, Yellow Ama | each holds 2 plain cookies plus its owner's iced cookie (v4: every box held star, heart and tree) | B |
| Tree cookie | Teo | goes into Teo's green box and is what Santa eats (v4: Pip's star, out of Teo's box) | B |
| Star cookie | Pip | goes to Mr Ono in Pip's red box | B |
| Bells | see item 8 | colour per child, kept through the dance | A+B |
| Granny's lantern | Granny | rests on the counter at (-2.55,-11.25), clear of the dough-bowl pick-up (open highs 6.7-8.7 and 64.5 s); set on the bench at bench (-0.55, 0) to leave room for Teo's parcel | B |

**17. Validated on the final build.** Section 7.

**18. Framing never cuts people or hides an interaction.** Section 1 cameras. Ono's dance home moves to (-4.45,4.75) (Dance.js `HOME57`, WP-C), out from behind Nico (4 deg apart in v4). The top-down shot 21 is gone. Acceptance: `CHECK=1` shows no `cut at edge` for any face over 10 % of the frame, and no shot's subject `behind` anything at 40 % or more.

## 3. Dance vocabulary (Xmas57Dance.js, WP-C), bars 1-20 from 142.518, 2.0898 s each
Moves (arm targets in arm lengths, all at or under 0.88): **SH** bell shake at shoulder height (0.55, 0.35, 0.35), other hand low; **MA** march on the spot, knees up 6-8 cm, bent arms pumping low; **ST** step-touch, 0.22 m side step on beat 1 and close on beat 2, feet planted when not lifting; **CL** clap at the chest with a knee dip; **RK** weight-shift rock, arms low and loose, head tilt; **TW** low twist, hips and chest +-25 deg, elbows bent; **BB** Santa's belly bounce, palms on the flanks (`G.belly`); **LU** look up at the snow or star, palms up forward at waist height; **WG** wiggle, hips side to side, hands low in front; **WV** one-hand wave at shoulder height (y 0.40); **BY** farewell: turn toward Santa, wave at shoulder height, kids 2 x 0.2 m steps east; **JV** cheer jumps with arms up capped at y 0.55 (at most 2 bars per person); **HO** bunny hops with paws at the chest (0.15, -0.10, 0.30); **SP** stepping spin, 6 plants per 360 deg, arms out low; **HF/HG/HH/WL/FP** unchanged. Removed: SL (slide) and SW (overhead sway).
| bar | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pip | SH | MA | ST | JV | LU | SP | SH | HO | CL | MA | SH | LU | WV | BY | BY | HO | WG | ST | CL | FP |
| teo | SH | HO | WG | JV | LU | WG | SH | ST | HF | HG | SH | LU | WV | BY | BY | JV | HO | MA | WG | FP |
| ama | SH | ST | TW | ST | SP | LU | SH | TW | ST | CL | SH | LU | WV | BY | BY | TW | ST | SP | CL | FP |
| nico | CL | SH | MA | ST | LU | CL | SP | SH | MA | ST | SH | LU | WV | BY | BY | ST | MA | CL | SH | FP |
| granny | CL | RK | CL | RK | LU | RK | CL | ST | HH | HH | CL | LU | WV | BY | RK | CL | RK | CL | RK | FP |
| ono | RK | ST | RK | CL | LU | ST | RK | ST | HH | HH | RK | LU | WV | BY | ST | CL | RK | ST | RK | FP |
| bea | CL | ST | TW | JV | SP | ST | CL | TW | ST | CL | TW | LU | WV | BY | TW | ST | CL | TW | ST | FP |
| santa | BB | ST | BB | JV | LU | BB | ST | ST | HF | HG | BB | LU | WV | WL | WL | WL | WL | WL | WL | WL |
Bar 8 keeps the MEET step-together (Santa and Teo; Ono and Granny). Spins are staggered: Ama and Bea in bar 5 (Bea +0.5 s), Pip bar 6, Nico bar 7, Ama again bar 18. `LAG` is widened to 0-0.35 s (nico 0, ama .05, pip .12, teo .2, ono .03, granny .1, bea .17, santa .25), so no two people hit an accent on the same frame. Adults never hop or spin, except Bea's one gentle spin. Granny's and Teo's dance squat depth is cut 30 % (open medium faults: thigh into skirt, shin into thigh). Bell rings (`RINGS`) still land on the sung words through SH or LU.

## 4. Expression cues (Xmas57Face.js `MOOD`/`ACCENT`, WP-C; codes as in `PRESET`)
New preset **A** (fond goodbye) = S + browInnerUp 0.3. Watchers never sit at N during an activity; they use C (curious) or W 0.5.
| Time | Who | Cue |
|---|---|---|
| 0-2.6 | kids / Granny | G wave / P |
| 9.4 | kids | W .5 accent (Biscuit arrives) |
| 12.2 / 13.9 / 14.6 | Teo | H (mischief) / O .6 caught / G |
| 25.5-34 | the cutting child / the others | F during own press, P after / C |
| 36.7 / 41.6 | all | W .6 (cheer) / O, then G (shine bright) |
| 42.4-50.9 | the icing child / the others | F, then P / C; Teo `tongueOut` .7 at 45.0-45.6 |
| 59.3-65.6 | each packer | F while packing, P on the tie, T on the hug |
| 83.2 / 86.1 / 86.8 | Ono | O .6 / T / B |
| 84.3 / 86.1 | Pip | H / P |
| 97.6 / 97.7 / 101.7 | Ama / Nico / Bea | P / T, then G 98.6 / T, then G |
| 109.4 / 110.4 / 111.9 | kids | O .8 gasp / W excited / C curious (replaces D .45) |
| 113.98 | Teo | C .6, then P 115.2, G 116.6 (replaces D .8) |
| 110.5-117.2 | Santa | Z, yawn 112, D .5 113, O 116.6, T 117.2 |
| 118.4-120.4 / 120.5 / 121.9 | Santa | B during chews / L / G |
| 114-T | waiting child | W .5 plus a bounce on the toes |
| T+0.1 / T+0.5 | bell taker | T / H accent showing the bell |
| 150.9, 165.5 | all | W (LU bars) |
| 169.7-173.9 | adults / kids | A / G, then A at 171, G at 173 |
Chewing: `jawOpen` 0.15-0.3 at 3.3 Hz in the chew windows, mouth closed between (Face.js). Blink on any head turn over 45 deg; never blink during a hand-over's eye contact (84.9-86.1, 97.3-97.8, 101.4-101.8, T-0.3 to T+0.3).

## 5. Open faults from preview 4 (14 high) and where each is fixed
| v4 high | Fix | Pkg |
|---|---|---|
| Granny forearm in lantern and counter 6.7-8.7, 64.5 | lantern rest moved (16) | B |
| Granny forearm in oven 37.6-39.1 | after the slide-in she side-steps 0.15 m south (37.7-38.3) | A |
| Ono hand in wall 81.6-83.6 | lean point 0.1 m off the wall face; the hand leaves along the handle, away from the wall | B |
| Bea forearm and torso 97-102; hand in her house 103.4 | new gate staging (7) | A+B |
| Nico hand in kitten 105.8 | mark 0.57 m from the kitten (7) | A |
| Santa forearm in torso 128-133 (twice) | bells on the sides (in flight) plus the G_L/G_R staging with the same-side hand (8) | A+B |
| Granny and Bea forearm in torso 132-136 | they now stand at the side group; claps 134.4-135.6 held 0.12 m in front of the chest | A |
| Granny hand in Ono 161-163 | snug cuffs (in flight); HH palms 0.03 m apart | C |
| Santa forearm in torso 163.5 | bar 11 is now BB (hands on the flanks), not WV | C |
Mediums and lows are re-gated after the build. The kitchen spacing removes most table forearm and head faults. The dough bowl rest goes from y 0.46 to 0.466 (2.4 cm into the table); the kitten moves 4 cm off the step edge (tail 3 cm). Bell handle sockets are raised 2 cm.

## 6. Work packages (non-overlapping files; all start from the open-faults stream's final state)
| | WP-A Blocking, camera, timing | WP-B Props and set | WP-C Performance |
|---|---|---|---|
| Owns | `projects/ep57.../direction.mjs` (+ regenerated shots.json), `Xmas57.js`, `Xmas57Space.js` | `Xmas57Props.js`, `Xmas57Set.js` | `Xmas57Dance.js`, `Xmas57Face.js`, `Xmas57Hands.js` |
| Items | 1, 2, 3, 4 (marks, singers), 6, 7, 8 (marks), 10 (visible walk, gaze), 13 (walk overlay, stepper, turn timing, chest follow, `rel` clamp), 15, 18 (cameras, CHECK `W` table), pet head bobs | 5, 7 (switch point), 8 (BELLS, `BELL_ORDER`, `lap`), 9 (bite meshes, crumbs, `eatAt`), 16 (all props) | 10 (BY), 11, 12, 13 (`danceFeet`, `at()` clamp, elbow bend), 14, 18 (`HOME57`), lip and blink rules |
Frozen interfaces (agreed now, so the three can be built in parallel):
1. `Xmas57Props.js` exports `BELL_ORDER = [['bell3','teo',127.02],['bell1','pip',129.10],['bell4','ama',131.16],['bell2','nico',133.14]]` and `eatAt(name,t) -> {stage 0..3, crumbs 0..1}` for `cookieTree`, `halfA`, `halfB`. Xmas57.js reads both; until they exist it falls back to v4 behaviour.
2. `Xmas57Set.js` provides the props `halfA`/`halfB` (bitten tree halves) with `bite(stage)`, and on each box `tie(k)` and `hero(on)`. Xmas57.js stops cloning the star for the halves.
3. `Xmas57Dance.js` keeps the names `BAR1`, `barAt`, `danceK`, `danceOffset`, `danceBody`, `danceArm`, `HOME57` and `DANCE_CUT` (no longer used for a re-mark), and adds `danceFeet(n,t) -> {Left,Right: {dx,dz,h,lift}} | null`.
4. The timeline in this plan is fixed: bell T, eat stages, hug times, the dance-walk start times and the shot times.

Order: the three packages build in parallel. Then WP-A integrates last: it switches the stage to the new exports and runs the solver, CHECK, the full clipping gate and lip-sync. A failed gate goes back to the owning package. No package edits another's file. Shared engines (Hill45Rig, Joy1Deer, Roof45Rig) are not touched.

## 7. New assets (flag)
- **None needing Blender or Meshy beyond the in-flight cast v4.** Code-built in Xmas57Set.js (WP-B): bitten tree cookie stages 1-2 (2-D outline minus a 3 cm bite arc), two irregular bitten halves, a crumb instancer (12 spheres of 4 mm), and the box states (2 plain cookies inside, hero slot, ribbon and bow that grow under the hands).
- **Check, not build:** Teo's cast must have `tongueOut` for the finger lick; if it is missing the fallback is `mouthWow` with his finger at his lips (Face.js). The pup and deer chew bobs use head-bone rotation from the stage, with no rig change.

## 8. Acceptance before preview v5 (register 17, 18; CLAUDE.md gate rules)
1. `DRY=1` and `CHECK=1 node direction.mjs`: 40 shots, shortest at least 1.9 s; no face cut at an edge; no subject hidden 40 % or more.
2. The spacing solver report: no pair under the section 0 minimums at any 0.1 s sample in 6-68, 82-105 and 109-185 s.
3. The full clipping gate (`check-clipping.mjs 57`): 0 high; mediums only where contact is declared (bells in hands, joined hands, Clover's nose at Santa's hand).
4. `check-all 57`: lip-sync at least 0.55 for every singer, mouth closed off-line, blinks every 2.5-5 s.
5. Draft stills at every cue time in sections 2 and 4 (eye target within about 10 deg, head pitch at most 15 deg at the table, cookie stages visible at 118.4, 119.8, 122.6 and 123.4). The register goes item by item into `v5/applied-v5.md`.
6. Low-resolution preview only; 4K stays blocked until the user approves it through `tools/render/approve.mjs`.
