<!-- Ep 65 O Holy Night v2, Pass C (camera, light, colour, haze, render tier); director pass, model: claude-opus-5-5 -->
# Ep 65 "O Holy Night" v2, Pass C: camera, light, colour, haze and render tier (lullaby mode)

## 1. Completed work

**What I read:**
- the handoff `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep65-o-holy-night\handoffs\2026-12-20T15-39-04-creative_director-C.md`;
- the feedback register `...\projects\ep65-o-holy-night\v2\USER-FEEDBACK-v1.md`, all 22 items;
- the v1 solver `...\projects\ep65-o-holy-night\direction.mjs` and its output `camera-report.json`;
- `check.mjs`, `PLAN-C-camera-light.md` (v1), `PREVIEW-V1-REPORT.md`, `PLAN.md` (v1 concept) and `music\timing-lines.json`;
- `client\src\engine\Holy65Lights.js`, the `SceneEngine.js` `_light()` fog and cine code, and the header and API of `Holy65Animals.js`;
- `tools\preview\check-camera-obstruction.js`, PRODUCTION-CAPABILITIES, MOTION-WORKFLOW and MOTION-CATALOGUE;
- the light choices in ep 66's PLAN-C, so this film stays different from it.

**What I did not do.** I edited no files, spent no credits and rendered nothing. I could not look at any render. Pass A owns the set and the story, and the parallel passes write the shot list. Everything here is keyed to song sections and word times.

### Why the v1 cameras failed (root causes found in code, not guesses)
1. **The donkey was invisible to every camera test (items 2, 17).**
   - `direction.mjs` line 90 drops every actor, baby and animal mesh from the ray test. This was on purpose, per learning "Ep 65 camera solving": otherwise each person's own head read as blocked.
   - Line 122 tests head overlap only between the shot's named subjects. Pita, Pip, the cow and any person not named could stand in front of a face at no cost.
   - `check-camera-obstruction.js` skips `isSkinnedMesh`, so animals and people are never counted as obstructions. It also loops over `g.actors`, and direction.mjs stores `actors: []` for every holy65 shot. So `headHidden` probably could never fire. The v1 report's "no hidden head" was likely an empty measurement (verify by logging `people` per frame).
2. **Shots from behind (items 13, 21, 1).** Facing was scored as a soft weight, not a rule:
   - a person facing away cost 15 points, against 45 for an overlap and 120 for a block;
   - Mama's turn counted only above 50°;
   - facing used the root `heading`, not the head.

   So the solver bought clean overlaps by swinging round behind the cast:
   - shot 41: azimuth 70, singer turned 56°;
   - shot 42: azimuth 112, 2 people facing away;
   - shot 64: azimuth 103;
   - shots 46, 63 and 65: singer turned 112°, 114° and 125°.

   v1's own report listed these and they were still delivered.
3. **The overlap rule allowed about 25% head overlap.** The test was `angle < 0.75 × (sum of angular radii)`.
4. **No rule on content.** Nothing required an action, a look to the lens, a close-up of an object or a walk, so 0-87 s became "three people in one spot" (items 3, 5).

## 2. Recommendations or results

### 2.1 Directions considered (scores 1-5: story / learning / emotion / beauty / feasibility / asset cost; 5 = cheap)
| Id | Camera and light direction | Scores | Verdict |
|---|---|---|---|
| C1 | "Lullaby Hold": locked tableaux, slow dissolves | 2/3/3/4/5/5 | Rejected. It is the exact boredom the user described (items 3, 5). |
| **C2 (mine)** | **"Walk, Show, Share"**: a camera grammar built on what the user praised (the walking tracks in v1 shots 24-25) plus show-and-close-up pairs, beats where characters share a look with the lens, and baby close-ups in the song's pauses. Slow glides, never static. | 5/5/5/5/4/5 | **Chosen** |
| C3 | "Cradle POV": the lens is the baby looking up at the faces | 3/3/5/4/3/5 | Faces come to the lens naturally, but it needs >22° look-ups, the baby is never seen, and adults look distorted. Kept as at most 1 insert, tilt ≤18°, in an instrumental window. |
| C4 | "Storybook proscenium": frontal pop-up tableaux with parallax pans | 3/3/3/4/5/5 | Never occluded, but stagey and static. Kept only for the outro hush. |
| C5 | "Star's journey": long crane moves following the light | 3/3/4/5/2/4 | High look-down cameras are banned (ep 64), backs of heads are a risk, and it is GPU-heavy. Rejected. |

| Id | Light story | Scores | Verdict |
|---|---|---|---|
| L1 | v1 "Rising Light" to dawn | 4/3/4/4/5/5 | Rejected. A dawn wakes a lullaby, and ep 66 already ends on a pearl dawn. |
| L2 | One moonlit night throughout | 2/2/3/3/5/5 | No arc, so the choruses cannot progress. Rejected. |
| **L3 (mine)** | **"Starlight Cradle"**: hushed starlit night; the star's light grows chorus by chorus into a silver-white "Starlight Glory" in CH3 with no dawn sky; then a "Goodnight" settle where the lamps lower and the baby's eyes close | 5/4/5/5/4/5 | **Chosen** |

