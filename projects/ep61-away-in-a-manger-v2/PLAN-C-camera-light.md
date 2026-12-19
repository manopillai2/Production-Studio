# Ep 61 "Away in a Manger" v2 (redesign): PASS C, camera, light and render tier
Creative Director (Opus), task `2026-12-17T04-46-47-creative_director-C`, written 16-17 Dec 2026. Planning only: no render, build, server start, publish or 4K.
Direction mode: **complete new work** (PROC-07). Only the song and the approved identities stay (Mary, Joseph, baby, lamb, cow, drawn-face style).
User's words (REDESIGN-BRIEF.md): "i don't like it, we've to redeisgn it ... lets introduce more beautiful world, colorful world and few kids and few pets".

**Precedence.**
- Pass A (the new v2 `PLAN.md`) owns the world, the places and the story, and wins every conflict. Pass B (`PLAN-B-performance.md`) wins on performance and the singer map.
- When this pass was written, `PLAN.md` and `PLAN-B-performance.md` in this folder were still the copied ep 58 v1 files. So this pass is **world-agnostic**:
  - everything is keyed to song sections, lyric lines and word times
  - camera needs are written as relative geometry rules (distances, heights, angles) that the shot-list pass turns into anchors once A's v2 set map exists
- This file replaces the copied v1 PASS C. The original in `projects/ep58-away-in-a-manger/` was not touched.

**Time base.** `music/timing.json` and `music/words-mix.json` of ep 58, with the song untouched (STORY-03).
- Beat n = 0.4334 + n x 0.6502 s (92.3 bpm). A 3-beat bar is 1.95 s.
- Bar starts used below: 80.41, 82.36, 84.31, 86.26 · 148.68, 150.63 · 215.00, 216.95 · 263.76, 265.72 · 273.52, 275.47, 277.42, 279.37, 281.32, 283.27, 285.22, 287.17.

| Section | Time (s) | Lines |
|---|---|---|
| Intro | 0-16.70 | instrumental |
| Pass 1 | 16.70-80.74 | V1 16.70-47.84, V2 49.28-80.74 |
| Break 1 | 80.74-86.38 | |
| Pass 2 | 86.38-149.80 | V1 86.38-117.12, V2 118.40-149.80 |
| Break 2 | 149.80-151.48 | |
| Pass 3 | 151.48-215.04 | V1 151.48-182.60, V2 183.54-215.04 |
| Break 3 | 215.04-217.34 | |
| Pass 4 | 217.34-283.54 | V1 217.34-248.16, V2 249.64-283.54 |
| Outro | 283.54-288.92 | fade |

Key word times, one per pass (P1 / P2 / P3 / P4):
| Word | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| manger | 20.38 | 89.16 | 154.60 | 220.16 |
| head | 31.66 | 100.56 | 166.08 | 231.60 |
| **stars** | 33.50 | 102.56 | 168.16 | 233.66 |
| sky (line 3) | 35.34 | 104.30 | 169.84 | 235.10 |
| asleep | 44.26 | 113.14 | 178.42 | 244.38 |
| hay | 47.00 | 116.08 | 181.58 | 247.26 |
| lowing | 52.74 | 121.72 | 187.28 | 253.24 |
| wakes | 56.32 | 125.36 | 190.96 | 256.90 |
| crying | 62.10 | 131.16 | 196.92 | 262.98 |
| love | 66.04 | 135.10 | 200.58 | 266.90 |
| **sky** (line 7) | 71.74 | 140.90 | 206.44 | 273.06 |
| lullaby | 78.20 | 147.46 | 212.96 | 280.44 |

---

## 0. What v1 did, measured (why the user said "I don't like it")
Every number here was counted in `projects/ep58-away-in-a-manger/direction.mjs`, `SELF-REVIEW-final.md` and `logs/learnings/episode-58/applied-v1.md`.

| v1 fact | Measured | What it means for v2 camera and light |
|---|---|---|
| Interior shots | **42 of 62 (68%)** | The film lived inside a straw room. Most of the screen was hay, wood and stone. |
| Wide or world shots | **4 of 62** (family W) | The world was never shown. |
| Star shots | **9 shots from almost one lens** (the path at z 7.3-7.6, fov 48-50, the same pitch) | The same picture 9 times. |
| Night sky | Top `#263280`, from 60 s to the end | **21 of 299 one-second samples read as dark** (mean luma under 60/255). |
| Colour | Added only through the grade: sat +0.28 (1.30/1.40), mean saturation 19.0 → 24.3 | The user still rejected the film. Grade saturation does not make a world beautiful (story.md: "regenerate it more colourful rather than trying to fix it with lighting"). |
| Red/blue | Interior median 1.23 (straw); 9 frames under 0.85 (the blue night wides) | Straw pushes red. Deep night pushes blue. Both are dull extremes. |

**v2 answer in one line: the camera tours a colourful world at child height, the sky changes colour four times (and ends in dawn), and the light stays white but bright enough that every surface colour reads.**

---

## 1. Completed work: directions considered and the choice
Scores are 1-5 for story / learning / emotion / beauty / feasibility / cost (5 = cheap).

### 1a. Light story (five options)
| # | Option | S | L | E | B | F | C | Total | Why |
|---|---|---|---|---|---|---|---|---|---|
| L-1 | v1 sky clock (blue hour → night → deep night) | 3 | 3 | 3 | 2 | 5 | 5 | 21 | The user rejected exactly this. It only gets darker. |
| L-2 | Golden afternoon → sunset → night | 3 | 3 | 4 | 4 | 3 | 5 | 22 | Orange-cast risk on every exterior (SCENE-02), and the song is a lullaby, not a day story. |
| L-3 | Bright moonlit "storybook night" all film | 3 | 2 | 3 | 4 | 5 | 5 | 22 | Colourful and readable, but one mood for 289 s, so there is no light progression (STORY-01). |
| L-4 | Night all film, with a dawn only in the last 6 s | 3 | 3 | 3 | 3 | 5 | 5 | 22 | The dawn arrives too late to carry pass 4. |
| **L-5 (mine)** | **"Four skies"**. P1 a lilac-rose blue hour. P2 a lantern-and-firefly night. P3 the starlit night (the star at full). P4 the blessing, then a soft pink-and-aqua dawn that shows the whole colourful world awake. Each pass has its own sky colour and its own light gift that a toddler can name (sunset colours, lanterns, the star, the morning) | 5 | 5 | 5 | 5 | 4 | 5 | **29** | It matches the brief's "soft colour at each hour (blue hour, star night, a soft dawn at the end)". Every pass looks different at a glance, and the night is never deep enough to hide the colour. |

