# PLAN-B: Performance, expressions and rigging for Ep 66 "Silent Night" (Creative Director, pass B)

Save as `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\projects\ep66-silent-night\PLAN-B-performance.md`. Pass A owns the cast, set and concept and wins any conflict. Everything below is keyed to lyric times and to roles, not to a set.

---

## 1. Completed work

- I read the handoff, BRIEF, LYRICS, `words.json`, `analysis.txt` and `pitch.txt`.
- Face, gaze and rig code I read:
  - `Manger61Face.js`, `Manger61Gaze.js`, `Twinkle64V2Face.js`, `Manger61Baby.js`
  - `face57.py`, `baby61c.py` (eye and brow objects), `RIG-V3.md`, `ama61.json`
  - the motion v2 `emotion.js` and `emotions.json`
  - `Sheep63Animal.js`, the Quad ears in `JingleActors.js`, the breathing in `Manger61Gait.js`
- Animation and capability docs: MOTION-WORKFLOW, MOTION-CATALOGUE, MOTION-SYSTEM and PRODUCTION-CAPABILITIES.
- Learning sections I read are listed under Evidence.
- I edited no files, spent no credits and rendered nothing.

---

## 2. The plan

### 2.1 What the measurements say about emotion (inferred only from numbers; I cannot hear the song)

The loudness index used below is I = clamp((RMS − 0.03) / (0.146 − 0.03)), taken from the 5-second RMS bins in `analysis.txt`.

| Span | Lyric | Measured | Inferred emotion | Energy budget I |
|---|---|---|---|---|
| 0–12.32 | intro | RMS 0.040, 0.032; a gap of near-silence at 8.15–12.3 | stillness, then a held hush | 0.02–0.40 |
| L1 12.32–18.02 | Silent night, holy night | "Silent" 1.4 s, "night" held 1.6 s | hush, settling | 0.40–0.78 |
| L2 18.02–24.02 | All is calm, all is bright | "All" D5 (587 Hz) | calm, then light | 0.64–0.78 |
| L3 24.02–29.94 | Round yon virgin mother and child | RMS 0.131, highest in V1; "virgin" C5 | tenderness. "yon" means the singer is watching from a little way off | 0.87 |
| L4 29.94–36.08 | Holy infant, so tender and mild | "Holy" held 1.8 s | tender, first smile | 0.82 |
| L5 36.08–42.20 | Sleep in heavenly peace | "heavenly" F5 (698 Hz) is the highest V1 note; "peace" held 2.6 s | look up, then let go | 0.83–0.66 |
| L6 42.20–48.44 | Sleep in heavenly peace | lower register; RMS falls to 0.069 | sleep arrives | 0.66–0.34 |
| 48.44–51.54 | breath | gap 48.0–48.85 | transition | 0.59 |
| L7 51.54–57.58 | Silent night, holy night | RMS rises to 0.146 at 55–60 (the loudest 5 s bin of the film) | open night, expectancy | 0.59–1.0 |
| L8 57.58–63.30 | Shepherds quake at the sight | "Shepherds" D5; "at" stretched 1.6 s | discovery: wide-eyed wonder, never fear | 1.0–0.78 |
| L9 63.30–69.18 | Glories stream from heaven afar | "Glories" held 1.6 s, "stream" C5 | wonder turning into joy | 0.78–0.74 |
| L10 69.18–75.18 | Heavenly hosts sing Alleluia | RMS 0.129, "hosts" C5 | joy (the group peak) | 0.85 |
| L11 75.18–81.2 | Christ the Saviour is born | "Saviour" F5 (707 Hz) is the highest V2 note; RMS 0.143 | quiet joy peak; "where?" | 0.97 |
| L12 81.2(est.)–86.04 | Christ the Saviour is born | RMS falls to 0.063 | the decision; setting off | 0.75–0.28 |
| 86.04–106.74 | interlude | 0.063, 0.048; a SWELL at 95–100 (RMS 0.113, peak 0.179, 941 Hz readings); then 105–110 is the quietest window (0.039) with a gap at 104.5–106.8 | journey, then arrival (swell), then the hush before V3 | 0.28–0.16, 0.72, 0.43, 0.08 |
| L13 106.74–112.42 | Silent night, holy night | soft restart (0.08) | reverence, the learned hush | 0.08–0.45 |
| L14 112.42–118.28 | Son of God, love's pure light | "of" D5 | the baby wakes, love | 0.41–0.45 |
| L15 118.28–124.18 | Radiant beams from Thy holy face | even | radiance shown on the watchers' faces | 0.45 |
| L16 124.18–130.9 | With the dawn of redeeming grace | building, RMS 0.113 | dawn, anticipation | 0.45–0.72 |
| L17 131.14–135.44 | Jesus, Lord, at Thy birth | the film's single loudest instant (peak 0.301 at 130–135); "Jesus" D5 | CLIMAX | 0.72 → 1.0 instant |
| L18 135.44–142.5 | Jesus, Lord, at Thy birth | "Jesus" E5 held 2.4 s; RMS falls to 0.083, then 0.063 | the shared smile, then rest | 0.46–0.28 |
| 142.5–149.92 | fade | RMS 0.020 | sleep | 0.28–0 |

Readings that change the brief:
- By 5-second loudness, V2 is the most energetic verse; V3 is intimate with one sharp peak.
- The interlude is not uniformly low. It swells at 95–100 s and is lowest at 105–110 s (the brief said 100–110). I use the swell for the arrival and the low point for the kneel and hush.
- Pitch readings of 110–130 Hz on sung words are accompaniment (as the brief says). Only the treble readings are used as melodic peaks.

Defects in `words.json` the builder must handle:
- "is" runs 78.34–85.32 (7 s). The second "Christ the Saviour is born" is missing from the transcript. L12 is estimated at 81.2 on the 6-second grid; only its "born" (85.32) is measured. Re-measure L11's last word and L12's onset from the loudness envelope before keying (there is no gap between 78 and 85).
- "So" at 89.96 has p 0.023. It is spurious and must never move a mouth.
- Several line-starting words have low confidence: "Silent" (0.189 and 0.225), "Round" (0.171), "Thy" (133.46, 0.39). `singMouth` drops words with p < 0.5 from its soft-onset rule, so these line openings need keyed onsets (see H14).

How expression strength follows the music: amplitude of joy, awe and wonder = base × (0.7 + 0.3·I). Tender, sleepy and reverent are not scaled. The L17 climax uses the full ×1.0.

### 2.2 Performance directions considered (scores 1–5)

| # | Direction | Story | Learning | Emotion | Beauty | Feasibility | Asset cost (5 = cheapest) | Total |
|---|---|---|---|---|---|---|---|---|
| D1 | Emotion ripple: every big feeling starts at the baby (or the angel) and passes face to face with measured delays | 4 | 3 | 5 | 4 | 5 | 5 | 26 |
| D2 | The hush motif: "Silent night" is a finger-to-lips "shh" that Mother teaches in V1 and the toddler repeats in V3 | 5 | 5 | 4 | 4 | 4 | 5 | 27 |
| D3 | A child angel is the one singer and narrator (the lyric "Heavenly hosts sing" becomes her own act) | 5 | 3 | 4 | 5 | 3 | 3 | 23 |
| D4 | Animals as the emotional chorus: ears, tilts and yawns mirror the people | 3 | 3 | 4 | 4 | 4 | 4 | 22 |
| D5 (mine) | "Little hands": hands carry the story. Hush finger, pointing at the stars, hand to the heart, hands held on the walk, prayer hands, and the baby gripping the toddler's finger at the loudest instant | 5 | 5 | 5 | 5 | 3 | 4 | 27 |
| D6 | Everyone mouths the song as a chorus | 2 | 2 | 3 | 3 | 5 | 5 | 20; rejected because it breaks STORY-03 |

Challenging the favourite: D5 relies on two new contact actions (hush, finger grasp), and contact has been the most repeated fault (MOVE-14, MOVE-16). D2 alone would be safe but small. D3 needs a wing rig and a non-floating way for the angel to arrive.

**Chosen: D5 + D2 + D1 as the core, D3 as the recommended singer, D4 as texture.**
- Each risky contact has a numeric gate and a fallback (2.14, 2.16).
- The hands give toddlers one obvious action per beat (STORY-02).
- The ripple keeps faces alive without fussy bodies (complaint 3).

### 2.3 Singer decision (STORY-03, BRIEF "voice not confirmed")

- The lead is treble, with held words at G4–F5. It could be a woman or a child.
- A child character on screen reads correctly either way: women commonly voice children in animation, and a child's voice fits a child.
- An adult woman (Mother) would be contradicted if the voice is a child's.

**Recommendation:**
- **SINGER = a child-like Little Angel (S).** Gender-soft, about 6 years in look, child age profile.
- If pass A has no angel, the fallback singer is the eldest shepherd child (the "girl" role below), with the same mouth rules.
- **Mother never mouths a word.** No adult is ever a solo-singing close-up.
- No chorus is measured (one voice, no harmony evidence). So the angel host does not mouth "Alleluia"; they "sing" through wings, light and closed-mouth joy. This is open item U2 for the user.

### 2.4 Roles and arcs (pass A decides who exists, names and looks)

