# Ep 58 natural motion: status (worker B)

## Stage 1 (2026-12-16): runtime + stage + performance, node-tested

What works
- Runtime in `client/src/engine/human/` (util, Clip, MotionLib, Planner, FootLock, Balance, Limits, Gaze, Idle, Emotion,
  Secondary, Director, HumanBody, HumanStage). The stage `client/src/engine/Manger58Natural.js` extends Manger58Stage and loads
  the v3 cast (`/media/episode-58-cast/v3/`). Opt-in only: shot setting `manger58Move: 'natural'` or `humanMotion: 'natural'`.
  `SceneEngine.js` change = 1 import + 1 branch (backup `backups/SceneEngine.js.2026-12-16`; byte diff verified to be only those
  two lines). Old shots still build `Manger58Stage` exactly as before.
- The performance is data: `performance.json` (marks, routes, gaze keys, emotion tracks, actions per lyric time, cast params).
- The pose is a pure function of t: posing t, then t+37, t-5, then t again gives identical bones (max difference 0).
- Mocap: A's library is loaded in node (walk_slow for walking, idle_stand_b ping-ponged for idle texture; synthetic clips fill
  categories the library lacks). Loop clips: the last frame is NOT a repeat of the first unless `meta.loopDuplicate`.
- Rig v3: grips drive all four finger chains, ForeArmTwist takes half the hand roll, RobeFront/L/R follow the thigh when it pitches
  > 0.15 rad, springs drive the Robe/Cloak/Veil/Hair/Sash/Beard chains (hem lift from knee flexion).

Measured (`node projects/ep58-away-in-a-manger/natural/check-natural.mjs --both`, 0-288.9 s at 30 Hz), old -> natural
| metric | Mary old | Mary natural | Joseph old | Joseph natural |
|---|---|---|---|---|
| cadence (steps/s) | 3.09 | 2.06 | 2.44 | 1.75 |
| step / leg at avg speed | 0.34 @ 0.42 m/s | 0.55 @ 0.45 | 0.35 @ 0.38 | 0.52 @ 0.40 |
| planted contact speed p95 (m/s) | 0.676 | 0.000 | 0.445 | 0.000 |
| foot slide episodes (2+ frames) | 230 | 0 | 270 | 0 (one 1-frame toe flick at 176.27) |
| elbows < 8 deg while standing | 61.2 % | 0 % | 88.6 % | 0 % |
| elbow p5 / p50 (deg) | 7.2 / 7.2 | 21.6 / 29.7 | 7.2 / 7.2 | 16.2 / 19.8 |
| knees backward frames | 0 | 0 | 0 | 0 |
| head yaw > 300 deg/s frames (max) | 12 (893) | 0 (281) | 16 (989) | 0 (248) |
| lay-down hips drop / trunk tilt | 2.5 cm / 16 deg | 7.2 cm / 33 deg | - | - |
| pelvis lateral / vertical walking | 3.6 / 2.2 cm | 4.5 / 4.5 cm | 3.6 / 3.2 | 4.9 / 3.4 |
| palm-baby miss p95 / max | 0.058 / 0.065 m | 0.000 / 0.017 m | - | - |
| idle hand habits used | 0 | 5 | 0 | 6 |
Gates of check-natural: PASS.

Pictures: `node projects/ep58-away-in-a-manger/natural/strip.mjs mary 26.5,27.7,28.3,28.9,29.65,30.4 <out.png>` writes a
side + front stick-figure strip (no GPU). `strips/mary-lay1.png` (the first lay) and `strips/mary-stand.png` were checked: she bends at
hips and knees with a curved spine, both hands under the baby, arms never locked straight.

Next / open
- The lead: build and run the clipping gate (`tools/checks/check-clipping.mjs`) on a natural shot list; the stage's `collision()`
  reports the lay/lift/touch/lantern windows from the Director.
