# Ep 62 "Old MacDonald Had a Farm": Pass C (camera, light and render tier)
Task `2026-12-18T03-45-09-creative_director-C`, Creative Director (Opus), 17 Dec 2026. This is a plan only. I wrote no files, spent no credits, started no server and rendered nothing. The main session should save this text as `projects/ep62-old-macdonald-farm/PLAN-C-camera-light.md`.

**Precedence:** Pass A wins every conflict. Pass B wins on performance and the singer map. Direction mode: complete new work (PROC-07).

**Scope:** camera language, the light story, the colour script and the render tier. Everything is keyed to song sections and lyric words; nothing depends on a particular world. There is no set and no shot list here. The "shot family budget" in 2.5 is a count per section, not shots.

---

## 1. Completed work
**Read:**
- The handoff C and the objective of handoff A.
- `BRIEF.md`, `LYRICS.txt`, `PLAN-B-performance.md`, `music/transcribe.log`.
- `music/words.json`: word times checked for every named thing used below.
- `docs/learnings/INDEX.md`.
- `scenes.md`:
  - §7 "Camera, framing and Shot Doctor", including Project 06 rounds 3 and 6 and the Project 07 cinematic versions
  - "White light" (ep 43, ep 42)
  - "Toddler framing" (ep 44 v3)
  - ep 45 v2/v3, ep 54 v5, ep 55 v7, ep 57 v1/v2, ep 58 v1, ep 60 v1, ep 61 draft-11
- `export.md`: "High-quality render tier", "HQ tier at 4K: measured", "Adapting the code to the GPU PC".
- `movement.md`: camera lines and "Human motion quality".
- `PRODUCTION-CAPABILITIES.md`.
- `STUDIO-STANDARDS.md`: "Pictures and camera" and "Cinematic storytelling".
- Code: `client/src/engine/EngineHq.js` (header and tier code), `client/src/engine/Cine.js` (grade, shafts, motes, sparkles), `client/src/engine/SceneEngine.js` (hemisphere light 392, DOF 421-436, `_aperture` 924-929), `tools/render/preview.mjs` (size limits).
- The ep 63 and ep 64 Pass C plans, so this film's grammar is not a copy of theirs (Standards: no automated sameness).

**Wrote:**
- the emotion map seen through camera and light
- 5 camera and 5 light directions, scored and challenged
- the camera grammar, with a verse-progression matrix so the 14 chorus passes all differ
- the light presets keyed to song time
- the colour script and the orange-risk material table
- the render-tier allocation
- the preview GPU budget
- requests to Pass A and Pass B
- risks and checks

## 2. Recommendations

### 2.0 Emotion map (camera, light and tier read from the song)
I cannot hear audio. The map comes from measured word density and timing in `words.json`, Pass B's structure, and the lyric meaning.

Three measured facts carry the design:
- **Verse gaps are only 0.4-0.6 s.** Every transition has to happen inside a chorus.
- **The held reveal word lengthens in the second half.** "Little"/"Yellow" last 0.54-0.66 s in V1-V3; "Fluffy" lasts 1.38 s, "Little" 1.28 s and "Little" 1.46 s in V4-V6. So the reveals change from cut-on-the-word pops to slow camera reveals.
- **The last E-I-E-I-O slows down** (syllables 0.54-0.80 s). The camera slows to a stop with the walkers.

Loudness is unmeasured, so the energy figures are inferred (same as Pass B).

| Section | Time (s) | Feeling | Energy | Child should feel | Camera behaviour | Light (preset) | Tier accent |
|---|---|---|---|---|---|---|---|
| Intro | 0-12.22 | arrival, bright anticipation | 3 | "somewhere fun; someone is glad to see us" | wide establishing shot, then a lead track; slow push | P0 dew morning: low sun, haze lifting | motes in one white shaft |
| V1 Cow | 12.22-37.34 | gentle; shy, then brave | 3 | safe: "I know this one" | eye level, calmest verse, slow push-ins; thank-you shot at toddler eye height | P1 fresh morning; sun disc on "sun" 28.46 | AO grounding; shaft on "sun" |
| V2 Duck | 37.96-62.96 | bright, splashy, giggly; learning to be gentle | 4 | delight | track along the bank, water-level lens, the lowest thank-you shot | P2 sparkle: crisp, glints on the water | live reflections on pond shots; droplets at 55.24 |
| V3 Pig | 63.54-88.58 | cheeky, messy, funniest (first peak) | 5 | laughter, a safe "oops" | punchier cuts, mud-level lens, locked during wiggles, comic full-body at C3 | P3 bold play: highest contrast, crisp shadows | mud splats 72.70 / 83.6; hay chaff 79.3 |
| Break | 88.58-95.78 | catch breath; a secret glimpse | 2→3 | "what's next?" | two calm shots; deep focus so the puppy peek reads | P4: a cloud crosses the sun, then the light returns | none |
| V4 Sheep | 95.78-120.62 | soft, fluffy, contented | 3.5 | cosiness; pride in a gentle touch | walk uphill toward the lens; slow rising reveal on the held "Fluffy"; the tenderest thank-you shot | P5 soft wool: a "sheep cloud" sky, wrap light, rim halo | rim halo; reveal shaft; bloom on wool without clipping |
| V5 Horse | 121.12-146.18 | wide, free, breezy (second peak) | 5 | wonder, wind, a big world | widest frames, a track with the foal, the film's ONE crane on "fields of green", dappled light under "shady trees" | P6 breeze: deepest blue, moving clouds, exposure peak 137.48-139.16 | wind seeds; dapple shaft |
| V6 Dog | 146.56-171.96 | warmest: friendship | 4.5 | love: "they like me" | the frame gathers in; puppy-height lens; the closest frames of the film; then the wide gathering at C6 | P7 embrace: softest wrap light; the vignette gathers | no particles (faces carry it) |
| F1 "Clap your hands" | 172.56-178.30 | celebration, invitation | 5 | "join in" | locked, dead-on, direct address | P8 brightest; vignette open | none |
| F2 "Happy animals everywhere" | 179.28-184.88 | fullness | 5 | "all my friends" | widest gathering frame with a slow 10° arc | P8 | optional sparkle at 180.6 |
| F3 "Wave goodbye ... come back again" | 184.96-190.96 | warm, slightly bittersweet, then reassured | 3 | a goodbye with a promise | reverse angle from the friends' side (the viewer is waved at), then the promise shot with the animals out of frame | P9: a thin veil cloud softens the sun; small lift on "We'll" | none |
| Last "Old MacDonald" | 192.08-198.88 | content, looking back | 2.5 | "that was a good day" | they walk toward the lens; the lens slows and stops with the ritardando | P9→P10 | DOF softens the farm |
| Outro | 198.88-208.32 | rest, safety, sleepy | 1.5 | calm | near-locked; slow push to faces; fade | P10 rest: soft shade light; exposure down, vignette up | soft AO |

