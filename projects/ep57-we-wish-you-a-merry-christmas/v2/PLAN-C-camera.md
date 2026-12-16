# ep57 v2 — PLAN-C-camera (Creative Director pass C: camera and staging corrections)

Scope: corrections only, for FEEDBACK F3, F6, F8, the camera side of F5 and F7, and other hidden or back-turned faces. Any shot not listed in section 9 stays exactly as it is in `shots.json` / `direction.mjs`.
Coordinates: y up, +x east, +z south. Heading 0 faces +z, 90 faces +x. Camera values are `camera.toy {from,to,look,look2,fov}`, with vertical fov and a 16:9 frame.
Beat grid: beat n = 0.4122 + n·0.6966 s. The song is in 3/4, and downbeats are the beats with n ≡ 1 (mod 3).
Checks were made with a projection checker that uses the engine's body capsules and set boxes. **Face sizes below are TRUE head height as a share of frame height.** The checker prints them doubled; the values here are already halved.
The pass terms used below are:
- **CAM-01**: every wanted face within 60° of the lens.
- **CAM-03**: no head disc over another head, and nothing within 1.5 m of the lens in view.
- **Feet**: the foot point is inside the frame (sy > -1).

Nothing was rendered (PROC-05/12). Every check below is a numeric pre-check. Each one must be confirmed on the next preview by frame extraction (PROC-08/09).

---

## 1. F3 — the cut 28→29 at 66.3 s (diagnosis and redesign)

**Diagnosis (v1 frames and checker):**
1. The engine re-marks the walkers (`CUT = 67.76`) from the table to the lane at 67.76. The edit cut is at 66.3, so the teleport happens **inside shot 29**. Frames at 67.8 and 68.3 show Granny and the kids jumping position.
2. Shots 28 and 29 both look north-north-east at the pavilion front. The axis change is only about 35° and the subject is about half the size, so the cut reads as a jump cut. Shot 29 from 66.3 to 67.76 also repeats the "kids behind table" action that shot 28 already showed.
3. In shot 28 Granny is at the left edge, cut by the frame, with her arm out (lantern at 65.7). From 65.85 the kids sidestep east behind the table, in profile, on "And a happy new year".
4. In shot 29 the lamp post (-0.1,-3.9) comes within 0.94-1.04 m of the lens and is in view from about 68.8, wiping the left of frame. This breaks CAM-03.

**Redesign: one cut, placed on the re-mark and the bar line.**

| shot | time | from → to | look → look2 | fov |
|---|---|---|---|---|
| 28 (extended) | 64.00 → **67.76** | (0.70,1.20,-8.60) → (0.65,1.20,-8.85) | (-0.45,0.90,-12.00) | 42 |
| 29 (merged with old 30) | **67.76 → 73.10** | (-1.35,1.10,-5.20) → (-2.30,1.30,-3.40), linear (0.38 m/s) | (-0.10,0.80,-9.30) → (-1.40,1.10,-7.00) | 44 |

- **Shot 28 staging (Pass B):** the children HOLD their table marks facing the lens until 67.76. Remove the 65.85-67.76 sidestep east. Granny holds the lantern beat, then stands.
- **Shot 28 check (64.5, 65.8, 67.0, 67.7, with the basket as an obstacle):** 0 warnings. Face angles are 5-27°. Granny is at screen x -0.41..-0.64, inside the frame and not at the edge. True face sizes are about 10-13%.
- **Cut timing:** 67.76 lands on the engine re-mark, and the next bar line is 67.98 (beat 97), so the cut sits 0.22 s before the downbeat. If the editor wants the cut exactly on 67.98, Pass B must move `CUT` to 67.98; the camera values above stay the same.
- **Why it is no longer a jump cut:** shot 28 is a front view of the table, looking north-west from the table front. Shot 29 is a lead-track looking back north-east from the lane, 4 m away. The camera changes side and family (T → W lead), and the action changes from table to walking.
- **Screen order:** Granny < Ama < Teo < Pip in shot 28. Shot 29 opens with formation W1 (below), which keeps the same left-to-right order (SCENE-01).
- **Shot 29 lamp post:** the post (-0.1,-3.9) stays ≥1.6 m from the lens and outside the frame for the whole move, which passes CAM-03.
- **Arch:** the arch side bulbs are in frame at 70.5 (LIGHT arch 70.5). The crown enters frame at about 71.2 (probe sy 1.12 at 71.0, 0.84 at 73.1). The arch wakes in-shot as the front row reaches it.
- **Old shot 30** (lamp post in the foreground) is absorbed into shot 29. Its slot is reused as the new R7 shot **58b** (section 6).