- Browser path of the motion library: `MotionLib.load()` reads `/media/motion-library/` (= `storage/media/motion-library/`),
  which does not exist yet; until it is mirrored there the browser build falls back to the synthetic clips (A or lead).
- Mary's pelvis vertical 4.5 cm at 0.45 m/s is at the top of the normal range; try a lower `swing`/drop when watching the draft.
- `performance.json` is imported from `projects/` by the engine; the production build resolves it, the dev server may need
  `server.fs.allow` for that folder (lead).
- A draft preview (`preview.mjs --draft`) once port 5198 serves a build with the branch.

## Stage 2 (2026-12-16): the gates (motion-qa + clipping findings)

motion-qa (`STUDIO_URL=http://localhost:5198 node tools/checks/motion-qa.mjs 58`, run here in node):
first natural run 31 critical / 27 high / 404 medium / 28 low -> now **0 critical / 28 high / 271 medium / 27 low**.
The 28 highs: 26 "Character collisions" are copied from the OLD clipping report (made before these fixes: re-run the clipping
gate) + 2 "Legs hidden by garments" (garment hem below the knee: a mesh/rule question, see open points). No high is from the
motion itself. Foot sliding 1 high + 167 medium -> 0 + 23; motion discontinuities 29 critical + 23 high -> 0 + 0 (144 medium spikes).