**Energy to camera:**

| Energy | Shortest shot | Moves |
|---|---|---|
| 5 | 2.9 s (2 bars) | track ≤ 0.8 m/s; arc ≤ 8°/s, ≤ 25° total; the crane ≤ 0.45 m/s, used once |
| 4-4.5 | 2.9 s (2 bars) | lateral track ≤ 0.6 m/s; arc ≤ 6°/s, ≤ 20° total; puppy-height dolly ≤ 0.2 m/s |
| 3-3.5 | 4.3 s (3 bars) | drift ≤ 0.3 m; push ≤ 6% at ≤ 0.12 m/s; pan ≤ 5°/s; lead track at walking pace ≤ 0.45 m/s; boom ≤ 0.25 m/s |
| ≤ 2.5 | 5.8 s | lock, or drift ≤ 0.2 m per shot; push ≤ 4% |

Rules for every move:
- Moves ease in and out (≥ 0.5 s) and start on a line or bar start.
- **One mover at a time.** When the cast dances, spins, gallops, wiggles or pronks, the camera is still. That is the toddler rule from scenes.md Project 06 round 6. The only exception is the slow V5 crane.
- A bar is about 1.44 s: four quarters of about 0.36 s, estimated by Pass B. Snap to `beats.json` once it exists.

### 2.1 Directions considered (S/L/E/B/F/C = story, learning, emotion, beauty, feasibility, asset cost; 5 = best or cheapest)
**Camera language**

| # | Option | S | L | E | B | F | C | Sum | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| C-1 | Storybook tableau: locked, front-on, wide | 2 | 3 | 2 | 2 | 5 | 5 | 19 | "performers on a fixed stage" (Standards, cinematic 1) |
| C-2 | Farmer's tour: adult-height lens, a crane per pen | 3 | 3 | 2 | 4 | 4 | 5 | 21 | adult viewpoint, small faces (CAST-01 fails) |
| C-3 | Animal's-eye all film (lens at each baby animal's eye height) | 4 | 4 | 4 | 4 | 2 | 5 | 23 | singer faces become up-shots; 25 s at 0.15 m for the duckling is impractical; **kept as an accent** |
| C-4 | Visitor POV: the lens is a fourth child walking along | 4 | 3 | 4 | 3 | 4 | 5 | 23 | too close to ep 63's "playmate" grammar; implies handheld drift |
| **C-5 (own, chosen)** | **"Peek, reveal, play, thank you" while the world widens, then gathers.** A four-beat camera ritual that mirrors the measured four-part verse: travel + clue → reveal → copy-me play → contact thank-you. At film level the frame widens from V1 (intimate) to V5 (widest, the one crane), then gathers in V6 (closest), then opens for the finale gathering and settles for the outro. C-3 is used once per verse on the first sound-word pair: the animal's turn. | 5 | 5 | 5 | 5 | 4 | 5 | **29** | chosen |