### Formation W1 (Pass B; replaces single file after 67.76, F8)

- Two columns on the lane, with offsets measured from the lane centreline (+ = walker's left).
- Row gap 1.2 m, speed 0.5 m/s (MOVE-02 ≤0.6). The front row starts at arc length s = 0.9 at 67.76.
- Positions at 67.76:

| position | walker | offset | position at 67.76 |
|---|---|---|---|
| Front right | **Granny** | -0.4 | (-0.80,-9.02) |
| Front left | **Teo** | +0.3 | (-0.19,-8.67) |
| Back right | **Ama** | -0.4 | (-0.19,-10.06) |
| Back left | **Pip** | +0.5 | (0.58,-9.61) |

- Checked positions:
  - 70.5: G(-1.49,-7.84) T(-0.88,-7.49) A(-0.88,-8.88) P(-0.11,-8.42).
  - 73.1: G(-2.23,-6.89) T(-1.71,-6.41) A(-1.54,-7.75) P(-0.76,-7.30).
  - 78.0: G(-3.89,-5.08) T(-3.37,-4.61) A(-3.07,-5.97) P(-2.41,-5.36).
- Check result for shots 29 and 31 at these offsets: **0 warnings** (no hidden faces, no head overlap).
- Two pairs fit through the arch: the gap between the posts is about 2 m, and each pair is 0.7-0.9 m wide.
- **Peel to the H1 marks (Pass B, no path crossings):**
  - Granny leaves at 77.96 for (-4.35,-4.95), arriving at 79.0, heading -60 then -30.
  - Teo leaves at 77.96 for a **new mark (-4.40,-3.10)**, arriving at 82.0, heading -34 then -60. The old mark (-4.45,-2.95) put his back to shot 32.
  - Ama leaves at 80.4 for (-3.75,-5.15), arriving at 81.0, heading -70.
  - Pip leaves at 80.4 for (-4.95,-4.12), arriving at 83.8, heading -77, then -65 for the hand-over.

## 2. F6 — shot 23, "stars shining above" (53.08-55.02)

**v1 diagnosis:**
- The lens (0.6,0.6,-10.45) is under the canopy.
- The star `S.firstStar` (6,52,-96) sits at 30.9° elevation. Its ray from the lens hits the roof at (0.82,2.67,-13.90).
- look2 tilts the frame into the back valance and roof.
- The basket covers Pip's head (basket top at screen (-0.13,-0.32), Pip's head at (-0.14,-0.39)).
- Pip's cookie is only at shoulder height, out to her side.

**New shot 23:**

| time | from → to | look → look2 | fov |
|---|---|---|---|
| 53.08 → 55.02 | (-1.20,0.50,-9.10) → (-1.25,0.50,-9.35), push 0.13 m/s | (0.20,0.85,-12.80) → (0.20,0.87,-12.80) | 24 |

**The canopy is out of the line of sight (computed):**
- The lens stays outside the canopy front (z -9.10 to -9.35, south of the front eave at z -9.75).
- The frame-top elevation is 17.1-17.6°. The back valance bottom (y ≈2.28-2.30 at z -14.26) is at about 18.9° from the lens. The eave (2.5) and ridge (3.4) are higher still, so **no canopy pixel is in frame**.
- The only set item in frame is the back half-wall (top 1.17-1.2), at the lower left.
- The star ray leaves the pavilion through the open back, **below the valance (2.28) and above the wall/garland (1.2)**.