What changed (all in the natural stage, human/*, performance.json; v1 untouched)
- Arm pops (root causes): the base stage's `avoid()` pushed a hand out of the manger box through the NEAREST face (it flipped
  between faces from frame to frame) and its box reached 0.38 m in front of the real rim; a time window in it switched on/off
  unblended. New continuous `Manger58Natural.avoid`: real rim extents, the point leaves along the line to the person's hips (zero
  at the face, continuous inside), plus the laid baby and (for Joseph) the carried baby. `reachPalm` re-solved the arm with the
  contact pole at any weight > 0.001, so the elbow jumped when a contact window opened: new `human/Reach.js` turns the elbow from
  where the free arm already has it toward the contact pole by the weight; the baby/other pole blends by weight (no switch). A
  touch's body bend was gated by the hand weight (bend jumped in at from-0.35 s): fixed in Director.
- Safety net `human/ArmBake.js`: at create() every frame (30 Hz) is posed with the live solvers and the arms' local rotations are
  recorded; any step over 18 deg/frame (chain relative to the chest) is replaced by a minimum-jerk slerp window; at pose time the
  baked arms are slerped and a small IK correction (elbow kept in its plane) puts a HELD palm (weight > 0.97) exactly on its contact.
  Cost: +9.8 s at create (node), 13.3 s total. Pose stays a pure function of t (tested: 0 difference out of order).
  Remaining raw repairs are short (0.17-0.4 s). Measured: 0 bone-frames over 25 deg/frame (was 73 groups, 86 over 45).
- Joseph's lantern: carried ahead of the right hip, elbow bent ~98 deg, forearm forward (was beside the thigh: forearm 11.5 cm in
  the torso, lantern 7.3 cm in the thigh; node probe now 0.0 cm for both at 2-25.5 s). JHOOK moved to [1.43, -3.6] so the hook
  (1.70 m) is in reach (it was 15 cm out of reach: the "18.9 cm off the lantern"); the palm puts the bail on the hook, the lantern
  stays in the hand until hung, the hand lets go after and leaves back and down. Lantern contact window: until hang + 2.4 s.
- Feet: the cartoon feet are 18 cm (Joseph) / 14 cm (Mary) wide and touch at bind: the stance is never narrower than the feet + 2 cm
  (measured from the meshes, `FootLock.measureFeet`), the step planner keeps the foot outlines >= width + 1.5 cm apart at landing and
  bows the swing around the standing foot. Node probe: 0.0 cm at all 12 listed times (was 1.4-3.1).
- Planted heel vs motion-qa: motion-qa's planted point is the ANKLE JOINT. In a heel strike that rolls about the heel the ankle
  joint must travel forward (ankle height x roll angle) while the heel contact stays still (my probe: 0.000 m/s). The heel-strike
  angle is now 0.05 rad (about 3 deg, realistic at 0.3-0.6 m/s), so the ankle travel is under the 5 mm band:
  slides Mary 115 -> 6 of 176 stances, Joseph 53 -> 17 of 189. On slopes the planted foot now lies along the ground line
  (heel and ball down) instead of resting on its highest point (that was the "floating feet" high).
- Standing pivot/replant steps put the pelvis 95% over the stance foot (centre-of-mass highs gone). Head pitch down limit 32 deg,
  the neck takes 55% of a nod (chin into neck). Robe/cloak panel springs swing outward only (soft 0.03 rad inward). Wrist bend
  kept within 76 deg of bind, in the bend plane only. Joseph's hands stay at his sides at the gate (7.5-11.6 s, data) where Mary is
  close behind him with the baby (his forearm was in the baby).
- The QA adapter's own loader got the v1 cast (bare names): the stage now asks any loader for 'v3/mary', so QA and the clipping
  gate see the v3 meshes (Mary's hem 10.6 cm, Joseph's 15.2 cm).
- check-natural: GATES PASS (walk peak 0.62 after Joseph's hook walk was lengthened to 10.6-24.55).

Not fixed here (need a decision)
- Legs hidden by garments (2 high): Mary's hem 10.6 cm (ankle 6.7 shows, knee 25.1 hidden), Joseph's 15.2 cm. The rule asks for the
  hem at the knee; for an ankle-length nativity robe that is a garment (C) or rule decision, not a motion fix.
- Gate leaf vs Joseph at 17.3 s (low): the reported point (1.4, 0.5, 0.8) is about 1.3 m from Joseph at that time; please check
  it in the new clipping run.
- Head vs neck 1.9 cm at 234-235.5: my node probe cannot separate the head and neck meshes (they overlap at bind, 6 cm at
  every time); the nod limit above should remove it; please confirm in the clipping run.

New tools: natural/pops.mjs (per-frame bone pops, `--why`), natural/meshpen.mjs (node skinned-mesh penetration probe for the
pairs above), natural/facing.mjs (the table below).

### Where they face on each sung line (for the camera re-solve)
Heading: degrees, 0 = facing +z (out of the stable toward the gate), 180 / -180 = facing the back wall, 90 = facing +x (east),
-90 = facing -x (west). "body / head" = the body's heading and the head's world yaw at 25% -> 75% of the line. The manger is at
(0, -6.3); Mary's lay and lift spot is (-0.20, -5.70) and her standing mark MBf is (-0.87, -5.37).
| line | time (s) | Mary at (x,z) | Mary body / head deg | Mary looks at | Joseph at (x,z) | Joseph body / head deg | Joseph looks at |
|---|---|---|---|---|---|---|---|
| 0 "Away in a manger, no crib for His " | 16.7-24.9 | -0.85, -0.90 -> -0.40, -3.35 | 174 / -160 -> 173 / 172 | baby -> joseph | 0.30, -0.56 -> 1.15, -2.94 | 161 / 162 -> 158 / 150 | ahead -> hook |
| 1 "The little Lord Jesus laid down Hi" | 24.9-32.5 | -0.20, -5.66 -> -0.20, -5.70 | 176 / 164 -> 175 / -168 | baby | 1.43, -3.60 -> 1.14, -4.50 | -161 / -173 -> -167 / -139 | hook -> baby |
| 2 "The stars in the sky looked down w" | 32.5-40.0 | -0.20, -5.70 | 175 / -173 -> 175 / -166 | star -> baby | 0.98, -5.65 -> 0.95, -6.00 | -174 / -124 -> -75 / -104 | star -> baby |
| 3 "The little Lord Jesus, asleep in t" | 40.0-47.8 | -0.20, -5.70 | 175 / -165 -> 175 / -164 | baby | 0.95, -6.00 | -75 / -105 -> -75 / -103 | baby |
| 4 "The cattle are lowing, the poor ba" | 49.3-57.2 | -0.20, -5.70 | 175 / -164 -> 175 / -165 | baby | 0.95, -6.00 | -75 / -103 -> -75 / -104 | baby |
| 5 "But little Lord Jesus no crying He" | 57.2-65.0 | -0.20, -5.70 | 175 / -164 -> 175 / -165 | baby | 0.95, -6.00 | -75 / -105 -> -75 / -103 | baby |
| 6 "I love Thee, Lord Jesus, look down" | 65.0-72.4 | -0.20, -5.70 -> -0.53, -5.54 | 175 / -163 -> -64 / -83 | baby | 0.95, -6.00 | -75 / -101 -> -57 / -105 | baby |
| 7 "And stay by my crib watching my lu" | 72.4-80.7 | -0.87, -5.37 | 112 / 88 -> 112 / 156 | joseph -> baby | 1.05, -5.31 | -77 / -91 -> -95 / -126 | mary -> baby |
| 8 "Away in a manger, no crib for His " | 86.4-93.7 | -0.87, -5.37 | 112 / 155 | baby | 1.05, -5.31 -> 1.19, -4.00 | -20 / -20 -> 6 / 6 | ahead |
| 9 "The little Lord Jesus laid down Hi" | 94.4-101.4 | -0.87, -5.37 | 112 / 155 | baby | 1.20, -3.90 | 0 / -75 | lamb |
| 10 "The stars in the sky looked down w" | 101.4-109.0 | -0.87, -5.37 | 112 / 148 -> 112 / 154 | star -> baby | 1.20, -3.90 | 0 / -70 -> 0 / -76 | star -> lamb |
| 11 "The little Lord Jesus, asleep in t" | 109.0-117.1 | -0.87, -5.37 | 112 / 112 -> 112 / 155 | baby | 1.20, -3.90 | 0 / -76 -> 0 / 0 | baby |
| 12 "The cattle are lowing, the poor ba" | 118.4-126.1 | -0.87, -5.37 | 112 / 155 -> 112 / 151 | baby | 1.20, -3.90 | 0 / 0 | baby |
| 13 "But little Lord Jesus no crying He" | 126.1-134.1 | -0.87, -5.37 | 112 / 155 | baby | 1.20, -3.90 | 0 / 0 | baby |
| 14 "I love Thee, Lord Jesus, look down" | 134.1-141.6 | -0.87, -5.37 -> -0.90, -6.05 | 169 / 151 -> 105 / 120 | baby -> star | 1.19, -3.96 -> 1.05, -5.31 | -174 / -174 -> -172 / -172 | ahead -> baby |
| 15 "And stay by my crib watching my lu" | 142.0-149.8 | -0.90, -6.05 | 105 / 119 -> 51 / 118 | baby -> manger | 1.05, -5.31 | -100 / -124 -> -100 / -126 | baby |
| 16 "Away in a manger, no crib for His " | 151.5-159.3 | -0.20, -5.70 -> -0.76, -5.42 | 175 / -164 -> -64 / -35 | baby | 1.05, -5.31 | -100 / -125 -> -100 / -85 | baby |
| 17 "The little Lord Jesus laid down Hi" | 159.8-166.9 | -0.87, -5.37 | 115 / 144 | baby | 1.08, -4.12 -> 1.02, -2.19 | 0 / 0 -> -2 / -2 | ahead |
| 18 "The stars in the sky looked down w" | 166.9-174.5 | -0.87, -5.37 | 115 / 144 | star -> baby | 1.00, -1.60 | -151 / -173 -> 178 / -174 | star -> ahead |
| 19 "The little Lord Jesus, asleep in t" | 174.5-182.6 | -0.87, -5.37 | 115 / 145 -> 115 / 144 | baby | 1.07, -3.39 -> 1.05, -5.31 | 178 / 179 -> -178 / -178 | ahead |
| 20 "The cattle are lowing, the poor ba" | 183.5-191.8 | -0.87, -5.37 | 115 / 145 -> 115 / 144 | baby | 1.05, -5.31 | -100 / -95 | baby |
| 21 "But little Lord Jesus no crying He" | 192.4-199.6 | -0.87, -5.37 | 115 / 144 -> 115 / 142 | baby | 0.33, -5.25 -> 0.15, -5.34 | -101 / -101 -> -112 / -99 | baby |
| 22 "I love Thee, Lord Jesus, look down" | 199.6-207.1 | -0.87, -5.37 | 115 / 146 -> 115 / 134 | baby -> star | 0.15, -5.34 -> 0.78, -5.26 | 142 / 175 -> 98 / 98 | mary -> ahead |
| 23 "And stay by my crib watching my lu" | 207.5-215.0 | -0.20, -5.70 | 116 / 145 -> 175 / -163 | baby | 1.05, -5.31 | -100 / -104 -> -100 / -121 | baby |
| 24 "Away in a manger, no crib for His " | 217.3-224.7 | -0.87, -5.37 | -113 / 169 -> 118 / 156 | baby | 1.05, -5.31 | -100 / -122 -> -100 / -121 | baby |
| 25 "The little Lord Jesus laid down Hi" | 224.7-232.4 | -0.86, -5.37 -> -0.20, -5.70 | 116 / 156 -> 175 / -166 | baby | 1.05, -5.31 | -100 / -122 -> -100 / -121 | baby |
| 26 "The stars in the sky looked down w" | 232.4-240.2 | -0.20, -5.70 -> -0.72, -5.44 | 175 / -175 -> -64 / -69 | star -> baby | 1.05, -5.31 | -100 / -142 -> -100 / -122 | star -> baby |
| 27 "The little Lord Jesus, asleep in t" | 240.7-248.2 | -0.87, -5.37 | 118 / 157 -> 118 / 156 | baby | 1.05, -5.31 | -100 / -121 -> -100 / -122 | baby |
| 28 "The cattle are lowing, the poor ba" | 249.6-257.8 | -0.87, -5.37 | 118 / 157 | baby | 1.05, -5.31 | -100 / -121 -> -100 / -122 | baby |
| 29 "But little Lord Jesus no crying He" | 257.8-265.8 | -0.87, -5.37 -> -0.90, -6.05 | 118 / 157 -> 101 / 121 | baby | 0.98, -5.30 -> 0.06, -5.35 | -80 / -127 -> -111 / -157 | baby |
| 30 "I love Thee, Lord Jesus, look down" | 265.8-273.7 | -0.90, -6.05 | 100 / 122 -> 100 / 52 | baby -> joseph | -0.05, -5.40 | 170 / -155 -> 170 / -128 | baby -> mary |
| 31 "And stay by my crib watching my lu" | 273.7-283.5 | -0.87, -5.37 | 49 / 129 -> 118 / 156 | baby | 0.52, -5.24 -> 1.05, -5.31 | 89 / 120 -> 96 / 110 | baby |

## Stage 3 (2026-12-16): round-2 clipping fixes (gate report: 33 visible faults)

New probe: `natural/meshscan.mjs` (node, skinned meshes, every 0.1 s over a list of windows, both people) measures hand/forearm vs
own torso, hands vs the other person, arms/body vs exact prop solids (bale, stool, manger boards and legs, gate-leaf rail),
hands vs the baby, torso vs the lantern, skin through the garments. (Its nearest-vertex "set" test is noisy on merged meshes:
a manger corner vertex and the hay strands always read 2-8 cm; trust the "prop" solids.)

What changed:
- **Arm guard** (`human/Guard.js`, used in the arm bake and after the pose-time contact correction): hand, finger tips (curled)
  and the sleeve are pushed off the person's own SKINNED torso (420 sampled vertices, live: lean and bend included) and out of
  the stage's solids (`Manger58Natural.solidsFor`: manger 1.5 cm clear above the rim, the hay mound, the baby wrap as an
  ellipsoid in his own frame: free hands 0.8 cm off him, a holding hand at most 1.5 cm into the wrap). The wrist moves, the
  elbow turns away, the palm keeps its facing. Create time 21.8 s in node (was 13.3).
- **Lantern**: JHOOK [1.22,-3.56] (off the floor ramp: the toe dragged on it), face 165 over 1 s at the hook; on the way up the hand swings out round the shoulder, the lantern settles
  onto the hook in the last 0.3 s; Joseph steps back via [1.05,-3.6]. meshscan: torso/lantern 0 over 23-30 (was 12.3 cm).
- **Walk side by side**: Mary passes the gate at x -0.7 (west gatepost at x -1.2), then x -1.0; Joseph x +0.12 at the gate and
  x -0.17 at z 0.55. Hands vs other 0 over 9.5-24 (was 5.5 cm). SET BUG (not mine, shared with delivered films):
  Manger58Set.js line ~358, the gate leaf's middle rail `bx(0.05,0.05,2.5,...)` is 2.5 m long along the wrong axis and sticks out
  across the path to (0.16,0.5,0.48); Joseph's route now keeps clear of its end.
- **Feet on the path stones**: the walkers' ground adds the stone tops (read from the set's stone instances; the stage ground
  only raises a 0.85 m band).
- **Marks**: MBf [-0.77,-5.37] (Mary's skirt was 8 cm in the bale corner at 241), JSf [0.92,-5.31] (off the stool), JM [1.02,-6.0]
  (off the manger legs).
- **Cloak**: Joseph's chest turn goes half into the hips (`hipsTwist: 0.5`) so the tunic does not twist out through the cloak
  hung from the hips; cloak side panels follow the thighs more (0.7/-0.55); garment panels move inward at most ~0.012 rad.
- **Head**: pitchUp limit 26 deg (looking at the star/hook pressed the head into the neck); the eyes take the rest.
- **Tuck**: the target was inside the wrap (z -6.225 vs its side -6.199): now on the side (hand-baby 5.0 -> 0 cm).
- **Balance**: on one foot while standing (pivot steps) the pelvis also goes fore/aft over the stance foot (motion-qa weight
  high at 201.2 gone).

Measured after stage 3 (node): check-natural GATES PASS (Mary/Joseph planted p95 0.002/0.001 m/s, 0 slides of 2+ frames, elbows
p5 21.6/17.9 deg, head yaw max 282/245 deg/s); pops 0 bone-frames > 25 deg/frame; purity worst 0; motion-qa 0 critical,
16 high = 14 collisions imported from the STALE round-1 clipping report + 2 hem-length (garment) items; esbuild bundle OK.
meshscan over all listed windows (logs/natural/scan-r2-final.txt): lantern/torso 0, hands vs other person 0, hand/forearm vs own
torso 0, bale 0, stool 0, gate-leaf rail 0, stroke and lift hand-baby 0; left: manger rim 2.1-2.5 cm only inside declared
touch/lay/lift windows (rimRock 265, tuck 230-232.6, lay 214, lift 151.5), hay strands under the hands while laying/lifting
(declared set:hay), Mary's robe vs manger side 1.9 cm at 155.1 (rising after the lift), leg-under-tunic 1.2-1.7 cm readings.
Not verifiable in node: tunic-through-cloak (Joseph 71.3, 135.8, 208.8, 266.3) and head/neck (24.0, 235): fixed by hipsTwist,
cloak thigh follow, pitchUp 26; the gate must confirm.

## Stage 4 (2026-12-16): clipping scan 3 (14 visible) + the v3 layer fix

- Joseph's left hand at 200.8-201.2: the outline clear (Limits.limitedArm) threw the hand 40 cm sideways into Mary while he
  pivoted; now the other person is a guard solid (her torso ellipsoid + spheres on her arms, 4 cm clear, Joseph only since Mary's
  arms are solved first each frame) and his hands go behind his back 200.0-202.4 (performance.json). The guard re-solve now clamps
  reach (elbow >= 10 deg) and its elbow push is bounded (a stronger one flipped elbows frame to frame).
- Lantern hang/let-go: the lantern is a guard solid (hanging from the palm while carried, under the hook once hung), the guard
  gained upper-arm probes (solids only). Let-go path: the hand goes diagonally 18 cm toward him + 16 cm forward off the lantern's
  axis, then down 55 cm over 1 s while drawing in; the carry weight fades hang+0.15..hang+1.9. JHOOK [1.14,-3.56]; the walk away
  starts 27.3 via [0.9,-3.58]. meshscan: arm vs lantern 0.8 cm max (was 10), pops 0.
- Baby: two solids measured from the meshes (the swaddle lathe and the head with hair) instead of one bounding ellipsoid (it
  tapered to a point where the round head is); holding hands now 0 cm into him (was -1.5). Lift 154 and 200-201: 0.
- v3 layer fix: the guard's torso samples include every garment vertex on Robe*/Cloak* bones (the cloak rides Robe* now), 640
  samples; Joseph's sleeves vs cloak (C's 2-3 cm list) 0; the cloak side-panel thigh follow is now on Robe L/R (0.7/-0.55).
