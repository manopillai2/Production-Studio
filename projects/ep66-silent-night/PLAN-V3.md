## Ep 66 "Silent Night": corrections plan for preview v3 (v2 feedback plus lullaby direction)

I only planned. I edited no files, spent no credits and rendered nothing. The story, the song, the singer map, the marks and the 43-shot list stay as they are, except for the shots named below. I looked at stills 01, 02, 03, 04, 05, 06 and 07 for planning only.

### 0. Feedback register (PROC-08)
1. Replace Mary, Joseph and the baby.
2. Make it look like night: darker.
3. Add 10-15% extra colour.
4. Give the angels an introduction from a magical other world.
5. Make the angels cuter and more colourful.
6. The donkey looks like it is floating.
7. The cave looks artificial: make it natural rock.
8. Make the hay feel like a farm.
9. Make the film more like a lullaby.

### 1. Cast swap: mary65b, joseph65b, baby65b
These are the ep 65 v2 models (`/media/episode-65-cast/*.glb`). They have the same 26 MotionCast bones, so all actions carry over.

**Recolour at load, by multiplying material colour only. The GLBs are not touched.**
- Mary's mantle is midnight blue. Lift it about 25% in value to around #3E58A6, or it disappears against the darker cave.
- Raise Mary's veil to #EFE6D6.
- Joseph's rust coat stays. It is a welcome warm accent.

**Things that must be re-measured, because the new cast is taller:**
- Mary is 1.57 m (was 1.50) and Joseph 1.78 m (was 1.66).
- Re-seat Mary on the bench MB (her seat height is 0.263) and Joseph on the ledge JL (seat height 0.298).
- Recompute the head positions in framing.json for every shot.
- Re-measure every movement class for Mary and Joseph (MOVE-11).
- Set the baby with the formula in CAST.md (group = slot head position minus headCentre). Drive the baby with the `baby65b-poses.json` poses and its morphs.
- Faces get `receiveShadow=false` (FACE-03).
- A carried baby's head must rest on a forearm or palm within 8 cm (MOVE-16).

### 2. Night grade (Silent66Lights TRACKS and Silent66Sky)
First measure v2's mean luma per shot as a baseline. Target night frames 25-35% darker than v2.

**Sky dome, N0-N6:**
- top #0E1440, mid #1B2563, horizon #33407C.
- The camp horizon is a touch more violet, #3A3A80.
- Field stars go from 2500 to 3200. 6% of them are tinted #FFE3A0, #FFC2DA or #BDF0FF.
- Dawn (124.18 onward) keeps its keys but starts from the new night colours.

**Moon:** a new sprite, 8 m wide at 150 m, in direction (-0.35, 0.45, -0.82).
- Disc #F3F0DE, with a glow #9DB0FF at opacity 0.25, 3× the disc size.
- It must never share the frame edge with the Star.

**Lights and grade:**

| key | v2 | v3 night |
|---|---|---|
| sun (moon key) | 2.1-2.4 #F4F6FF | 0.85, colour #C4CEFF; 1.0 at camp 59-84; then the dawn keys |
| hemi | 0.62, ground #3E4258 | 0.30, sky #6F7FC8, ground #1C2034 |
| rim (separates heads from the sky) | 0.9 | 0.75, #C9D6FF |
| eye light (from the lens) | 0.28 | 0.42 |
| lamp (point) | 0.6-0.75, distance 2.4 | 1.5, distance 4.5, #FFE6C4 |
| second lamp on the ledge (-3.98, 1.25, 1.4) | none | 0.9, distance 3.5, #FFE6C4 |
| manger fill | 0 → 0.35 | 0.25 always → 0.5 from 117.3 |
| camp fire | 0.45, distance 1.8 | 1.3, distance 5.0, #FFD9B4; flicker kept |
| town windows (emissive) | - | 1.6, #FFCF7A |
| exposure | 1.06 | 0.92 at night → 1.04 by 140 |
| sat / contrast / vignette | 1.12 / 1.04 / 0.20 | 1.05 / 1.08 / 0.30 at night |
| bloom / threshold | 0.34 / 0.84 | 0.45 / 0.78 |

- Set the rock emissive to 0 (it is 0.05 now, and that lifts the walls).
- The 4K comes out about 8% darker than the preview (export.md). So the preview must keep this margin: on every sung frame, Glory's face-box luma is at least 0.40 and at least 1.6× the background next to it. Listeners' faces are at least 0.30.