**Star placement (Pass B moves `S.firstStar`):**
- New position ≈ **(41.3, 25.3, -107.5)**: 110 m along screen point (0.12, 0.66) from the start camera.
- Elevation 13.0-13.6°, azimuth ≈155° (north-north-east).
- **In frame, the star sits at screen x ≈ +0.12, y ≈ +0.66**: upper right of centre, inside the top third, and it stays in frame through the push.
- Keep the core scale 1.5 and the glow at 7 m (the apparent size is unchanged at 110 m vs 105 m).
- Move the light shaft to a point on the same ray.

**Pip and the cookie (Pass B, STORY-02):**
- Pip raises the star cookie in her RIGHT hand to world (0.25,1.32,-12.66) by 53.5 ("Stars") and holds it until 55.0.
- The cookie projects to screen (0.07, 0.58). **The sky star sits about 0.08 up and right of it**, so the two stars rhyme in one frame.

**Faces (true):**

| child | face size | angle to lens |
|---|---|---|
| Pip | ≈20% | 24-26° |
| Teo | 20% | 18-20° |
| Ama | 21% | 12-13° |

All three are within the CAM-01 limit. The basket top at (0.40, 0.00) now clears Pip's head at (0.14,-0.04).

**Measurable checks for the preview:**
- (a) Raycast camera → star against the full scene, including the far village trees. It must reach the star. If it is blocked, slide the star within elevation 8-18.7° along the same azimuth band.
- (b) Zero canopy or valance pixels in the frames at 53.1, 54.0 and 55.0.
- (c) The cookie and the star are both on screen, and the distance between them is ≤0.15.

## 3. F8 — walking shots, single file hiding faces (audit)

| shot | v1 problem | fix |
|---|---|---|
| 29 / 30 | Single file; lamp post in the foreground | Merged lead-track plus W1 pairs (section 1). |
| 31 (73.10-75.94) | Single file towards the lens hides Teo | New high W from the south, below. |
| 32 (75.94-82.46) | Teo hidden at the back; the v1 lens (-0.39,1.5,-1.5) sees the walkers at 63-84° and then their backs as they peel | New reverse from beside Ono, below. |
| 37 | Pip partly behind Ama | Covered by W2 pairs (89-100 group walk to the fence). Pass B uses the same 2×2 offsets; camera unchanged. **Verify on preview.** |
| 38 | The backs of Nico and Bea | Nico and Bea turn to heading 60 at their gate marks (see 42). Camera unchanged. **Verify.** |
| 41 / 43 | Lane walks between the fence and the hedge | Use the W3 arrow (below). Keep the camera, but the lens must stay ≥1.5 m from the hedge and fence. **Verify.** |
| 42 (103.30-109.40) | Single file from a 2.55 m camera; Ama covers Pip; Teo's head is bowed and he walks out toward the lens | Re-staged as an arrow, plus a new low 3/4 front camera, below. |

**Shot 31 (73.10-75.94):**
- from (-3.00,2.40,-0.70) → (-3.10,2.30,-0.40); look (-3.00,0.80,-5.40) → (-3.40,0.80,-5.00); fov 42.
- Formation W1. Check: 0 warnings. Ono enters frame left near the end, which sets up shot 32.
- The camera changes height and side vs shot 29: high from the south vs a low lead from the north.

**Shot 32 (75.94-82.46), reverse from beside Ono:**
- from (-5.40,1.30,-1.05) → (-5.35,1.30,-1.30); look (-3.80,0.90,-5.20) → (-4.70,0.90,-4.30); fov 44.
- Requires the peel marks in section 1 (Teo to (-4.40,-3.10)).
- Check at 75.94, 77.57, 79.20, 80.83 and 82.46: **0 warnings**.
  - All four walkers face ≤ 46° until they reach their marks.
  - Ono stays in frame left (x -0.6 to -0.86) at 24-27°.
  - The cane at (-4.66,-2.7) is > 1.5 m from the lens. Do not move the lens further south-east: at (-5.30,1.30,-1.20) the cane is 1.49 m away and fails CAM-03.