| Role | Age profile | Personality and signature habit | Want | Emotional arc (times) |
|---|---|---|---|---|
| **S, Little Angel (singer)** | child | Joyful messenger, serene. Habit: a tiny double wing-flutter when happy (73.0, 133.86). Hands softly together at the chest on tender lines | to share the news | TENDER watcher (V1) → anticipating walker (L7) → messenger joy (L8–L12) → leads the way (interlude) → radiant witness (V3) → rest |
| **Mother** | adult | Calm, protective, gently amused. Habits: the "mother's slow blink" (0.38 s blink, then smile +0.06) and a cheek nuzzle by head pitch only (twice: 27.0, 44.1) | for her baby to sleep in peace | TENDER → hush-teacher (12.3) → mirroring joy (29.6, 34.9) → contentment (45.6) → listening curiosity (93) → welcome (95.9) → recognition (107.6) → radiant gratitude (131.8) → sleepy content |
| **Baby** (main character) | baby rig | Habits: hand flex (fingers open and close) and a tiny pout just before every smile | to be held | asleep → stir 4.0 → wakes 28.84 → gazes at Mother → coo and smile 34.0 → yawn 38.0 → asleep 45.5 → wakes 113.5 → gazes at the toddler → smile on "face" 123.0 → GRASP 131.14 → yawn 142.6 → asleep 145.2 |
| **Father** (optional) | adult | Steady guardian. Habit: one slow nod; a hand resting on the stable animal's neck | to keep the shelter safe | CONTENT → nod on "mother and child" 27.6 → WELCOME 95.9 → QUIET JOY 131.9 |
| **Shepherd** (adult, not elderly: elderly cannot kneel in the package) | adult | Kind and slow. Habit: "the happy long blink" (0.6 s with smile 0.55); both hands stacked on the crook | to protect his children and flock | CONTENT → AWE (59.6) → hand to heart (63.9) → "yes" nods (73, 80.4) → resolve (81.2) → REVERENT kneel (104) → QUIET JOY |
| **Girl** (shepherd child, about 6–7) | child | Responsible big sister. Habits: hands to cheeks when amazed; checks her brother with a glance every 4–7 s on walks | to see the baby and give her gift | CONTENT → AWE (59.3) → RADIANT (72.3) → pleading "can we go?" (79.3) → EAGER walk → SHY WONDER (95.3) → gives the gift (100) → affection (116.4) → radiant (131.7) → sleepy |
| **Toddler** (shepherd child, about 3) | toddler | Curious and shy. Habits: head tilt; the learned "shh"; never looks away from the baby once he has seen him | to touch the baby | CURIOUS points at the stars (52.9) → AWE (59.45) → peeks (62.3) → 2 soft claps (73.0) → peek behind Shepherd's leg (95.5) → HUSH (106.74) → AWE-small (113.6) → offers a finger (127.4) → PROUD GLOW (131.5) → yawn (143.4) |
| **Angel host** (2–4) | child | Serene choir; ripple wing openings | to praise | enter (69.2) → radiant (72.3) → stillness (L11) → fold wings and exit (84–92) |
| **Lamb** | Quad | Curious follower. Habits: head tilt and tail wiggle | stay near the girl | CURIOUS → ALERT (59.7) → HAPPY (73) → follows (85.5) → nuzzles the gift and lies down (102.5) → DROWSY |
| **Ewe, sheep** | Quad | calm mothers | graze, keep the lamb close | CALM → ALERT (59.7) → follow → DROWSY |
| **Stable animal** (donkey or cow, pass A) | Quad | sleepy and gentle. Habit: ear flick | warmth | CALM → lies (L6) → ear perk at the baby (29.0) → nose near the manger rim (123) → DROWSY |
| **Dog** (optional, ep 62 dog rig) | Quad | loyal | lie by the Shepherd | sits up (59.7) → tail thump (73, 132) → lies down |

**Gaze ripple delays** (no robotic unison), in seconds after the cue: S 0.0 (she leads), toddler 0.15, girl 0.20, Mother 0.25, Shepherd and Father 0.30, host 0.2/0.4/0.6, animals 0.4–0.8.

### 2.5 Repeated lines: each pass has its own purpose (STORY-01)

| Repeat | Pass | Purpose | Visible action |
|---|---|---|---|
| "Silent night, holy night" | V1 12.32 | **Teach the hush** | Mother's finger to her lips toward the animals; they settle (ears down, lamb lies down) |
| | V2 51.54 | **The open night sky** | the field is calm; the toddler points at the stars on "night" 52.94; the singer walks the crest |
| | V3 106.74 | **The learned hush** | the toddler does Mother's gesture; everyone smiles at him in a ripple (Mother's recognition: eyebrow flash 107.6) |
| "Sleep in heavenly peace" | L5 36.08 | eyes grow heavy | look up on the F5 "heavenly" 37.88; the baby yawns on "peace" |
| | L6 42.20 | sleep reached | nobody looks up (progression); Mother's cheek nuzzle; the baby's eyes close by "peace" 45.46; animals lie down |
| "Christ the Saviour is born" | L11 75.18 | the message lands: "where?" | S points toward the stable 76.0–79.0; everyone follows the point |
| | L12 81.2 | the decision | Shepherd nods, takes the toddler's hand, turns; the walk starts on "born" 85.32 |
| "Jesus, Lord, at Thy birth" | L17 131.14 | CLIMAX | the baby grips the toddler's finger |
| | L18 135.44 | the shared smile | look-around ripple with eyebrow flashes, then release and settle |

### 2.6 EXPRESSION SHEET (named, numeric)

**Control names:**

| Code | Morph or control |
|---|---|
| SM | mouthSmileLeft (Right = 0.97 × L) |
| GR | mouthGrin |
| WO | mouthWow |
| PR | mouthPress |
| SQ | eyeSquint (the lower-lid crescent) |
| WI | eyeWide |
| DR | eyeDroop |
| LD | eyeBlink held partially |
| BI | browInnerUp |
| BO | browOuterUp L and R |
| CS | cheekSquint |
| BL | cheekBlush |
| PU | pupilBig (NEW) |
| GL | glintBig (NEW) |

Values are final morph weights for the child profile, ±0.03.
- Head angles: pitch is positive downward; roll is toward the subject.
- Hard caps for the whole film: SM ≤ 0.88; WI ≤ 0.30 (held ≤ 0.22, never above 0.2 for more than 3.0 s); DR ≤ 0.40; awake LD ≤ 0.30.
- Always 0: browDown, mouthFrown, mouthLaugh, tongueOut.
- GR ≤ 0.30 for children and ≤ 0.15 for adults. WO ≤ 0.30, listeners only.

| # | Name | SM | GR | WO | PR | SQ | WI | DR | BI | BO | CS | BL | PU | GL | Head (pitch / roll) | Blink interval / duration | Body cue | Onset / hold / release |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| E01 | CONTENT (base) | .40 | 0 | 0 | 0 | .10 | 0 | .05 | .08 | .10 | .25 | .20 | .15 | .20 | 0 / 0–3° | 2.8–5.5 s / .18–.22 | breath only | 1.2 / – / 1.2 |
| E02 | TENDER | .52 | 0 | 0 | .08 | .22 | 0 | .18 | .24 | .10 | .36 | .32 | .35 | .30 | toward subject / 7° | 4–6 s / .32–.40 (slow); smile +.06 bump 0.5 s after each blink | shoulders −0.3 cm (relaxed) | 1.2 / ≥3 / 1.5 |
| E03 | LULL-SING (singer only) | .42 (engine ×(1 − .25·talk)) | 0 | 0 | 0 | .14 | 0 | .08 | .22 | .14 | .30 | .28 | .30 | .40 | toward subject / sway ±4° on a 3 s cycle | 3.5–6 s / .22–.28, only in line gaps or unstressed syllables | hands together at the chest; sway ±3° (child only) | 1.0 / line / 1.0 |
| E04 | HUSH | .25 | 0 | 0 | .35 | .10 | 0 | 0 | .30 | .12 | .22 | .25 | .25 | .30 | toward the hushed / 6° | one slow .40 blink at release | index finger to the lips (2.16 G1) | .5 / 1.2–1.8 / .6, then TENDER |
| E05 | SHY WONDER | .30 | 0 | 0 | .15 | .05 | .12 | 0 | .38 | .28 | .18 | .40 | .60 | .50 | chin −3° (down) with eyes +6° up / 6° | 3–4 s / .20; 2–3 eye-darts | shoulders +1.0 cm; hands clasped low, side by side | .6 / 2–4 / 1.0 |
| E06 | CURIOUS | .22 | 0 | 0 | 0 | 0 | .10 | 0 | .40 | .36 | .15 | .22 | .45 | .40 | toward / 10–12° | 3.8 s / .16 | hip-hinge lean ≤ 8°, knees soft, rear never out | .8 / 2–4.5 / 1.0 |
| E07 | AWE ("quake": wonder, never fear) | .18 | 0 | .28 (listeners; singer 0) | 0 | 0 | .30 peak, .22 held | 0 | .55 | .45 | .12 | .30 | .90 | .90 | chin up 10–15° toward the sky / 0 | no blink for 1.8–2.5 s, then a DOUBLE blink (2 × .18 s, .30 s apart) | spine −3° (chest opens), shoulders +1.5 cm; children: hands to cheeks; adults: one hand to the chest | anticipation (lids .35 for 90 ms) → onset .30 / ≤3.0 / auto-resolve: SM → .50 by +2.5 s, WI → 0 by +3.0 s |
| E08 | QUIET JOY | .62 | 0 | 0 | 0 | .32 | 0 | 0 | .15 | .18 | .45 | .35 | .40 | .60 | 0 / 3° | 3.5 s / .20 | nods 5° | .7 / ≥2 / 1.0 |
| E09 | RADIANT JOY | .75 | .30 | 0 | 0 | .50 | 0 | 0 | .20 | .30 | .60 | .45 | .60 | 1.0 | chin up 5° / 4° | 3 s / .17 | bob 1.5° on the 1 s pulse (children), shoulders +1.0 cm | .7 / 2–4.5 / 1.0 |
| E10 | SINGING JOY (singer) | .55 | 0 (the voice drives the mouth) | 0 | 0 | .25 | 0 | 0 | .25 | .30 | .42 | .35 | .50 | .80 | toward subject / 3° | 3.5–6 s / .20 | eyes ≥ 85% open | .7 / line / 1.0 |
| E11 | REVERENT | .30 | 0 | 0 | .10 | .12 | 0 | .22 | .28 | .06 | .28 | .25 | .40 | .30 | +12° (down to the baby) / 4° | 4.5–6 s / .40 | prayer hands (2.16 G6) | 1.5 / ≥4 / 1.5 |
| E12 | PROUD GLOW (child) | .80 (soft-capped) | .30 | 0 | 0 | .55 | 0 | 0 | .18 | .32 | .62 | .55 | .60 | 1.0 | chin up 6° / 5° | 3 s / .17 | giggle shrug: 2 × (+1.5 cm, 0.4 s); eye-dart baby → adult → baby | .4 / 3 / 1.2 |
| E13 | WELCOME (adult) | .55 | 0 | 0 | 0 | .25 | 0 | 0 | .12 | .10, plus a .25 flash for .6 s | .40 | .25 | .30 | .50 | nod 8° down and up over .9 s | 3.5 s / .20 | nothing else (adults stay simple) | .6 / 2 / 1.0 |
| E14 | SLEEPY | .30 | 0 | yawn only: .30 + jawOpen ≤ .25 for 2 s | 0 | 0 | 0 | .40 | .10 | 0 | .20 | .25 | .20 | .20 | +8° / 10–14° | 2.5–3.5 s / .7–.9 (growing); the final close is 1.2 s and stays | droop LD .30 → 1.0 (declared sleep, instrumental only) | 1.5 / – / – |
| E15 | LISTENING | E01 or E02 | | | | | | | | | | | | | gaze on the singer or subject | as its base | nods 4–6° every ~3 s, at most 2 lines running, then rest | – |
| E16 | WONDER-LIFT (looking at a named sky thing) | .40 | 0 | 0 | 0 | .05 | .08 | 0 | .40 | .35 | .22 | .30 | .60 | .70 | toward the object, gaze ≤ 10° | blink on the gaze shift (evoked) | – | .5 / ≥.8 / .8 |
| E17 | EAGER (walking to the stable) | .55 | 0 | 0 | 0 | .25 | 0 | 0 | .30 | .30 | .42 | .35 | .45 | .60 | toward the destination / 0 | 3 s / .18 | walk_happy only | .7 / walk / 1.0 |