**Challenging C2 + L3:**
- *"Walking in a lullaby breaks the mood."* The user asked for walking and called it beautiful. Walks run at ≤0.6 m/s (MOVE-02) under soft light, and the cut speed slows after 47 s. The lullaby lives in light, pace and the baby, not in standing still.
- *"Long-lens close-ups break the ep 64 toddler rule (fov 44-60)."* The user now asks for close-ups. The distance part of that rule (≥2.8 m, no face filling the frame) is kept. Only the fov widens, to 22-34 for close-up families (see 5. Unresolved).
- *"No dawn contradicts 'glorious morn'."* That line (57-64.88) is a promise. It gets a faint silver horizon glow from the star, not a sunrise. The dawn is left to ep 66.

### 2.2 Hard camera rules for the v2 solver
These are **rejections, not weights.** If no candidate passes, the solver prints `UNSOLVABLE shot N: rule, who` and the shot goes back to staging (turn the actor, move the animal). It is never relaxed and never shipped. Twelve-days v2 learning: "cameras from behind are a staging bug."

**Sampling:**
- pose at **4 samples per second inside every shot**, not 3 per shot, so a donkey crossing mid-shot is caught;
- pose once per sample time and test all candidates against it (the ep 65 speed lesson).

**Occluders:**
- each person: capsules along hips, spine, chest, neck and head, upper arm, forearm, thigh and shin, with radii from the measured mesh;
- each animal: capsules for torso, neck, head and legs, plus ear spheres, from the posed bones of the `holder` (`Holy65Animals` exposes `holder` and `headPoint`);
- the baby, its bedding and the cradle box;
- set solids taller than 0.7 m, and hay piles;
- the face's own hands and props.

The only thing excluded is the face being tested.

| Id | Rule | Exact number |
|---|---|---|
| C1 Face visible | 9 rays from the lens to points on each face (2 eyes, nose tip, mouth, chin, brow, 2 cheeks, forehead) for every person, the baby, and every animal whose face is in frame | Named subjects ≥ 8/9 clear (≥ 0.9). Any other in-frame person ≥ 7/9. The baby in a baby shot 9/9. Otherwise reject, or frame that face out completely. |
| C2 Face to lens | Head-forward vector (head bone world quaternion × rest⁻¹, as in `check.mjs` gaze code) against the direction to the lens | The singer ≤ 40° on every sung word. Other people ≤ 60° (≤ 75° while looking at the named thing). **Any face > 2% of frame height turned > 100° (back of head): reject.** No exceptions. |
| C3 Not from behind | Mean head-forward of the in-frame faces (weighted by face size) against the direction from the group centre to the lens | ≤ 55° preferred; > 75° reject. The candidate search only tries azimuths inside the group's facing ±55°, so a back angle cannot even be proposed. |
| C4 Foreground mass | Any body that is not a subject and is nearer the lens than the nearest subject (animal, person, post, hay) | Screen area ≤ 6% of the frame; never overlapping a subject's face box enlarged 1.4×; lens ≥ 1.5 m from it |
| C5 Animal in frame | An animal covering > 4% of the frame | Its own face passes C1 at ≥ 6/9, and it has a scripted action in this shot from Pass B's animal timeline. Else frame it out (no rump or flank walls; item 4). |
| C6 Head separation | Projected head circles, every pair in frame, babies and animal heads included | Angular separation ≥ 1.1 × (sum of the angular radii). v1 allowed 0.75. |
| C7 Distance and solids | | Lens ≥ 2.8 m from every face (close-ups too, which use a long lens); ≥ 1.5 m from bodies and props; ≥ 0.6 m from walls; lens point not inside any solid (point-in-mesh); nothing in front of it within 0.12 m |
| C8 Face size | Head height as a share of frame height | Close-up and baby families 12-30% (never over 30%: no face filling the frame); portrait 12-20%; two-shot 9-14%; group ≥ 6%; singer ≥ 10% on sung words except declared wides (≤ 15% of sung time) |
| C9 Upright verticals (items 6 and 16, camera side) | Lens pitch with a standing adult in frame | \|pitch\| ≤ 6°; star shots ≤ 15° up, standing adults kept ≥ 12% in from the frame edge at fov ≥ 50 (wide lens plus tilt leans standing people in the picture); lens 0.95-1.3 m for mixed adult-and-child groups |
| C10 Interaction readable (item 22) | Angle between the lens direction and the line joining the two interacting people | 55-125° (side-on, neither hides the other); both faces pass C1/C2; the contact point (hands, object) in frame and clear; held ≥ 3 s |
| C11 Shown object in frame | Object bounding box, the hand that holds it, and the shower's face | All in frame with an 8% margin; the object at least 70% visible by 9-point rays; in an object-only insert the face may be left out |
| C12 Variety | Adjacent shots | Differ by ≥ 25° in azimuth, or ≥ 0.4 m in height, or a different family; ≥ 3 families in any 20 s; 10 lens positions in the first 10 shots |

**Look-to-lens table (item 1).** After the solve, write each shot's lens position into the gaze timeline as the "lens" target for the share beats (2.4). Then re-run the C2 measurement. Twelve-days learning: regenerate after every camera change.