**W3 arrow for the lane between the fence (x -4.9) and the hedge (x -3.2), travelling +z at 0.45 m/s (Pass B, shots 41-43):**
- The lead z is 0.1 at 103.3 and stops at 2.6.

| walker | position | x | z |
|---|---|---|---|
| Teo | tip | -3.72 | z |
| Pip | left wing | -4.00 | z - 0.8 |
| Ama | right wing | -3.45 | z - 0.8 |
| Granny | tail | -3.75 | z - 1.8 |

- **Nico and Bea** wait off the lane at their gate marks: Nico (-5.20,0.30) and Bea (-5.35,-0.30), both at heading 60.
- The old marks (-4.2,-0.42) and (-4.75,-0.75) put Nico's head behind Pip's and Granny's on every south camera.

**Shot 42 (103.30-109.40):**
- from (-5.00,1.20,6.40) → (-5.05,1.20,6.70), a slow pull with the group; look (-3.80,0.75,1.00) → (-3.80,0.75,2.40); fov 36.
- The lens is south-west of the hedge end (z 2.8) and > 1.5 m from it, so there is no hedge foreground.
- Check at 103.34, 105, 107 and 109.4: **0 warnings**.
  - Faces: Teo 12-18°, Pip 8-12°, Ama 12-18°, Granny 9-12°, Nico/Bea 57-59°.
  - True sizes: 7-12%. Feet sy -0.20..-0.53 (in frame).
- Rejected alternatives:
  - Lenses east of x -4.3 put Teo's head over Pip's.
  - The straight-down-the-lane lens repeated the single-file stack.

## 4. F5 — hand-overs (both hands, the object and both faces)