- Guard: a sleeve-cuff probe at the wrist.
Gates: check-natural PASS, pops 0 > 25 deg/frame, purity 0, motion-qa 0 critical / 14 high (12 stale imported collisions +
2 hem-length), bundle OK.

## Stage 5 (2026-12-16): clipping scan 4 (11 visible, 0 high)
- meshscan `--fps 24` samples the gate's exact frames k/24; new pairs torso/baby and hands/own thighs.
- Mary's torso into the baby at 154 (lift): the held baby goes forward and up with her trunk bend (+0.07 m fwd, +0.05 m up x flex; 0.1 fwd alone made a 33 deg forearm step): node 1.7 -> 0.
- Mary's left hand into her thigh at 214.3: the guard's torso samples include the thighs (UpLeg), margin 1.6 cm: 3.2 -> 0. Manger rim clearance 1.75 cm (2 cm made a 25.8 deg step at 213.5).
- Joseph's hand on the iron hook at 26.3: declared in collision() (hang window to hang+0.5 s, 3 cm, the true reason).
- Joseph's head into his neck at 34.1 (looking up at the star in wonder): an upward head pitch now goes mostly into the neck
  (gaze 0.78/0.22, emotion 0.95/0.35) instead of tipping the head back on it.
Gates: check-natural PASS, pops 0, purity 0, motion-qa 0 critical / 13 high (11 stale imported collisions + 2 hem-length), bundle OK.
Left in node at k/24: Mary's fingertip on the rim 1.6 cm at 68.38 (end of the lean, one frame), her right sleeve into her tunic 1.6 cm at 214.25 (one frame).

## Stage 6 (2026-12-16): clipping scan 5 (1 visible, low)
- Mary right forearm/torso 3.4 cm at 214.21-214.33 (shot 48): Mary's arms get +3 cm torso clearance at the end of each lay-down (`armMarginFor` in Manger58Natural.js, min-jerk ramp in over contact+0.5..1.0, out over contact+2.2..2.7; passed as `armMargin` → guardArm `extraMargin` → torsoPen). Node meshscan at k/24 now shows 0 torso findings in 213.5-215 (was 1.6 cm proxy).
- Gates: check-natural PASS, pops 0 > 25°, purity worst 0, motion-qa 0 critical (the remaining highs are 2 hem + the stale 214.25 import), bundle OK.
- Hidden items (foot/gate 17.6, Joseph forearm/head 26.4, hand/rim 68.4) are left as they are, as the lead allowed.