**Scaling per character type** (applied to deltas from E01; taken from `emotions.json` ages):

| Type | Amplitude | Onset-time multiplier | Extra caps |
|---|---|---|---|
| child | 1.0 | ×1.0 | – |
| toddler | 1.1 | ×0.85 | WI still ≤ .30 |
| angel | 0.9 | ×1.1 | serene |
| adult | 0.75 | ×1.1 | GR ≤ .15; roll ≤ 8°; shoulders ≤ 0.8 cm; WO only in AWE and ≤ .18; no chest pitch; gestures hands-only |
| elderly (if any) | 0.65 | ×1.35 | no kneel |

**Baby sheet** (baby rig; "exists" means already in `Manger61Baby.js`; "NEW" is defined in 2.11):

| # | Name | Settings |
|---|---|---|
| BB1 | ASLEEP | lids 0; mouth smile .30; breath 34 ± 5 /min, 3.5 mm, sighs every 30–50 s; REM flutter (lids .30–.44 every 13–24 s); suck bursts; head drift ±.05 rad (all exist) |
| BB2 | STIR | pout .5 for 1.0 s; head roll .15–.18 rad toward the voice; handOut .5; fingers curl .4 → 0 → .4 over .8 s; kick 1 (exist); brow lift .5 (NEW) |
| BB3 | WAKE | eyes 0 → .85 over 1.2 s with 2 blinks of .25 s; eyes on the nearest face (NEW eye-look) |
| BB4 | AWAKE GAZE | eyes .85–.95; blinks every 3.5–8 s, .2–.3 s (exists); eye-look on the face (NEW); brow .3 (NEW) |
| BB5 | COO → SMILE | coo .6 for 1.4 s, then smile .9 for 3 s (exists); brow .6 (NEW) |
| BB6 | YAWN | yawn .85 (rise .8, hold 1.6–2.6, fall 1.0); eyes squeezed shut; head roll .1 (exists) |
| BB7 | HEAVY EYES | lids .5 → .3 with .7–.9 s blinks, then close over 1.2 s |
| BB8 | GRASP | handOut 1.0; fingers wrap the offered finger (NEW contact); hold ≥ 3 s; release over .8 s |
| BB9 | SLEEP SMILE | lids 0; smile .45–.60 for 3 s (exists) |

**Animal sheet** (Quad rig):

| # | Name | Settings |
|---|---|---|
| AN1 | CALM | ears .05 ± .05 drift; flick every 4–9 s (exists); blink 4.6 s (exists); slow tail; breath 20–30 /min |
| AN2 | ALERT | both ears perk +.35 (NEW per-side API); head lift .5; eyes 1; tail still; onset .3 s; back to CALM within 2.5 s; never backs away or bolts |
| AN3 | CURIOUS | head roll .18 rad (NEW tilt input); ears asymmetric (.30 / .05); nose toward the target |
| AN4 | NUZZLE | head dip to the target, nose gap 1–3 cm, held 1.5–2.5 s; eyes .6; ears back .15 |
| AN5 | DROWSY | rest (lie) 0 → 1 over 1.6 s (exists); headDip .6; lids → 1 over 2 s |
| AN6 | HAPPY | tail wiggle (exists); one ear flick; no hops at bedtime |
| AN7 | YAWN | jaw .4 for 1.0 s (Sheep63 Jaw bone exists) |

**Angel extras** (NEW, 2.11 W1–W2):
- wingOpen: 0 = folded at 15°, 1 = open at 70°.
- wingBreath: ±3° locked to the breath.
- Flutter: 2 beats × .3 s, ±12°.

### 2.7 Timing rules (how an expression changes)

1. **Order in:**
   - eyes first: saccade 35 ms + 2.2 ms per degree (exists)
   - brows +60–100 ms
   - mouth +150–250 ms
   - head starts +70 ms, minimum-jerk over 0.35–1.2 s (exists)
   - chest and shoulders +250–400 ms
2. **Order out:** eyes and brows lead the next thought; the mouth relaxes next; the head last. Release takes 1.3–1.5 × the onset.
3. **Landing on the word:** an expression keyed to a word starts at word.start − 0.6 × onset, so it is about 70% formed on the vowel.
4. **Rate limits:**
   - at most 1 named-expression change per 3 s per character (no jitter)
   - at least 1 change every 5–15 s (frozen-face rule)
   - some face control moves ≥ 0.05 in every 5 s window (the drift of ±0.025 to 0.037 exists)
5. **Never snap:** every preset cross-fades (the 1.2 s `exprAt` blend exists; awe uses 0.30 s).
6. **Readability** (my assumptions: camera ≥ 2.8 m, fov 44–60, head about 0.30–0.40 m, preview about 720 px tall):
   - the iris moves only about 3.3 mm per eyeLook weight (face57: gx = 0.074·eye_rx at irisK 1.1), under 1 px in every shot, so **gaze is carried by the head**
   - brows (BI .5 ≈ 1.4 cm), mouth corners (SM .5 ≈ 0.85 cm) and the squint crescent are readable, so **emotion lives in brows, the lower-lid crescent, cheeks, mouth corners, head roll and shoulders**
   - PU and GL are close-shot and 4K cues: about +1.2 px at the preview, about +3.6 px in 4K

### 2.8 Blink, breath, gaze and eye-dart rules

**Blinks**
- Normal duration .16–.24 s, with about 17% of it held shut (exists).
- Intervals: adults 3–6 s (lullaby calm; existing default 2–6), children 2.8–6 s, toddler 3–7 s.
- Never two blinks within 2.0 s, except the AWE double blink.
- TENDER and REVERENT blinks .32–.40 s. SLEEPY .7–.9 s, then a 1.2 s final close.
- AWE suppresses blinks for 1.8–2.5 s.
- Gaze shifts of 25° or more trigger a blink (always toward the sky, as exists).
- The singer never starts a blink in the first 0.3 s of a key word (the named words in 2.10).

**Breath**
- Humans: 12–16 /min adults, 18–26 /min children (Manger61Gait periods exist: Mary 4.3 s, children 2.3–3.1 s). Chest (Spine2) .6–1.0°, shoulders .3–.6 cm.
- NEW: the singer's phrase inhale starts .35–.50 s before each line and peaks ≤ .1 s before the word. Inhale times: 11.87, 17.6, 23.6, 29.5, 35.65, 41.8, 51.1, 57.15, 62.85, 68.75, 74.75, 80.8, 106.3, 112.0, 117.85, 123.75, 130.7, 135.0. Nose breath only, mouth closed.
- Baby 30–40 /min (exists). Animals 20–30 /min.