### 3. The 10-15% colour (accents only; greens and blues stay dominant)
Flower petals get emissive 0.15 so they read in the dark.

**Meadow and path:**
- Retint 60% of the flower heads: poppy #FF5A6E, marigold #FFB238, cornflower #4F8BFF, pink #FF8FD1, lilac #B07CFF.
- 60 fireflies: points #FFE98A and #CFFF8A, 3 px, drifting along the path and the meadow edges.
- 6 clay pots along the yard wall: #C8643A with a blue band #3E7BD6.

**Town:**
- Door curtains and awnings on 8 houses, rotating through #E2475F, #2FA4A0, #F2B33D and #7A5BD6.
- A string of 9 small lamps across the gate.

**Shelter:**
- The hangings are blended 40-55% toward cream now. Reduce that to 15%: madder #C2384E, saffron #F2B33D, teal #2F7F8A.
- Jars: #2F8F7E, #C8553D, #3D5DB8.
- A dried-flower bunch on the wall: lavender #9A7BD8 and marigold #F0A030.
- A patchwork quilt on Joseph's ledge: #E05A6B, #F2C14E, #4AA3C9, #7BC47F.

**Camp:**
- Ewe collars: #E2475F, #2FA4A0 and #F2B33D, each with a brass bell.
- A striped blanket roll on the boulder BO: #D94F5C, #F2B33D, #3E7BD6.
- Emissive flowers on the camp hill.

**Sky:**
- Heaven ribbons become #FF9AD5, #9AD8FF, #FFE38A, #B9A2FF and #9AF2C8, at opacity 0.35.

**Measure it:** count pixels with saturation ≥ 0.4 and value ≥ 0.25 whose hue is outside green (70-170°) and sky blue (195-250°). Target 10-15% averaged over the film. Per shot, 8% to 18% at most.

### 4. Angel introduction (shots changed: 1, 19, 20, 21, 24)
**The portal ("star-flower door"), cheap to build:**
- A ring of 12 soft petal lobes: a torus with sine-modulated radius, tube 0.06R. It uses a pastel rainbow vertex colour, additive blending, toneMapped false, and spins at 0.3 rad/s.
- Inside it is a disc with a radial gradient #FFF6E0 → #F4B8E0 → #8A7BE8, plus two scrolling `puffTex` cloud layers and glints.
- It opens with easeOutBack over 1.0 s and closes over 0.8 s.
- A burst of 120 sparkles on opening, and a light cone (open cone, opacity 0.12) down to the ground.
- No white flash.

**Shot 1a, 0-2.8: the Cloud Garden.** A separate group at (0, 300, 0). The main world is hidden for t < 2.8, and the sky uses a heaven preset: top #8A7BE8, mid #F4B8E0, horizon #FFE6C8.
- About 40 cloud lumps, 0.8-2.0 m: #FFFFFF, #FBE8F6, #E9E2FF, emissive 0.25.
- Three floating islands with candy trees: crowns #FF9EC8, #9ED8FF, #FFE38A, #B8F2C8.
- A rainbow arc of 6 torus bands, radius 9-9.6 m: #FF6B8A, #FFA552, #FFE066, #7EE08A, #6BB8FF, #B48CFF, opacity 0.55.
- Pearl pillars with a golden arch #F5C451, and 300 coloured sparkles.
- **Camera:** (0, 301.3, 4.2) looking at (0, 301.0, 0), fov 46, pushing in slowly.
- **Action:** Glory faces the lens. Hosts A-D stand behind her, set 1.5 m apart so nobody covers a face, and wave goodbye (0.2-1.6). Glory waves back (0.4-1.4), then hops at 2.0 and flies up and over the lens. Cut at 2.8.

**Shot 1b, 2.8-5.4: arrival in the meadow.**
- The portal opens at (6.2, 3.4, 2.6) with R 1.6, from 2.6.
- Glory glides out at 3.0 along (6.2, 3.4, 2.6) → (4.6, 2.4, 1.4) → she lands at glory_a's start (3.05, ground, 1.545) at 5.1, with a knee dip of 5 cm over 0.3 s. Her wings fold from 5.1 to 6.1.
- The doves fly out with her (their v2 path, retimed so it starts at the portal).
- The portal closes over 5.4-6.2.
- **Camera:** (0.2, 0.62, 0.4) looking at (5.6, 2.6, 2.4), then at (3.4, 1.2, 1.7), fov 50. The tilt is 19° at most.
- This replaces the sit on the Star Stone and the slide down. Her walk from 5.4 is unchanged.