### 2.3 Camera families and move vocabulary
| Id | Family | Lens | Use |
|---|---|---|---|
| WT | Walk track (the user's liked shots 24-25) | Lens 3/4 in front of the walkers, 25-45° off their path; 3.1-3.6 m; height 0.8-0.95 m; fov 50-54; linear move at walker speed (≤ 0.6 m/s); walkers side by side, never in a line along the lens axis | journeys, "led by", arrivals, the opening |
| SH | Show (medium) | 2.8-3.4 m, fov 34-44: the shower's face and the object at chest height held toward the lens | "Mama shows something" (item 5) |
| OC | Object close-up | ≥ 2.8 m, fov 22-30; object and hands 40-60% of frame height; rack focus from object to face (or back) over 0.6 s | always within 6 s of its SH, so the pair reads as show, then see |
| PL | Portrait to lens | 2.8-3.4 m, fov 30-40, eye height, key from the lens side; singer turned ≤ 40°; eyes on the lens for 0.6-1.5 s on the line end | sharing a reaction (item 1) |
| TW | Two-shot interaction | C10 geometry, 3.0-3.6 m, fov 40-50, held ≥ 3 s | comfort, giving, kindness, hugs from the front |
| GA | Group arc open to the lens | 4-5.5 m, fov 48-56; children in front, every face passes C1/C6, animals upstage or at the sides | "we stand", "behold", praise |
| BC | Baby close-up (item 14) | ≥ 2.8 m, fov 22-30, lens 0.9-1.3 m high, pitch down ≤ 25° (exception to ≤ 8°, baby close-ups only); baby face normal ≤ 35° from the lens (needs propped bedding ≥ 30° or the baby in arms); baby head ≥ 12% of frame; both hands in frame | waving, blinking, the last sleepy blink |
| BW | Baby with the singer | fov 30-40; the singer's face (C2 ≤ 40°) and the baby's face in one frame; she is on the far side of the cradle or beside it at 90°, never with her back to the lens | baby lyrics while she sings |
| SK | Sky look | lens 0.8-1.3 m, tilt ≤ 22°, star in the upper third; singer's gaze within 10° of the star with her face readable | every star, night and light word |
| SI | Sky insert, no faces | tilt ≤ 35°, float 0 | only in windows with no vocal |
| RV | Reverence sink | the lens drops 0.3-0.5 m with the kneel or bow, **front only (C3)**; never above 2.0 m, never looking down > 8° | "Fall on your knees", "lowly bend" (v1 41-42 were the opposite) |
| AR | Animal reaction | the animal's face to the lens doing a scripted action, plus a person in frame on sung words | the puppy and donkey get jobs (item 4) |
| HT | Hush tableau | frontal, push 3%, float 0 once the move ends | outro |

**Moves (lullaby pace, never static):**
- push 4-10% over ≥ 4 s; slide 0.1-0.25 m/s; arc ≤ 20° per shot at ≤ 5°/s; rise or sink 0.2-0.5 m;
- float 0.2-0.4 on held shots; every key uses smootherstep;
- no shake, whip or handheld bob.

**Cuts:**
- cut on phrase ends; dissolve 0.5-0.8 s at section changes;
- no dip-white (unverified, and wrong for a lullaby).

**Shot lengths:**
- 0-47 s: 3.5-5.5 s (the hook);
- V1 end and CH1: 5-7 s;
- V2 walk tracks: 6-8 s;
- CH2 and V3: 5-7 s;
- CH3: 6-8 s;
- outro: one long hold.

Total about 58-64 shots.

### 2.4 The first 45 s (items 3 and 5)
This is a slot ladder, not a shot list; Pass A/B choose who and what. Each slot names the lyric anchor.

| Slot | Time | Family | Job |
|---|---|---|---|
| 1 | 0-3.0 | WT wide (v1 shot 1's framing, which the user called fine: azimuth about front, 4.6 m, 0.95 m, fov 54, push 6%) | Cast **already walking** and in frame by 3.0 s, faces ≥ 6% |
| 2-3 | 3.0-7.5 | SH then OC | The singer shows something to the lens, then its close-up |
| 4 | 7.5-12.0 | TW or PL | A child's reaction, eyes to the lens |
| 5 | 12.0-17.86 | SK | "night" 14.02, "stars" 15.9: star in frame, gazes on it |
| 6 | 17.86-20.28 | PL | "shining": the singer's eyes to the lens |
| 7 | 20.28-24.06 | WT | The journey starts or continues |
| 8 | 24.06-28.18 | GA or SH | "dear Saviour's birth": a child points the way, then looks to the lens |
| 9 | 28.18-31.34 (no vocal) | AR | The puppy or donkey does something, face to the lens |
| 10-11 | 31.34-39.98 | TW then OC | "Long lay ... pining": the singer comforts a sleepy child; close-up of hands or a yawn (the lullaby's first hush) |
| 12-13 | 39.98-47.06 | SK reveal then PL | "appeared" 41.44: tilt-up to the star with a light shaft; "soul felt its worth" 43.7: hand on heart, to the lens |

**Numeric targets for 0-47 s:**
- ≥ 9 shots, ≥ 6 families, no two adjacent shots in the same family;
- every shot has ≥ 1 new body action starting inside it (event start ≤ shot end - 0.5 s);
- a look to the lens (eye direction within 8° of the lens for ≥ 0.6 s) in at least every second shot, the first before 8 s;
- walking on screen ≥ 35% of the time;
- no person standing on the same spot > 8 s: root moved ≥ 0.5 m, or a change of posture.

### 2.5 Singer map, camera side
- W (the singer) is in the picture on every sung word, face readable (C2 ≤ 40°) for ≥ 75% of sung time. Only W's mouth moves (STORY-03).
- **Windows where shots without W may go** (from word times; Pass B confirms with the loudness envelope):

| Window (s) | Note |
|---|---|
| 0-12.0 | the cast is in frame anyway |
| 28.18-31.34 | |
| 95.52-96.68 | |
| 102.08-104.26 | |
| 110.44-112.46 | |
| 145.58-147.28 | |
| 177.72-180.66 | |
| 185.2-187.58 | |
| 192.84-196.46 | |
| 207.16-211.12 | |
| 226.56-228.22 | |
| 244.26-245.56 | |
| 295.36-310 | |

  **Not safe:** 269.72-272.58. The "O" of line 31 is sung there (`first_word_missed`).
- **Baby-only close-ups (BC) go in 177.72-180.66, 192.84-196.46, 207.16-211.12 and 297-306.** These are CH2's call-and-pause gaps, ideal for the baby waving and blinking. On baby words that are sung (124.36 "cradle", 147.98-155.36 "King of kings ... manger", 159.6-163.46 "born to be our friend", 180.66 and 196.46 "Behold your King", 262.96 "Christ is the Lord"), use BW so the singer stays in the picture.

### 2.6 Camera cue sheet after 47 s (section level)
- **47.06-64.88:**
  - WT tracks resume;
  - "thrill" 49.5: children's surprise to the lens (PL or TW);
  - "yonder" 57.66: an over-the-shoulder point at the horizon is always paired with a face shot whose eyeline matches; faint silver horizon glow.
- **CH1, 64.88-110.44:**
  - RV front sink on "Fall ... knees";
  - SK on the night words 81.14, 88.82, 96.82, 104.34, 107.68;
  - "Christ was born" 91.76-95.52: the named subject fully in frame on the word (the baby if reached, else the star over the shelter);
  - widest GA at 104-110.
- **V2, 112.46-163.46:**
  - WT tracks carry "Led by the light" (exactly the liked 24-25 numbers);
  - "cradle" 124.36: GA arrival, open to the lens, baby in frame, then the first BW;
  - kings 138.54: walk in from the frame edge (SCENE-01), WT side track;
  - gifts: SH and OC pairs, the king's face plus the gift close-up (item 5's "show something");
  - "manger" 153.86: BW.
- **CH2, 163.46-209:**
  - TW and PL for "He knows our need";
  - BC inserts in the three pauses;
  - "Behold your King": a GA reveal with the baby;
  - "lowly bend": RV from the front, every face to the lens (the fix for items 13 and 21).
- **V3, 211.12-262.4:**
  - every kindness act is TW with C10 geometry, held ≥ 3 s;
  - each give is an SH and OC pair;
  - short WT walks between acts;
  - GA on "Sweet hymns of joy".
- **CH3, 262.96-295.36:**
  - GA rises 0.3 m;
  - "power and glory" 277-291 in two front wides, everyone's face to the lens (v1 shot 64 was from behind);
  - one BW on "Christ is the Lord".
- **Outro, 295.36-310:**
  - HT front tableau;
  - BC at about 300-306: the baby blinks slowly and the eyes close;
  - a final front wide held to the end.

### 2.7 Light story ("Starlight Cradle"; all values for `lighting.cine` and `lighting.grade`)
- Everywhere: grade `temp` 0; `highlights` '#FFFFFF'; key colour red/blue ≤ 1.02.
- Practical lamps '#FFF4E6' (red/blue 1.11; v1 used '#FFF1DC' = 1.16), reach ≤ 2.4 m, intensity ≤ 1.0, ≥ 1.0 m from any face.
- The star is the rim, never the key on a face.
- Key light within ±35° of the lens axis, 20-35° high.
- The states keep v1's sky palette because the user called the frames in shots 24-25 beautiful. The changes:
  - lullaby softening: contrast 1.02-1.04 and lower bloom peaks;
  - the dawn state G is replaced by S;
  - Z is new.

| State | Section (ramp start, length) | Hemi sky / ground / i | Key / i | Rim / i | env | exposure / sat / contrast / bloom / threshold / vignette | shadows |
|---|---|---|---|---|---|---|---|
| H0 Hush | 0 | '#C8D2F0' / '#454A62' / 0.55 | '#F2F5FF' / 2.1 | '#D6E0FF' / 0.8 | 0.30 | 1.05 / 1.05 / 1.03 / 0.40 / 0.82 / 0.18 | '#151B34' |
| N1 Starlit | 12.0, 1.5 | '#C8D2F0' / '#454A62' / 0.55 | '#F2F5FF' / 2.2 | '#D6E0FF' / 0.85 | 0.30 | 1.06 / 1.05 / 1.04 / 0.45 / 0.80 / 0.18 | '#141A33' |
| N2 Hope | 39.98, 2.6 | '#D2DAF4' / same / 0.60 | '#F4F6FF' / 2.35 | '#DDE6FF' / 0.9 | 0.30 | 1.08 / 1.05 / 1.04 / 0.48 / 0.80 / 0.17 | '#141A33' |
| A Kneeling light | 64.88, 3.0 | '#DCE2F8' / '#484C62' / 0.65 | '#F7F8FF' / 2.4 | '#F0F3FF' / 1.1 | 0.35 | 1.09 / 1.05 / 1.04 / 0.52 / 0.78 / 0.15 | '#161C36' |
| R Path (the liked 24-25 look) | 110.44, 2.0 | '#C4D0EE' / '#3E4258' / 0.55 | '#F2F6FF' / 2.2 | '#D0DCFF' / 0.85 | 0.35 | 1.05 / 1.08 / 1.05 / 0.45 / 0.80 / 0.18 | '#141A33' |
| K Cradle glow | 163.46, 2.0 | '#D8E0F8' / '#46495E' / 0.68 | '#F8F9FF' / 2.45 | '#F4F6FF' / 1.1 | 0.38 | 1.08 / 1.08 / 1.04 / 0.50 / 0.78 / 0.15 | '#161C36' |
| L Lamp of love | 209.0, 3.0 | '#C8D0EE' / '#3E4258' / 0.52 | '#F2F5FF' / 2.15 | '#D6E0FF' / 0.75 | 0.30 | 1.05 / 1.06 / 1.03 / 0.40 / 0.80 / 0.19 | '#141A33' |
| S Starlight Glory (no dawn) | 262.6, 1.2 | '#E6ECFF' / '#555A70' / 0.85 | '#FFFFFF' / 2.6 | '#FFFFFF' / 1.2 | 0.45 | 1.10 / 1.08 / 1.04 / 0.55 / 0.78 / 0.13 | '#1A2038' |
| Z Goodnight | 295.36, 4.0 | '#C8D2F0' / '#454A62' / 0.50 | '#F2F5FF' / 2.0 | '#D6E0FF' / 0.7 | 0.28 | 1.02 / 1.04 / 1.02 / 0.35 / 0.82 / 0.24 | '#141A33' |

**Cues kept from v1** (they fit the words):
- "soul" key +0.15 (43.7-47.06);
- "born" rim +0.3 (91.76-95.5);
- "divine" bloom ≤ 0.55 (84.68-87.2);
- the baby glow from 118 s, rising at 196.46 and 262.96.

**Changed cues:**
- the pre-dawn ramp at 237 s is removed;
- in Z the lamps go to 0.7×, star twinkle at its slowest rate, and the baby glow 0.6×.

### 2.8 Colour script
Colour comes from surfaces, never from coloured light.

| State | Sky (top / horizon) | Accents | Frame red/blue median target |
|---|---|---|---|
| H0, N1 | '#232A5C' / '#4B4F8C', white star points | cream lamp glass (small), pale rose and sky-blue fabrics | 0.90-1.10 |
| N2 | horizon lifts to '#6E78B8'; star core '#FFF6E8' | | 0.90-1.10 |
| A | silver-blue halo round the star | white motes in the shaft | 0.92-1.12 |
| R | cobalt '#1F3A66' | the glowing path '#E4ECFF' | 0.92-1.15 |
| K | royal blue, largest halo | jewel tones only on the kings' gifts (small in frame) | 0.95-1.20 |
| L | navy-violet | lamp-lit small objects | 0.90-1.15 |
| S | navy kept; star halo ×1.3; interior silver-white | everything at its cleanest, motes up | 0.95-1.18 |
| Z | as N1, vignette 0.24 | | 0.90-1.10 |

**Hay and straw (item 19, colour side; Pass A places it):**
- loose natural hay only (strands, tufts, scattered stalks), no blocks;
- albedo about '#C9BC94' and '#BDB38E', with 30% grey-green strands '#A9AE8A', saturation ≤ 0.25, value ≤ 0.75;
- ep 58: straw '#DCD3B8' measured 1.67 red/blue and pushed stable frames to a 1.38 median.

### 2.9 Natural soft haze (item 19)
True volumetrics are not supported (PRODUCTION-CAPABILITIES). Three layers, all near-white blue-grey (red/blue ≤ 1.0), all driven by song time:
1. **Air perspective (outside).** Linear fog with colour = the horizon colour lerped 30% to white (about '#6A72A4' at night):

   | State | near (m) | far (m) |
   |---|---|---|
   | H0, N1, Z | 10 | 55 |
   | N2, A | 12 | 65 |
   | R | 14 | 75 |
   | S | 18 | 90 |

   Distant hills and trees soften while faces stay untouched. The engine currently hard-sets fog at 45/200-280 m (`SceneEngine.js` line 1395), which does nothing at this set's scale, so this needs an opt-in field (6. Dependencies).
2. **Ground mist cards (outside).** 10-24 soft noise-textured alpha planes (no uniform sheets) in two instanced layers:
   - 0.15-0.9 m above the ground, 6-30 m from the lens;
   - opacity 0.05-0.10: densest in H0, N1 and Z (sleepy), 0.08 in N2 and R, 0.06 in A and K, 0.04 in S;
   - drift 0.03-0.08 m/s;
   - **never within 3 m of the lens and never between the lens and a face** (solver test: a card's screen rectangle must not overlap a face box enlarged 1.2× unless the card is further away than the face).
3. **Inside the shelter.** A faint back-wall haze card behind the cast (opacity ≤ 0.08) separates figures from the rock or wood. Motes ≤ 150 appear only inside light shafts. Nothing sits in front of faces.

### 2.10 Render tier (`look.hq`) and preview GPU budget
- Episode default as v1: `{ ss: 2, samples: 8, shadow: 4096, ao: 0.45, aoR: 0.35, env: false, envSize: 128, aniso: 16, maxPx: 16e6 }`.

| Zone | Where | What |
|---|---|---|
| Z0 faces | every OC, PL, BC, BW and TW shot | ao 0.30. Depth of field 1.0-1.4 focused on the object or baby, racking to the face on show beats. Sky words ≤ 0.4 so the star stays sharp. |
| Z1 shafts (≤ 14 shots) | 41.4-47, 64.9-79.7, 91.8-95.5, 180.7-185.2, 201.5-209, 230.9-232.1, 277.1-291 | k 0.25-0.45 (one notch softer than v1 for the lullaby), colour '#F6F4FF'; source ahead of the lens and ≥ 15% of the frame away from faces |
| Z2 live reflections (≤ 8 shots) | only the gift SH and OC shots where metal or glass covers ≥ 3% of the frame | `env: true`, envRate 2 |
| Z3 particles | as below | star points ≤ 3,000 (sized by drawing-buffer height); sparkles ≤ 2 sets × 40 per shot, only on the cue words; motes ≤ 150; haze cards ≤ 24 per shot in 2 instanced draws, total haze overdraw ≤ 1.5 screens |

- Override every warm engine default (shaft '#ffd9a0', sunbeam, motes, spot, sparkles) with the colours in `Holy65Lights.js` line 39.
- **Preview budget at 640×360** (internal 1280×720). All of these are estimates, not measured:
  - about 1.5-3 GB of GPU memory per browser;
  - v1's 65 shots rendered clean.
- Run `tools/resources.mjs` first and message the ep 66 session before any draft (CAST-04, PROC-05).
- If memory or time is short, cut in this order: haze cards to 12, envSize to 64, reflections off outside the gifts, aoR to 0.25, sparkles -30%. Never cut supersampling, the star points or the shafts on named beats.

### 2.11 Movement table (camera-coupled rows only; Pass B owns the full table)
| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| share beats (2.4), line ends | W, children | adult, child, toddler | eyes and head to the lens for 0.6-1.5 s | engine gaze "lens" target from the solved camera (not motion) | warmth, sharing | — |
| 0-47, V2, V3 | family | adult, child, toddler | walk; walk hand in hand | h65-walk-mama, h65-walk-mira, h65-walk-kai, h65-hold-walk-mama-kai, h65-hold-walk-mira-tobi | journey | palm gap ≤ 1.5 cm |
| walk tracks | walkers | all | look round while walking (head and eye scan) | NEW easy (gaze-table keys during the walk) | curiosity | — |
| 3-7.5 and other SH slots | W | adult | holds an object toward the lens at chest height | NEW easy (h65-openpalm-mama plus a grip on the object) | tenderness, pride | object gripped, palm gap ≤ 1.5 cm (MOVE-14) |
| SH slots | child / toddler | child / toddler | holds something up to the lens | h65-raise-two-mira / h65-raise-one-kai | delight | object in both hands |
| gift SH | kings | adult, elderly | presents a gift toward the lens, then to the cradle | h65-carry-small-melchior, h65-place-from-kneel | reverence | gift attached to the hand |
| BC, BW | new baby | infant | waves both hands, kicks under the blanket, turns head to the voice, blinks 3-5 times per 10 s; slow blink to sleep at 300-306 | **NEW medium** (new baby rig, procedural arcs about the shoulder, finger curl, lids). Fallback: blinks, head turn and a one-fist wave inside the swaddle, filmed in BC. | joy, then sleepiness | bedding inclined ≥ 30°; no hand inside the blanket deeper than 1.5 cm |
| BW, baby lyrics | new mother | adult | holds or rocks the baby facing the lens | NEW easy (wrap captured `hold_baby_idle` on the new rig). Cradle rocking is NEW medium; fallback: palm on the cradle rim plus emotion-calmness-adult sway. | tenderness | baby's head supported, forearm or palm ≤ 8 cm (MOVE-16) |
| RV | new father | adult | kneels or bows facing the lens | kneel-adult; bow is NEW easy (wrap `bow` on the new rig, own Lab clip) | reverence | knee planted |
| RV | children | child, toddler | kneel, palms together | h65-kneel2-mira, h65-kneel2-kai, h65-pray-mira | reverence | hands side by side (MOVE-13) |
| 28.18-31.34, AR slots | puppy, donkey | animal | head lift, ear flick, tail wag, nuzzle a child's hand, face to the lens | existing Holy65Animals poses; not in the human catalogue | contentment | no muzzle inside a hand |

- `motionVersion: 'v2'` is needed (the h65 actions live in candidate v2); state it in the delivery note.
- The new father, mother and baby rigs need every movement class measured (MOVE-11) and their own Lab clips.

### 2.12 Answers to the register (camera items, plus the camera side of the rest)
| # | Answer | Numeric check that catches it |
|---|---|---|
| 1 | Share beats (2.4); PL family; lens target written into the gaze table after the solve | Eye direction (head + eye) within 8° of the lens for ≥ 0.6 s at least every second shot in 0-47 s and ≥ 1 per line afterwards; first before 8 s |
| 2 | C1, C4, C5; animals as occluders; animals staged upstage or at the sides (prerequisite 1) | C1 face rays against animal capsules at 4 samples/s (solver). Then an ID-buffer pass on the real meshes at 2 fps (6. Dependencies): own face pixels ÷ solo-render face pixels ≥ 0.9 for subjects. Animal foreground area ≤ 6% and no overlap with an enlarged face box. Would have caught v1 shots 2, 5, 7 and 13 (their donkey was never tested). |
| 3 | 2.4 hook ladder | Per shot in 0-47 s: ≥ 1 new action event; shot length ≤ 5.5 s; ≥ 6 families |
| 4 | C5: an animal in frame must have a job, or leave the frame | Animal screen area > 1.5% while its timeline has no action event in the shot window, flagged "idle animal in frame" |
| 5 | WT, SH, OC families; walking ≥ 35% of 0-47 s; no person on one spot > 8 s | Root displacement ≥ 0.5 m or a posture change within every 8 s per person (0-87 s); shot families per 20 s ≥ 3 |
| 6, 16 | Posture is Pass B's (cancel the captured idle trunk lean, MOVE-05). Camera side: C9, so a tilted wide lens never leans standing people. | Lens pitch ≤ 6° with a standing adult in frame. Pass B's spine check: pelvis-to-neck angle from vertical ≤ 8° when standing (proposal). |
| 7 | Pass B (hand pose) | `tools/checks/anatomy.js` and the forearm-twist check at 83 s |
| 8 | KEEP: the WT family copies v1 shots 24-25 exactly (3/4-front track, 3.1-3.6 m, 0.8-0.85 m, fov 50-54); light state R unchanged | WT parameter ranges asserted in the solver report |
| 10 | Lullaby: L3 light, softened grade, Z goodnight, mist layers, slower cutting after 47 s | Mean shot length in each section within its band (2.3); bloom ≤ 0.55 everywhere; Z active 295.36-310 |
| 11, 15, 18, 20 | Clipping is Pass A/B's (marks, spacing). The camera is never used to hide clipping. | Pass B: skinned-vertex inside the other body's capsules > 0.5 cm at 12 fps over ±2 s of 2:45, 3:31, 4:09 and 4:33-4:44 |
| 12 | Pass A (cradle). Camera need: bedding inclined ≥ 30° so BC sees the face | Baby face normal ≤ 35° from the lens in every BC and BW |
| 13 | C2 and C3 as rejections; RV front only | Group-facing angle ≤ 75° (v1 shots 41 and 42 would fail: azimuth 70 and 112, 2 people facing away); singer ≤ 40° (v1 41: 56°) |
| 14 | BC and BW families; baby close-ups in the four pauses | Baby head ≥ 12% of frame; both hands in frame; baby face 9/9 clear; blink and wave events inside every BC |
| 17 | C1 and C6 for every face in frame, not just the named ones | Pair separation ≥ 1.1 × the sum of angular radii; face rays ≥ 7/9 for everyone in frame. v1 shots 53, 54, 63 and 65 flagged overlaps even under the 0.75 rule. |
| 19 | Haze 2.9; hay colours 2.8 (Pass A places it) | Haze colour red/blue ≤ 1.0; no haze card in front of a face box; baby close-up frames' red/blue ≤ 1.3 |
| 21 | As 13 | v1 shot 64 (azimuth 103) fails C3 |
| 22 | TW with C10, held ≥ 3 s; contact point in frame | Lens-to-pair-line angle 55-125°; both faces C2; contact point ray-clear. v1 shot 65 had the singer turned 125° and a kai/mira overlap. |

### 2.13 Quality checks (all numeric; picture review is off, PROC-14)
1. Solver report: zero C1-C12 rejections; every UNSOLVABLE shot re-staged, never shipped.
2. ID-buffer face visibility, whole film at 2 fps: subjects ≥ 0.9, others ≥ 0.75, baby 1.0 in BC.
3. Facing: singer ≤ 40° on sung words for ≥ 75% of sung time; no back of head > 2% of frame height.
4. First-45-s ladder targets (2.4).
5. Red/blue of every frame at 1 per 3 s:
   - section medians inside the 2.8 bands;
   - every frame inside 0.85-1.3, frames outside listed with what is in them;
   - none ≥ 1.5.
6. Face box luma ≥ 0.42 and ≥ 1.5× the background; dark connected masses (luma < 28 over > 3% of the frame) = 0.
7. Sky-word coverage: star in frame and gaze ≤ 10° on every word in the cue list.
8. Lip-sync (FACE-02): only W's mouth moves; the no-vocal windows confirmed.
9. Draft time and GPU memory recorded against 2.10.

## 3. Evidence

**Rules applied and how:**

| Rule | How |
|---|---|
| CAM-01 | C2, C3, C7 |
| CAM-03 | C1, C6 for all faces in frame |
| SCENE-04 | measured sightlines; fix by staging first |
| SCENE-02 | 2.7, 2.8, check 5 |
| SCENE-08 | SK on sky words, check 7 |
| SCENE-01 | walk-in entrances, WT |
| SCENE-05 | giver and receiver faces, C10 |
| SCENE-07 | devotional shelter lit by the baby glow and lamps |
| STORY-01 | each chorus has its own camera job and light state |
| STORY-02 | cast in frame by 3.0 s; named object fully in frame, C11 |
| STORY-03 | singer map and windows, BW |
| CAST-01 | child eye height, faces big |
| CAST-04, PROC-05 | GPU budget and messaging the other session |
| MOVE-02 | WT speed |
| MOVE-05 | posture is Pass B's; the camera does not distort it |
| MOVE-11, MOVE-14, MOVE-15, MOVE-16 | Movement table |
| MOVE-01 | clipping designed out by staging, not hidden by the camera |
| FACE-02 | lip-sync check 8 |
| PROC-01, PROC-04, PROC-08, PROC-09, PROC-10, PROC-14 | one delivered preview; opt-in engine field; full register status; times as m:ss; fixes measured; no picture review |

**Learning sections read:**
- scenes.md: "Ep 58 v1", "Ep 60 v1", "Ep 62 draft 5", "Ep 62 v2 camera", "Ep 63 draft-3", every Ep 64 section (toddler camera angles, v3, v4, v5), "Ep 65 camera solving", and the line about cameras seeing characters from behind (694);
- story.md: "Ep 58 v1" (a lullaby must grow each pass), "Ep 61 v2" (count body actions per 20 s), "Ep 61 draft-11" (a second place; people side by side across the lens line);
- archived INDEX: twelve-days v2 (cameras from behind are a staging bug; regenerate the facing table after every camera change).

**Code evidence:**
- `direction.mjs`: line 90 (living meshes excluded from the ray test), line 122 (overlap only among subjects, 0.75 factor), line 127 (weights: away 15, blocked 120), line 119 (facing from the root heading), line 180 (`actors: []`);
- `camera-report.json`: shots 41, 42, 46, 63, 64 and 65 (numbers in 2.12);
- `tools\preview\check-camera-obstruction.js` line 16 (`!o.isSkinnedMesh`) and line 33 (loops over `g.actors`);
- `SceneEngine.js` line 1395 (fixed fog 45 to 200/280 m);
- `Holy65Lights.js` lines 12-22 and 39.

**Times:** from `music\timing-lines.json`.

## 4. Assumptions
- W (the singer) is still the one solo voice. Pass A may make her the new mother, which simplifies BW.
- Pass A's places can each open an "audience side" toward the lens, with animals upstage or at the sides.
- The new baby can lie on bedding inclined ≥ 30° or be held, so its face reaches the lens.
- `camera.focus` rack focus works as the v1 plan states (unverified).
- The `g.actors`-empty blindness of the obstruction check is inferred from the code, not measured.
- The GPU figures are estimates.

## 5. Unresolved issues (the user decides)
- **Close-up lens.** To give the close-ups the user asked for while keeping their own ep 64 rule (≥ 2.8 m, no face filling the frame), the OC, BC, PL and SH families use fov 22-44 instead of 44-60. If the user dislikes the long-lens look, the fallback is fov 36-44 at 2.8 m: the baby's head is about 9-10% of the frame instead of 12-16%.
- **Baby close-up looking down to 25°** (instead of ≤ 8°) is needed to see a lying baby. The lens stays ≤ 1.3 m high.

## 6. Technical dependencies (builder; opt-in per shot, PROC-04)
1. **Staging prerequisite (Pass A/B):** each place has an audience-side cone ≥ 110° wide. Animals stand ≥ 0.8 m further from the lens than the cast, or ≥ 20° of screen angle from the nearest face. No post or hay pile taller than 0.7 m on the lens side.
2. **Solver v2** (a new file; `v1-freeze` already keeps the old one):
   - occluder capsules for every person, animal and the baby;
   - 4 samples per second;
   - C1-C12 as rejections;
   - head-forward facing;
   - the search limited to the front cone;
   - the lens target written back to the gaze table.
3. **New check script** `check-face-visibility.js`: an ID-buffer render with skinned meshes included and a solo-render ratio, at 2 fps.
4. **Engine opt-in `lighting.fog: { color, near, far }`** applied after `cine`, plus a haze-card module (canvas noise texture, 2 instanced layers, song-time drift).
5. New state S and state Z in a v2 copy of `Holy65Lights.js`, with the pre-dawn ramp removed.
6. A red/blue, face-luma and dark-mass script for this stage.
7. `motionVersion: 'v2'`; Lab clips for the new rigs (NEW rows in 2.11).

## 7. Next actions
1. Merge with Pass A (A wins conflicts) and Pass B (singer map, animal and baby timelines).
2. The builder implements 6.1-6.6.
3. Solve, run `--draft` previews and the 2.13 checks.
4. Deliver the v2 preview once with `--feedback` carrying the user's words, then stop.
5. Proposed learnings for the builder to record (rule 0b):
   - "Camera solvers and obstruction checks must treat animals and every other body as occluders. `check-camera-obstruction.js` skips skinned meshes and reads `g.actors`, which is empty on custom stages."
   - "Facing and occlusion are rejections, never weights: a weight of 15 let v1 film from behind."

## 8. Validation status
- **Checked:** the solver, check, light and engine code paths named in 3; the v1 camera report; the word times.
- **Not checked:** I cannot look at renders. No face visibility, red/blue, GPU or haze effect was measured. Every threshold above is a target for the builder to measure on drafts; picture review is off (n/a).