**Gaze**
- A lyric-named thing (night, bright, mother, child, infant, heavenly, sight, heaven, hosts, light, face, dawn) is held by the singer ≤ 10° from its word start for ≥ 0.8 s (SCENE-08); listeners follow with the ripple delays.
- Arriving on a person's face gives an eyebrow flash of .12, at most once per 3 s (exists).
- Glances of 0.7–1.4 s every 4–7 s inside long fixations (exists). Glances never happen during walks, touches or nods (exists).
- NEW head economy: at this film's camera distance, eye-only shifts are invisible, so the head takes ≥ 50% of every shift ≥ 3° (it currently takes over only from 5–20°).
- Head speed ≤ 120°/s (stricter than the learned 300) and roll ≤ 40°/s.
- No three reversals of 3° or more within 1.5 s (no head shake).

**Eye-darts**
- Children only, in SHY WONDER, PROUD GLOW and "checking" beats.
- 2–3 fixations of .35–.6 s, then a hold of ≥ 1.5 s.
- Each dart is paired with a 4–6° head yaw, because the iris alone does not read.
- Adults never dart; they glance with head share .3. The singer never darts on held vowels.

### 2.9 Singer map (who sings, who listens)

The singer's mouth comes from the voice (`singMouth`, FACE-02 ≥ 85% amplitude). Every non-singer keeps jaw ≤ 0.05 and all visemes 0 during every line (12.32–48.44, 51.54–86.04, 106.74–142.5).
- The listener "o" (WO ≤ .28) is allowed only inside an AWE window. It must be static: change ≤ 0.5 per second, no oscillation.
- Yawns are allowed only in 142.5–149.92 and for the baby.
- S must be in frame and face-readable for ≥ 60% of every line. Cutaways to the named object are ≤ 2.5 s and keep her eyeline matched.

| Line | Time | Mouth moves | S looks at (named word) | Listeners and their gaze |
|---|---|---|---|---|
| L1 | 12.32–18.02 | S | night sky on "night," 13.72; the stable / mother and child on "holy night" 16.40 | Mother: animals (hush), then baby 15.0; animals: Mother |
| L2 | 18.02–24.02 | S | the bright light on "bright" 22.88 | Mother: glance up 23.13 for 1.0 s, then baby |
| L3 | 24.02–29.94 | S | Mother on "mother" 27.2; baby on "child" 28.84 | Mother: baby (nuzzle); Father: Mother and baby |
| L4 | 29.94–36.08 | S | baby | Mother ↔ baby (mutual gaze) |
| L5 | 36.08–42.20 | S | up at the sky on "heavenly" 37.88; baby on "peace" 39.18 | Mother: up 38.13 for 1.0 s, then baby |
| L6 | 42.20–48.44 | S | Mother and baby (no upward look) | Mother: baby |
| L7 | 51.54–57.58 | S (walking the crest, facing the lens) | sky on "night," 52.94; shepherds on "holy night" 55.5 | Toddler: stars; Shepherd: stars +.3 s; Girl: lamb |
| L8 | 57.58–63.30 | S | shepherds on "Shepherds" 57.58 | Girl, toddler, Shepherd: S (AWE) |
| L9 | 63.30–69.18 | S | sky on "heaven" 66.82; shepherds on "afar" | all: the light streaming from the sky |
| L10 | 69.18–75.18 | S (host closed-mouth) | host on "hosts" 71.24 (head yaw ≤ 30°) | shepherds: the host |
| L11 | 75.18–81.2 | S | the stable direction (pointing) | all follow the point |
| L12 | 81.2–86.04 | S | the girl (invitation, 81.4–82.4), then the stable | Shepherd ↔ girl; toddler: Shepherd |
| L13 | 106.74–112.42 | S | baby; night sky on "night," 108.14 | toddler: everyone (hush); the rest: sky 108.14, then baby 110.56 |
| L14 | 112.42–118.28 | S | baby; the light on "light" 117.26 | toddler: baby; girl: baby |
| L15 | 118.28–124.18 | S | the baby's face on "face" 123.0 | all: the baby's face |
| L16 | 124.18–130.9 | S | dawn on "dawn" 126.32; baby on "grace" | girl and Shepherd: dawn; toddler: baby |
| L17 | 131.14–135.44 | S | the grasp | toddler ↔ Mother; all: the grasp |
| L18 | 135.44–142.5 | S | baby | look-around ripple, then baby |

### 2.10 Per-character, per-line performance timeline

Times are song seconds. "+x" means a delay after a cue.