| shot | event | camera | check |
|---|---|---|---|
| **34** | 84.55-86.05 Pip gives bundleRed to Ono | from (-5.55,1.05,-1.75) → (-5.50,1.03,-1.95); look (-5.27,0.75,-4.15); fov 32 | Pip at x 0.26-0.28, 51°, true face ≈25-27%. Ono at x -0.27, 53-54°, ≈20%. Granny and Ama are in the background, clear. Teo's new mark (-4.40,-3.10) is OUT of frame (x 1.3-1.5), so no foreground hat (v1 had it 1.6 m from the lens at the right edge). The hands meet at frame centre-low. |
| **35** | Ono receives / reaction | **Retire the v1 camera** (the back of Pip's head in the foreground). Replace it with a single on Ono: from (-4.85,1.42,-2.75), look (-5.60,1.25,-4.30), fov 28 | Ono is at centre, 29°, ≈32%. Pip is out of frame (x 0.86, y -1.41: below and right, not in view). Teo is behind the lens, not in view. No foreground within 1.5 m. **Re-verify Pip's hair on the preview**, because she is just outside the bottom-right corner. |
| **39** | 97.0-98.3 Ama gives bundleYellow to Nico | from (-4.00,1.15,2.30); look (-3.88,0.75,-0.60); fov 34. The v1 lens (-3.65,1.45,1.75) was 0.45 m from the hedge. | Pass B changes: Nico turns to heading **55** for the take (was 75); Ama heading -62; Teo moves to **(-3.00,-0.55)** (at (-3.05,0.0) the hedge covers him; at (-3.15,-0.45) his head is over Pip's). Result: 0 warnings. Ama 54°, Nico 51°. The hand-over point (-3.88,0.62,-0.58) is at screen (0.00,-0.15). Hedge and fence parts in view are ≥1.6 m from the lens. |
| **45** | 116.65 Teo gives bundleGreen to Santa | from (0.80,1.15,5.20) → (0.65,1.13,5.05); look (-1.35,0.75,3.70); fov 32. The v1 camera was high (1.95) with Santa turned away. | Pass B: Santa heading 5 (towards the lens side) and Teo heading 100 (Teo at (-1.52,3.98), Santa at (-1.1,3.4)). Teo 36-38°, ≈23%; Santa 42°, ≈24%; hands at (0.01,-0.18). Ama reaches the left edge (x -0.94) at the end of the push: **end the push at u ≈ 0.8**, i.e. to = (0.68,1.13,5.08). |
| **47 / 49 / 50 / 51** | Bells: Santa gives to Teo 127.05, Pip 129.12, Ama 130.95, Nico 133.0 | Rule for each give: an over-the-shoulder-free 3/4 two-shot from the south-east of the pair. The lens is 2.2-2.6 m from the midpoint of the hands, at 1.0-1.1 m height, aimed at the hands at y 0.7, fov 30-32. The line of the lens is perpendicular to the giver–receiver line, ±25°. Pass B: each receiving child steps up to **0.55 m from Santa on his east side** and faces heading -60..-80; the other children hold ≥1.0 m back and west. | v1 problems: in 49 Teo walks toward the lens across the exchange; in 50 Pip's head is near the lens at the bottom; in 51 Teo's head cuts the bottom-right foreground. **Not tool-checked**, because the kids' bell marks are set in Pass B. Acceptance for each shot: both faces ≤ 60°, bell and both hands at sy > -0.6, no head within 1.5 m of the lens. |

## 5. Other hidden or back-turned faces

| shot | v1 problem | fix | status |
|---|---|---|---|
| 15, 17 (oven) | Granny's back at the oven; 17 is the back of her head filling the frame. The oven mouth faces +x. | Lens (-3.40,1.25,-11.75), look east at Granny (-1.40,1.05,-12.95), fov ≤ 30, so the oven edge (1.07 m from the lens) stays outside the frame. Pass B: Granny's head turns to about -110 (towards the camera) on the lyric peaks. | Not tool-checked. Accept if Granny's face is ≤ 60° and no oven pixels are within 1.5 m of the lens. |
| 4 | Granny in profile/back at the left | Optional: reuse the oven camera family at fov 34. | Optional. |
| 44, 46 | Hedge in the foreground; Teo's head in the foreground in 46 | Move the lens ≥ 1.6 m off the hedge face, i.e. x ≥ -1.0 or z ≥ 4.4, keeping the same look target. Teo is not between the lens and the subject. | Verify. |
| **62** (hug, 157.6-164.2) | Teo's back to the camera. Both perpendicular angles are blocked: the tree on the north-east side, Ama and the kids on the south-west side. | Pass B: change to a **side hug**. Teo goes to Santa's left (-0.46 → (-0.80,3.75)), both turn to heading about 0, and Santa's arm goes round Teo. Camera: front, from (-1.00,1.00,7.20) → (-1.00,1.00,6.90), look (-1.00,0.80,3.70), fov 30. | Not tool-checked. Accept if both faces are ≤ 30° and there is no head overlap. |
| 63 | Nico's head in the foreground; Ono back/profile | Lens ≥ 1.5 m behind Nico and raised to 1.35 m so that Nico's head is below the frame's subject band. Ono heading 20 (same as the dance mark). | Verify. |

## 6. F7 — Round 7 dance and finale coverage (moving camera, full bodies, cuts on bars)

Dance marks were checked at: Teo (-0.15,4.55), Pip (-0.95,5.05), Ama (-1.85,5.15), Nico (-2.75,5.0), Santa (-1.235,3.69), Bea (-2.15,3.45), Ono (-3.55,4.2), Granny (-2.8,3.85). Everyone faces about south.

| shot | time (cuts on downbeats) | camera | check |
|---|---|---|---|
| **56** | 142.58 → 145.16 | Arc-track from (-0.40,1.05,11.00) → (-2.10,1.05,10.90); look (-1.30,0.80,4.40) → (-1.40,0.80,4.40); fov 36. The arc is about 15° at about 6°/s. | 0 warnings at u = 0, 0.5 and 1. All 8 in frame with feet at sy -0.30..-0.44 (full bodies). Faces 0-23°. The v1 start at (-0.20,…) put Pip's head over Santa's. |
| **57** | 145.16 → 147.22 | Low 3/4 side track from (2.00,0.95,9.20) → (1.60,0.95,9.60); look (-1.30,0.75,4.60) → (-1.50,0.75,4.60); fov 34 | 0 warnings. Faces 19-43°. Feet sy -0.34..-0.47. |
| **58** | 147.22 → 149.40 | Push on the kids' row from (-1.40,0.85,8.60) → (-1.40,0.85,8.30); look (-1.40,0.55,4.90); fov 36 | 0 warnings. Kids' true faces 13-17%, angles 7-22°. Feet sy -0.39..-0.55 (the v1 shot cut Santa's feet). |
| **58b (new; the old shot 30 slot)** | 149.40 → 150.90 | Boom up from (-1.30,1.00,9.60) → (-1.30,1.60,9.80); look (-1.30,0.70,4.50) → (-1.30,0.85,4.50); fov 40. The rise peaks on "year" 150.32 (the jump). | 0 warnings. All 8 in frame, feet sy -0.28..-0.53, faces 0-17°. |
| 59, 61, 64, 66 (finale 156.12-167.4) | Replace the static FAM view with alternating moves from the checked families: 59 = 56-type arc (fov 38); 61 = 57-type side track from the opposite side (from (-4.6,0.95,9.4) → (-4.2,0.95,9.6)); 64 = 58-type push; 66 = 58b boom ending on "shine/bright" 166.44-166.82 (LIGHT shine). Cuts at 159.08 / 161.22 / 163.34 / 165.08 (line starts; the nearest downbeats are within 0.15 s). | 61, 64 and 66 are not separately tool-checked. They reuse checked geometry; mirror 61 is unverified. Keep feet at sy > -0.95 and faces ≤ 60°. 62 is the hug (section 5). |

- Consecutive dance shots change family or height: arc → side track → push → boom.
- Dolly speeds: 56 is 0.66 m/s, a track (over the 0.6 lead limit; slow it to 0.6 by trimming the travel to 1.55 m if PLAN-C is strict); 57 is 0.28; 58 is 0.14; 58b's boom is 0.4 m/s.

## 7. Pass B dependencies (staging that this camera plan needs)

1. **Shot 28:** the kids hold their table marks facing the lens until 67.76, with no sidestep east. The `CUT` stays at 67.76 (or moves to 67.98 together with the edit).
2. **Walks:**
   - W1 pairs after 67.76 (section 1), including the peel marks and Teo's new mark (-4.40,-3.10).
   - W2 pairs for 89-100.
   - W3 arrow for 103-110, with Nico at (-5.20,0.30) h60 and Bea at (-5.35,-0.30) h60.
3. **Shot 23:**
   - `S.firstStar` moves to about (41.3,25.3,-107.5), and the shaft moves onto the same ray.
   - Pip's cookie goes to her right hand at (0.25,1.32,-12.66) from 53.5 to 55.0.
4. **Hand-overs:**
   - 39: Nico heading 55, Teo at (-3.00,-0.55).
   - 45: Santa heading 5, Teo heading 100.
   - Bells: the receiver stands 0.55 m east of Santa; the others stay ≥ 1.0 m back.
5. **Hug 62:** side hug at Santa's left, both facing the lens.
6. **Oven shots:** Granny's head turns to about -110 on the lyric peaks.

## 8. Edit list (shot table changes)

- Shot 28 out-point moves 66.30 → 67.76. Shot 29 spans 67.76 → 73.10.
- Shot 30 is removed (merged into 29). New shot 58b at 149.40-150.90.
- Shots 56/57/58 re-timed to 142.58/145.16/147.22 → 149.40.
- Changed cameras: 23, 28, 29, 31, 32, 34, 35, 39, 42, 45, 47, 49, 50, 51, 56, 57, 58, 58b, 59, 61, 62, 64, 66. Conditional: 15, 17, 44, 46, 63 (and optionally 4).
- Formation and staging only, with the camera unchanged: 37, 38, 41, 43.

## 9. Unchanged shots

Shots 1-3, 5-14, 16, 18-22, 24-27, 33, 36, 40, 48, 52-55, 60, 65, 67-69: camera and marks unchanged.
- 36 is unchanged only if W2 pairs still clear on the preview.
- 4 is unchanged unless the optional fix is taken.