**Choice: L-5.** Challenges to my own choice, answered:
1. *"A dawn contradicts a lullaby."* The baby sleeps all night. The dawn says "he was watched over all night" ("stay by my crib"), and it is the safest possible ending for toddlers. The dawn starts only after the climax (266.9) and rises gently. If Pass A ends the story at night, the fallback is to hold S4 (blessed night) to the end; no other part of this plan changes.
2. *"A pink sky breaks the white-light rule."* The colour lives in the **sky dome only**. The key, fill, rim and hemisphere stay near-white, and the pink horizon band is kept to 25% of the frame or less. Red/blue is measured on the dawn frames on purpose (§7).
3. *"A brighter night loses the magic of the star."* The night sky top is never darker than `#34449E`, and the star still wins because it is the only white-hot sprite with bloom and a shaft. Brightness for faces comes from the hemisphere and the moon key, not from exposure.

### 1b. Camera language (four options)
| # | Option | S | L | E | B | F | C | Total |
|---|---|---|---|---|---|---|---|---|
| C-1 | v1 "lullaby breath" (interior, creeping closer) | 3 | 3 | 4 | 3 | 5 | 5 | 23 (the user rejected it; it hides the world) |
| C-2 | Grand aerial tour (drone wides, high cranes) | 3 | 2 | 2 | 4 | 3 | 5 | 19 (faces small, adult height; story.md v4 #1: no long aerial; CAST-01 wants child height) |
| C-3 | Pet's-eye film (the dog leads) | 4 | 3 | 4 | 3 | 2 | 4 | 20 (no follow camera; adults' faces cut at a 0.4 m lens) |
| **C-4 (mine)** | **"The picture book opens"**. The camera lives at **child eye height (0.8-1.05 m)** and turns the world into layered storybook plates: a colourful foreground 1.5-4 m away, the cast in the middle band, and the village, hills and sky behind. The children lead the camera through the world (side-by-side lead tracks), and every pass ends at the manger closer and lower. On every **"look down from the sky"** the camera becomes the star and looks **down** at the upturned faces, a little higher and wider each pass | 5 | 4 | 5 | 5 | 4 | 5 | **28** |

**Choice: C-4.** Challenges, answered:
1. *"Child height hides the adults."* At a 0.95 m lens 2.5-3.5 m away, a standing adult's face sits 7-10 deg above the lens axis. It stays in frame at fov 38-44 when the group stands as an open arc with the children in front and the adults behind (scenes.md "Ep 57 v1").
2. *"Star's-eye shots look down on faces, which is unusual for a toddler film."* This happens only on the four "look down from the sky" phrases (3-4 s each). The pitch is 35 deg down or less, and the faces turn **up to the lens**, so they are front-on, lit and big. It is the one place where the lyric tells the camera where to be.
3. *"A world tour means a lot of walking and a lot of set."* The camera budget below caps the plates at 26% of the shots and reuses each plate direction at most twice. The set itself is A's job; this plan only states what each plate needs in frame.

### Camera purpose per section
| Section | Time | Camera purpose | Light purpose |
|---|---|---|---|
| Intro | 0-16.7 | **The book opens.** A colourful plate with the cast already walking (on screen within 3 s), then one reveal rise over a flower bank to the valley, the village and the faint star | S1: the lilac-rose blue hour, with the world bright and readable |
| P1 | 16.7-80.74 | **Arrival and the manger.** The family arrives and the baby is laid down. The children are seen first in their own world (village, well, flowers) and notice the star. Eye-level mediums and child-height plates | S1 → S2 from 57.24: the star blazes on "stars" 33.5 |
| Break 1 | 80.74-86.38 | **The lanterns count.** The village lights its lanterns on three bars | S2 starts: lanterns in colour (rose, teal, lemon, violet glass) |
| P2 | 86.38-149.8 | **The children's journey.** Lead tracks of the three children and the dog side by side on the winding path. The pet's-eye lens. Fireflies. The arrival at the shelter and the first look at the baby | S2: fireflies rise on "stars" 102.56 |
| Break 2 | 149.8-151.48 | One held breath | |
| P3 | 151.48-215.04 | **The gifts.** Child height at the manger: each child gets a turn (flower, loaf, toy lamb). The kitten in the hay, the doves on the roof. The closest faces of the film | S3: the starlit night, the star at full; the hay and halo lift on 203.6 |
| Break 3 | 215.04-217.34 | Tableau | |
| P4 | 217.34-283.54 | **Blessing, then morning.** Slow arcs on the tableau, the beam (233.66), the climax (no pets), then pull-backs into the dawn world | S4 blessing → S5 dawn from 249.64, strongest from 273.06 |
| Outro | 283.54-288.92 | The rise into the dawn sky; fade | S5: the first white sun on the hilltops |

---

## 2. Camera grammar (for the shot-list pass)

### 2a. Shot families
Face % = head height / frame height, using per-actor head heights (scenes.md "Ep 54 v5").

Provisional eye heights (A and B measure the real cast):
- tallest child (about 7 years, about 1.20 m): eye 1.06
- middle child (about 6, about 1.12 m): eye 0.99
- toddler (about 3, about 0.92 m, larger head): eye 0.80
- Mary standing: 1.38
- Joseph standing: 1.53
- dog: 0.35-0.45; lamb: 0.5-0.6; cow: 1.1-1.3

In v1 the adults stood all film (a sit clipped the robes; applied-v1 CAST-06).