Challenges to C-5:
1. **"A ritual repeated six times is monotonous."** Every beat changes per verse (matrix 2.3): travel angle, clue spotter, reveal type, lens height, thank-you size and width band. No family repeats the same height and side in two verses.
2. **"Slow reveals in V4-V6 are slower than the energy."** They are slower because the music holds the word 2-3 times longer. The reveal is the anticipation, and the energy follows on the action word ("jump" 103.46, "run" 129.34, the puppy's bound at 154.16).
3. **"Animal's-eye shots lose the singer."** An AE shot is allowed only when S's face is in frame at ≥ 6% and turned ≤ 35° from the lens. Otherwise that beat uses the copy-me frame (CP).

**Light story**

| # | Option | S | L | E | B | F | C | Sum | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| L-1 | Full-day clock: morning to a lavender evening goodbye | 4 | 3 | 4 | 4 | 4 | 5 | 24 | "Neigh neigh in the morning" (135.22) would fall in the afternoon; orange risk at the end |
| L-2 | One clear noon all film | 2 | 3 | 2 | 2 | 5 | 5 | 19 | no progression |
| L-3 | A light per location (barn, pond, hill, field, garden) | 3 | 4 | 3 | 4 | 2 | 3 | 19 | Pass A owns places; a hay interior is the worst red/blue risk (ep 58) |
| L-4 | "One bright morning; the weather tells the feelings" | 5 | 4 | 4 | 5 | 4 | 5 | 27 | fits both "morning" lines (26.86 and 135.22) and "sun" (28.46) |
| **L-5 (own, chosen = L-4 + energy curve)** | **"The light breathes with the song."** The sun climbs (elevation 18° to 52°) and stays white. Each section has a weather signature: dew haze, sparkle, bold sun, a passing cloud, sheep-shaped cumulus, racing clouds and dapple, wrap-around softness, the brightest celebration, a veil cloud, nap-time shade. Contrast and saturation follow the energy map and peak on the two energy peaks. | 5 | 5 | 5 | 5 | 4 | 5 | **29** | chosen |

Challenges to L-5:
1. **"A sleepy outro in daylight?"** It is late morning, which is a toddler's nap time. Rest is carried by a soft veil-cloud shade, lower contrast, exposure 1.03 → 0.98 and the vignette closing. No orange sunset is needed (SCENE-02).
2. **"Moving cloud shadow and dapple need features."** Intensity ramps exist (`lighting.keys`). The dapple uses the tree's real shadow in the 4096 map. A moving cloud shadow on the ground is an optional build and is cut first.
3. **"A morning all film is flat."** The sky changes shape and blue depth every section (2.6), and the key-to-fill ratio swings from about 2.8:1 (pig) to about 1.8:1 (dog, outro).

### 2.2 Camera families
Lens heights are provisional, from Pass B's estimates: eye height LEAD 0.95 m, MIDDLE 0.81, TODDLER 0.72, farmer about 1.55-1.6. Animal eyes: duckling about 0.10-0.15, piglet 0.25, puppy 0.28, lamb 0.45, calf 0.65, foal 1.05. Re-measure on the rigs. Face % = head height / frame height. DOF is `camera.dof` (0-2; auto is close 1.6, medium 1.25, full 0.95, wide 0.6; SceneEngine.js:924-928).

| Code | Family | Lens | Size target | DOF | Purpose |
|---|---|---|---|---|---|
| WI | establishing wide | y 1.1-1.3, 6-7 m, fov 40-42; top 40% open sky (room for the brand title in finals) | cast visible by 1.0 s, faces ≥ 5% | 0.3 | arrival, place |
| TR | travel / lead track | backs away 3.0-3.6 m ahead of side-by-side walkers, y 0.80-0.90, fov 34-38, at walking pace ≤ 0.45 m/s | faces 8-12% | 0.8 | every opening chorus: the journey |
| CL | clue insert with spotter | 1.2-1.8 m, fov 30-34, clue and the spotter's face plus "look" palm in one frame | clue ≥ 12%, face ≥ 10% | 1.2 | anticipation (Standards, reveals: anticipation, reaction, object) |
| RX | group reaction | animal side, y 0.80, 2.0-2.4 m, fov 32-34; all three children, no head behind a head | faces 12-17% | 1.1 | the faces light up first |
| RV | reveal | the named animal whole on its word (SCENE-08); S at a frame side, three-quarter. V1-V3 **pop**: cut at the line start onto a locked frame, the animal appears in it on the word. V4-V6 **rise/track/dolly** across the held word | animal whole, ≥ 15% height (duckling ≥ 6%) | 0.9 | the reveal |
| AE | animal's eye | lens at the baby animal's eye height, 1.2-1.6 m from it, animal in three-quarter or profile at a frame side (face visible, never its back); the children seen up-angle ≤ 15° | animal head 12-20%, faces ≥ 7% | 1.0 | the animal's turn on the first sound-word pair |
| CP | copy-me full body | y 0.75-0.90, 3.0-4.0 m, fov 34-38, front or three-quarter; feet, hands and raised arms in frame; **locked** or drift ≤ 0.15 m/s | figures 45-55% | 0.7 | copyable moves; the 12 fps strips come from this family (MOVE-15) |
| TY | thank-you contact | the palm side of the touch, at the child's eye height (crouched eye when crouched), 1.4-2.2 m, fov 30-33; giver's and receiver's faces | child face 15-25%, animal head whole | 1.3 | the touch, held ≥ 3 s (CAM-01), push ≤ 5% |
| GW | gathering wide | open arc to the lens, y 1.0-1.2, 4.0-5.0 m, fov 38-42; children in front, farmer and animals behind or to the sides; the smallest animal nearest the lens | faces ≥ 6%, every hero animal ≥ 4% | 0.4 | C6, F2, outro |
| CR | crane (once) | y 0.9 → 2.0 at ≤ 0.45 m/s, fov 36 → 40, look point held on the group | faces ≥ 6% at the end | off | "Running through the fields of green" 137.48-139.16 only |
| DA | direct address | dead-on at S's eye height, 2.2-2.8 m (claps above the caption zone), fov 32-34 | S's face 18-25% | 1.3 | "Clap your hands and sing along" 172.56-175.48; "We'll come back again" 188.82-190.96 |

Placement rules:
- **Singer:** S's face is in frame on every sung frame at ≥ 8% (≥ 6% in WI, GW and CR), turned ≤ 30° (Pass B 2.4). If S is the farmer, group lenses rise to y 0.95-1.10 so his face and the toddler's both fit, and he stands at the lens-side end.
- **Clear lens:** nothing within 1.5 m of the lens except the subject of CL, TY, AE and DA. No back of a head, no head behind a head, no animal rump to the lens on its word (CAM-01, CAM-03).
- **Caption zone:** faces, named objects and clapping hands stay above the bottom 25% of the frame.
- **Axis:** each verse's 180° line runs children ↔ animal. The lens stays on the side the children face, and the animal is staged on the lens-side diagonal (request A3).
- **Cuts:** on line starts, inside the 0.4-0.6 s gaps (previous word end + 0.2 s), or on bar starts from `beats.json`. Clean cuts only; the one dissolve is 0.6 s at 198.88. Consecutive shots differ in at least 2 of family, height and side. No camera anchor is reused within 20 s.
- **Forbidden:** whip pans, roll, handheld shake, and any move whose job is to hide a clip (MOVE-01). Pitch ≤ 20° (crane ≤ 25°).

### 2.3 Verse progression matrix (every chorus pass has its own camera purpose; STORY-01)
| Verse | Travel (O-line) | Clue (spotter, time) | Reveal (type, word) | Animal's eye | Copy-me play | Thank-you (closing chorus) | Width band |
|---|---|---|---|---|---|---|---|
| V1 Cow | TR from the front, y 0.85, fov 34: setting out | MIDDLE, calf ear and tail over the grass 17.15, CL y 0.8 | **pop**: cut 19.04 onto a locked frame; calves rise on "cows" 19.58; grass in frame for "grass" 21.48 | y 0.65, 25.50-28.92; "sun" 28.46: sun disc in the top corner opposite the calf's face, shaft on | 28.92-31.96, locked (tail sway, walking round) | three-shot at toddler eye 0.72, 1.9 m, fov 31: farmer crouches, LEAD strokes, TODDLER's first step; hold 33.0-36.3 | intimate, fov 31-36, ≤ 3.5 m |
| V2 Duck | TR lateral along the bank, three-quarter front, ≤ 0.45 m/s | MIDDLE follows the feather 40.0; CL 1.2 m (feather built ≥ 0.15 m, never vanishes) | **pop**: locked water frame; the duck family paddles in from the frame edge on "ducks" 45.36 (a shown entrance); pond whole on "pond" 47.10 | water level y 0.15 (lens ≥ 0.12 m above the water surface, ≥ 1.5 m from reeds), 50.48-54.30 | 54.30-57.60 flaps, droplets on 55.24 | the **lowest** thank-you shot: MIDDLE's crouched eye about 0.5, 1.6 m, fov 32; duckling hop 58.5-61.5 (duckling ≥ 8% of frame) | medium, fov 34-38 |
| V3 Pig | low TR y 0.55; the tag-along duckling visible in the gap between lanes (comedy) | LEAD, curly tail above the straw 67.0 | **pop** on "piggies" 70.94; belly-flop on "mud" 72.70 (locked, splash) | mud level y 0.25, 75.92-79.88; lens ≥ 1.5 m from the splash, no particle within 1.0 m of the lens; "puddles" 77.64 and "hay" 79.3 in frame | 79.88-82.96 wiggle, locked | comic full body: farmer + muddy boots + children, y 0.8, 3.0 m, fov 36; boots in frame 83.6-86.6 | medium-punchy, 2-bar cuts |
| V4 Sheep | uphill: the lens up the slope looks down ≤ 10°; the group climbs toward it | **TODDLER** (first time), wool tuft 97.0, CL y 0.6 | **rise**: boom y 0.55 → 0.80 over "Fluffy" 101.56-102.94 to clear the crest; rim halo on the ewe; lambs on "sheep" 102.94; locked for "jump" 103.46; hill whole on "hill" 104.74 | lamb eye y 0.45, 108.34-111.74; meadow on "meadow" 109.66; the **tree whole** in frame on "tree" 111.22 | 111.74-114.88 hopping half ring, locked | the **tenderest**: TODDLER + lamb, 1.5 m, fov 30, push 3%; hold 116.6-119.8; his face to the lens at 119.0 | opening, fov 36-40 |
| V5 Horse | the widest opening chorus: 5 m, fov 40; arms out in the breeze, the farmer's beckon (seeds drift) | the farmer's beckon is the clue | **track**: lateral 0.4 m/s with the wobbly foal over "Little" 127.26-128.54, stops on "horses" 128.54; on "run" 129.34 the lens is locked wide for the canter loop | foal eye y 1.05, 133.92-136.86 ("breeze" 136.86: the grass waves) | the **crane** 137.48-139.16 ("fields of green" 138.84), then a dappled CP under the tree for "shady trees" 139.54-140.66 | LEAD + foal nuzzle at 0.95 eye height, 1.9 m, fov 31; hold 141.2-144.6 | widest |
| V6 Dog | three-quarter front TR toward the gate; the gate at a frame side ≥ 1.5 m from the lens, never in front of a face | **the puppy itself**, nose under the gate 149.5; CL y 0.35 | **dolly**: puppy height y 0.30, slow 0.25 m pull-back over "Little" 152.70-154.16 as the puppies tumble out; on "puppies" 154.16 a reverse AE: the puppy's view of TODDLER crouched and laughing (face ≥ 15%) | (the reveal is the AE) | 156.86-162.44 puppy paws and play-bows; "garden" 160.82 and "gate" 162.44 in frame | the **closest** of the film: TODDLER + puppy at his crouched eye about 0.45, 1.4 m, fov 30; hold 162.4-165.9; he looks up to the lens at 164.8. Then C6 = GW: every animal walks in from the frame edges 166.6-172.5, the entrances shown in this shot (SCENE-01) | gathers in, then GW |

**Finale, last line and outro:**
- **F1 172.56-178.30:** DA, locked. Push 4% ending on "along" 175.48. Claps above the caption zone.
- **F2 179.28-184.88:** GW with a slow 10° arc (≤ 4°/s) that ends at 182.12, then a hold for the E-I-E-I-O bounce.
  - The animals in the yard read left to right in song order (request A5).
  - The duckling is nearest the lens (≥ 4% of frame).
- **F3 184.96-188.52:** a reverse angle from the friends' side.
  - The animals sit at the frame edges, ≥ 1.5 m from the lens and clear of every face. The children wave toward the lens: the viewer is waved at.
  - The duckling's walk home and the mother's wing (186-188.2) are whole in frame.
- **Promise 188.52-190.96:** DA on the children and the farmer only, **animals out of frame**. This is my reading of MOVE-06 at the emotional climax, and it resolves Pass B's open item 7. Hold through 192.08.
- **Last line 192.08-198.88:** the walkers come toward the lens. The lens backs at their pace and decelerates with the ritardando, stopping by 198.16 with them. DOF 1.0 softens the farm behind. A look-back is allowed for listeners (head ≤ 60°); S faces the lens.
- **Outro, first shot 198.88-203.0:** GW. The gate closes, and the hat tip at 202.5 is visible (farmer's face ≥ 7%). The animals settle.
- **Outro, second shot 203.0-208.32:** slow push ≤ 4% to the faces (yawn, arm round the shoulder, slow blink). Fade to black 207.9-208.32.

### 2.4 Pictures the lyric names (SCENE-08, STORY-02: whole, in frame, above the caption zone, on the word)
cows 19.58 · grass 21.48 · sun 28.46 · ducks 45.36 · pond 47.10 · mud 72.70 · puddles 77.64 · hay 79.3 · sheep 102.94 · hill 104.74 · meadow 109.66 · **tree 111.22 (whole tree)** · horses 128.54 · fields of green 138.84 · shady trees 139.94 · puppies 154.16 · garden 160.82 · gate 162.44 · animals everywhere 180.6 · friends 187.96.

- "Woof woof" (about 159.6 and 161.4) and the other sound words need forced alignment before keys are set.
- On each sound word at least the animal's head is in frame (Pass B T20).

### 2.5 Shot-family budget (a count only; the shot list belongs to a later pass)
Intro 2 (WI, TR) · V1 6 · V2 7 · V3 7 · Break 2 (CP boot stamps; TR with the puppy peek at DOF off, so the far peek is sharp) · V4 7 · V5 7 · V6 7 · F1-F3 4 · last line 1 · outro 2. **About 52 shots, average about 4.0 s.**

### 2.6 Light presets and colour script
**Invariants (SCENE-02):**
- Every light is near white: sun key `#FFFAF5`-`#FFFFFF`, hemisphere sky `#EEF3FF`-`#F0F4FF`, rim `#EAF0FF`, camera-side fill `#F4F7FF`.
- **Always set `hemi.ground`.** The engine default is `#88AA77` (SceneEngine.js:392), which tints chins green. Use `#D8E3CF`, or `#DCE6D4` in P7.
- Grade: `temp: 0`, highlights `#ffffff`, shadows `#000000`.
- **Always pass a colour to shafts, sunbeams and motes.** The defaults are orange: shaft `#ffd9a0` (EngineHq.js), sunbeam `#FFD9A0`, motes `#FFE7B8` (Cine.js 162, 169). Use `#FFFDF6`.
- **Do not use `grade.soft`.** It is a no-op (Cine.js:91 mixes with 0.0).
- Time of day lives in the sky dome and the sun angle only.

**Sun path:**
- `sunAt(t)` is a pure function of song time.
- Elevation 18° at 0 s rises to 52° at 172 s, then holds.
- Azimuth sweeps 45° (ESE to SSE as seen from Pass A's north) at about 0.26°/s. That is invisible within a shot, and shadows agree across every cut.
- One shadow caster, the sun. Fills and rims never cast.

**Lighting gates:**
- Red/blue 0.85-1.3 on every still, never 1.5 or more. Read the ratio together with the content (scenes.md, ep 42 v2).
- Face luminance ≥ 0.45.
- Frame mean luma ≥ 70/255 (except the final fade).
- When the lens faces the sun, a camera-side non-shadow fill of 0.8-0.9 is mandatory (scenes.md, Project 07: a light from above-behind leaves faces black).

| Preset | Time | Sky dome | Sun key | Hemi (k) | Rim | Grade (exposure / sat / contrast / vignette / bloom / threshold) | Signature |
|---|---|---|---|---|---|---|---|
| P0 Dew | 0-12.22 | top `#7DB8F2`, horizon `#EAF4FF`, wisps | 1.8, elevation 18 | .85 | 1.0 | 1.02 / 1.08 / 1.03 / .14 / .26 / .86 | ground haze `#EEF4FA` fading 12→20 s; dew glints; ≤ 50 white motes in the shaft |
| P1 Fresh morning | 12.22-37.34 | `#74B2F0` / `#E6F2FF` | 2.0, elevation 20→26 | .90 | 1.0 | 1.03 / 1.10 / 1.04 / .12 / .24 / .88 | "sun" 28.46: halo of the white sun sprite .8→1.0 over 0.5 s; shaft .20 |
| P2 Sparkle | 37.96-62.96 | `#66AAF0`, few clouds | 2.1, elevation 27→32 | .90 | 1.1 | 1.03 / 1.12 / 1.04 / .12 / .28 / .84 | water glints ±30% at ≤ 1.5 Hz (no flashing) |
| P3 Bold play | 63.54-88.58 | `#5FA6EE` | 2.3, elevation 33→38 | .82 | 1.1 | 1.03 / 1.14 / 1.07 / .12 / .22 / .88 | crisp shadows (key to fill about 2.8:1); wet sheen on the mud |
| P4 Breath | 88.58-95.78 | a cloud crosses the sun | 2.3→1.5 (88.9-90.6), back to 2.0 by 94.5 | .90 | 1.0 | 1.02 / 1.08 / 1.03 / .14 / .24 / .88 | optional moving cloud shadow (cut first) |
| P5 Soft wool | 95.78-120.62 | `#6CB0F2` / `#EAF4FF`, big fluffy "sheep clouds" | 1.9, elevation 40→43 | 1.0 (wrap) | `#F4F8FF` 1.3-1.4 behind the sheep | 1.03 / 1.08 / 1.02 / .12 / .30 / .84 | reveal halo 101.56-102.94; shaft .10→.25 only if the sun is behind the crest from the lens; +.02 exposure at 113.78 |
| P6 Breeze | 121.12-146.18 | deepest blue `#5AA2EE` / `#E2F0FF`; clouds scroll at 3x P5 | 2.2, elevation 44→48 | .90 | 1.1 | 1.03→**1.05 peak 137.48-139.16** / 1.12 / 1.05 / .10 / .24 / .88 | grass wind on song time; "shady trees" 139.54-140.66: real leaf shadow, shaft .25, fill .85 |
| P7 Embrace | 146.56-171.96 | `#6AAEF0`, soft clouds | 1.9, elevation 48→51 | 1.05 (`#F0F4FF` / `#DCE6D4`); fill .9 | 1.0 | 1.04 / 1.10 / 1.02 / .16 / .30 / .84 | softest key to fill (about 1.8:1); +.03 at 164.8-166.14 |
| P8 Celebrate | 172.56-184.88 | `#62A8F0` | 2.1, elevation 52 | .95 | 1.1 | **1.06** / 1.14 / 1.05 / .10 / .26 / .86 | brightest; optional white sparkle burst at 180.6 (≤ 24, ≥ 0.2 m) |
| P9 Farewell | 184.96-198.88 | a thin veil cloud slides over the sun 184.96-188 | 2.0→1.7 | .95→1.0 | 1.0 | 1.04 / 1.10 / 1.02 / .14→.18 / .28 / .86 | promise lift +.03 on the face key 188.82-190.96 |
| P10 Rest | 198.88-208.32 | veil, softened | 1.5 | 1.0 | .9 | 1.03→0.98 / 1.06 / 1.01 / .18→.26 / .28 / .86 | nap-time shade; fade to black 207.9-208.32 |

All ramps are pure functions of song time, last at least 0.5 s and never jump at a cut. Changes inside a shot use `lighting.keys`.

**Colour script.** Colour comes from surfaces and the sky only. Pass A owns the materials; these are requests.

| Section | Dominant field | Accents | Value key |
|---|---|---|---|
| Intro, V1 | fresh mint meadow `#7CC46A` | buttercup yellow, white daisies; black-and-white calves | high, soft |
| V2 | turquoise water `#3FB8C8`, green bank | the yellow ducklings ("Yellow" is sung; no other big yellow near them); lilac reeds | high, sparkling |
| V3 | meadow plus **cool** cocoa mud | pink piglets `#F2B8C0`, pale straw | highest contrast |
| Break | same, under cloud shade | the puppy's light coat at the far gate | dip, then return |
| V4 | green hill under blue and white cumulus | ivory wool (≤ `#EDEAE2`, never pure white), lavender wildflowers | high, soft |
| V5 | widest greens, deepest blue | dapple-grey or cream foal with a dark mane (request) | high, crisp |
| V6 | garden flowers: pinks, lilacs, whites | puppy white with grey or black patches (request) | high, softest |
| Finale | every accent together | the children's outfit colours lead | brightest |
| Outro | same palette | none | slightly lowered |

**Orange-risk materials (requests to A; measure red/blue on stills before the first draft):**

| Material | Target |
|---|---|
| Mud | cool cocoa about `#6B5D55`, not orange-brown |
| Hay and straw | about `#C8B688` (ep 58: `#DCD3B8` already gave red/blue 1.67) |
| Fences and wood | weathered pale grey |
| Barn paint, if any | cool crimson about `#B8323F` |
| Farmer's hat | pale straw `#C8B688` |
| Horse coat | avoid chestnut or bay filling 25% or more of a close frame |
| Puppy coat | avoid large caramel areas |
| Duckling close-ups | duckling ≤ 25% of frame, water and sky ≥ 40% |

### 2.7 Render tier allocation
**Episode setting:**
`look.hq = { ss: 2, samples: 8, shadow: 4096, ao: 0.5, aoR: 0.4, env: false, envSize: 256, aniso: 16, maxPx: 16e6 }`

- Supersampling, MSAA, the shadow map and anisotropy cover the whole film, so the look never changes at a cut.
- The shadow frustum is fitted to the action area (about 25 x 25 m per section) so 4096 gives crisp contact shadows. Grass receives shadows but never casts them; nothing casts beyond 25 m.

**Per shot (`lighting.hq`):**

| Feature | Where | Values |
|---|---|---|
| AO | TY, DA, CL (faces close) | .30 / aoR .15. Screen-space AO can draw dark rings at the eye and mouth layer edges; FACE-03 receiveShadow false must also be verified |
| | CP, AE (feet, hooves, paws in grass) | .55 / .30 |
| | mud and hay shots | .55 / .35 |
| | WI, GW, CR | .40 / .60 |
| Live reflections (env) | **V2 pond shots only** (about 5: duck reveal, water-level AE, flaps CP, C2 thank-you, and the bank TR if water is ≥ 20% of the frame) | `envAt` at the water surface + 0.05 m; `envRate` 2, raised to 4 during 54.3-56.2 (splash). F3 too if Pass A puts the reunion at the water. Everything else stays off. Each refresh is 6 extra scene renders, about +50% cost at 2/s and 24 fps |
| Light shafts (4 shots; colour always `#FFFDF6`) | intro WI | k .18 |
| | V1 "sun" | k .20 |
| | V4 "Fluffy" reveal (conditional, see P5) | k .10→.25 |
| | V5 "shady trees" | k .25 |
| Particles (at most one system per shot; seeded; pure function of song time) | dew motes, intro | ≤ 50 |
| | droplets 55.24-56.2 | ≤ 40 |
| | mud splats 72.70 (≤ 25) and 83.6 (≤ 30; land on the boots and hems only; never cross a child) | |
| | hay chaff 79.3-80.5, `#D6CDB0` | ≤ 30 |
| | white wind seeds 121.2-127.26 and 136.86-140.66, ≥ 0.5 m from faces, drifting downwind | ≤ 80 |
| | optional sparkle 180.6 | ≤ 24 |
| | V6 | none |
| | every system | nothing within 1.0 m of the lens; anything a toddler must see is ≥ 12 px at 640x360 |

The episode env is false while the pond shots turn it on per shot; that override is unverified (6).

### 2.8 Preview GPU budget (RTX 5060 Ti 16 GB, shared with ep 63 and ep 64, which are being planned in parallel)
**Size and frames:**
- The film is 208.32 s at 24 fps = **5,000 frames**.
- `preview.mjs` defaults to 640x360 and allows at most 960x540; 1280x720 needs `--review-size` and the user's request.
- Drafts and v1 at 640x360 render at 1280x720 internally (ss 2, 0.92 Mpx).
- v1 at 960x540 would render at 1920x1080 internally, about 2.25x the pixels. That is allowed; choose it only if the gate below passes at that size.

**Reference points:**
- Ep 3: a whole draft (45 shots) at 640x360 with look.hq took 88 s (scenes.md:431).
- Ep 2: 4K frame time with the tier on was 38-47 ms.

At preview size the cost is geometry, shadows and env captures, not pixels.

**Budgets:**
- Heaviest frame ≤ 45 ms at 1280x720 internal. My estimate is 2-4 min per browser for a draft (unmeasured).
- ≤ 700 draw calls; ≤ 3 M visible triangles.
- One InstancedMesh per grass, flower and leaf species.
- Day shots use ≤ 2 non-shadow fills.

**Gate before the first draft:**
- Time 6 stills (`tools/preview/stills-hq.mjs`) and record `renderer.info`:
  1. intro WI (haze and motes)
  2. V2 water-level AE (env on)
  3. mud splash at 83.6
  4. crane end at 139.16
  5. C6 / F2 gathered yard (all skinned meshes)
  6. DA close (AO face check at 100%)
- If any frame is over 45 ms, cut in this order:
  1. far grass density -30%
  2. leaf-card LOD
  3. pond env down to a static map, except two shots
  4. particle counts
  5. AO radius on wides
- Never lower `ss` on the delivered preview.

**Workers and order:**
- Worker count comes from `node tools/resources.mjs` (CAST-04): ≤ 2 while another session uses the GPU (PROC-05).
- Run order:
  1. Check for a running `export-segments.mjs` (PROC-12).
  2. Never start or restart a server during a render.
  3. Message the other sessions.
  4. Six-still gate.
  5. `--draft`.
  6. Checks.
  7. One v1, then STOP (PROC-01). No 4K (PROC-02).

### 2.9 Requests to Pass A (set) and Pass B (performance)
**To A:**
- **A1.** Every acting place has a clear camera bay of 6 m or more on the children's facing side: no fence post, tree or reed within 1.5 m of any lens.
- **A2.** The sheep crest lies so that a lens at y 0.55 below it sees open sky behind the ewe. It is ideally toward the sun's 100 s azimuth for the halo; otherwise the rim light alone does it.
- **A3.** Each animal is staged on the lens-side diagonal of the children, so looking at it turns their faces three-quarter to the lens.
- **A4.**
  - One tree whole from a low lens for "tree" 111.22.
  - One tree with a canopy the group can stand under for "shady trees".
  - Garden and gate framable together for 160.82-162.44.
- **A5.** In the final yard the animals stand in song order along an arc, the smallest nearest the lens.
- **A6.** A straight bank 6 m or more for the V2 lateral track, and a lens pad at the water's edge.
- **A7.** The materials in the orange-risk table (2.6).
- **A8.** A low-lens pad (grass ≤ 0.12 m) at every AE position.

**To B:**
- Faces ≤ 30° from the lens on sung lines.
- Reveal reactions start 0.2-0.4 s before the animal word, so RX and RV have a face to cut from.
- One mover at a time: when the camera tracks, the cast walks or holds; copy moves happen inside locked CP frames.
- The promise line 188.52-190.96 is without animals.
- Every declared touch is played on the palm side facing the lens and held ≥ 3 s.
- If a contact clips, change the shot angle or move the object first. Change the pose only when the shot needs the contact. Never hide a clip with the camera (MOVE-01).

### 2.10 Artistic risks and how to avoid them
1. **Orange creep** from mud, hay, horse and puppy coats, a straw hat, yellow ducklings: the 2.6 targets; measure red/blue on material stills before the first draft; never fix it by tinting the light.
2. **Backlit faces** on the "sun", "Fluffy" and "shady trees" shots: camera-side fill of .8-.9 and face luminance ≥ 0.45 on stills.
3. **White wool and cow patches clip under bloom:** albedo ≤ `#EDEAE2`, bloom threshold .84, a highlight-clip check on V4 stills.
4. **A duckling too small to read:** ≥ 6% of frame on its reveal, ≥ 4% in GW, nearest the lens.
5. **AO grime on drawn faces** (eye rings): face-shot AO .30/.15 and 100% crops.
6. **Repetition across six verses:** the 2.3 matrix; consecutive-shot and 20 s anchor rules.
7. **Two movers at once** (crane + gallop): the crane is slow and vertical only; cut it first to a locked wide if strips read as busy.
8. **Particles distracting toddlers:** one system per shot, none behind faces, none in V6.
9. **Wrong cut times from whisper:** forced alignment and `beats.json` before cuts are keyed.
10. **Unknown singer:** the S branches in 2.2; with an adult female voice, STOP (Pass B).

**Cut-first list:**
1. moving cloud shadow (P4)
2. sparkle at 180.6
3. the conditional "Fluffy" shaft
4. the V5 crane (to a locked wide)
5. pond env (to a static map)

### 2.11 Quality checks
1. **Stills sweep:** a still at the middle of every shot, plus 0.25 s steps on every named word (2.4), on every light step (±0.5 s), and on the reveal windows 101.56-103.5, 127.26-129.4 and 152.70-154.5.
   - Each must show S's face at the 2.2 limits, nothing within 1.5 m of the lens, and the named thing whole above the caption zone.
   - Cast on screen by 1.0 s.
2. `check-vis.js` on every RX, RV, CP, TY, GW and CR shot (CAM-03). `check-camera-obstruction.js` on every shot (CAM-02).
3. Red/blue 0.85-1.3 on every still (report the P3 mud and V2 duck frames separately), face luminance, frame luma, wool clip.
4. A camera log: speed per energy band, pitch ≤ 20° (crane ≤ 25°), one crane, locked during dance beats, the consecutive-shot rule, the 20 s anchor rule.
5. No animals in frame 188.52-190.96.
6. AO face crops at 100% on every TY and DA (FACE-01, FACE-03).
7. The six-still frame-time gate (2.8).
8. `check-lipsync.js` (FACE-02) and `v1-validation.mjs 62` (GATE-03), with 12 fps front and side strips from the CP cameras watched and described (MOVE-15), plus `check-all.mjs` (GATE-01).
9. After the render: blackdetect, and a tile sheet of 184-208.32 s.

## 3. Evidence
**Times** are from `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep62-old-macdonald-farm\music\words.json`:
- morning 26.86, sun 28.46, pond 47.10, splashing 55.24, mud 72.70, puddles 77.64, hay 79.3
- Fluffy 101.56-102.94, hill 104.74, meadow 109.66, tree 111.22
- morning 135.22, breeze 136.86, Running 137.48, green 138.84, shady 139.54, trees 139.94-140.66
- garden 160.82, gate 162.44
- Clap 172.56, sing along 174.34-175.48, everywhere 180.6-181.88, friends 187.96, again 189.96-190.96
- The section boundaries are Pass B's 2.0.

**Code facts:**
- `EngineHq.js`: per-shot `lighting.hq` keys; default shaft colour `#ffd9a0`; maxPx 16e6.
- `Cine.js`: `grade.soft` is a no-op at line 91; sunbeam and motes default to warm colours at lines 162 and 169; grade defaults are vignette .22 and bloom .35.
- `SceneEngine.js`: the hemisphere light defaults to `#88aa77` at line 392; the DOF aperture runs 0-2 with automatic values by shot size at lines 924-928.
- `preview.mjs`: 640x360 and 24 fps by default; at most 960x540 (lines 23-25).

**Rule ids applied:**
- **PROC-01, 02:** one v1, no 4K; the run order in 2.8.
- **PROC-03:** proposed lessons in 7.
- **PROC-05, 12:** shared GPU and server rules in 2.8.
- **PROC-06, 07:** this is parallel pass C of a complete new work.
- **PROC-10:** every gate in 2.11 is a measurement.
- **PROC-11:** no new sources; Meshy 0.
- **STORY-01:** a camera purpose for every chorus pass (2.3); the light progresses by section.
- **STORY-02:** one mover at a time; the named thing on its word (2.4); cast visible by 1.0 s.
- **STORY-03:** the singer is in frame on every sung frame, with singer branches.
- **CAST-01:** the lens at child eye height; above 1.3 m only in the WI and the crane.
- **CAST-02, 07, 08:** colour anchors; AO kept off faces.
- **CAM-01, 02, 03:** the placement rules and checks.
- **SCENE-01:** entrances shown (ducks, foal, puppies, C6); sun continuity across cuts.
- **SCENE-02:** the invariants, the presets and the orange table.
- **SCENE-05:** a thank-you shot for each child, with giver and receiver faces.
- **SCENE-08:** the named-things table.
- **MOVE-01:** never hide a clip with the camera; angle or object first.
- **MOVE-05, 06:** animals out of frame for the promise line.
- **MOVE-09, 15:** readable full-body CP cameras for the strips.
- **FACE-01, 02, 03:** AO face crops; lip-sync check.
- **GATE-01, 03:** the checks in 2.11.

**Topic sections read:** listed in section 1.

## 4. Assumptions
- Cast sizes and eye heights are Pass B's estimates.
- The singer is unknown; S branches are given.
- The world is outdoors with a pond, mud, a hill, a field with trees, a garden with a gate and a shared yard. Pass A may change this; the families stay valid, and the lens heights move with the cast.
- The bar is about 1.44 s (Pass B's estimate). Energy is inferred, not from a loudness measurement.
- Preview at 640x360 and 24 fps.

## 5. Unresolved issues
- The voice check, forced alignment, `beats.json` and the loudness envelope do not exist yet. Cuts and light steps move to them.
- Whether a shot can turn `env` on when the episode has `env: false` is unverified. The fallback is episode `env: true` with every other shot off.
- Whether screen-space AO marks the face-layer edges is unknown until the 100% crops.
- A moving cloud shadow on the ground has no engine feature (optional).
- My reading of MOVE-06 for the promise line needs the user's confirmation; it conflicts with Pass B's F3, and Pass A decides.
- Frame times are estimates.

## 6. Technical dependencies
**New, opt-in stage code (Pass A's stage):**
- `sunAt(t)`, `skyAt(t)` (gradient plus cloud layers: wisps, cumulus, veil, scroll rate) and a white sun-disc sprite. All are pure functions of song time.
- `lighting.keys` ramps with an explicit `hemi.ground`, rim, fill and shaft colours.
- Camera from/to/look/fov keys with eased moves, and `camera.dof` per family.

**Small new emitters (code only):**
- ballistic droplets and mud splats
- wind seeds
- hay chaff (or Cine motes with colour overrides)

**Also needed:**
- grass wind and water glints on song time
- the per-shot `lighting.hq` values in 2.7
- a V1-validation adapter for ep 62

**Meshy:** 0 calls, 0 credits. Nothing paid is needed.

## 7. Next actions
1. The main session saves this as `PLAN-C-camera-light.md` and reconciles it with Pass A (A wins) and Pass B.
2. Run the voice check, forced alignment and the beat grid, and snap cuts and light steps to them.
3. Pass A answers A1-A8.
4. Build the presets and emitters, run the six-still gate, then the drafts and checks, then one v1. STOP.
5. **Lessons to record at build (PROC-03):**
   - The engine hemisphere ground default `#88AA77` tints faces green outdoors: always set `hemi.ground`.
   - `preview.mjs` caps previews at 960x540; earlier Pass C budgets assumed 1280x720.
   - Shaft, sunbeam and mote colours default to orange and must always be passed.

## 8. Validation status
**Inspected:**
- the project files, the learnings sections and docs listed in 1
- `EngineHq.js`, `Cine.js`, `SceneEngine.js` and `preview.mjs` at the lines cited
- the ep 63 and ep 64 Pass C plans

**Could not inspect:**
- the audio (feeling, loudness, voice, beat)
- My World and the studio API (no server; PROC-12)
- Pass A's set
- real rigs and eye heights
- any render, frame time or red/blue value (nothing rendered)

All numbers for frame time, VRAM and particle visibility are estimates until the six-still gate.