**INTRO 0–12.32** (STORY-02: Mother, baby, animals and S on screen by 3.0 s)
- **Mother**: E02 TENDER; one-arm cradle (2.16 G2); slow blink at 2.2. At 4.3 (+.3 after the baby's stir) BI +.10 and gaze tightens on his face. At 6.0 she mirrors his smile: SM .58. At 11.4 her eyes go to the animals (head +70 ms, .6 s).
- **Baby**: BB1. BB2 STIR at 4.0–5.6. BB9 sleep smile 5.8–8.6.
- **S**: if she has to reach her mark, walks in by 3.0 at ≤ 0.4 m/s and stops by 8.0. E01 → E02 at 8.2, gaze on Mother and baby. Inhale at 11.87.
- **Animals**: AN1. Ear flick 3.1. Lamb AN3 tilt toward the baby 7.5–9.5.
- **8.15–12.3 hush**: no new actions; only breath, blinks and drift (slow is not static).

**V1 L1 12.32–18.02**
- **Mother**: E04 HUSH 12.32–14.2. Finger to the lips toward the animals, with the hand on the animals' side (MOVE-04). Releases over .6 s; E02 on the baby by 15.0.
- **Animals**: at 12.9 (+.6) ears droop .15 and the stable animal's headDip .3. The lamb lies down (rest 0 → 1, 13.0–14.6).
- **S**: E03. E16 up at the night on "night," 13.72–14.84. On the stable on "holy night" 16.40–18.02.
- **Baby**: BB1, with a suck burst at 16.0.

**L2 18.02–24.02**
- **S**: on "All" 18.02, BI +.10. Slow blink in the 20.9–21.6 gap. On "bright" 22.88: E16 on the light, rising to E10-lite (SM .50, GL .8).
- **Mother**: E01/E02. Glances up 23.13–24.1 (eyes plus 30% head), then back to the baby.
- **Baby**: BB9 sleep smile 22.9–25.0.
- **Father**: CONTENT, hand resting on the stable animal's neck (pet-adult).

**L3 24.02–29.94**
- **S**: E02-sing (E03 with roll 6°). Gaze on Mother at 27.2, on the baby at 28.84.
- **Mother**: nuzzle 27.0–28.6 (head pitch +8° toward his head; no trunk bend; her face stays ≥ 2 cm from him); eyes held closed .6 s at 28.0; open again by 28.7.
- **Baby**: BB2 at 28.0, then BB3 WAKE on "child" 28.84 (eyes open by 30.0), head roll .15 toward Mother.
- **Father**: one slow nod at 27.6.
- **Stable animal**: AN3 ear perk toward the baby at 29.0.

**L4 29.94–36.08**
- **Baby**: BB4 gaze on Mother's face 29.94–36. COO at 34.0 (on her stroke), then BB5 smile .9 on "mild" 34.88–37.5.
- **Mother**: at 29.6 (+.25 after his eyes open) eyebrow flash .12 and SM .62. On "tender" 33.34–34.9 she strokes his cheek with the back of her right index finger (2.16 G3). On "mild" 34.88 she answers his smile with E08 QUIET JOY; slow blink at 35.6.
- **S**: E03. Mirrors the baby's smile at 35.2 (+.3), SM rising toward .50.
- **Lamb**: lifts its head, AN3 tilt, at 32.0.

**L5 36.08–42.20**
- **S**: on "heavenly" 37.88 (F5): E16 up at the sky, PU .6, GL .7. Back to the baby with E03 on "peace" 39.18; sway ±3° on the 3 s cycle.
- **Mother**: glances up 38.13–39.1, then E08 at the yawn (SM .60, BI +.10: amused tenderness), 39.0–41.0.
- **Baby**: first heavy blink .7 s at 36.5. BB6 YAWN 38.0–42.4 (rise .8, hold 2.6, fall 1.0). Lids .4 afterwards.
- **Lamb**: AN7 yawn at 40.2 ("yawn contagion").

**L6 42.20–48.44**
- **Baby**: BB7 blinks at 43.0 and 44.4; eyes closed 45.0–46.2 (by "peace" 45.46); BB9 46.5–49.
- **Mother**: E02. Second nuzzle 44.1–46.0 (head pitch +10°). Contented closed blink .6 s at 45.6. Rests her gaze on him at 47.0.
- **S**: on "heavenly" 44.12 she does NOT look up; E02-sing on Mother and baby. Holds "peace" from 45.46 with DR .08 (eyes never close).
- **Animals**: AN5 DROWSY; the lamb's lids close at 46.0.
- **48.4–51.5**: S looks back at the sleeping baby (E02, 48.4–49.6), then turns and walks out (exit shown; walk-child at ≤ 0.4 m/s, heading ≤ 60°/s).

**V2 L7 51.54–57.58**
- **S**: walks the crest toward the field, singing and facing the lens. E10-lite (SM .45). E16 sky on "night," 52.94. Looks down at the shepherds on "holy night" 55.5. Stops at the crest edge at 57.4.
- **Girl**: seated on the grass, petting the lamb (pet-child, 51.5–55.0), E02.
- **Toddler**: E06 CURIOUS. Points at the stars on "night" 52.94–54.6 (gaze ≤ 10°), then lowers his hand.
- **Shepherd**: seated, E01. Looks up at the stars at 53.24 (+.3, following the toddler's point). Lands his gaze back on the toddler with a smile at 55.0.
- **Sheep**: grazing (AN1). **Dog**: lying.

**L8 57.58–63.30**
- **S**: E10, looking at the shepherds on "Shepherds" 57.58. Wings open 57.6–59.2.
- **Girl**: eyes to S at 58.9; E07 AWE on "quake" 59.3; hands to cheeks (emotion-surprise-child); double blink at 61.4/61.75; SM to .55 by "sight" 62.26.
- **Toddler**: E07 at 59.45 (+.15). Two steps to the Shepherd (walk-toddler, ≤ 0.3 m/s, 59.6–60.8). E05 peek from beside his leg 62.3–63.3, face ≥ 90% visible. Darts S ↔ Shepherd twice, .5 s each.
- **Shepherd**: adult E07 at 59.6 (WI .22, BI .42, WO .18). Rises from his seat 59.6–61.6 (stand_up_stool).
- **Animals**: AN2 ALERT at 59.7, back to AN1 by 62.5. The lamb stands (rest 1 → 0 over 1.2 s) and gives AN3 at S. The dog sits up.

**L9 63.30–69.18**
- **All**: E16 toward the light on "Glories" 63.3; gaze ≤ 10° on the sky on "heaven" 66.82.
- **Girl**: E07 → E08; stands up 63.3–65.3 (sit-floor-child get-up).
- **Toddler**: points up on "heaven" 66.8–68.6 with E09 (GR .30).
- **Shepherd**: hand to heart 63.9–68.5 (crook in the other hand); E08 adult; slow nod on "afar" 67.98.
- **S**: open arms 63.3–65.5 (f62_open_arms_welcome). Looks up on "heaven", then down at the shepherds on "afar" (she brings the glory to them).
- **Sheep**: heads up, then grazing again at 67.0.

**L10 69.18–75.18**
- **Host**: walk in over the crest 69.2–72.2 (side by side, diagonal stagger; in frame on "hosts" 71.24). Wings open in a ripple (+0, .2, .4, .6) on "sing" 72.28. E09 with closed mouths; prayer hands; body bob 1.5° on the pulse, 73.0–75.2.
- **S**: on "sing" 72.28, turns her head ≤ 30° to the host. E10 at full on "Alleluia" 73.02. Wing flutter at 73.0.
- **Girl**: E09 at 72.3; hands to heart 72.3–75.2 (emotion-affection-child).
- **Toddler**: E09; two soft claps at 73.02 and 73.9 (fallback: bob only).
- **Shepherd**: E08; nods at 73.02 and 74.1. One hand on the toddler's shoulder 73.0–79.0.
- **Lamb**: AN6 tail wiggle 73–75. **Dog**: tail thump.

**L11 75.18–81.2**
- **S**: gaze turns to the stable direction on "Christ" 75.18. Points 76.0–79.0, with the hand on the target's side and her body at 3/4 so her face reads. E10 peak on "Saviour" 77.58 (SM .60, GL 1.0).
- **Girl**: follows the point at 75.45. E16 "there!" at 77.83. Looks to the Shepherd at 79.3 with pleading eyes (E05 BI .45, SM .45).
- **Toddler**: follows the girl's look at 75.8; E06 tilt 10°.
- **Shepherd**: looks toward the stable at 75.6. Meets the girl's eyes at 79.6 and gives the "yes" nod (8°) at 80.4.
- **Host**: holds E08; sway stops (stillness); wings stay open.
- **Sheep**: look toward the stable in a ripple, 76.2–77.0.

**L12 81.2–86.04**
- **Shepherd**: resolve nod at 81.2. Takes the toddler's hand 81.8–82.6. Arcs toward the stable at ≤ 60°/s (83.0–84.5; no turn clip). Starts walking on "born" 85.32.
- **Girl**: E17. Pats the lamb 82.0–83.2. Walks with the lamb from 85.3.
- **S**: eye contact with the girl 81.4–82.4, smiling. Turns and leads from 84.0, wings at .5.
- **Host**: wings fold 84–86. Walk out over the crest 86–92 (exit shown).
- **Sheep**: ewe and lamb follow as a diagonal pair from 85.5.

**INTERLUDE 86.04–106.74**
- **86.04–95.0 walk**: Shepherd and toddler hand in hand at ≤ 0.40 m/s, speeds matched within 5%. Girl beside them with the lamb. S ahead. Dog. All E17 with gaze on the destination; the girl's check-glances at the toddler every 4–7 s. Hands release at 94.4; stop at 95.0.
- **Stable**: Mother looks toward the door at 90.0 (adult E06: BI .30) and E05-adult at 93.0.
- **95.0–100.0 (swell): arrival**
  - Girl E05 at 95.3
  - Toddler E05 peek beside the Shepherd's leg 95.5–97.5, face visible
  - Shepherd E11 with a greeting nod at 95.6
  - Mother E13 WELCOME at 95.9 (flash .25, nod 8°), with eye contact with the Shepherd ≥ 0.8 s
  - Father E13; a nod at 96.2
- **97.5–100.0**: girl and toddler walk 1.5–2.0 m to their marks at ≤ 0.35 m/s, eye-darting between the baby and Mother (asking). Mother's permission nod at 98.6.
- **100.0–102.5 gift**: the girl squats and places her gift on the hay beside the manger (2.16 G5). Mother thanks her: E08 plus a nod, with eye contact ≥ 0.8 s (SCENE-05).
- **102.5–105.0**: lamb AN3, then AN4 nuzzle on the gift (nose 1–3 cm), then lies down 103.5–105.0.
- **104.0–106.3 (quietest window)**: the Shepherd kneels (104.0–106.0); the girl sits on the floor (104.3–106.3); the toddler stands with both palms on the manger rim (104.5). S at her place; inhale at 106.3.

**V3 L13 106.74–112.42**
- **Toddler**: E04 HUSH on "Silent" 106.74–108.4, looking around solemnly at each face.
- **Ripple of smiles at him**: Mother E08 + eyebrow flash at 107.6 (recognising her own gesture), girl at 107.8, Shepherd at 108.0.
- **Night**: on "night," 108.14, all except the toddler look out at the night sky (ripple), and back at 109.2. The toddler keeps watching the baby (his habit).
- **"holy night" 110.56**: all E11 on the baby. Girl and Shepherd prayer hands 110.56–112.4. Mother E02.
- **Baby**: BB9 110.6–113. **S**: E03.

**L14 112.42–118.28**
- **Baby**: BB2 on "Son" 112.42. BB3 on "of" 113.5. BB4 on "God" 114.3, gazing at the toddler's face (the nearest face).
- **Toddler**: E07-small at 113.6 (WI .20, WO .22, BI .50); E05 at 114.8; darts to the girl at 115.4 ("look!") and back at 115.9.
- **Girl**: E02 at 113.8; hands to heart on "love's pure light" 116.38–118.3.
- **Mother**: E02 at 113.7 with a smile bump. **Shepherd**: E11 → E08 at 114.5.
- **"light" 117.26**: S holds the light ≤ 10°; the others glance at it 117.5–118.6, then back.

**L15 118.28–124.18**
- **Baby**: COO at 119.0. BB5 smile .9 122.6–126.0, brows .6, eyes on the toddler; his face fully in frame on "face" 123.0.
- **Radiance ripple** (this is the "radiant beams" answer to complaint 11: faces brighten, not a glow effect): toddler E09 at 122.75 (PU .8, GL 1.0); girl at 122.85; Mother E08 + BL .40 at 122.9; Shepherd E08 at 123.0; S E10 at 123.0.
- **Stable animal**: lowers its nose toward the manger rim, nose 2–5 cm from the rim and never touching the baby.

**L16 124.18–130.9**
- **"dawn" 126.32**: girl and Shepherd look out at the dawn (ripple 126.3–126.7) and are back on the baby at 128.0. S holds the dawn ≤ 10°.
- **Toddler**: stays on the baby. Offers his index finger 127.4–129.4. The baby's hand is out at 1.0 from 127.0.
- **Mother**: slow nod plus a slow .40 blink on "redeeming" 127.44 (E11/E02).
- **129.9–130.9 gap**: the fingertip waits 2 cm from the baby's palm. Toddler: breath held (shoulders +1 cm), BI .45, no blink.

**L17 131.14–135.44 (CLIMAX)**
- **Baby**: BB8 contact on "Jesus" 131.14; fingers curl 131.3–131.9; hold to 135.0.
- **Toddler**: E12 PROUD GLOW at 131.5. Eye-dart up to Mother 132.3–133.2 ("he's holding me!"), back at 133.4. Giggle shrug 133.5–134.3.
- **Mother**: E09-adult at 131.8 (SM .70, SQ .45, BL .45). Meets the toddler's eyes at 132.4 and nods at 133.0.
- **Girl**: E09 at 131.7, hands clasped at the chest, side by side.
- **Shepherd**: E08 plus his happy long blink (.6 s) at 133.0.
- **S**: E10 peak on "Jesus" 131.14; wing flutter on "birth" 133.86; gaze on the grasp.
- **Animals**: lamb wiggle 132–134; dog thump; double ear flick on the stable animal.

**L18 135.44–142.5**
- **Look-around ripple** on the held "Jesus" 135.44: girl → toddler 135.6, toddler → girl 135.8, Shepherd → Mother 136.0, Mother → Shepherd 136.3 with a nod; eyebrow flashes at most once per 3 s each. All back on the baby by "Lord" 138.74.
- **Baby**: releases over .8 s, 137.0–137.8; the hand stays out. Heavy blink .8 s at 139.0. Lids .5 on "birth." 140.34.
- **Toddler**: withdraws his finger slowly 137.8–138.6, only after the release (no yank). Looks at his finger, then at the baby, 138.6–139.4. DR .25 from 140.5.
- **Mother**: E02. Palm resting on his chest 140.4–145.0 (G7).
- **S**: E03; the mouth closes after 142.5; stays still and breathing.
- **Lamb**: head down at 140.

**FADE 142.5–149.92**
- **Baby**: BB6 yawn 142.6–146.0; eyes close at 145.2 over 1.2 s; BB9 to the end; breath visible on the last frame.
- **Toddler**: yawn 143.4–146.0 (s63_yawn_slow). E14 (roll 10°). Blinks .8 s at 146.4; a final long blink at 148.5 that reopens only to LD .6.
- **Girl**: E14-light (DR .30, roll 10°), palm resting on the lamb.
- **Mother**: E02 → E14-light; final slow blink at 147.0.
- **Shepherd**: E11; slow nod at 144.0.
- **S**: E01; wings fold to .2, 143–146.
- **Animals**: AN5; lids closed 145–148.
- **Last 1.5 s**: only breath and drift. Slow is not static.

### 2.11 RIGGING REQUIREMENTS

| Id | Control | Who | Exists / NEW (where) | Why the emotion needs it | Numeric test |
|---|---|---|---|---|---|
| H1 | eyeBlink L/R plus a per-expression schedule | all people | morph EXISTS (face57.py); schedule EXISTS (Gaze61, fixed 160–240 ms); per-expression duration and interval NEW (data in a Gaze66 copy) | slow loving blink, sleepy blink, the AWE stare and double blink | durations per window: normal .16–.24, tender .32–.40, sleepy .7–.9; minimum gap 2.0 s except the double blink at .30 s; no singer blink starting in the first .3 s of a named word |
| H2 | eyeSquint L/R (lower-lid crescent) | all | EXISTS | every happy eye (CAST-08) | at .5 the lower lid rises ≥ 25% of the eye height; the top lid vertex moves ≤ .5 mm |
| H3 | eyeWide L/R | all | EXISTS | AWE | film max ≤ .30; continuous time above .2 ≤ 3.0 s |
| H4 | eyeDroop L/R | all | EXISTS (15% of the lid at 1; engine clamp .4) | tender, sleepy | singer on lines ≤ .10; eyes ≥ 85% open (lid weight ≤ .15 outside blinks) |
| H5 | eyeLook L/R/U/D | all | EXISTS (about 3.3 mm per weight, cap 1.3, elliptical range) | target gaze | `gaze.mjs`: hit rate ≥ 80%, correlation ≥ .3 |
| H6 | eyeLookIn L/R (vergence) | Mother, children | NEW (face66.py: per-eye in-turn key) | Mother looking at the baby 0.3–0.5 m away does not look "through" him | target at 0.4 m: each iris moves 1.0–1.5 mm inward; at ≥ 2 m ≤ .2 mm. *Should; cut first* |
| H7 | pupilBig | all people, angels | NEW (key on the pupil layer, scale 1.22) | awe, tender and cute sparkle (close shots and 4K) | radius ratio 1.22 ± .02 at weight 1; pupil-to-iris rim ≥ .5 mm |
| H8 | glintBig | all people, angels | NEW (glint 1.30×, glint2 1.40×) | joy sparkle | ratio ± .03; 0 px outside the iris+white outline at any eyeLook ≤ 1.3 |
| H9 | browInnerUp, browOuterUp L/R | all | EXISTS | every emotion | browDown max = 0 all film |
| H10 | browInnerUp L/R split | children | NEW, optional | an asymmetric brow on head tilts | each side moves alone ± .02. *Cut first* |
| H11 | cheekSquint L/R, cheekBlush | all | EXISTS | joy, shyness, radiance | blush within .15–.55 |
| H12 | mouthSmile L/R, Grin, Wow, Press | all | EXISTS | every expression | SM ≤ .88; GR ≤ .30 child / .15 adult; WO ≤ .30 listeners in AWE only; frown, laugh, tongue = 0 |
| H13 | visemes and jawOpen from the voice | S | EXISTS (singMouth) | singing | `check-lipsync.js` on all 18 lines: amplitude ≥ 85%, lag within 45 ms early to 125 ms late |
| H14 | keyed soft onsets for low-p words | S | NEW (data) | "Silent" (0.189, 0.225), "Round" (0.171) and "Thy" (0.39) fall below singMouth's p ≥ .5 filter | mouth onset within −80 to +40 ms of 12.32, 24.02, 51.54, 106.74, 133.46 |
| H15 | head pitch and yaw through gaze | all | EXISTS (Gaze61); NEW parameters: head economy from 3°, speed cap 120°/s | gaze must read at ≥ 2.8 m | every shift ≥ 3°: head takes ≥ 50%; head speed ≤ 120°/s; no shake runs |
| H16 | head roll (tilt) | all | EXISTS only in motion v2 `applyEmotionBody` (head [p, y, r]); NEW: an expression-driven roll layer in Gaze66 that composes with gaze | tender, curious, sleepy: the cutest cue | roll = target ± 1°; ≤ 40°/s; adult ≤ 8°, child ≤ 12°, toddler ≤ 14° |
| H17 | breath | all people | EXISTS (Manger61Gait per-person breath); NEW: the singer's phrase-locked inhale | the singer reads as singing; nobody frozen | chest .6–1.0°, shoulders .3–.6 cm; inhale start 0.35–0.50 s before each of 18 lines |
| H18 | shoulder lift | all | EXISTS (applyEmotionBody shoulders) | awe, giggle shrug | child 1.0–1.5 cm, adult ≤ .8 cm |
| H19 | finger chains (3 joints) and twist bones | all people | EXISTS in rig v3 (`upgrade_rig_v3.py`); NEW wiring: the motion package's hand skills drive the v3 chains (the package has one curl bone) | hush, offered finger, prayer hands, grasp | per-finger curl within ± 5° of the pose; five fingers visible; `anatomy.js` |
| H20 | hand poses: hush, offer-finger, prayer, one-hand heart, rim rest | Mother, children, Shepherd, host | NEW (data plus IK targets, built like emotion.js 'chin' and 'heart') | the "little hands" through-line | hush/offer: index bend ≤ 10°, others 60–75°; prayer: palms side by side, gap .5–1.5 cm, fingers ≤ 15° bend, never crossing |
| B1 | baby lids | baby | EXISTS | sleep, wake, blink | awake .85–.95 open; blinks .2–.3 s |
| B2 | baby mouth: smile, open, yawn, coo, pout | baby | EXISTS | all baby beats | weights as in the BB sheet |
| B3 | baby head roll, hand peek, finger flex, breath, kick | baby | EXISTS | aliveness | 30–40 breaths /min, 3.5 mm; roll ≤ .18 rad |
| B4 | baby eye-look (rotate the eyeball groups) | baby | NEW (baby66 copy of baby61c: iris, pupil and glints rotate inside the lid opening) | he looks at Mother (L4) and at the toddler (L14–L17) | ± 12° yaw, ± 8° pitch; iris always inside the lid opening; hit rate ≥ 80% in awake windows |
| B5 | baby brow lift | baby | NEW (Brow tubes under BrowL/R empties) | wonder on waking, coo | +2.0 ± .2 mm; no contact with the hood |
| B6 | baby grasp contact | baby | NEW (Finger0–3 and Thumb wrap a cylinder of r .75–.9 cm) | CLIMAX | gap ≤ .3 cm on ≥ 3 fingers; penetration ≤ .2 cm; hold 131.3–136.8 |
| A1 | Quad lids, look, dip, tail, jaw, rest | animals | EXISTS (Sheep63Animal, Farm62Animal) | calm, nuzzle, yawn, lie | – |
| A2 | Quad head tilt | animals | the rig roll EXISTS (q.pose head[2]); NEW state input | AN3 curious | roll = target ± .02 rad; ≤ .6 rad/s |
| A3 | Quad ears per side | animals | EarL/EarR bones EXIST; NEW per-side API (today one value drives both) | perk and droop asymmetry | each ear independent ± 25°; flick .34 s |
| A4 | Quad breath | sheep, donkey | cow61 'breathe' morph EXISTS; sheep NEW (chest scale 1.5%) | not a frozen flock | 20–30 /min |
| W1 | angel wings: root, mid, tip per side | angels | NEW (bones on Spine2; feathers skinned) | wingOpen, wingBreath, flutter | open angle 70 ± 3°; clearance from head and arms ≥ 3 cm over the pose set; no gap > .5 cm at the shoulder blade |
| W2 | halo | angels | NEW (rigid on Head; emissive within pass C's cap) | identity without overpowering glow | ≥ 2.5 cm above the hair at roll ± 12° |

**Readability test for every key beat in 2.10.** At the real shot camera, the projected brow-centre and mouth-corner vertices must move ≥ 3 px at preview size between the old and new expression. If they move less, pass C needs a closer framing (≥ 2.8 m), or the beat needs a bigger head or shoulder cue.

**Distinctness test.** Any two named expressions differ by an L1 distance ≥ 0.6 over the 14 controls.

### 2.12 Movement table (MOTION-WORKFLOW format; human ids from MOTION-CATALOGUE, "clip:" is a captured clip; motionVersion 'v2')

| Shot / time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| 0–48.4 | Mother | adult | seated, one-arm cradle | sit-stool-adult + clip:hold_baby_idle as an upper layer: **NEW medium** (one-arm composition). Fallback: two-arm hold_baby_idle; the hush and stroke move to the head and face only | E02 | head in the elbow crook, support ≤ 8 cm; right palm on his tummy, gap ≤ 1.5 cm; feet flat; no leg through the seat |
| 0–8.0 | S | child | walk to her mark (if needed) | walk-child (walk_happy) | E01 → E02 | wings folded |
| 0–149.9 | baby | baby | breathe, stir, wake, coo, yawn, sleep | baby rig EXISTS + NEW B4, B5 | BB sheet | in the arms / on the hay |
| 0–48 | Father (option) | adult | stand, hand on the animal's neck, one nod | pet-adult | E01 / E02 | palm on the coat, gap ≤ 1.5 cm |
| 12.32–14.2 | Mother | adult | hush, finger to lips | **NEW 'hush' (easy-medium)**. Fallback: E04 face plus head tilt, no hand | E04 | fingertip 0.5–1.5 cm in front of the lips |
| 12.9–14.6 | lamb, stable animal | Quad | ears down, head down, lamb lies down | animal rig EXISTS (rest, dip) + NEW A3 | AN5 | – |
| 27.0–28.6, 44.1–46.0 | Mother | adult | cheek nuzzle by head pitch only | gaze head pitch EXISTS (pitch-down limit 0.62 rad) | E02 | her face ≥ 2 cm from his head |
| 33.34–34.9 | Mother | adult | back of the index finger strokes his cheek | **NEW medium** (package contact). Fallback: palm stroke on the swaddle chest | E02 → E08 | gap ≤ .5 cm; inside ≤ .3 cm; path 2 cm |
| 48.4–51.5 | S | child | look back, turn, walk out (shown exit) | walk-child | E02 | heading ≤ 60°/s |
| 51.5–57.4 | S | child | walk the crest while singing, facing the lens | walk-child (walk_happy) | E10-lite | – |
| 51.5–55.0 | girl | child | seated, petting the lamb | sit-floor-child + pet-child | E02 | palm on the wool ≤ 1.5 cm |
| 52.94–54.6 | toddler | toddler | points at the stars | clip:point_direction with the toddler profile (**NEW Lab scene, easy**) | E06 / E16 | gaze ≤ 10° on the sky |
| 51.5–59.6 | Shepherd | adult | seated, hands on the crook | sit-stool-adult (idle, trunk lean cancelled) | E01 | crook gripped by v3 fingers |
| 57.6–59.2 | S | child | wings open | **NEW W1 (medium)**. Fallback: wings already open, she simply stops | E10 | – |
| 59.3–61.5 | girl | child | AWE, hands to cheeks | emotion-surprise-child | E07 | palms 0.5–1.5 cm from the cheeks |
| 59.45–60.8 | toddler | toddler | AWE, two steps to the Shepherd | emotion-surprise-child (toddler profile) + walk-toddler | E07 → E05 | face ≥ 90% visible |
| 59.6–61.6 | Shepherd | adult | rises from his seat | sit-stool-adult (clip:stand_up_stool) | E07-adult | feet planted |
| 59.7–62.5 | sheep, lamb, dog | Quad | ALERT, lamb stands up, dog sits up | animal rig EXISTS + NEW A3 | AN2 | no bolting |
| 63.3–65.3 | girl | child | stands up from the grass | sit-floor-child (clip:r60_get_up_floor) | E07 → E08 | – |
| 63.3–65.5 | S | child | open arms | clip:f62_open_arms_welcome | E10 | hands ≥ 10 cm from others |
| 63.9–68.5 | Shepherd | adult | one hand to the heart | **NEW easy** (emotion 'heart', one side) | E08 | palm on the chest ≤ 1.5 cm |
| 66.8–68.6 | toddler | toddler | points up | clip:point_direction | E09 | gaze ≤ 10° |
| 69.2–72.2 | host | child | walk in over the crest, side by side | walk-child | E09 | – |
| 72.3–75.2 | host | child | wing ripple, prayer hands, bob | NEW W1 + **NEW prayer (easy)** + emotion-happiness-child (body layer, clip off) | E09 | palms .5–1.5 cm apart |
| 73.0 / 133.86 | S | child | wing flutter | NEW W1 | E10 | – |
| 72.3–75.2 | girl | child | hands to heart | emotion-affection-child | E09 | – |
| 73.0–73.9 | toddler | toddler | 2 soft claps | emotion-happiness-child (clip:r60_clap_beat, **NEW tempo fit to the 1 s pulse**; verified only at 120 BPM). Fallback: bob only | E09 | palms meet ≤ 1 cm |
| 73.0–79.0 | Shepherd | adult | one hand on the toddler's shoulder | **NEW easy** (from clip:comfort_hands_on_shoulders, one hand) | E08 | palm gap ≤ 1.5 cm |
| 76.0–79.0 | S | child | points toward the stable | clip:point_direction | E10 | hand on the target's side |
| 81.8–95.0 | Shepherd + toddler | adult + toddler | hand-in-hand walk | hand-walk-toddler | E17 | palm gap ≤ 1.5 cm; release 0.6 s before the stop (94.4) |
| 82.0–83.2 | girl | child | pats the lamb | pet-child | E17 | ≤ 1.5 cm |
| 84–86, 86–92 | host | child | fold wings; exit walking over the crest | W1 + walk-child | E08 | exit shown |
| 85.3–95.0 | girl, S, lamb, ewe, dog | child / Quad | procession | walk-child; Quad walk (diagonal pair) | E17 | side by side; ≤ 0.40 m/s |
| 95.6–96.2 | Mother, Father | adult | welcome nod while seated or standing | gaze and nod EXIST | E13 | eye contact ≥ .8 s |
| 97.5–100.0 | girl, toddler | child, toddler | walk to the manger marks | walk-child, walk-toddler | E05 | ≤ 0.35 m/s |
| 100.0–102.5 | girl | child | squat, place the gift on the hay | squat-pick-child (clip:squat_place_down) | E05 → E08 | grip points on the gift; it rests on the hay, gap ≤ 1 cm |
| 102.5–105.0 | lamb | Quad | nuzzle the gift, lie down | animal rig EXISTS | AN4, AN5 | nose 1–3 cm |
| 104.0–106.0 | Shepherd | adult | kneels on one knee | kneel-adult | E11 | knee on the ground ≤ 1 cm; trunk ≤ 10° |
| 104.3–106.3 | girl | child | sits on the floor | sit-floor-child (child kneel is **NEW medium**; fallback is this sit) | E11 | seat on the ground ≤ 1 cm |
| 104.5–138.6 | toddler | toddler | stands with palms on the manger rim | **NEW easy** | E05 / E12 | palms ≤ 1.5 cm on the rim |
| 106.74–108.4 | toddler | toddler | hush | NEW 'hush' (toddler profile) | E04 | as G1 |
| 110.56–112.4 | girl, Shepherd | child, adult | prayer hands | NEW prayer | E11 | as G6 |
| 116.38–118.3 | girl | child | hands to heart | emotion-affection-child | E02 | – |
| 127.4–138.6 | toddler + baby | toddler, baby | offers a finger; grasp; release | **NEW medium-hard** (offer-finger + B6) | E12 / BB8 | G4 |
| 133.5–134.3 | toddler | toddler | giggle shrug | emotion-happiness-child (body layer only) | E12 | – |
| 140.4–145.0 | Mother | adult | palm resting on the baby's chest | **NEW medium** (package contact) | E02 | ≤ 1.5 cm, never inside |
| 143.4–146.0 | toddler | toddler | yawn, sleepy head roll | clip:s63_yawn_slow + emotion-sleepiness-child (body only, no rub) | E14 | – |
| 143–146 | S | child | wings fold | W1 | E01 | – |
| 145–148 | animals | Quad | drowsy, lids close | animal rig EXISTS | AN5 | – |

**Hard rows and their fallback shots:**
- Finger grasp → a mid shot where the toddler's fingertip rests beside the baby's open hand while his fingers flex (existing grip twitch). The faces carry the beat.
- Wings → open and static.
- One-arm cradle → two-arm hold; the hush is done by the Father, or as a face-only E04.

### 2.13 Physical interactions: spacing for the group at the baby (relative; pass A places it in the world)

```
            [stable animal: nose ≥ 30 cm from the baby, 2–5 cm from the rim]
   [Shepherd kneeling]   [MANGER / baby]   [Mother seated, or holding the baby]
        0.6 m                  ^                  0.6 m
          [girl seated] 0.45 m |  [toddler standing at the rim, front-right]
              [lamb lying beside the girl]          [S at the doorway, facing the lens]
```

Spacing gates:
- Shoulder-to-shoulder: children ≥ 0.45 m, adults ≥ 0.60 m.
- Heads at least 1.5 head widths apart along the shot axis, with no head over another's face (CAM-03).
- The toddler at the rim: his shoulder to the baby's palm ≤ 0.85 of his arm length (move his mark, not his arm).

### 2.14 Lighting and materials: what performance needs (pass C owns the light)

- A catchlight in every eye at night: eye material emissive about 0.32 (ep 45 lesson), so hoods, head cloths and halos never put the eyes in shadow.
- Faces near-white lit (SCENE-02). Blush and radiance are colour on the skin, not bloom.
- The baby has no glow beyond pass C's cap (complaint 11). His radiance is shown by the watchers' faces (L15 ripple).

### 2.15 Asset needs

- **Paid Meshy: 0 calls, 0 credits.** Nothing assumed approved.
- Code-built work, all at no cost:
  1. A `face66.py` copy of face57 with pupilBig and glintBig (eyeLookIn L/R and the browInnerUp L/R split optional), and a re-export of every person.
  2. A `baby66` copy of baby61c with rotatable eye groups and brow empties.
  3. Angel wing and halo builds, plus wing bones on rig v3.
  4. Quad API changes only (per-side ears, tilt, sheep breath).
  5. A donkey (new Quad geometry) only if pass A picks it.

### 2.16 Teaching and clue actions: numeric gates

| Gate | Action | Requirement |
|---|---|---|
| G1 | HUSH | fingertip 0.5–1.5 cm from the lips, never inside; elbow within 35° of vertical; wrist ≤ .75 arm length from the shoulder; jaw ≤ .05; held 1.2–1.8 s; the finger covers ≤ 10% of the face's screen area; the hushed one reacts within 0.6 s; never done by the singer on a sung word |
| G2 | One-arm cradle | baby's head supported ≤ 8 cm by the forearm or palm; free palm ≤ 1.5 cm on his tummy; feet flat |
| G3 | Cheek stroke | gap ≤ .5 cm, penetration ≤ .3 cm, 2 cm path over 1.6 s; both faces in frame |
| G4 | Finger grasp | offering index bend ≤ 10°; reach ≤ .85 arm length; contact gap ≤ .3 cm; curl over .6 s; hold ≥ 3.0 s; release .8 s before the finger is withdrawn; both faces unobstructed; ≥ 3.0 s hold on screen (CAM-01) |
| G5 | Gift | grip points on the object; reach ≤ .85 arm length; the object rests on the hay (gap ≤ 1 cm, no float); eye contact giver ↔ receiver ≥ .8 s; thanks = nod 6–8° + SM .60 |
| G6 | Prayer hands | palms side by side .5–1.5 cm apart, fingers straight ≤ 15°, never crossing; hand vertices ≥ 1 cm outside the body outline |
| G7 | Palm rest on a body | gap ≤ 1.5 cm, never inside more than 1.5 cm |
| G8 | Walks | walk_happy only; adults ≤ .45 m/s, children ≤ .40, toddler ≤ .35, Quad ≤ .5; turning ≤ 60°/s (rule ≤ 95); hand-in-hand palm gap ≤ 1.5 cm; speeds within 5% |
| G9 | Kneel and sit | feet flat; knee or seat on the surface ≤ 1 cm; no joint inside the furniture (3-D depth); trunk lean cancelled (≤ 3° median) |
| G10 | Named-object looks | gaze ≤ 10° on the word; head yaw ≤ 115° from the lens; face readable |
| G11 | Heads on screen | every present character's head fully in frame; face visible ≥ 90% on their key words; key expression beats with the head ≥ 12% of frame height (pass C) |

### 2.17 Artistic risks and how to avoid them

1. Over-acting a lullaby: rate limits (2.7.4); joy is scaled by I; adults are hands-only.
2. Wide eyes reading as fear: WI ≤ .30 for ≤ 3 s; the awe resolves into a smile; the fear emotion is never used.
3. Invisible eye acting at ≥ 2.8 m: the head carries gaze (H15); the readability px test.
4. Listener "o" read as mouthing: static, ≤ .28, AWE windows only; flagged to the user (U3).
5. The hush finger hiding a mouth: never the singer, finger only.
6. Contact faults (grasp, stroke, cradle): gates G2–G4, fallbacks in 2.12.
7. An angel floating or popping in: walked entrances and exits only.
8. Repetition: each repeat has a purpose (2.5).
9. The baby like a doll: aliveness every 3–8 s (flutter, suck, flex, blinks).
10. Buttocks and bending: hip-hinge ≤ 8°, trunk lean cancelled, garment rear capped (ep 63 lesson).

**Cut first:** H6 vergence → H10 brow split → wing flutter → B5 baby brow → grasp (use the fallback) → child kneel (use sit).

### 2.18 Quality checks to run (local and numeric; PROC-14: visual review off)

- **Faces:**
  - a per-frame dump of face weights for every character (NEW trace) checked against the 2.6 caps, H1–H20 tests, distinctness and the rate limits
  - `faces.mjs` frozen-face
  - `gaze.mjs` (hit rate ≥ 80%)
  - `check-lipsync.js` on L1–L18
  - mouth-closed check for non-singers on all line windows
  - onset check at the 5 low-p words
- **Hands and contact:** `anatomy.js`, `check-hand-body.js`, `check-hand-head.js`, and measured palm gaps for G1–G7.
- **Movement:** `motion.mjs` (speed, turn, foot slide), `scene-check.mjs` for the NEW Lab scenes, `guard.mjs`, and MOVE-11 for every movement class after the rig change.
- **Visibility:** `check-vis.js` on group shots, camera-obstruction check, the readability px test.
- **Process:** learnings gate `node tools/learnings/gate.mjs 66`.

---

## 3. Evidence

**Rule ids applied and how:**
- **STORY-01**: arcs, a purpose for each repeated line (2.5), a teaching motif.
- **STORY-02**: one action per beat on its word; cast on screen by 3.0 s.
- **STORY-03 / FACE-02**: singer map 2.9, H13, H14.
- **CAST-01/07/08**: CAST-08 face caps (no browDown, crescent happy eyes); faces young and soft.
- **CAST-05**: rig clip rows (2.6, technical dependencies).
- **CAM-01/03**: G11, the singer facing the lens, holds ≥ 3 s.
- **SCENE-01**: shown entrances and exits.
- **SCENE-02**: 2.14.
- **SCENE-05**: giver and receiver faces, thanks.
- **SCENE-07**: the baby is never in the open (pass A).
- **SCENE-08**: G10, named-word gazes.
- **MOVE-01**: spacing 2.13.
- **MOVE-02**: walk_happy, speeds.
- **MOVE-04**: gesture hand on the target's side.
- **MOVE-05**: adults simple, blended.
- **MOVE-09**: the repeated-complaint measures in 2.18.
- **MOVE-11, MOVE-13/14/16**: G1–G9.
- **MOVE-15**: Movement table, package and v2.
- **PROC-06**: pass B only.
- **PROC-11**: no Hunyuan or BRIA.
- **PROC-14**: no visual review.

**Topic sections read:**
- faces.md: "Ep 61 v2 pass", "Ep 61 v2", "Young, relaxed faces (ep 45 v4)"
- characters.md: "Ep 55 v5 expressions", "Ep 55 v8", "Ep 57 v3", "Ep 61 draft-11", "Ep 61 baby and crib verdict", "Ep 63 cute sheep"
- movement.md: "Ep 62 draft 5", "Ep 63 draft-3 feedback", "Ep 64 draft-3 feedback"
- scenes.md: "Ep 64 draft-3 feedback", "Ep 64 camera angles for toddlers" (camera ≥ 2.8 m, which is why gaze must ride on the head)

**Code facts, with file paths** (all files under `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\`):
- `client\src\engine\Manger61Face.js` and `Manger61Gaze.js`:
  - head pitch and yaw only, no roll
  - blinks fixed at 160–240 ms
  - head economy below 5–20°
  - iris cap 1.3
- `projects\ep61-away-in-a-manger-v2\chars\face57.py`:
  - morphs: eyeBlink, Squint, Wide, Droop, Look; browInnerUp, browDown, browOuterUp; cheekSquint, cheekBlush; 11 visemes; smile, frown, grin, laugh, wow, press, tongue
  - eyeLook keys are shared by both eyes, so vergence is impossible today
  - no pupil or glint keys
- `client\src\engine\Manger61Baby.js`: lids, mouth smile/open/yawn/coo/pout, roll, hand, breath and kick exist; no baby eye-look and no brow animation.
- `client\src\engine\motion\v2\skills\emotion.js` and `emotions.json`: head roll, shoulders and age multipliers exist.
- `client\src\engine\Sheep63Animal.js` and `client\src\engine\JingleActors.js`: one ear value drives EarL and EarR; head roll is only a small sine.
- `client\src\engine\Manger61Gait.js`: per-person human breath exists.

## 4. Assumptions

- Pass A will cast a mother and baby, shepherds (adult, girl, toddler), angels and sheep; other roles are marked optional.
- Assumed for the px numbers: preview about 720 px tall; camera ≥ 2.8 m with fov about 50°.
- The voice is solo. L12 starts near 81.2.

## 5. Unresolved issues

- **U1:** the singer is a child angel (recommended); pass A decides.
- **U2:** whether the angel host should mouth "Alleluia" (no chorus is measured). For the user.
- **U3:** whether the listeners' static AWE "o" is acceptable. For the user.
- **U4:** L11 and L12 word times must be re-measured.
- **U5:** a donkey model, if chosen.
- **U6:** no child kneel exists in the package.

## 6. Technical dependencies

- New film copies `Face66.js` and `Gaze66.js` (never edit the Manger61 or Twinkle64 files).
- Rig v3 on every human plus wing bones; a rig clip row for every character.
- motionVersion 'v2'.
- v3 finger mapping in the package hand skills.
- The `face66` and `baby66` rebuilds.
- A face-weight trace dump for the checks.
- Composition order per frame: MotionCast.pose → applyEmotionBody → Gaze66 → Face66.

## 7. Next actions

1. Pass A locks the cast and set.
2. The builder makes `face66` and `baby66` and the NEW keys and runs the H, B and A tests.
3. The NEW Lab scenes: hush, prayer, offer-finger and grasp, one-arm cradle, wings.
4. The shot pass places the 2.10 beats.

## 8. Validation status

**Inspected:** the files listed in 1 and 3.

**Not inspected:**
- the audio itself (I cannot hear it)
- the MY WORLD API, STUDIO-STANDARDS, MODEL-ORCHESTRATION and `libraries.js`
- the full `Twinkle64V2Gaze.js`
- whether cow61 or a donkey can lie down

Visual review: n/a (visual review off). Nothing was run or measured on an engine.