| Code | Family | Lens | Face size | Use |
|---|---|---|---|---|
| **PL** | storybook plate (layered wide) | y 0.9-1.6, fov 40-50; **three colour bands**: a foreground of flowers, shrubs, a wall or doors 1.5-4 m from the lens (CAM-01: never closer than 1.5 m), the cast in the middle band, and the village, hills and sky behind | at least one child face 5% or more | the world: intro, arrival, journey, dawn |
| **RV** | reveal | a straight `from → to` rise of 0.8 → 3.0 m or a lateral slide past a foreground mass, 4-6 s, eased | at least one face 4% or more by the end | once per pass: intro valley, break-1 lanterns, P3 arrival at the shelter, P4 dawn valley |
| **LT** | lead track | the lens backs away ahead of walkers who come toward it side by side; y 0.85-1.0, 2.4-3.5 m ahead, linear segments at the walkers' speed | 8-14% | the children and the dog on the path (P2), the family's walk-in (P1) |
| **KH** | kid-height group | y 0.85-1.0, fov 38-44, an open arc toward the lens: children in front, adults behind and above, the manger fully in frame | children 10-16%, adults 7% or more | the manger scenes (P2 end, P3, P4) |
| **GF** | gift two-shot | 1.6-2.2 m, fov 30-36, at the giver's eye height | giver and receiver 15-22%, the gift and both hands fully in frame | the three gift beats (P3), Joseph's welcome |
| **C** | close-up | 1.5-1.9 m at the subject's eye height, fov 28-31 | 25-30% | hero words: "love", "Jesus", the wakes, a child's whisper |
| **B** | baby close | 1.2-1.3 m from the baby's face, fov 28-31; Mary's (or a child's) face in the top of the frame | baby 15% or more | asleep, wakes, smiles, yawns |
| **PT** | pet's eye | the lens at the animal's eye height (dog 0.35-0.45, kitten in hay 0.6-0.8, lamb 0.5-0.6, cow 1.1-1.3), with **one human face in frame** | animal head 10% or more | the dog following, the kitten waking, the lamb, the cow's low |
| **SK** | star shot | 12-16 m from the shelter, low (y 0.9-1.4), pitch 15-20 deg up, fov 46-52; the star 30-40 deg up, in the top fifth, about 10% of the frame height with its rays; open sky, no roof or eave over it (SCENE-08) | figures 4-8% | every **"stars"** word: 4 different places (§2d) |
| **SE** | star's-eye ("look down from the sky") | 2.6-5.0 m up, pitch 20-35 deg **down** onto upturned faces, fov 40-48; the people stand in the open or under an open front, and the lens is 0.6 m or more outside any eave | faces 6-14%, all turned up to the lens | every **"look down from the sky"** (P1 69.2, P2 138.4, P3 203.6, P4 270.2): one per pass, higher and wider each time |
| **TB** | tableau | the home frame at the manger, y 1.1-1.3, fov 38-42 | 8-14% | act openings, the P4 arcs; no more than once per 25 s |
| **H** | rise | `from → to` y 1.3 → 4.5, `look → look2` up to the dawn sky, `fov → fov2` 50 → 46 | n/a | the outro only (283.54-288.92) |

### 2b. Move vocabulary
A lullaby, but a world tour. v1 limits in brackets.

| Move | Limit | Where |
|---|---|---|
| lock / drift | drift 0.4 m or less per shot | C, B, GF, KH |
| push-in | 0.15 m/s or less, 8% of the distance or less | discoveries: the star, the baby first seen by a child, a gift |
| pull-back | 0.25 m/s or less, 2.0 m or less (v1 1.2 m, P4 only) | P4 and the dawn plates |
| dolly / slide on plates | 0.25 m/s or less (v1 0.10) | PL; the slide past a foreground mass |
| lead track | the walkers' speed, 0.6 m/s or less (MOVE-02: a toddler walks, so the plan average is 0.45) | LT |
| rise (crane) | 0.5 m/s or less, 3.0 m or less; once per pass (RV) plus the outro (H) | RV, H |
| arc | 6 deg/s or less, 25 deg or less in total (v1 3 deg/s, 12 deg) | TB in P4; the P3 arrival KH |
| pan | 8 deg/s or less on exteriors, 4 deg/s or less inside | PL, SK (SK is normally locked) |
| zoom (`fov2`) | the outro only | H |

Never: whip pans, roll, handheld noise, or a move whose only purpose is to hide a clip (MOVE-01).

### 2c. Placement and cut rules
**Placement:**
- **Faces first** (CAM-01, CAM-03). The lens is on the side the performers face. Every face is within 60 deg of the lens when it is 8% or more of the frame. No head behind a head, Mary or a post. The toddler is never behind a taller child: put her or him **front-centre** of every arc.
- **The heard singer is in the picture** on every sung shot (STORY-03), following B's v2 singer map. v1 lesson (scenes.md "Ep 58 v1"): put the **non-singer's facing in the plan before the camera**, because two adults facing different ways cannot both be front-on.
- **Nothing within 1.5 m of the lens inside the view**, except the subject of a B, C or GF shot. Foreground plate masses sit 1.5-4 m away and are allowed `dof` blur.
- Interior lenses stay below the lintel minus 0.1 m (A sets the height; it was 2.3 m in v1). Run the hidden-head check from every anchor once the set exists (scenes.md "Ep 56 v6").
- Large animals (the cow) are never between the lens and the manger or the children (scenes.md "Ep 57 v1").
- **Walkers go side by side** toward a front lens, never in single file (scenes.md "Ep 57 v2"). On a walk, the dog walks on the outside of the group, never in front of the toddler's face.
- **Pets at the climax:** no pet, lamb or cow in frame 265.72-270.22 ("I love Thee" P4, 266.9; MOVE-06). They arrive in frame before they matter (PT shots precede their story beats).

**Cuts:**
- On line starts, on bar starts, or one beat (0.65 s) before the key word.
- Shortest shot 2.0 s.
- Important interactions hold 3 s or more, and 4 s or more for the lay-down, the gifts, the finger grip (if A keeps it) and the climax (CAM-01, story.md "Ep 57 v4 review").
- Consecutive shots change at least two of: family, height, side.
- **Viewpoint freshness:** no anchor is reused within 20 s. Each pass adds at least 3 viewpoints not seen before. Each SK and SE place is used once.
- **Interior share 45% or less of the shots** (v1 68%). P2 and the dawn part of P4 are mainly exterior.
- A change of place is a walk shown in the shot that carries it (SCENE-01). Cut where the new formation starts, never during a jump.

### 2d. The eight sky words: one picture each (SCENE-08; v1 used one lens nine times)
| Word | Time | Family | Picture (A places the exact spots) | Light event |
|---|---|---|---|---|
| "stars" P1 | 33.50 | SK-1 **village edge** | the star over the shelter roof and the village rooftops, painted doors in the foreground band, the family small in the lit front | the star blazes (k .25 → 1.0 over 0.6 s) |
| "look down from the sky" P1 | 69.2-71.74 | SE-1 at **2.6-3.0 m**, pitch 20-25 | Mary and Joseph (with the baby) look up from the open front | the halo glints |
| "stars" P2 | 102.56 | SK-2 **hill path** | the children and the dog stop on the winding path, the valley and the shelter below, the star above | **fireflies rise** from the meadow (instanced) |
| "look down from the sky" P2 | 138.4-140.9 | SE-2 at **3.0-3.6 m**, pitch 25-30 | the three children, faces up, the path and the flowers around them | firefly halo around the group (none within 0.5 m of a face) |
| "stars" P3 | 168.16 | SK-3 **by the water** (stream or well, if A builds one) | the star **and its reflection**, with the shelter beyond (live probe, §4); if there is no water, the meadow with the doves on the roof ridge | the star rays brighten (1.0 → 1.15) |
| "look down from the sky" P3 | 203.6-206.44 | SE-3 at **3.4-4.2 m**, outside the front | everyone at the manger: children, parents, the baby in the hay | **starlight brightens on the hay and the halo** |
| "stars" P4 | 233.66 | SK-4 **low on the hillside**, the widest star shot | the beam onto the roof and yard, the whole shelter and the village | R9 beam, sparkles outside (never across faces) |
| "look down from the sky" P4 | 270.2-273.06 | SE-4 at **4.2-5.0 m**, the widest | the whole group outside the shelter with the dawn sky's first pink on the horizon behind the lens side | the dawn begins in earnest (§3, step 12) |

The other "sky" words (35.34, 104.30, 169.84, 235.10) fall inside the SK shot or the shot right after it.

### 2e. Shot budget per section: 68 shots, average 4.25 s
Families only; the shot list (A's v2 set, B's beats) places them. v1 had 62 shots at 4.7 s.

| Section | Shots | Families (count) | Interior |
|---|---|---|---|
| Intro 0-16.7 | 3 | PL 1 (cast walking at 0 s), RV 1, LT 1 | 0 |
| P1 16.7-80.74 | 15 | PL 2, LT 1, KH or TB 2, M-type GF 2 (lay-down held 4 s or more), B 3, SK-1, SE-1, C 2, PT 1 (the cow's low 52.74) | 8 |
| Break 1 80.74-86.38 | 2 | PL 1 + RV 1: the village lanterns light on bars 80.41 / 82.36 / 84.31 | 0 |
| P2 86.38-149.8 | 15 | LT 3, PL 3, PT 2 (dog, lamb), SK-2, SE-2, KH 2 (the first look at the baby), C 1, B 1 | 4 |
| Break 2 149.8-151.48 | 1 | B or C | 1 |
| P3 151.48-215.04 | 15 | KH 3, GF 3 (one per child's gift, each with space; SCENE-05), C 3, B 2, PT 1 (the kitten in the hay), SK-3, SE-3, RV 1 (the doves lift off the ridge, or A's equivalent) | 10 |
| Break 3 215.04-217.34 | 1 | TB | 1 |
| P4 217.34-283.54 | 15 | TB 2 (arcs), B 2, SK-4, KH 2, C 2, climax P/C 1 (no pets), SE-4, PL 3 (dawn: the village wakes, flowers, the water), RV 1 (the dawn valley) | 6 |
| Outro 283.54-288.92 | 1 | H | 0 |
| **Total** | **68** | PL 10, RV 4, LT 5, KH 9, GF 5, C 10, B 9, PT 4, SK 4, SE 4, TB 3, H 1 (plates and reveals 14 = 21%) | **30 (44%)** |

---

## 3. Light story and colour script
### 3a. Invariants (SCENE-02 and the v1 measurements)
- **Lights are near-white.** Key `#FFFFFF`-`#F4F7FF`, fill and hemisphere sky `#E8ECFF`-`#EEF2FF`, rim `#E4EAFF`. **Every preset sets `hemi.ground` explicitly** (the engine default `#886655` is brown) and sets `rim.color`.
- Grade: `temp 0, highlights '#ffffff', shadows '#000000'`.
- Colour comes from the surfaces and the sky dome only. Warmth goes only on small objects: flames, lantern glass, window glow, a small hay glow.
- **Grade saturation 1.12-1.20**, never the v1 1.30/1.40. A higher grade on top of saturated surfaces clips skin and makes it neon; the colour must already be in the materials (scenes.md "Ep 55 v7").
- Faces keep one near-white key all film. The sky and the fill change; the face light does not.
- **Brightness floor:** featured-face luminance 0.35 or more. Frame mean luma 70/255 or more on every one-second sample apart from the 287.17-288.92 fade (v1 had 21 samples under 60).
- **Red/blue band 0.85-1.3** on every still, never 1.5 or more:
  - Interiors: keep 15% or more of the frame cool (Mary's blue, indigo or teal cloth, the night or dawn through the open front). Choose pale, low-saturation straw (about `#C8B688`; the v1 learning: straw `#DCD3B8` is already 1.67 red/blue).
  - Night wides: keep 15% or more of the frame in coloured surfaces and lit windows (v1 had 9 frames under 0.85).

### 3b. Presets keyed to song time (A owns the objects, the builder turns these into `skyAt(t)` and `lighting.keys`)
| Preset | Song time | Sky dome (`skyAt(t)`) | `lighting.cine` | `lighting.grade` | Story job |
|---|---|---|---|---|---|
| **S1x Lilac blue hour**, exterior | 0-57.24, mixing to S2 over 57.24-65.0 | top `#5A6CCB`, mid `#8E96E0`, horizon `#F2C4DA` rose-pink (never orange), with a pale aqua band `#CDE7F2` just above the hills; first stars fade in 0-16; the star faint (k .25) | hemi {sky `#E8ECFF`, ground `#D6D2E0`, i **.80**}; key {`#FFFFFF`, 1.35, low from the camera side, elevation 20-25, the one shadow caster}; rim {`#E4EAFF`, 1.0}; env .50 | exposure 1.05, sat 1.16, contrast 1.04, vignette .14, bloom .26, threshold .86 | the world is introduced bright and colourful: doors, flowers, clothes all read |
| **S1i Shelter, interior** | 16.7-65 | the front shows S1 | hemi {`#EEF2FF`, `#DCD8E2`, .76}; key {`#FFFFFF`, 1.6, through the open front}; rim {`#E2E9FF`, .85}; lamps: 3 or fewer point lights `#FFE8CC` i .45, distance 2.4 (the v1 fix), no shadows; hay glow emissive `#FFF3D6` k 0 → .15 over 47.0-48.5 ("hay") | exposure 1.04, sat 1.12, contrast 1.05, vignette .16, bloom .30 | home; lanterns as small warm points only |
| **S2x Lantern-and-firefly night**, exterior | 65-151.5 | top `#34449E` (**never darker**; v1 `#263280`), mid `#5560B8`, horizon `#8A8CD8`; a large pale moon (`#FBF8EA`), soft clouds `#B9C9EE`; the star at k 1.0 | hemi {`#E6EBFF`, `#CFCCE0`, **.72**}; moon key {`#F4F6FF`, 1.35, from the camera side, elevation 25-30}; rim {`#E4EAFF`, 1.0}; env .45 | exposure 1.04, sat 1.16, contrast 1.05, vignette .18, bloom .32, threshold .84 | the coloured lanterns and the fireflies carry the magic; faces stay bright |
| **S2i Night, interior** | 65-151.5 | as S2x through the front | as S1i, hemi .72 | as S1i | |
| **S3x Starlit night**, exterior | 151.5-232.4 | as S2x; star glow radius 14 deg; rays k 1.0 → 1.15 over 168.16-169.0 | as S2x; the star adds a second, non-shadow fill {`#F4F7FF`, .35} from the star's direction, so the starlight falls visibly on the shelter roof and ground | as S2x | the star at full while the children give their gifts |
| **S3i Starlit interior** | 151.5-232.4 | as S3x | hemi .74 → **.80** over 203.6-205.1; hay glow .15 → .25; halo emissive .5 → .8 (both over 203.6-205.1) | exposure 1.04 → 1.06 | "look down where He lay": the starlight on the hay |
| **S4 Blessing** (x and i) | 232.4-249.64 | as S3; **beam** {k 0 → .9 over 233.66-235.16} onto the roof and yard; sparkles outside | interior: key 1.6 → 1.72, halo .8 → 1.0 over 240.72-242.2 | exposure peak **1.08 at 242.0**, then 1.04 by 249.6; bloom .32 → .40 → .34 | R9; the brightest interior frame of the film is near 242 |
| **S5 Soft dawn** | 249.64-288.92 | 249.64-273.06: the horizon slowly lifts `#8A8CD8` → `#B9B4EC`. 273.06-283.54: top `#34449E` → `#7F98E2`, horizon → **pink `#F7C6D4` over aqua `#BDE6EE`**, the stars and moon fade, the star k 1.0 → .45. 280.44 ("lullaby"): the first white sun touches the hilltops | hemi .72 → **.92**; ground `#D8D6E6`; key {`#FFFDF8`, 1.2 → 1.45, from the dawn side, elevation 6 → 12}; moon key → 0; rim `#EEF2FF` | exposure 1.04 → 1.08, sat 1.16 → 1.20, bloom .30, threshold .86 | the colourful world wakes: flowers, doors, water and clothes in full colour; the lanterns stay lit until 283.5 |
| Outro | 283.54-288.92 | as S5 at its end | as S5 | fade to black 287.17-288.92 | goodnight → good morning |

### 3c. Light steps (pure functions of song time, ramps 0.35-1.5 s, so the preview and the export agree)
Pass A decides which objects carry each step; B gives every step a performer's reaction, so the light tells the story.

| # | Time | Step |
|---|---|---|
| 0 | 0 | S1 blue hour, the star faint (k .25) |
| 1 | 20.38 "manger" | the shelter's lamps glow up (emissive only) |
| 2 | **33.50 "stars"** | **the star blazes** (k 1.0 over 0.6 s) + a sparkle burst (22 sprites or fewer) |
| 3 | 47.00 "hay" | the hay glow, soft (k .15) |
| 4 | 57.24-65.0 | S1 → S2 (the sky deepens to lantern night; it is never dark) |
| 5 | **80.41 / 82.36 / 84.31** (bars, break 1) | **village lanterns light in three groups**: rose, then teal, then lemon/violet glass (a counting beat; 2-3 lanterns per group, emissive plus at most 1 point light per group) |
| 6 | **102.56 "stars"** | **fireflies rise** (instanced, 0 → 120 live over 2 s), plus a small sparkle burst |
| 7 | 151.5 | S2 → S3 (the star at full, the starlight fill on) |
| 8 | 168.16 "stars" | the rays brighten 1.0 → 1.15 (the reflection in the water brightens too, if there is water) |
| 9 | **203.6 "look down from the sky"** | starlight on the hay (.15 → .25), the halo .5 → .8 |
| 10 | **233.66 "stars"** | **R9 the beam** + the drift of sparkles (yard volume only) |
| 11 | 240.72-242.2 | the halo peak (1.0); the brightest frame near 242.0 |
| 12 | **273.06 "sky"** | the dawn begins in earnest; the fireflies fade out over 4 s; the stars fade |
| 13 | **280.44 "lullaby"** | the first white sunlight on the hilltops (key elevation 6 → 12 over 280.44-284) |
| 14 | 283.54-288.92 | the rise into the dawn sky; fade 287.17-288.92 |

### 3d. Colour script (surfaces carry the colour; for Pass A's materials)
**Per section, key frame:**
| Section | Dominant field | Accents | Sky | Value key |
|---|---|---|---|---|
| Intro + P1 | spring greens `#7DBA5A` and olive silver `#8FAE6A` hills; pale rose sandstone `#EAD8CC` | doors in teal `#2F9AA8`, cobalt `#3E64C0`, rose `#D46A8A`; wildflower drifts (violet `#8A5BD0`, white, lemon `#F2D45C`, a few poppy reds `#E0474C`) | lilac-rose | high key: the brightest exteriors until dawn |
| Break 1 + P2 | blue-violet night meadow; the path pale `#D9CFC4` | **coloured lantern glass** (rose, teal, lemon, violet); fireflies mint-white `#F0FFE8`; the children's clothes are the brightest things on the path | periwinkle with a moon | mid key; faces brightest |
| P3 | inside the shelter: woven cloths in indigo `#4E5F9A`, teal and madder rose; pale straw `#C8B688` | the gifts in the world's brightest colours (scenes.md: key props children watch get the brightest palette): a flower in rose or violet, a golden loaf, a white toy lamb with a blue ribbon | starlit blue through the front | intimate mid key; the halo and the hay glow the only warm spots |
| P4 | the blessed shelter, then the **whole world in colour at dawn**: the flower meadow, the painted doors, the water reflecting pink and aqua | white doves against the pink sky; the lanterns still lit | blessing blue → pink-aqua dawn | rising to the highest key at the end |

**Character colour anchors** (A and the asset build decide; listed so the camera can balance frames):
- Mary's dusty blue (v1 `#7C93B8`) may lift to `#6F8FC8` (one step more saturated, still dusty) with an ivory veil. She is the cool anchor of every interior frame.
- Joseph: beige and earthy brown, mid-value, never orange.
- The three children are each their own colour family, so they read apart at 640x360 (CAST-02 also needs differences in build, hair and silhouette). Suggested families in period cloth: one **madder rose** `#D0607A`, one **indigo-cobalt** `#3F5FB0`, one **leaf-turquoise** `#2FA7A0` with a lemon sash. No child in brown or beige, because brown disappears against straw and stone.
- Pets: the dog soft grey-cream with a cornflower neck scarf; the kitten silver tabby or calico (not ginger: orange on straw raises red/blue); the doves white with lilac-grey wings. They match the people's level of detail (CAST-02).

**Never:** honey sandstone, orange oak, ginger-orange coats on straw, a brown child, or grey distant hills. Distant hills go **lavender** `#9A94D8` (aerial perspective in colour). Distant trees vary in shape and colour (SCENE-07).

---

## 4. Render tier: where `look.hq` is used, and the preview budget
### 4a. Episode setting (the whole film)
```
look.hq = { ss: 2, samples: 8, shadow: 4096, ao: .5, aoR: .4, env: false, envSize: 256, aniso: 16, maxPx: 16e6 }
```
- `ss`, MSAA and the shadow map are episode-wide (`EngineHq._applyHq`), so a mixed tier would change the look at cuts.
- **`env: false`** at episode level. `HQ_DEFAULT` has `env: true`, which means a cube capture every 0.5 s in every shot; it is switched on per shot only where it shows.
- Every shot carries `lighting.grade` and a `lighting.hq` that is a pure function of time (`lighting.keys` for ramps, shot-local `t`; the v1 `direction.mjs` `lightAt` / `keys` pattern carries over).

### 4b. Per shot (`lighting.hq`), only where it earns its cost
| Feature | Where | Values |
|---|---|---|
| **AO** | interiors: hay contact, the baby on the hay, children close together, hands on cloth | .6, aoR .35 |
| | exteriors: foliage, flower drifts, walls, the path stones (the richer world needs it, so ground contact reads) | .5, aoR .5 |
| | B, C, GF | .55, aoR .3 |
| **Live reflections** (`env: true, envAt, envRate`) | **3-4 shots only**: SK-3 (the star in the water; envAt at the water surface, rate 2), one break-1 or P2 lantern plate with the water or well (rate 2), the S4 interior during the beam ramp (envAt at the manger, rate 4), one dawn water plate (rate 2). If A builds no water: the beam interior only | all others `env: false` (the static `environmentWhite`, never a leaked probe; export.md tier extras) |
| **Light shafts** | 9 shots: SK-1..4 (k .25; SK-4 keyed .35 → .5), SE-1..4 only where the star is in front of the lens (k .2), and H in the outro (the dawn sun, k .3). **One shaft per shot.** Always pass the colour: `'#FFF8EC'` at night, `'#FFFDF6'` at dawn (the default `'#ffd9a0'` is orange) | pos = the star (or the dawn sun in H); shown only when the source is in front of the lens |
| **DoF** (`camera.dof`, honoured on the v1 stage) | C 1.3, B 1.2, GF 0.8, KH 0.6, PT 0.7, LT 0.5, TB and M-type 0.4; PL 0.3 (only the foreground band softens); SK, SE, RV and H off | |
| **Lantern flicker** | the flame and glass emissive ±6% at 2-3 Hz; point lights ±3% at most, so faces never flicker | |

**Instanced particles** (one `Points` draw call per system, all as pure functions of song time):
| System | Count | Where and when | Colour | Rule |
|---|---|---|---|---|
| Starfield | 3000 or fewer | every night exterior and through the open front, 16-283; fading 273-283 | `#FFFDF8` | twinkle ±20% at 0.15-0.5 Hz |
| Fireflies | 150 or fewer live | P2 and P3 exteriors, 102.56 → 273 (fading over 273-277) | mint-white `#F0FFE8` | slow wander (0.1-0.25 m/s); **never within 0.5 m of a face or 1.5 m of the lens**; none inside the shelter |
| Sparkle bursts | 22 or fewer, 3 sets or fewer live | 33.5, 102.56, 168.16 | `#FFFDF8` | |
| R9 drift | 40 or fewer | 233.66-252, yard volume only | | never between the lens and a face |
| Dawn motes / petals | 60 or fewer | 273-288.9, in the sun shaft | white and pale pink | outside the faces' band |
| The cow's breath puff | 12, 0.8 s | on each low | | |

No snow, and no dust across faces.

### 4c. World complexity budget (the richer world is now the main cost, not the tier)
- **Instance every repeated thing**: one `InstancedMesh` per species and colour (grass tufts, flowers, stones, olive leaves).
- Target: **600 draw calls or fewer** and **about 2.5 M visible triangles or fewer** in the heaviest plate. The builder measures with `renderer.info` on the five heaviest stills.
- **One shadow caster per shot** (the sun or moon key, or the interior key). `castShadow` is off for anything more than 25 m from the look point. Flowers and grass receive but never cast.
- 4 non-shadow point lights or fewer per shot. Lantern groups, windows, the halo and the hay glow are emissive. Lantern points light only within 2.4 m.
- Distant village, hills and sky: unlit or `MeshBasic` vertex-colour layers, as in v1 (`ridgeMat`).

### 4d. Preview budget (RTX 5060 Ti 16 GB, shared with other sessions)
Sizes:
- 288.92 s x 30 fps = **8,668 frames**.
- A 640x360 `--draft` at ss 2 renders 1280x720 internally.
- The 1280x720 delivered preview renders 2560x1440 internally (3.7 Mpx), far under `maxPx` 16e6.

Measured references (export.md; **estimates for this film until measured**):
- With the tier at 4K, 38-47 ms/frame (ep 2).
- 1440p internal is about 44% of the 4K pixels.
- Bells4: all 45 shots in 88 s at 640x360 with the tier (still sweep).
- One 4K browser needs about 4.9 GB RAM and 6.9 GB VRAM (ep 58), so a 1440p-internal preview browser should need roughly half (unmeasured).

**Budget:** 60 ms or less per frame at 1440 internal on the heaviest plate, which gives about 9 minutes per browser for the delivered preview and about half that for a draft.
- Gate before the first draft: time five stills (the heaviest PL with flowers and fireflies, SK-3 with the live probe, the beam interior, the KH group, the dawn RV) with `tools/preview/stills-hq.mjs`.
- If any frame takes over 80 ms, **cut first**, in this order: flower and grass instance density 30%, fireflies to 100, AO radius on exteriors, the probes from 4 to 2 shots. Never lower `ss` on the delivered preview.
- Drafts may drop to `ss 1.5` only when another session is using the GPU.

**Run order** (for the builder; this pass ran nothing):
1. Check for a running `export-segments.mjs` (PROC-12). **Never start or restart a server** (BUILD-CONTRACT: :5198 is running and must not be restarted).
2. Check `node tools/resources.mjs` (CAST-04) and message the other sessions (PROC-05).
3. Stills sweep (68 stills plus the light-step stills), the §7 checks, one `--draft`, then the one delivered v1 preview at the defaults. Then STOP (PROC-01).

4K: never in this round (PROC-02). If the user later approves and asks for 4K, take one 4K still first (ss caps near 1.4 at 4K; ss 2 at 4K came out black, export.md).

---

## 5. Artistic risks, and camera needs passed to A and B (A decides)
1. **Children and adults in one frame at child height.** The arc at the manger: children in front (the toddler centre-front), adults 0.6-1.0 m behind them and to the sides, everyone's headings within 45 deg of the lens side. The manger long side faces the lens, so the baby's face rolls toward the camera (the v1 pattern). **For A's marks.**
2. **Star words need open ground 12-16 m from the shelter in four different directions** (§2d): the village edge, the hill path, the water and the low hillside. Nothing taller than the eye line within 1.5 m of those lenses, and no tree or roof between the lens and the star. **For A's set map.**
3. **Star's-eye (SE) shots need people outdoors, or under an open front with the lens 0.6 m or more outside the eave**, on the four "look down from the sky" phrases. Faces turn **up to the lens**, pitched up 20-35 deg, which is a natural "looking up at the sky" pose. **For B's gaze keys.** Head pitch 35 deg or less, keyed with a blend (MOVE-05).
4. **Lead tracks need a path wide enough for three children and a dog side by side** (about 2.4 m), straight sections of 6 m or more, and turns keyed before the walk (MOVE-02, MOVE-10). The lens is 2.4-3.5 m ahead, so nothing taller than 0.3 m may stand within 1.5 m of the lens line. **For A's path.**
5. **Gifts (GF):** each giver and receiver face to face, three-quarter to the lens, the gift fully in frame between them, both hands on the object (MOVE-14). Each child gets their own shot and space (SCENE-05). Eye contact and thanks are held 3 s or more.
6. **Pets at the climax** (265.72-270.22): no animal in frame. The kitten and doves are seen before they matter (P3 PT and RV).
7. **The dawn's red/blue.** The pink horizon band is 25% of the frame or less. Faces get the white key; the pink stays in the sky. Measure every dawn still (§7).
8. **Fireflies near faces** read as specks on the face at 640x360. Keep them 0.5 m or more from heads, in the meadow and the air above, and none inside the shelter.
9. **A busier world can hide faces.** Foreground plate masses stay below the faces' band or at the frame edge. Run check-vis on every PL, LT and KH shot (CAM-03).
10. **Too many interiors again.** The 44% interior budget is a gate: count it in the shot list before the first still.
11. **Darkness.** The S2 and S3 sky floor `#34449E` and hemi .72 or more. If a night still's mean luma falls under 70/255, raise hemi before exposure. Never lower the face key.

---

## 6. Technical prerequisites (for the builder; this plan builds nothing)
1. A new opt-in stage for ep 61 (for example `setting.manger61`), copying `Manger58*.js`. Ep 58 is a delivered film, so its stage is frozen (PROC-04).
2. `skyAt(t)` extended to five states (S1-S5) and the dawn (sun position, star k fade, moon fade). `lit(layer, t)` for: the star, the hay, the halo, the beam, the lantern groups L1-L3 (step 5), the fireflies and the dawn sun.
3. Instanced systems in the set update: the starfield (exists in v1), sparkles and drift (exist), **fireflies** and **dawn motes** (new). All are pure functions of song time.
4. `camera.toy` from / to / look / look2 / fov / fov2 with eased or linear motion. It has no follow, so lead tracks are linear segments matched to the walk route (the v1 approach). `camera.dof` is honoured (the v1 `DOF` table in `direction.mjs`).
5. Water (if A builds it): `MeshStandardMaterial` or `MeshPhysicalMaterial`, roughness .05-.15, so the per-shot cube probe shows the star, lanterns and dawn in it. Without a probe it uses the static white environment (no leak).
6. Light colours passed explicitly every time: shaft, rim, `hemi.ground`.
7. The v1 `direction.mjs` pattern (`P()`, `lightAt`, `keys`, `hq()`) is the template for the v2 direction script. Its presets are replaced by §3b.
8. Stage checks (PERFORMANCE owner, in `check.mjs`): check-vis, red/blue, face luminance, frame mean luma, the camera-speed log, the interior share and the anchor-reuse count.

---

## 7. Quality checks this pass hands to the builder (numbers to meet)
1. **Stills sweep:** one still per shot at its mid-time, plus 0.25 s steps at every walk-in, the lay-down, each gift hand-over, each of the 8 sky words, each light step in §3c (±0.5 s), and every 2 s over 273-288.92 (the dawn).

   Each still must show:
   - the heard singer in the picture, with the face within 60 deg of the lens when it is 8% or more of the frame
   - no head behind a head
   - nothing within 1.5 m of the lens in view (B, C and GF subjects excepted)
   - the named object fully in frame on its word, 4% or more of the frame height (the star about 10% on SK)
   - cast on screen by 3.0 s
2. **check-vis** on every PL, LT, KH, TB, SK and SE shot (CAM-03): faces 1/12 of the frame height or more on KH and TB; the featured face 1/4 or more in C.
3. **Red/blue** on every still: 0.85-1.3, never 1.5 or more. The interiors and the dawn stills are reported separately.
4. **Brightness:**
   - featured-face luminance .35 or more
   - frame mean luma 70/255 or more on one-second samples (except the fade)
   - mean frame saturation measured with the same tool as `SELF-REVIEW-final` (v1 24.3 after the grade): **30 or more on exteriors** at grade sat 1.2 or less; if it is lower, raise the surfaces, not the grade
5. **Camera log:**
   - dolly 0.25 m/s or less; lead track at the walker's speed, 0.6 m/s or less
   - rise 0.5 m/s or less; pan 8 deg/s or less outside (4 inside); arc 6 deg/s or less
   - no anchor reused within 20 s; interior share 45% or less
   - no two consecutive shots alike in family, height and side
6. **Pets out of frame** 265.72-270.22 (MOVE-06); fireflies 0.5 m or more from every head (sampled every 0.5 s).
7. **Frame time:** the five heavy stills, 60 ms or less each (§4d), recorded with `renderer.info` calls and triangle counts.
8. **After render:** blackdetect, and a tile sheet of the last 40 s that checks the dawn, the rise and the 287.17 fade.

---

## 8. Reply format
1. **Completed work:**
   - v1 diagnosed with counted numbers: 68% interior, 4 world shots, 9 star shots from one lens, 21 dark samples, colour only from the grade
   - five light stories and four camera languages scored; chose **L-5 "Four skies"** (lilac blue hour → lantern-and-firefly night → starlit night → blessing and soft dawn) and **C-4 "The picture book opens"** (child-height layered plates, lead tracks, and the star's-eye look-down on every "look down from the sky")
   - 12 shot families with lens rules, a move vocabulary, eight distinct sky-word pictures and a 68-shot family budget per section
   - seven light presets with hex values, 15 light steps keyed to words and bars, a colour script per section with surface and character colour anchors
   - render-tier placement, a world complexity budget and a preview budget with a measured-before-draft gate
2. **Recommendations:**
   - `look.hq` episode-wide with `env: false`; live probes on 3-4 shots (water plus the beam), shafts on 9, AO everywhere, 4 instanced particle systems with fireflies new
   - grade sat 1.12-1.20 and colour from surfaces; interiors 45% or less; each SK and SE place used once
   - A and B review the 11 camera needs in §5 (above all: the four SK places, the SE outdoor positions, the path width for lead tracks, and the arc at the manger)
3. **Evidence:** listed below this list.
4. **Assumptions:**
   - A keeps the shelter-with-open-front idea and adds a water feature (stream or well), as the redesign brief suggests; the fallbacks are written in §2d and §4b
   - the three children are about 3, 6 and 7 years old (REDESIGN-BRIEF), with provisional eye heights
   - the preview is 1280x720 and drafts 640x360
   - B's singer map decides whose face must be in sung shots
   - the dawn ending is accepted by A; if not, S4 holds to the end
5. **Unresolved issues:**
   - no v2 set map yet, so no numeric anchors (the shot-list pass computes them from A)
   - all frame-time numbers for this world are estimates until the five-still gate
   - the saturation metric's tool name is taken from `SELF-REVIEW-final` without re-running it
   - whether the stage's set materials react to the per-shot probe needs a still
6. **Technical dependencies:** §6. No Meshy, no paid calls, **0 credits**.
7. **Next actions:**
   - the shot-list pass (v2 direction script) places the 68 shots from §2e on A's v2 set, computes every anchor's yaw and 1.5 m clearance with node, and checks the 44% interior share
   - the set builder adds S1-S5, the lantern groups, the fireflies, the dawn and the water
   - when the GPU is free and the other sessions agree: the five-still frame-time gate, the stills sweep, the §7 checks, one draft, the v1 preview, then STOP (PROC-01)
8. **Validation status:**
   - Inspected: the handoff C, REDESIGN-BRIEF, BRIEF, the copied v1 PLAN.md and PLAN-C, ep 58 `music/timing.json` (all 32 lines) and `words-mix.json` (the 13 key words, all four passes), ep 58 `direction.mjs` (v1 shot families and modes counted by script: 62 shots, 42 interior, W 4, Y 9; `P()`, `lightAt`, `DOF`, `hq()` patterns), `SELF-REVIEW-final.md`, `logs/learnings/episode-58/applied-v1.md`, `EngineHq.js` (`HQ_DEFAULT` env true, `maxPx`, shaft default), `Manger58Set.js` (`skyAt`, starfield, sparkles, beam exist), and the learnings sections listed below. Bar times were computed with node from the beat grid.
   - Not done: nothing rendered, built, timed or run on the GPU (planning only; PROC-05, PROC-12); no stills of a v2 world exist yet; no angles computed, because no v2 coordinates exist.

**Evidence: sources.**
- Learnings: scenes.md "White light", "Ep 55 v7" (colour from surfaces, R/B 0.99), "Ep 56 v6" (shelter, varied trees, roofs hide heads), "Ep 57 v1" (open arc, children in front, large animal kept back), "Ep 57 v2" (the named star in open sky, side-by-side walkers, cut on the new formation), **"Ep 58 v1"** (straw is orange in white light; the non-singer's facing first; the one big star); story.md "Colour" (regenerate assets, not light) and "Ep 58 v1" (the action grows each pass); export.md "High-quality render tier", "HQ tier at 4K: measured", "Ep 58 4K: low RAM", tier extras (`lighting.keys`, `envAt`, `envRate`, env-off restore); scenes.md Bells4 build order (45 shots in 88 s at 640x360 with the tier).

**Evidence: rules applied.**
| Rule | How this plan applies it |
|---|---|
| PROC-01, PROC-02 | one v1 preview after drafts, then stop; no 4K (§4d) |
| PROC-03 | learnings loaded before the work; a new lesson is proposed below |
| PROC-04 | a new opt-in stage copied from `Manger58*`; ep 58 is frozen |
| PROC-05, PROC-12, CAST-04 | nothing run; the run order checks for renders, resources and other sessions; no server start |
| PROC-06, PROC-07 | parallel pass C; complete new direction, with only the song and identities kept |
| PROC-10 | every "fix" claim tied to a measurement (red/blue, luma, saturation, frame time, check-vis) |
| PROC-11 | code-built only; no new sources |
| PROC-13 | ep 58 used as the source of builders and lessons only; the lesson below goes back into the ep 58 notes too |
| STORY-01 | each pass has its own sky, light gift and camera purpose |
| STORY-02 | cast on screen by 3 s; one action per shot on its word; the named object in frame (§2d, §7) |
| STORY-03 | song untouched; the heard singer in the picture, per B's map |
| CAST-01 | child-height camera; faces big and bright; a rich colourful outdoor world |
| CAST-02 | children in distinct colour families; pets at the same detail level |
| CAM-01, CAM-03 | lens on the faced side, 1.5 m clearance, the toddler front-centre, check-vis |
| SCENE-01 | walks shown; cut on new formations |
| SCENE-02 | near-white lights, explicit `hemi.ground` and rim, red/blue band, pink only in the sky |
| SCENE-05 | each child's gift has its own shot and space; giver and receiver faces |
| SCENE-07 | sheltered, devotional manger lighting (lamps, halo, woven cloth); varied coloured distant trees and lavender hills |
| SCENE-08 | eight distinct sky-word pictures; the star about 10% of the frame in open sky |
| MOVE-01 | no camera move used to hide a clip |
| MOVE-02, MOVE-10 | lead tracks at 0.6 m/s or less; turns keyed before walks |
| MOVE-05 | SE look-ups blended, head pitch 35 deg or less |
| MOVE-06 | pets arrive first and are out of frame on the climax |
| MOVE-14 | gifts with both hands and the object fully in frame |
| FACE-02 | the singer's mouth visible in C, GF and B on her lines |

**New lesson (PROC-03), proposed for scenes.md and the ep 58 notes (PROC-13):** "A night film that only gets darker, shot mostly inside a straw room, was rejected even after a +0.28 saturation grade (ep 58 v1: 68% interior, 4 world shots, 9 star shots from one lens). Colour has to be seen: give each pass its own sky colour (blue hour, lantern night, star night, dawn) with the night sky top no darker than #34449E, keep interiors at 45% of the shots or less, and give every star word its own place."