**Hosts at verse 2 ("Glories stream from heaven afar"):**
- Ridge portal at (27.8, 11.0, -21.8), R 3.2. It opens over 65.6-66.8, landing on "heaven" (66.82). Move the dome's hDir to point at it.
- **Shot 19a, 63.3-66.0:** unchanged.
- **Shot 19b, 66.0-69.18:** same lens; the look rises to (16.0, 5.6, -21.0) so the portal sits behind Glory. Hosts appear in the portal at 67.2.
- **Shot 20, 69.18-72.28, lens unchanged:** the hosts glide down in arcs and land 70.9-71.3 (staggered 0.15 s). They land on a NEAR slope, not the crest, which fixes "hillside angels small" (now at least 12% of frame height).
  - New marks: HA (18.8, -22.8), HB (19.0, -21.6), HC (19.0, -19.2), HD (18.8, -18.0), all heading -90.
  - The gap in the middle keeps Glory's head clear of theirs.
  - Check they are at least 0.5 m from the pen and windbreak obstacles.
  - Glory presents them 70.6-72.2.
- **Shot 21, 72.28-75.18:** new lens (10.9, 4.7, -17.9) looking at (17.2, 4.6, -20.6), fov 52. That is higher and wider than shot 20.
  - Remove Glory's turn `T(72.3, 80)`. She keeps facing the lens and claps on 73.02 and 73.9.
  - The hosts open their arms, sway, and flutter in a ripple from 74.4.
  - The old reverse lens at (17.6, …) is gone; it would now stand among the hosts.
- **Singing:** the song is one solo voice (STORY-03). The hosts "sing" with their bodies: arms open, sway, and a stream of coloured sparkles rising from each. Mouths open only if a measured second voice exists in 72.28-75.18. Please tell the user why.
- **Departure:** hosts wave at 84.6 and take off at 85.0, leaving shot 24's frame at top right. They are back in the portal by 88.0, and it closes at 88.4. `present()` for the hosts becomes 0-2.8 and 66.8-88.4.

