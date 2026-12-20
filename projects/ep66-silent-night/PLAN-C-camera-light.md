# Ep 66 "Silent Night": pass C (camera, light, render tier)

Creative Director (Opus), task `2026-12-20T04-11-02-creative_director-C`, 19 Dec 2026. This is a plan only: I built, rendered and ran nothing, and spent no credits. I wrote no files; you asked to save this reply as `projects/ep66-silent-night/PLAN-C-camera-light.md`.

**Scope.** The plan does not depend on the world. Everything is tied to song sections, lyric lines and word times from `music/words.json`.
- Pass A owns the set, the story and the cast list. It wins any conflict.
- Pass B owns performance, expressions and the singer map.
- Cast roles below are generic: **M** mother, **J** father/guardian, **Bb** baby, **K** children, **S** shepherd adult, **An** angels, plus animals. Pass A maps them to the real cast.

---

## 1. Completed work
- **Measurements read.** The section map, line starts and loudness, keyed to the measured words (§2.0). The `words.json` defects are flagged.
- **Light stories.** I scored five options and chose **L-5 "Three gifts of light: Lamp, Heaven, Dawn"**.
- **Camera languages.** I scored four options and chose **C-4 "Portrait lullaby"**, a face-first grammar, with C-2 (the visitors' journey) used for the interlude.
- **Camera tools.** 11 shot families, a move vocabulary, cut windows, and a 32-shot family budget.
- **Close-up grammar.** Distance, lens, head size in frame, eye height, catchlights, eye light, hold lengths and expression timing. It is built to keep the user's rule from 19 Dec 2026: lens at least about 2.8 m from the faces, never looking up more than 22°.
- **Face light at night.** A light recipe that keeps faces near-white, bright and readable, with measured glow caps taken from the ep 61 "excessive glow" fix.
- **Light and colour.** Ten light presets with hex values, a light and colour script per section and per line, and light steps tied to word times.
- **Render tier.** Where `look.hq` is used (AO, probes, shafts, particles, supersampling, depth of field) and a GPU budget for the preview.
- **Supporting tables.** A Movement table for the actions the camera depends on, camera corridors passed to A, risks, and numeric quality checks.

## 2. Recommendations and results (the plan)

### 2.0 What the measurements say (the director cannot hear; every claim cites a number)
| Span (s) | Measured | What I infer | Camera and light consequence |
|---|---|---|---|
| Intro 0-12.32 | RMS 0.03-0.08 in the first 10 s; gaps 0.2-12.3 | A very quiet curtain-up | Locked or barely moving; the cast on screen by 3 s (STORY-02); the night already set |
| V1 12.32-48.44 | RMS 0.10-0.13, even; lines about 6 s; "peace" held 3.02 s (39.18-42.20) and 2.98 s (45.46-48.44); dip to 0.069 around 45 s | A tender lullaby that settles | The camera moves closer through the verse; the lamp brightens on "bright" (22.88); the light settles on the second "peace" |
| Breath 48.44-51.54 | Gap 48.0-48.85 | A breath | One sky plate as the bridge to a new place |
| V2 51.54-86.04 | RMS 0.12-0.146, the fullest verse; peak window at 75 s (0.143, "Christ the Saviour") | Awe that grows into joy | Lower, wider, upward framing; the sky opens on "quake/sight"; joy faces at 75-81 |
| Interlude 86.04-106.74 | 0.063 at 85, 0.048 at 90, **swell 0.113 at 95**, 0.080 at 100, **0.039 at 105** (lowest); pitch 941/941 at 95 = tracker ceiling (instruments) | The journey, an arrival swell, then a hush | Lead tracks, then a reveal on the swell (95-100), then the stillest frame at 104.5-106.8 |
| V3 106.74-142.5 | Starts soft (0.08); the film's loudest instant in the 130-135 window (peak 0.30) on "Jesus, Lord, at Thy birth"; "Jesus" held 2.88 s (135.44-138.32); 0.063 at 140 | Radiance, then rest | The circle of faces, then the dawn on its word, then the climax at 131-135, then rest |
| Fade 142.5-149.92 | RMS 0.0195 at 145 | Goodnight | A slow settle and rise; fade to black |

**Rhythm.** Lines are about 6 s and the phrase pulse is about 1 s, so a bar is about 3 s. Cuts go on line starts or on the mid-line bar (about line start + 3.0 s). Pass B and the shot-list pass should confirm the beat with a script before cuts are locked.

**Cut windows (measured gaps).** 14.9-15.6, 17.5-18.6, 20.9-21.6, 24.2-24.6, 41.85-42.8, 48.0-48.85, 88.15-89.5, 90.2-91.05, 92.65-94.15, 104.5-106.8, 108.75-110.05, 111.75-112.85, 115.15-115.95, 117.75-119.0, 123.75-125.0, 129.9-130.9, 136.35-137.35.

**Never cut inside a held vowel.**
- "night" 16.40-18.02
- "peace" 39.18-42.20 and 45.46-48.44
- "Glories" 63.30-65.22
- "Heavenly" 69.18-71.24
- "hallelujah" 73.02-75.18
- "Jesus" 135.44-138.32
- "birth" 140.34-142.50

**`words.json` defects (flag for the builder):**
- V2 line 6 ("Christ the Saviour is born", repeated) is missing. The word "is" spans 78.34-85.32 (7 s), so the transcriber swallowed the repeat. Use the brief's estimate of 81.2 s and confirm it from the loudness (FACE-02 / ep 44 lesson).
- "So" at 89.96 (p 0.023) is noise inside the instrumental. Nobody mouths it (STORY-03).

### 2.1 Options and choice
Scores run 1-5 for story / learning / emotion / beauty / feasibility / cost (5 = cheap).

**Light story**
| # | Option | S | L | E | B | F | C | Total | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| L-1 | One moonlit night, all film | 3 | 2 | 3 | 3 | 5 | 5 | 21 | No progression. Fails the "dawn" word (brief item 10, SCENE-08) |
| L-2 | The night gets darker, then a dawn | 3 | 3 | 3 | 2 | 4 | 5 | 20 | Darkness risk; ep 58 v1 was rejected for exactly this pattern |
| L-3 | The star grows each verse; dawn only as a thin band | 4 | 3 | 4 | 4 | 4 | 5 | 24 | Good, but V1 has no light gift and the dawn is too small for its word |
| L-4 | A procession lit by candles and lanterns | 3 | 3 | 4 | 3 | 3 | 5 | 21 | Orange cast (SCENE-02) and faces lit from below (spooky for toddlers) |
| **L-5 (mine)** | **"Three gifts of light"**: V1 the **lamp** (home light; "all is bright"), V2 **heaven opens** (silver-rose sky light, slow sparkle streams, then the star appears to guide), interlude the **star leads**, V3 **love's light on the faces**, then a **pastel first light on "dawn"**, then a pearl **morning rest** | 5 | 5 | 5 | 5 | 4 | 5 | **29** | Chosen |

**Challenges to L-5, answered:**
1. *"A dawn wakes a bedtime viewer."* The lyric names "dawn" (126.32), so it must be large and in frame on its word (brief item 10). It is a pre-sunrise pastel sky with no sun disc. Exposure stays flat. The film ends on a sleeping baby in pearl light, then fades out.
2. *"Bright faces kill the night."* The night is told by the sky (navy dome #3F4FB0-#4252B4), a low hemisphere (0.50-0.56), navy fog and vignette 0.20. Faces are lifted only by the eye light and a small skin lift (§2.4). The faces are the brightest things in a dark-blue storybook night.
3. *"Heaven opening means beams, and the user hates beams."* No cones and no god rays on people. Heaven is the sky dome brightening in a soft radial patch, plus descending sparkles. There is at most one screen shaft (k 0.14), and only in a sky plate with no face in it.
4. *"This is ep 61's dawn ending again."* Ep 61 had four skies and its beam was a light cone. Here the dawn is one word-keyed sky event after a heavenly V2 with no lanterns or fireflies. The palette is different: indigo-cream, then silver-rose, then pearl.

**Camera language**
| # | Option | S | L | E | B | F | C | Total | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| C-1 | Locked devotional tableaux (icon frames) | 3 | 3 | 3 | 4 | 5 | 5 | 23 | Static, small faces |
| C-2 | Visitors' journey at child height (follow the children and shepherds) | 4 | 4 | 4 | 4 | 4 | 4 | 24 | Strong for the interlude, weak for V1's intimacy |
| C-3 | The baby's eye (looking up at loving faces) | 4 | 3 | 5 | 3 | 2 | 5 | 22 | Breaks the 22° up limit, shows under-chins, needs a lens near the manger |
| **C-4 (mine)** | **"Portrait lullaby"**: face-first long-lens portraits from at least 2.8 m, plus a different camera ladder per verse. V1 **closer** (world, pair, baby). V2 **upward** (faces, sky, faces). Interlude **travel** (C-2 lead tracks). V3 **the circle of faces** (a portrait chain around the manger, then dawn, climax and rest). Cradle-arc moves on the 3 s bar | 5 | 4 | 5 | 5 | 4 | 5 | **28** | Chosen, combined with C-2 for 81-104 s |

**Challenges to C-4, answered:**
1. *"Long lenses feel distant."* The user banned close lenses (scenes.md "Ep 64 camera angles for toddlers": at least about 2.8 m, no cheek close-ups). A long lens with shallow depth of field, catchlights and a slow push on held vowels gives intimacy without distortion. It also flatters cartoon faces: no bulging nose or cheek, which is what the "cheek close-ups" complaint was about.
2. *"A 3 m lens in a small shelter hits walls and props."* This needs an open-fronted place with a **3.6 m clear arc** in front of the manger (corridor C1, §2.8). The lens is checked LENS3-style (scenes.md "Ep 62 v2": anything over 0.7 m is solid; lens at least 0.6 m from walls).
3. *"Too many faces gets repetitive."* Face-led shots (PM, BB, TS) are capped at 50% of shots and portraits (PM) at 25%. No two consecutive shots use the same family. Each verse ladder is different. No viewpoint is reused within 20 s. The mix includes profiles, low shots, wides and POV, as the user asked (ep 64 v5).

### 2.2 Camera families
**Provisional head heights** (crown to chin; A measures the real cast and the numbers are then recomputed): toddler about 3 y 0.22 m, child 5-7 y 0.22 m, adult 0.24 m, baby 0.15 m.

**Head share of the frame height** = head / (2 · d · tan(fov/2)), where fov is the vertical field of view of the three.js camera.

**Hard rules for every lens:**
- The lens is at least **2.8 m** from every featured head centre.
- Upward pitch is no more than 22° (no more than 10° in PM, TS and BB).
- Nothing other than the subject comes within 1.5 m of the lens (CAM-01).
- The mouth sits above the caption band: mouth height at least 0.36 of the frame from the bottom (Cine leaves `bottom` 0.30 for captions).

| Code | Family | Lens | Head share of frame | Use |
|---|---|---|---|---|
| **HW** | hush wide / storybook plate | y 1.0-1.5, fov 40-50, at least 6 m; foreground band 1.5-4 m (soft), cast in the middle, sky behind | at least one face 5% or more | intro, V2 opening, outro context |
| **GT** | group tableau | 3.8-5.0 m, fov 34-40, lens at kneeling or seated eye height (0.8-1.1 m); open arc to the lens, children in front, adults behind (scenes.md "Ep 57 v1") | every face 8% or more (adult 0.24 / (2·4.0·tan 18°) = 9.2%) | gathered circle, climax |
| **TS** | two-shot / pair | 2.8-3.4 m, fov 28-32, at the midpoint eye height; both faces turned 3/4 or more to the lens | 13-16% (d 3.0, fov 30: child 13.7%, adult 14.9%) | mother+baby, child+child, giver+receiver |
| **PM** | portrait medium close-up | **2.8-3.4 m, fov 20-26** (about a 52-68 mm full-frame equivalent), lens at eye height +0-8 cm, pitch down 0-4° | **16-22%, never above 22%** (d 3.0, fov 24: child 17.2%, adult 18.8%; d 2.8, fov 22: child 20.2%) | the emotion carriers |
| **BB** | baby portrait | 2.8-3.2 m, fov 18-22; manger shot from the side the baby's face rolls toward, pitch down 18-28° (lens about 1.6-2.0 m high); or the baby in arms at the holder's chest height | baby head 13-16% (d 2.8, fov 20: 15.2%); the holder's face may sit in the top third | asleep, stirring, smile, yawn, "face" |
| **LU** | look-up two-plane | lens y 0.5-0.9, 2.8-3.6 m in front of upturned faces, pitch up 8-18°; the named sky object in the top third on the lens side, above their shoulders | faces 10% or more; sky object fully in frame | "sight", "heaven", "dawn" |
| **SK** | sky plate / POV of the sight | fov 40-50; object 12% or more of frame height (star 8% or more); may include profiles or the backs of heads at least 2.8 m away in the bottom fifth | — | named-sky cut-aways, at most 3.5 s on a sung line, then back to a face (ep 64 v5) |
| **LT** | lead track | 2.8-3.5 m ahead of walkers who walk side by side toward the lens; y 0.85-1.0; speed of the walkers (0.6 m/s or less) | 9-13% | journey (interlude), setting off (L12) |
| **AN** | animal eye | lens at the animal's eye height, at least 2.8 m away; one human face in frame | animal head 10% or more | sheep/ox reaction beat |
| **RV** | reveal | lateral slide or rise past a foreground mass, 4-6 s, eased | a face 6% or more by the end | arrival swell 95-100 |
| **RS** | rest rise | rise of 2.5 m or less at 0.3 m/s or less, ending locked | — | outro only |

**Fallback if the user rejects long-lens portraits.** PM becomes fov 32 at 2.8 m (head about 14%). Nothing else changes.

### 2.3 Close-up grammar (the face is the priority)
1. **Framing.**
   - Head and shoulders, with the chest edge in frame. Headroom 5-8% above the crown, never cutting the crown or the chin.
   - Eyes on the upper-third line: eye height 0.62-0.68 of the frame from the bottom.
   - The face centre sits on a third line, with look room on the gaze side (at least 0.55 of the frame width in front of the nose).
   - A singer singing to the lens is centred (face centre at 0.42-0.58 of the width).
2. **Angle.**
   - Face yaw to the lens 0-15° for a singer on their line, 10-30° (3/4) for a listener. Never more than 45° in PM; no profiles in PM.
   - A head tilt (B) is welcome.
   - The lens at or just above eye height makes the eyes read bigger and the chin smaller (the cute angle), while still at child eye height (CAST-01).
3. **Lens and focus.**
   - fov 20-26 for PM and 18-22 for BB.
   - Depth of field `camera.dof` 1.2-1.4, with the focus on the near eye: `camera.focus = [{t:0, at:{a:i, h:<eye share ≈ 0.93>}, depth:0.25}]`.
   - In TS: rack the focus over 0.8-1.0 s when the look passes from one face to the other.
4. **Catchlights (eye light).**
   - Every portrait shows **two glints in each open eye** (the main glint plus the small second one; face57 builder layers `glint`/`glint2`, `glintK`).
   - The glints sit at the same clock position in both eyes, on the key-light side, upper part of the iris.
   - The **key light comes from the same side as the painted glint**. The builder confirms the sign of the glint offset (`ox` 0.22 is not mirrored per eye, so both glints are on one side, as a single key would make them).
   - Size: `glintK` adults 1.3, children 1.5-1.6, baby 1.7 when awake (ep 64 specs: Teo 1.6, Granny/Grandpa 1.3). Animals use catchlight ellipsoids as in `bunny64.py`.
   - Glints are **unlit white** (emissive 1.0 or a basic material), so they stay white at night. They are tone-mapped below the bloom threshold and **must not bloom** (§2.9 check).
5. **Eyes at night.**
   - Eye-white emissive 0.08-0.12, so whites read near-white (#F0F3FA), not blue-grey.
   - The iris has mid-value albedo (lightness 35-55%) and emissive 0.15, so the iris colour that makes each character unique (CAST-08) still reads. Dark brown irises go black at night.
   - Eye layers receive no shadow (FACE-03).
6. **Hold length.**
   - A PM or TS hold is at least **3.0 s**. The ideal is a whole line (5.7-6.1 s), or a half line cut on the bar.
   - A BB hold is at least **4.0 s**, and is held through the whole "peace" vowels.
   - Reaction inserts are at least 2.4 s.
   - No face is held more than 8 s without an expression change or a camera change (push-in or arc); faces.md "frozen face" says a small change every 5-15 s.
7. **Expression timing inside a hold** (B sets the expressions; the camera gives them room).
   - An expression change starts at least 0.8 s after the cut and finishes at least 1.0 s before the next cut. The order is eyes, then mouth, then head, over 0.6-1.0 s.
   - **Only stage a meaningful expression change in shots where the head is 14% or more of the frame (PM, TS, BB).** At 640x360 a 14% head is 50 px and an 8% head is 29 px, so eyes about 5 px wide cannot carry a smile. GT and HW shots carry emotion through the body: posture, head tilt, nods.
8. **Frequency.**
   - Every verse has at least 2 PM or BB shots.
   - Every main character gets at least one PM in the film (SCENE-05, each child gets a turn).
   - The baby gets at least 3 BB shots (V1 ×2, V3 ×2-3).
   - The heard singer is in frame on every sung shot (STORY-03). B's map decides who; non-singers get closed smiles.
9. **Never:**
   - a head above 25% of the frame
   - cheek-only or eye-only crops
   - a lens closer than 2.8 m, or a wide lens on a face
   - a backlit-only face
   - coloured light on skin
   - a head, branch or prop between the lens and the face
   - a caption over the mouth
   - the back of a head within 1.5 m of the lens (CAM-01)
10. **Preview size for faces.** I recommend delivering v1 at **960x540**, the largest allowed preview size (`preview.mjs`: 1280x720 needs `--review-size` and a user request). At 540 lines an 18% head is 97 px and a glint is about 4 px; at 360 lines a glint is about 3 px. The lead decides; this is not 4K.

### 2.4 Face light at night: bright, near-white, readable, no excess glow
| Layer | Value | Why |
|---|---|---|
| **Key** (the one shadow caster) | moon-white #F4F6FF (night) / #FFFFFF (lamp interior) / #FFFDF8 (dawn); **20-40° off the lens on the glint side**, elevation 18-30°, intensity 1.30-1.45 (ep 61 v2 calibration, which was predicted, not measured) | The faces are always lit from the camera side; the sky changes, the face light does not |
| **Eye light** (NEW, easy, stage-side) | a non-shadow directional light from the lens, 5-8° above it, #F6F8FF, intensity 0.25-0.34; it follows the camera | Fills eye sockets and lifts whites and glints. Built as a light owned by the ep 66 stage, so no engine edit is needed (PROC-04) |
| **Hemisphere** | sky #E6EBFF, ground **#D2CEE0** night / #DCD8E8 dawn (always set; the engine default #886655 is brown); intensity 0.50-0.56 night, 0.64-0.74 dawn | Ep 61 v2 L-01: hemisphere 0.72-0.80 made the night "as bright as day" |
| **Rim** | #E4EAFF, 0.9-1.1 (at most 1.0 in PM/BB) | Silver edge on hair and ears against the navy sky; never a hot edge |
| **Faces receive no set shadow** | face mesh `receiveShadow` false and lids/mouth matching (FACE-03); `actor.noShade9`-type behaviour (characters.md: a room-shadow band over Holly's nose) | Veils, hoods and brims never throw a band across the eyes |
| **Skin night lift** (NEW, easy) | skin emissive = albedo × 0.06 at night, falling to 0.03 by dawn (keyed by song time) | Keeps a face at 0.40 luminance or more anywhere in the set; capped so skin never reads self-lit (lift on vs off changes face luma by 10% or less) |
| **Lamp** (V1, V3 interior) | glass emissive #FFD9A8 (a small warm object), point light **#FFF2E4** (red/blue about 1.1, not the ep 61 #ffe2bf), intensity 0.60-0.75, distance 2.4, decay 2, no shadow; mounted at 1.6 m or higher, at least 1.0 m from any face | Warmth on objects only (SCENE-02); never lights faces from below |
| **Carried lantern** (interlude, if A uses one) | emissive only, plus an optional point #FFF2E4 at 0.35, distance 1.8, held at hip height, at least 0.6 m from the face | No under-lighting |
| **Manger fill** (V3, "love's pure light") | non-shadow point 0.35 m above the baby, #F6F8FF, intensity 0 → 0.35 (117.26-118.5), distance 1.8 | The watchers' faces brighten. It stays at 25% or less of the key so foreheads remain brighter than chins (no horror under-lighting) |
| **Baby halo** | a disc **behind** the head only, opacity 0.18-0.25, radius at most 1.3 × the head; never in front of the face (scenes.md 527) | Ep 61 L-03: halo 0.5-1.0 was "excessive glow" |
| **Bloom** | film-wide 0.20 or less, threshold 0.88 or more; **0.12 or less with threshold 0.93-0.95 in any shot where a face is 12% or more of the frame and in all BB shots** | Ep 61 L-03 fix |
| **Shafts** | at most 3 shots, k 0.10-0.14, colour always passed (#F6F8FF / #FFFDF6; the engine default #ffd9a0 is orange), never in a shot with a face of 8% or more | Ep 61 L-05: k 0.25-0.4 read as "strong god rays" |
| **Grade** | temp 0, highlights #ffffff, shadows #000000, sat 1.10-1.16, contrast 1.02-1.05, exposure 1.00-1.05, vignette 0.20-0.22 night, 0.12-0.16 dawn | Brighten with the hemisphere or eye light first; never lower the face key; never use exposure to light faces |
| **Swaddle and white cloth** | albedo #EDE8DE or lower (never pure white) | Ep 61: the white swaddle clipped |

### 2.5 Move vocabulary
| Move | Limit | Where |
|---|---|---|
| Lock + breath float | `camera.float` 0.4-0.8 (about 0.5-1 cm at 3 m); 0 on sky plates | PM, BB, TS |
| Held-vowel push-in | 0.05 m/s or less, 6% of the distance or less, across a held word; ends at 2.8 m or more | "night", "peace", "Jesus" |
| Cradle arc | 3°/s or less, 12° per shot or less, one direction, eased, starts on a bar | GT, TS, BB |
| Lateral glide | 0.15 m/s or less | HW |
| Lead track | walker speed, 0.6 m/s or less (toddler average 0.45) | LT |
| Rise | 0.3 m/s or less, 2.5 m or less | RV, RS |
| Tilt face → sky | 6°/s or less, 25° or less; only where a two-plane frame is impossible | LU fallback |
| Pull-back | 0.12 m/s or less | rest lines |
| Rack focus | 0.8-1.0 s | TS |

**Never:** zoom (fov change) except in RS, whip pans, roll, handheld noise, a push closer than 2.8 m, or a move used to hide a clip (MOVE-01). Every move starts on a line or bar with at least half a beat of ease, and ends eased at least 1 s before the cut.

**Cut rules:**
- Clean cuts only, inside the cut windows (§2.0), on line starts, or on the mid-line bar.
- Consecutive shots differ in at least 2 of family, height and side.
- No viewpoint is reused within 20 s; ten different viewpoints in the first ten shots (ep 64 v5).
- Each "Silent night, holy night" opening uses a different family: V1 TS push, V2 HW hills, V3 GT arc.
- Each repeated line progresses: V1 "Sleep…" BB then TS pull-back; V2 "Christ…" GT joy then LT setting off; V3 "Jesus, Lord…" GT climax then TS rest.

**Family budget, 32 shots, average 4.7 s:**
| Section | Shots | Families |
|---|---|---|
| Intro | 2 | HW, TS |
| V1 | 7 | GT 1, TS 2, BB 2, PM 2 |
| Breath | 1 | SK |
| V2 | 8 | HW, LU 2, SK/POV 2, GT, PM, LT |
| Interlude | 4 | LT, AN, RV, PM |
| V3 | 9 | GT arc, BB 3, PM 3, LU dawn, GT climax… |
| Outro | 1 | RS |

V3 note: the rest line (L18) is a TS, so V3 is GT arc, BB ×3 (one of them may be TS-rest), PM ×3, LU, GT climax; total 9. Face-led shots are about 50% of the film; PM alone 25%.

### 2.6 Light presets (pure functions of song time; ramps 0.35-1.5 s with smootherstep, via `lighting.keys` and `skyAt(t)`)
| Preset | Time | Sky dome | Light (`lighting.cine`) | Grade |
|---|---|---|---|---|
| N0 Hush night | 0-12.32 | top #3F4FB0, mid #5C68C4, horizon #8C93D8; 1,500 stars; star k 0.30 | hemi 0.52; moon key 1.35, elevation 22-28; eye 0.28; rim 1.0; env 0.26 | exposure 1.02, sat 1.12, contrast 1.04, vignette 0.20, bloom 0.18, threshold 0.90 |
| N1 Lamp-and-moon calm | 12.32-48.44 | as N0 | + lamp 0.60 | as N0 |
| N2 Open hills night | 48.44-59.3 | top #3A4AAE, horizon #7E88D2, 2,500 stars | hemi 0.50, moon 1.40, elevation 25-30, rim 1.1 | exposure 1.02, vignette 0.20 |
| N3 Heaven opens | 59.3-84.0 | radial sky lift over the angel area: #8E9AE6 field, a small silver-white core #F2F4FF (6% of frame or less), pale-rose edges #F3D3E2; lift k keyed per line (§2.7) | heaven fill (non-shadow directional from the angels, #F4F7FF) = 0.38 × k; hemi 0.50 → 0.58 at the peak | exposure stays 1.02; bloom 0.20 on sky plates, 0.12 on faces |
| N4 Star-led journey | 81.2-104.5 | N2 sky; the star k 1.0, glow sprite at most 1.5 × the star body, blaze **behind** the star | hemi 0.52; optional lantern | as N2 |
| N5 Hush around the baby | 104.5-117.26 | night outside the open front | lamp 0.70; hemi 0.54; eye 0.30; halo 0.18 | exposure 1.02, bloom 0.12, threshold 0.93 |
| N6 Love's pure light | 117.26-124.18 | as N5 | manger fill 0 → 0.35; halo stays 0.25 or less | as N5 |
| N7 Dawn of grace | 124.18-131.14 | top #3F4FB0 → #6A7AD4, mid → #9AA6E6, horizon → pink #F5CADB over aqua #C4E6EF (band 25% of frame height or less); stars 1.0 → 0.2, star k 1.0 → 0.6 | hemi 0.54 → 0.64; key → #FAFBFF | sat 1.12 → 1.14, vignette 0.20 → 0.16 |
| N8 First light | 131.14-135.44 | the highest hilltops and roof ridge take a white first light (emissive tint #FFF6EE, k 0 → 0.30); **no sun disc** | hemi 0.64 → 0.74; eye 0.30 → 0.34; the key stays on the camera side | exposure 1.02 → **1.05 at 133.9 ("birth")** → 1.03 by 136; sat 1.16 |
| N9 Morning rest | 135.44-149.92 | pearl: top #8FA6E6, horizon #F2E0EA → #EAF0F8 | hemi 0.74 → 0.70; lamp glass fades out 138-142 | exposure 1.03 → 1.00; vignette 0.14 → 0.22; **fade to black 148.4-149.92** (check the song tail) |

### 2.7 Light, colour and camera per line
In the Light column, values in the form "a → b" are ramps.

| # | Time (word anchors) | Emotion | Camera family and move (purpose) | Light step | Colour |
|---|---|---|---|---|---|
| Intro a | 0-~6.3 | hush, safety | HW: the lamp-lit place in the night, **the cast visible by 3 s**, glide 0.1 m/s | N0; lamp already lit; stars twinkle ±20% | indigo night, one warm lamp point |
| Intro b | ~6.3-12.32 (cut in 8.15-12.3) | anticipation | TS of mother and baby, push 0.04 m/s | — | cream swaddle, the mother's cool blue anchor |
| L1 | 12.32-18.02 (night 13.72; holy 15.92; night 16.40-18.02 held) | tender stillness | TS continues or a new TS side; hold through "night" | star 0.30 → 0.45 at 15.92 (1.5 s) | — |
| L2 | 18.02-24.02 (calm 19.90; **bright 22.88**) | calm, then a small brightness | GT of the family at the lamp, cradle arc 2°/s | **"bright": lamp 0.60 → 0.72, glass 0.8 → 1.0, star 0.45 → 0.60** (from 22.6, 1.0 s) | the lamp's warmth on objects only |
| L3 | 24.02-29.94 (mother 27.20; child 28.84) | protective love | TS mother + baby, both faces; the mother looks down, the baby's face rolls to the lens | — | — |
| L4 | 29.94-36.08 (infant 31.80; tender 33.34; mild 34.88-36.08) | tenderness | **BB** (baby stirs, tiny smile on "mild"), hold at least 4 s; optional cut at about 32.9 to PM of the mother on "tender" | halo 0.18 | — |
| L5 | 36.08-42.20 (peace 39.18-42.20) | lulling | PM of the singer or listener (B's map), held-vowel push across "peace" | — | — |
| L6 | 42.20-48.44 (peace 45.46-48.44; dip 0.069) | sleep | BB: the baby's eyes close, then a pull-back to TS at 0.1 m/s | **settle: lamp 0.72 → 0.64, exposure 1.02 → 1.00** (45.46-48.44) | — |
| Breath | 48.44-51.54 | a breath, a new place | SK over the hills (stars, sheep small) | N1 → N2 | hills teal-green #3E6A6E (luma 40 or more, never a dark mass) |
| L7 | 51.54-57.58 | quiet watch | HW of the hills, shepherds and children with the sheep (a new place, first look) | N2 | silver-rimmed sheep, cream wool |
| L8 | 57.58-63.30 (**quake 59.30**; sight 62.26) | wide-eyed wonder (never fear) | **LU**: faces turn up on "quake", held 3 s; **cut at about 62.0 to SK/POV "the sight"** | **sky lift k 0 → 0.45 (59.3-61.3)**; heaven fill 0 → 0.17 | first pale-rose patch in the sky |
| L9 | 63.30-69.18 (Glories 63.30-65.22; stream 65.22; heaven 66.82; afar 67.98) | awe | SK/POV of the angels and streaming sparkles; at about 66.3 an LU or PM face lit by heaven | k 0.45 → 0.70; **sparkles 0 → 300 live, falling 0.15-0.3 m/s**; **shaft k 0.14 in the SK shot only** | silver-white, pale rose, pale lemon |
| L10 | 69.18-75.18 (hosts 71.24; sing 72.28; hallelujah 73.02-75.18) | joyful awe | LU two-plane: angels above and shepherds' faces below; hold through "hallelujah" | **peak k 0.80 (72.3-75.2)**, hemi 0.58, heaven fill 0.30; the brightest sky of the film | — |
| L11 | 75.18-~81.2 (Christ 75.18; Savior 77.58) | quiet joy (the RMS peak of V2) | GT: they turn to each other and smile; one PM reaction of a child | k 0.80 → 0.40 (78-81); **the star appears over the distant shelter, k 0.55 → 1.0** | — |
| L12 | ~81.2-86.04 (born 85.32) | resolve | LT: they rise and set off in pairs side by side, the star large and in frame | angel glow 0 by 84.0; N4 | the white star |
| Int a | 86.04-95 | journey | LT, then AN (sheep or ox looks up, with a human face in frame) | N4; lantern if used | periwinkle path, pale stones |
| Int b | 95-100 (swell 0.113) | arrival, discovery | RV: a slide past the foreground to the lit shelter | **shelter lamp 0.60 → 0.75 as they approach**; exposure constant | — |
| Int c | 100-104.5 | gathering | GT: they kneel (staged, MOVE-03) | — | — |
| Int d | 104.5-106.74 (lowest, 0.039) | hush | PM: a child's face seeing the baby, held at least 3 s | lamp −5%; N5 | — |
| L13 | 106.74-112.42 | reverent circle | GT cradle arc 2-3°/s around the gathered circle (a new arrangement) | N5 | woven cloths in indigo #4E5F9A, teal #2FA7A0, rose #D0607A as the cool mass (straw #C8B688-ish) |
| L14 | 112.42-118.28 (God 114.30; **light 117.26**) | love | BB: the baby wakes and smiles (glint 1.7), then PM of the mother at about 115.2 | **"light": manger fill 0 → 0.35 (117.26-118.5)** | — |
| L15 | 118.28-124.18 (Radiant 118.28; beams 119.78; **face 123.00**) | radiance | **face chain**: PM child, then PM shepherd at about 121.4; **BB of the baby's face on "face" 123.0** (the named face large) | faces at their brightest; **no beams** (no extra bloom); 12 or fewer small twinkles at the manger rim, none over a face | pearl skin light |
| L16 | 124.18-129.98 (**dawn 126.32**; grace 129.36) | wonder, hope | **LU: they look out to the east; the dawn band large in frame on "dawn"** (cut at 124.2 or 125.0) | **N7 ramp**; optional shaft k 0.10 only if it is a pure sky plate | pink #F5CADB / aqua #C4E6EF / periwinkle |
| gap | 129.9-130.9 | breath | cut to the climax | — | — |
| L17 | 131.14-135.44 (birth 133.86; loudest) | radiant joy | **GT climax: every face, front arc, no pets** (SCENE-05/MOVE-06), held at least 4.3 s | **N8: first light, exposure peak 1.05 at 133.9** | the brightest frame of the film |
| L18 | 135.44-142.50 (Jesus held to 138.32; birth 140.34-142.50) | rest | TS mother and baby: the baby yawns and sleeps; push-in 0.04 m/s | N9; lamp glass fades out | morning pearl |
| Outro | 142.5-149.92 | goodnight | RS: a gentle rise to the pearl sky over the sleeping place | N9; fade 148.4-149.92 | pearl #EAF0F8 |

**Colour script per section:**
| Section | Dominant field | Accents | Sky | Value key |
|---|---|---|---|---|
| Intro + V1 | indigo and cream | the warm lamp only on objects | — | faces brightest, set mid-low |
| V2 | blue-green hills and cream wool | heaven in silver-rose-lemon | brightest sky at 72-75 | shepherds' cloaks in distinct non-orange families: leaf green, cornflower, plum, madder rose |
| Interlude | periwinkle | white star; small lantern warmth | — | — |
| V3 | cool woven cloths around a pale manger | pearl faces | pastel dawn, then pearl morning | rising to the peak at 134 |

**Never:** orange, honey or ginger surfaces near faces, a brown child, a dark connected mass (luma under 28 over more than 3% of a still; scenes.md "Ep 64 v2"), or grey distant hills (lavender #9A94D8). Pass A decides the materials.

### 2.8 Camera corridors pass A must leave (set map stays A's)
- **C1 manger arc.** A clear 3.6 m arc in front of the manger at kneeling eye height (0.8-1.2 m), spanning at least 120°. The manger's long side faces the arc, so the baby's face rolls toward the lens. No posts, eaves or garlands across it (scenes.md "Ep 56 v6").
- **C2 hills.** A low lens spot 3-3.6 m in front of the shepherds, with open sky above and behind them toward the angel area. No tree crown within 3 m of the lens line (ep 64 willows).
- **C3 east window.** From the gathered circle, an open view east to the dawn horizon. The lens can see the faces and the dawn in one frame (LU), with no roof over the band (SCENE-08).
- **C4 path.** A straight stretch of 6 m or more, 2.4 m wide, for side-by-side walkers. The star is visible ahead from the lens line.
- **C5 sky plates.** Three open-sky directions: the hills sky, the angels, and the dawn.

### 2.9 Render tier and budget
**Episode-wide setting:** `look.hq = { ss: 2, samples: 8, shadow: 4096, ao: 0.5, aoR: 0.4, env: false, envSize: 256, aniso: 16, maxPx: 16e6 }`.
- ss, MSAA and the shadow map are episode-wide (`EngineHq._applyHq`). They give clean edges on the eye decals and glints; never lower `ss` on the delivered v1.
- `env: false`, because `HQ_DEFAULT.env` true would capture a cube every 0.5 s in every shot.

**Per family (`lighting.hq` and `camera.dof`):**
| Family | AO / aoR | DoF | Bloom / threshold | Notes |
|---|---|---|---|---|
| PM, BB | **0.35 / 0.20** | 1.2-1.4, eye focus | 0.12 / 0.94 | AO must not dirty eye sockets: face luma with AO on vs off differs by 3% or less |
| TS | 0.40 / 0.25 | 0.9-1.1, rack focus | 0.12 / 0.93 | — |
| GT | 0.50 / 0.35 | 0.5 | 0.16 / 0.90 | — |
| HW, RV, LT, AN | 0.50 / 0.45 | 0.3-0.5 | 0.18 / 0.90 | — |
| LU | 0.45 / 0.35 | 0.4 | 0.16 / 0.90 | — |
| SK, RS | 0.40 / 0.50 | off | 0.20 / 0.88 | shaft only here (at most 3 shots: L9 0.14, L16 0.10, outro 0.10 or none) |

**Live reflections:** 0 shots, unless A builds water or glass in an east-facing frame. In that case use 1 dawn shot with `envAt` at the surface and `envRate` 2.

**Instanced particles (one draw call each, driven by song time, never wall-clock):**
| System | Count | When | Rule |
|---|---|---|---|
| Starfield | 2,500 or fewer, #FFFDF8, twinkle ±20% | 0-131, fading 126-133 | point size scaled by drawing-buffer height (export.md) |
| Heaven sparkles | 300 or fewer live | 63.3-82 | 0.5 m or more from heads, 1.5 m or more from the lens; never across a face |
| Lamp motes | 40 or fewer | interior | outside the face band |
| Manger twinkles | 12 or fewer | 118-124 | — |

**World budget:**
- 600 draw calls or fewer and about 2.5 M visible triangles or fewer.
- One shadow caster.
- 3 or fewer point lights (lamp, manger fill, lantern) plus 2 non-shadow directionals (eye light, heaven fill).
- Grass and flowers receive shadows but never cast them; distant layers are unlit.

**Preview GPU budget (estimates until measured):**
- 149.92 s × 24 fps = **3,599 frames**.
- At 640x360 the internal size is 1280x720. At the recommended 960x540 it is 1920x1080 (2.07 Mpx), far under `maxPx`.
- Reference: the tier at 4K measured 38-47 ms per frame (export.md), at about 7.7 times the 960x540-internal pixel count, so the tier itself is not the limit; the ep 63-level world is.
- **Gate before the first draft:** the heaviest of five stills (HW hills plus sparkles, GT circle, BB, LU dawn, GT climax), timed with `tools/preview/stills-hq.mjs`, must take **45 ms or less at 1920x1080 internal**. That is about 2.7 min of GPU render per browser for v1.
- If a still takes more than 60 ms, cut in this order: grass and flower density −30%, sparkles 300 → 200, exterior aoR 0.45 → 0.30, shadow 4096 → 2048. Drafts may use ss 1.5 only while another session holds the GPU.

**Run order (builder):**
1. Check that no `export-segments.mjs` is running.
2. Run `node tools/resources.mjs` (CAST-04) and message the other sessions (PROC-05).
3. Five-still gate.
4. Numeric checks.
5. `--draft`.
6. One v1, then STOP (PROC-01). No 4K (PROC-02).

### 2.10 Movement table (actions the camera plan depends on; B owns the full table)
| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| Intro-L6 | M | adult | sits holding the baby, looks down, slow nods | sit-stool-adult; emotion-affection-adult | tender | baby's head supported (palm or forearm 8 cm or less; MOVE-16); feet flat |
| L4, L6, L14, L15, L18 | Bb | baby (prop-like figure) | breath, stir, smile, wake, yawn | engine baby face (Manger61Baby pattern), not a package clip | content, sleepy | swaddle in arms or manger |
| L8-L10 | S, K | adult, child | look up, wide-eyed wonder | emotion-surprise-adult / emotion-surprise-child (scaled to wonder; **never emotion-fear-***); gaze by the engine | awe | — |
| L11 | S, K | adult, child | turn to each other, smile, nod | emotion-happiness-adult / emotion-happiness-child | joy | — |
| L12, Int a | S, K | adult, child | walk in pairs side by side | walk-adult, walk-child, hand-walk-child | resolve | held hands, palm gap 1.5 cm or less |
| Int c | S | adult | kneel at the manger | kneel-adult | reverence | knee on the ground |
| Int c | K | child | kneel | **NEW kneel-child** (medium); fallback: sit-floor-child | reverence | — |
| L14-L15 | M, S, K | all | small lean toward the baby (trunk pitch 10° or less) | **NEW lean-in** (easy); fallback: head tilt and gaze only | love | nothing touches the baby except M's hand |
| L16 | all | all | look east at the dawn (gaze 10° or less, face readable, head yaw 115° or less) | engine gaze | hope | — |
| L17-Outro | K | child | sleepy settle | emotion-sleepiness-child | rest | — |
| Int a, L8 | sheep / ox | quadruped (Jingle Bells horse/Quad rig) | head lift, look | existing Quad rig look | curiosity | out of frame in L17 |

### 2.11 Singer map, interactions, assets
- **Singer map.** B decides. The camera rule: the heard singer is in frame on every sung shot, and only the named singer's mouth moves. The lead voice is treble and its age and sex are unconfirmed, so a **solo PM of the singer is used only if B's map explains why that face fits the voice**. Otherwise the singer's lines are carried in TS or GT shots.
- **Contacts the camera holds on** (3 s or more, nothing in front):
  - the baby in the mother's arms (head support)
  - the hand on the manger rim
  - joined hands on the walk
  - kneeling knees on the ground
- **Assets.** All code-built: sky states, dawn band, heaven sparkles, eye light, skin lift, lamp. **Paid Meshy calls: 0, credits 0. Nothing needs approval.**

## 3. Evidence
**Rule ids applied:**
| Rule | How this plan applies it |
|---|---|
| PROC-01, PROC-02 | one v1, no 4K |
| PROC-03 | lesson below |
| PROC-04 | new opt-in stage; eye light and skin lift owned by the stage |
| PROC-05, CAST-04 | run order |
| PROC-06 | parallel pass C, complete new work |
| PROC-10, PROC-14 | every check is numeric; no picture review |
| STORY-01 | light gift per section; repeated lines progress |
| STORY-02 | cast visible by 3 s; named object on its word |
| STORY-03 | song untouched; the heard singer in frame; "So" noise and the missing V2 line 6 flagged |
| CAST-01, CAST-08 | faces big and bright at eye height; iris and glint spec |
| CAM-01, CAM-02, CAM-03 | 1.5 m clearance, LENS3 solids, check-vis |
| SCENE-01 | cuts on new formations |
| SCENE-02 | near-white lights, explicit hemi ground, rim and shaft colours, red/blue band |
| SCENE-05 | every child gets a portrait; no pets in the climax |
| SCENE-07 | sheltered, soft-lit manger |
| SCENE-08 | star, sight, heaven, face and dawn in frame on their words |
| MOVE-01 | no move hides a clip |
| MOVE-02 | lead track at 0.6 m/s or less |
| MOVE-03 | staged kneel |
| MOVE-05 | gaze blends; adults kept simple |
| MOVE-15 | Movement table with catalogue ids |
| MOVE-16 | baby head support |
| FACE-02 | the singer's mouth stays visible above the captions |
| FACE-03 | face layers receive no shadow |

**Sections and files read:**
- `scenes.md`: "White light" (ep 43, ep 42), "Ep 56 v6", "Ep 57 v1/v2", "Ep 58 v1", "Ep 61 v2 pass", "Ep 64 v1/v2", "Ep 62 draft 5", "Ep 63 draft-3", "Ep 64 draft-3", **"Ep 64 camera angles for toddlers"** (the 2.8 m / 22° / fov rules), "Ep 62 v2 camera", "Ep 64 preview-v3, v4, v5"
- `faces.md`: ep 42 eye patch, ep 45 eye emissive 0.32, ep 61 gaze, blinks and frozen face
- `characters.md`: noShade9; `export.md`: HQ tier, HQ at 4K, tier extras
- `projects/ep61-away-in-a-manger-v2/v2/LOG-LIGHT-CAMERA.md` (L-01 hemisphere too bright, L-03 glow numbers, L-04/L-05 beams and shafts)
- `USER-FEEDBACK-v1.md` (ep 61 item 7)
- ep 64 `PLAN-C-camera-light.md` and `v4/PLAN-V5.md` (portraits at fov 32 from 2.8-3.0 m)
- Code: `EngineHq.js` (HQ_DEFAULT, shaft default #ffd9a0, `lighting.keys`), `Cine.js` (GRADE_DEFAULT, camera solver, float, bottom 0.3), `SceneEngine.js` (`_light`: cine.hemi, sun, rim, env, bg; default night rim #AFC2FF, hemi ground #886655; `camera.dof` 0-2, `camera.focus`), ep 64 `face57.py` (glint layers, glintK), `bunny64.py` (catchlights), `preview.mjs` (defaults 640x360 at 24 fps; 960x540 maximum)
- `PRODUCTION-CAPABILITIES.md`, `MOTION-CATALOGUE.md`, `MOTION-WORKFLOW.md`

**Measurements cited:** `words.json` (all 79 words), `analysis.txt` (5 s RMS and peak windows, gaps, pitch).

**Proposed lesson (PROC-03; not verified until the user sees v1):** "Faces first within the toddler distance floor: long-lens portraits (fov 20-26 at 2.8-3.4 m) give a head of 16-22% of the frame without breaking the 2.8 m / no-cheek-close-up rule. Stage expression changes only where the head is 14% or more of the frame. Keep the glints unlit white below the bloom threshold."

## 4. Assumptions
- The camera field of view is the three.js vertical fov.
- Head heights are provisional (0.22 / 0.24 / 0.15 m).
- The light values start from ep 61 v2's predicted calibration (hemisphere 0.50-0.52, moon key 1.3-1.45, halo 0.16-0.30, bloom 0.12 / 0.93), which was never measured on a render.
- Pass A builds an open-fronted shelter, a hills place with angels, a path and an east view; the fallbacks are in §2.8.
- The bar is about 3 s (read by eye).
- V2 line 6 starts at 81.2 (estimate).

## 5. Unresolved issues
- **Lens conflict.** PM, BB and TS use fov 18-32, below the ep 64 "fov 44-60" note. I read that note as being about group shots, because ep 64 v5 itself used fov 32 for a seated two-shot. This is a deliberate trade-off for the user's face priority; the fallback is in §2.2.
- **Delivery size.** 960x540 for v1 is my recommendation; the lead decides.
- **Glint side.** The sign of the painted glint, and whether the glint material is already unlit, need the builder to check.
- **Red/blue in sky shots.** Blue-sky-dominated frames will read red/blue 0.44-0.69 (ep 61 L-06), so they are reported separately.
- **Estimates.** All frame times are estimates.
- **Who sings.** The singer's identity is pending B.

## 6. Technical dependencies
1. A new opt-in ep 66 stage made by copying the `Manger61Sky` / `Twinkle64V2` patterns into new files. Delivered stages are never edited (PROC-04).
2. `skyAt(t)` with states N0-N9, the radial heaven lift and the dawn band.
3. `lit(layer, t)` for the lamp, star, heaven fill, manger fill, halo and hilltop first light.
4. The stage-owned eye light (a directional light that follows the camera) and the skin night lift (an emissive key driven by song time). Both NEW and easy.
5. Glints and eye whites as described in §2.3 (builder spec fields `glintK`, eye emissive).
6. `lighting.keys` on every shot, and `camera.focus` for focus on the eye.
7. Rim, `hemi.ground` and shaft colours always passed explicitly.
8. Instanced sparkle and star systems driven by song time.
9. A numeric face-light tool: project each head bone to the screen, take the face mask's mean luma, the eye-white luma, the share of pixels at 240 or more, and the face-to-surround ratio. No picture review.

## 7. Next actions
1. Pass A places C1-C5 in the set map.
2. Pass B gives the singer map and expressions per line.
3. The shot-list pass places the 32 shots from §2.5 and §2.7, computing each lens distance to the faces (2.8 m or more), pitch and clearance with node.
4. The builder adds the presets and lights, then runs the five-still gate, the checks below, `--draft`, and one v1. Then STOP.

**Numeric checks (pass marks):**
- **Lens geometry:** every featured face 2.8 m or more from the lens; pitch up 22° or less (10° or less in PM/BB/TS); head share PM 16-22%, BB 13-16%, GT 8% or more; never above 25%; mouth at 0.36 of the frame height or above.
- **Faces:** face mean luma 135-185 in PM/BB/TS and 115 or more in groups; eye whites 200 or more; face-to-surround ratio 1.5 or more; forehead luma at least chin luma; no more than 0.5% of face or baby pixels at 240 or more; baby region pixels at 235 or more under 1%.
- **Frames:** mean luma 70 or more on 1 s samples (fade excepted), 80-110 at night; sky top band luma 70-95.
- **Colour:** red/blue 0.85-1.30 on non-sky frames, never 1.5 or more.
- **Glow caps:** bloom, halo and shaft values as in §2.4; glints do not bloom (no ring wider than 1.5 px at 640x360).
- **Visibility:** check-vis on every GT, HW, LT and LU shot (CAM-03); dark mass (luma under 28) over 3% or less of a still.
- **Camera log:** move speeds within §2.5; no viewpoint reused within 20 s; 10 distinct viewpoints in the first 10 shots.
- **Particles:** sparkles 0.5 m or more from heads (sampled every 0.5 s).
- **Lip-sync:** `check-lipsync.js` (FACE-02).
- **After render:** blackdetect and the fade tail.

## 8. Validation status
**Inspected:**
- the handoff and `BRIEF.md`
- `LYRICS.txt`, `words.json` (all words), `analysis.txt`
- the learnings sections and code files listed in §3
- ep 61 `LOG-LIGHT-CAMERA.md` and `USER-FEEDBACK-v1.md`, and the ep 61 and ep 64 pass-C plans

**Not done:**
- no audio played, `pitch.txt` not read, My World not opened
- no script run, nothing built or rendered
- no set coordinates exist yet, so no lens positions were computed
- frame times not measured; the beat grid not confirmed by script
- visual review is off (PROC-14), so no stills were looked at