### 5. Angel design (code-built on the existing rig; 0 credits)
**Glory:**
- Cream robe; gold #F5C451 star dots on the hem; rose sash #FF8FB8.
- Wing tips run white → #FFC6E2 → #C6B8FF, as a vertex gradient by distance from the wing root.
- A crown of 7 small flowers (#FFB3D1, #FFE38A, #B8E0FF) on the head bone.
- **Halo:** a gold ring #FFD873, emissive 0.8, radius 0.11, tube 0.012. It sits 0.10 above the crown and 0.04 behind, tilted 20° back so it never crosses her face. It bobs 1 cm at 0.5 Hz.

**Hosts (same halo for all):**

| host | robe | wing tip | crown | trail |
|---|---|---|---|---|
| A | rose #FFC9DD | #FF9EC8 | daisies | pink |
| B | sky #BFE3FF | #8FC8FF | little stars | aqua |
| C | butter #FFE9A6 | #FFCF5A | rosebuds | gold |
| D | lavender #DCCBFF | #B69CFF | bluebells | lilac |

- All sashes are #F2C14E.
- Flight trails: 30 points per flyer, 1.2 s lifetime.

### 6. Donkey
Cause: the folded lying pose sticks the hooves forward. The "drop" sets the lowest vertex (a hoof) on the floor, so the belly hangs in the air.

**Fix:**
- A hay bed: a soft mound 1.6 × 1.1 m, 0.20 m high, centred (-3.05, -1.9).
- Seat Hazel by her belly and chest skin points, about 2 cm into the hay surface, not by her lowest vertex.
- Tighten the leg fold so the hooves are tucked inside the hay rim.
- Measure: belly gap ≤ 2 cm at 12 points, no vertex more than 1 cm below the floor (MOVE-16; a support is not always the ground).
- **Fallback:** Hazel stands asleep in the same spot with all four hooves planted, then run the occlusion rays against Joseph's path.

### 7. Cave and hay
**Remove:**
- The white box with blue rods (`silent66_cradleDrape`).
- The white disc (`silent66_cradleSkin`) and the blue/white rug under the basket.
- The flat hay patches 6672, 6673 and 6674.
- The limestone texture with its horizontal bands on `rockMat`.
- The pale near-white stools and slabs: retint them to rock.

**Rock:**
- A new noise-blotch `caveRockTex` with no banding, cracks in random directions and patches of moss near the mouth.
- Vertex colours: base #8A7A68, crevices #5A4C40, highlights #B3A08A, moss #5E7A4A. Darken toward the ceiling (×(1-0.35v)).
- Bumps: 0.18 m (wavelength 0.8-1.5 m) plus 0.04 m fine, still outward only.
- 14 base boulders, 0.3-0.7 m, #7E6E5E or #8F7F6C, along the wall-floor seam and off every walk path.
- Floor of packed earth #7A6650, darker within 0.4 m of the walls.

**Manger (different from ep 65's wooden rocking cradle):**
- A rough-hewn stone feeding trough from the rock material, 1.0 × 0.55 × 0.38 m, at the basket's place (-2.05, 0.55).
- It is heaped with loose hay 8 cm above the rim, spilling down the front.
- The woven basket nests in it on a cream cloth lining.

**Hay:**
- Soft lumpy mounds (`lump` core in `hayTex` #C9A963), each covered with 400-800 strands lying along the surface, with fan-out at the edges.
- Mounds: the donkey bed; the south-west corner (-3.7, 2.4), 0.9 × 0.7 × 0.35 m, with a leaning pitchfork #7A5A3A; spill under the rack.
- A thin straw layer of about 3000 strands (#A88A52-#E2CB8A) over 35% of the floor, ≤ 2 cm high on the paths.
- Thicken the hay rack.
- Farm props: a stave bucket (#7A5A3A with iron bands #4A4A50), a sack #C9B48A, a rope coil.
- No bales and no blocks.

### 8. Lullaby direction (different from ep 65's walking family)
Glory is the lullaby guide. The rest of the film stays lively; moments are hushed, never static.

**Motion and pacing:**
- Every shot gets a slow camera drift or push of 0.05-0.1 m/s.
- Use 0.5 s dissolves only at the act changes: 48.44, 86.04 and 142.5. All other transitions stay cuts.
- On sung lines, Glory and the seated listeners sway with the 3-beat: roll ±3°, inside the 5° cap.
- Mary rocks the basket ±4° in the hay with her palm on the rim. When she holds the baby in her arms, she rocks at 0.25 Hz.

**Palette:** lamp pools dim by 10% across 39-48 and again in the outro. The portal fades in softly.

**Baby close-ups:** blinks every 3-4 s whenever awake.
- **Shot 2, 5.4-8.2 (instrumental):** MCU of Mary rocking the baby. He blinks and gives a tiny wave (`waveUp`) at the lantern light while Joseph passes behind.
- **Shot 8:** eyes half open at 31.8, a small hand wave 33.6-35.0.
- **Shot 10:** yawn 37.4.
- **Shot 12:** `sleepyHalf` → asleep at 39.18.
- **Shot 32:** eyes open at 114.3, coo at 117.3.
- **Shots 34-35:** a two-hand wave at Teo at 121, smile at 123.0 (Glory is in frame on every sung frame).
- **Shot 42:** slow blinks at 143.5 and 145.2, eyes shut at 146.5.

**By section:**
- **Camp (51.5-86):** wonder, but gentle. The hosts sway; nobody jumps.
- **Walk (86-106.7):** fireflies, and Teo yawns (`s63_yawn_slow`).
- **Outro:** Glory's wings fold, the doves tuck their heads, the lamp goes to 0.8, and the camera pulls back slowly.

### 9. Movement table
| Shot / time | Character | Age | Action | Catalogue id or NEW | Emotion | Props, contacts |
|---|---|---|---|---|---|---|
| 1a 0.2-1.6 | hosts A-D | child | wave goodbye | h65-wave-mira | love | - |
| 1a 0.4-2.8 | Glory | child | wave, hop, take off | h65-wave-mira + NEW `fly-glide-child` (medium) | joy | - |
| 1b 2.8-5.1, 66.8-71.3, 85-88 | Glory, hosts | child | glide on a spline; body pitch follows velocity; 3 cm bob in phase with the wingbeat; ease-out landing with a knee dip | NEW `fly-glide-child` (medium; package and Lab; fallback below) | wonder | feet planted after touchdown, slide ≤ 2 cm |
| flights | all angels | child | fast wingbeat | wings-open-fold-66 (continuous flutter parameter, easy) | - | - |
| 2 | Mary | adult | rocks the baby in her arms | `hold_baby_idle` + existing side sway | tender | baby's head ≤ 8 cm from forearm |
| 2, 8, 32-35, 42 | baby | infant | blink, wave, yawn, coo, smile | baby65b poses and morphs (asset presets) | content | - |
| 12-48, 106-142 | Glory, Ama, Teo | child, toddler | lullaby sway | NEW-e `lullaby-sway` (easy) | calm | - |
| 12-48, 130-149 | Mary | adult | rocks the basket, smoothing stroke | NEW-e basket rock (palm on rim, easy) + smoothing-stroke-seated-adult-66 | tender | palm gap ≤ 1.5 cm |
| 20-21 | hosts | child | open arms, sway, flutter | Hands openArms + lullaby-sway + wings-open-fold-66 | joy | - |
| all other rows | everyone | - | as in PLAN-STAGING-V2 (walk-child, sit-stool-adult, kneel-adult, fleece-two-palms-child-66, seated-peek-toddler-66, …) | reused | - | - |
| all | Hazel | animal | lies on the hay bed | episode pose, re-seated | sleepy | belly gap ≤ 2 cm |

**Fly fallback:** keep the flyers at ≤ 15% of frame height with sparkle trails. Any landing that does not read gets hidden by having the angel touch down just behind the slope line and step into view (0.6 m, walk-child).

### 10. Prerequisites, risks and checks
**Prerequisites:**
- Freeze the v2 engine (a copy or a version flag) before any edit (PROC-04).
- `fly-glide-child` is built in `client/src/engine/motion/` and in the Lab as a candidate; name the motionVersion in the delivery note.
- The Cloud Garden and the portals are `noCollide`.

**Risks:**
- Too dark: guarded by the face-luma gate above.
- Candy kitsch in the Cloud Garden: keep it pastel and soft.
- A floaty-looking flight: weight it with the wingbeat bob and the knee dip.
- The portal reading as a UFO: give it the petal rim with no hard edge.
- The taller cast breaking seats and handholds: re-measure.

**Checks (numeric; rule 0c, no visual review):**
- Night luma versus the v2 baseline, and the face-luma gate.
- The colour-share metric.
- R/B ratio: 0.7-1.0 at night, 0.9-1.3 in lamp-lit interiors, never ≥ 1.5.
- Glory's head ≥ 8% of frame height, and facing ≤ 60° on 85% of each line's frames.
- Occlusion rays with every body, hay mound and trough counted.
- Host size ≥ 12% in shots 20-21.
- Flight speed ≤ 3.5 m/s, touchdown speed ≤ 0.4 m/s.
- Donkey belly gap; palm gaps; check-lipsync on 18 lines; check-all 66.

**Assets:** none paid. 0 Meshy calls and 0 credits. The cast GLBs are the existing ep 65 files.

**Rule ids applied:** PROC-04, PROC-06, PROC-08, PROC-10, PROC-14, STORY-02, STORY-03, STORY-04, CAST-02, CAST-09, CAM-03, CAM-04, SCENE-01 (the portal is a shown entrance; nobody appears from nowhere), SCENE-02, SCENE-03, SCENE-07, SCENE-08 (portal in frame on "heaven"), MOVE-01, MOVE-03 (staged landing, no float), MOVE-11, MOVE-15, MOVE-16, FACE-03.

**Topic sections read:**
- characters.md: the stable crib note (hay, not wood; flat strands).
- movement.md: "a support is not always ground()" and the floaty ball lesson.
- export.md: the 4K is 8% darker.
- The ep 65 USER-FEEDBACK-v1 (no backs, nothing over a face, expressive baby, natural loose hay).

**Files used:**
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\PLAN-STAGING-V2.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\PREVIEW-V2-REPORT.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\v2\chars\CAST.md
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Lights.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Sky.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66World.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Set.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Animals.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66Lab.js
- C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\client\src\engine\Silent66.js