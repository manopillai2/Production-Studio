# Ep 62 Old MacDonald Had a Farm: PLAN B (performance pass)
Task `2026-12-18T03-45-09-creative_director-B`, Creative Director (Opus), 17 Dec 2026. This is a plan only. I wrote no files, used no credits, started no server and rendered nothing. The main session should save this text as `projects/ep62-old-macdonald-farm/PLAN-B-performance.md`.

**Scope.** This pass covers:
- the emotion map
- arcs and habits for each character
- a check of the singer map
- a distinct purpose for every chorus pass
- teaching and clue actions with numeric gates

It does not design the world. Everything is keyed to lyric words and song times (`music/words.json`). Places named below ("the calf field", "the pond", "the gate") are performance roles only. Pass A sets where they are, owns the cast and wins every conflict. Pass C owns the camera and light. This is not a shot list.

**Direction mode.** Complete new work (PROC-07). Only the song and the approved identities stay.

---

## 1. Completed work
- Read the handoff, `BRIEF.md`, `LYRICS.txt`, `music/words.json` (all 28 segments, every word time used below), `music/transcribe.log`, and the A and C handoff objectives (to stay out of their scope).
- Read these learnings:
  - INDEX "Always true" and the plan/assets rules
  - story.md: "Ep 57 v4 review", "Ep 58 v1", "Ep 61 v2", "Ep 61 draft-11"
  - movement.md: "Ep 57 v2", "Human motion quality", "Motion Lab findings", "Ep 60 relaxed-tempo review", "Ep 61 v2" (locomotion, validation, animals, look layer), "Ep 61 draft-11", "Ep 60 rounds 11-29"
  - faces.md: "Bunny and Robin V2 voice check", "Ep 61 v2 pass", "Ep 61 v2 face-gaze"
  - scenes.md: "Ep 54 v3"
- Read `docs/animation/MOTION-RULES.md`, `docs/animation/MOTION-NEEDS.md` and `docs/guides/PRODUCTION-CAPABILITIES.md`.
- Checked that the Lab clips this plan names exist in `tools/motion/library/library.json`: walk_happy, walk_childish, m61_toddler_walk, walk_elderly, r60_clap_beat, r60_hop_happy, r60_wiggle_bottom, r60_sidestep_R, r60_squat_rise, m61_crouch_to_child, happy_bounce, wave_big, wave_short, laugh, curious_lean_reach, kneel_down, idle_stand_a, bow. All are present.
- Wrote:
  - the emotion map (2.1)
  - the measured song structure, which corrects the brief (2.0)
  - five performance directions, scored and challenged (2.2)
  - the cast performance bible (2.3)
  - the singer map, with a measurement gate (2.4)
  - a purpose for each of the 14 chorus passes (2.5)
  - the word-keyed performance (2.6)
  - teaching, clue and contact actions with numeric gates (2.7)
  - a new-action ledger for every 20 s (2.8)
  - the risks and the cut-first list (2.9)

## 2. Recommendations

### 2.0 The song as measured (corrects the brief's section table)
The brief puts the cow verse at 12.2-32 and the duck verse at 32.2-69.7. The words show otherwise. The "Old MacDonald" line at 32.20-37.34 is the **cow verse's closing** (lyric lines 11-12), and 37.96-43.94 is the **duck verse's opening**. Every verse runs about 25 s and has four parts.

| Section | Opening chorus | Animal line (reveal) | Sound quatrain (play) | Closing chorus |
|---|---|---|---|---|
| Intro (instrumental) | 0-12.22 | | | |
| V1 Cow | 12.22-18.30 | 19.04-24.90 ("cows" 19.58, "grass" 21.48) | 25.50-31.96 | 32.20-37.34 |
| V2 Duck | 37.96-43.94 | 44.70-50.48 ("ducks" 45.36, "pond" 47.10) | 50.48-57.60 | 57.82-62.96 |
| V3 Pig | 63.54-69.68 | 70.32-75.92 ("piggies" 70.94, "mud" 72.70) | 75.92-82.96 | 83.36-88.58 |
| Break (instrumental) | 88.58-95.78 (7.2 s) | | | |
| V4 Sheep | 95.78-101.56 | 101.56-107.73 ("sheep" 102.94, "jump" 103.46, "hill" 104.74) | 108.34-114.88 | 115.38-120.62 |
| V5 Horse | 121.12-127.26 | 127.26-133.32 ("horses" 128.54, "run" 129.34) | 133.92-140.66 | 141.00-146.18 |
| V6 Dog | 146.56-152.70 | 152.70-159.22 ("puppies" 154.16, "wag" 154.82) | 159.52-166.14 | 166.56-171.96 |
| Final chorus | "Clap your hands" 172.56-178.30 · "Happy animals everywhere" 179.28-184.88 · "Wave goodbye ... come back again" 184.96-190.96 | | | |
| Last line | "Old MacDonald" 192.08-198.88 | | | |
| Outro (instrumental) | 198.88-208.32 | | | |

Musical facts this design is built on:
- **Gaps between verses are 0.4-0.6 s.** So the goodbye to animal N and the move toward animal N+1 must happen inside the chorus lines. There is no free time for transitions.
- **Each verse has four parts:** a calm call (about 1 s per word), a held reveal word, a fast sound quatrain (about 1.6-1.8 s per line, sound words about 0.45 s apart), then a resolving chorus.
- **The held reveal word gets longer in the second half.** "Little" (cows) lasts 0.54 s, "Yellow" 0.66, "Little" (piggies) 0.62, but "Fluffy" 1.38, "Little" (horses) 1.28 and "Little" (puppies) 1.46. Later reveals can carry more suspense. Caveat: whisper word starts at segment boundaries can absorb silence, so this must be re-measured after alignment.
- **The last E-I-E-I-O slows down.** Its syllables last 0.54-0.80 s, against 0.28-0.52 s everywhere else. The song slows into a warm, smiling farewell.
- **Tempo estimate:** E-I-E-I-O syllables about 0.36-0.42 s apart, and a chorus line cycle of 5.6-6.0 s (16 quarter notes). That gives about 160-170 bpm in quarter notes, felt as about 83 bpm (half note about 0.72 s). **No beat grid exists yet.** Bounces are set on the half-note pulse (about 1.4 Hz, toddler-friendly). Gallop steps go on the quarter notes, which matches a toddler's cadence of 150-180 steps per minute.
- **Lyric sheet wins over whisper.** "Wagging" (whisper heard "Wiking"), "Neigh" ("Nay"), "Wiggling their" ("the"). **"Woof woof" was not transcribed:** it is hidden inside "By" at 159.52-160.56 and 161.34-162.26. All sound-word onsets need forced alignment before any keys are set.
- **Lyric facts.** The stars are **baby animals**: "Little cows", "Yellow ducks" (yellow means ducklings), "Little piggies", "Little lambs", "Little horses", "Little puppies". "**We**'ll come back again" and "all **our** friends" mean the singer and the children are **visitors** saying goodbye to animal friends. The song is in the third person ("Old MacDonald had a farm"), so the farmer is the host and is not the voice by default.

### 2.1 Emotion map (the user's instruction: everything below is designed from this)
Energy (1-5) is inferred from the lyrics, word density and the section labels. **Loudness was not measured.** Confirm it with an RMS envelope per section (see 6) before Pass C locks the colour script.

| Section | Time | Feeling | Energy | What the child should feel | What the performance does |
|---|---|---|---|---|---|
| Intro "playful" | 0-12.22 | Arrival, bright anticipation | 3 | "We're going somewhere fun, and someone is happy to see us" | A big welcome from the farmer, children wide-eyed, the shy toddler holding on |
| V1 Cow | 12.22-37.34 | Gentle, grounded, morning-fresh. First meeting; a little shy | 3 | "I know this one! Moo!" Safe confidence | Slow reveal, chewing calves, the toddler peeks out, first brave step |
| V2 Duck | 37.96-62.96 | Bright, splashy, giggly | 4 | Delight and silliness; learning to be gentle so the ducks come | Eagerness scares the ducks, she learns to wait, the duckling chooses her |
| V3 Pig | 63.54-88.58 | Cheeky, messy, the funniest | 5 (first peak) | Laughter; a safe "oops" | Bottom wiggles, mud splash on the farmer's boots, everyone laughs |
| Break "playful" | 88.58-95.78 | Catch breath, regroup, a secret glimpse | 2→3 | "What's next?" | Boot stamping, the toddler chooses a hand, a puppy peeks and hides |
| V4 Sheep | 95.78-120.62 | Soft, fluffy, contented ("happy as can be") | 3.5 | Cosiness, softness, pride in a gentle first touch | Lambs pronk, the toddler strokes a lamb by himself |
| V5 Horse | 121.12-146.18 | Wide, free, breezy: the open-air peak | 5 (second peak) | Wonder, wind, big-world joy | Arms out in the breeze, the foal's wobbly start and canter, everyone gallops in place |
| V6 Dog | 146.56-171.96 | Warmest: friendship and belonging ("playing with their little friends") | 4.5 | Love; "they like me!" | The animal finds the children; puppy and toddler become friends; the eldest steps back for him |
| Final "Clap / sing along" | 172.56-178.30 | Celebration and invitation | 5 | "Join in! Clap with us!" | Everyone faces the lens and claps on the pulse; open palms invite the viewer |
| "Happy animals everywhere" | 179.28-184.88 | Fullness: everyone together | 5 | "All my friends are here!" | A recap: each baby animal repeats its move in song order |
| "Wave goodbye ... come back again" | 184.96-190.96 | Warm, a little bittersweet, then reassured | 3 | A goodbye with a promise; no lasting sadness | The toddler waves first, the duckling goes home to its mother, hands on hearts as a promise |
| Last "Old MacDonald" (slowing) | 192.08-198.88 | Contentment, looking back fondly | 2.5 | "That was a good day" | The children walk toward the lens, glance back, slow to a stop on the long "O" |
| Outro "gentle" | 198.88-208.32 | Rest, safety, sleepy happiness | 1.5 | Calm; ready for rest | The gate closes, the hat tip, the animals settle, the toddler yawns and is held, faces to the lens |

How energy maps onto the body (used in 2.6):
- **Energy 1-2:** small sway, slow blinks, heads only.
- **Energy 3:** bounce on the half note, one-arm gestures.
- **Energy 4:** two-arm moves, hops.
- **Energy 5:** whole-body moves, gallop on the quarter notes, the widest arm spans.

Expression presets go on a per-line timeline with a strength per character. They change at least every 5-15 s (faces.md frozen-face rule).
- **Gesture amplitude** follows the energy. Rest clips stay undamped (MOVE-15).
- **White light throughout** (SCENE-02): mood comes from performance, not from an orange grade.

### 2.2 Directions considered (1-5, higher is better)
| # | Direction | Story | Learning | Emotion | Beauty | Feasibility | Asset cost | Note |
|---|---|---|---|---|---|---|---|---|
| P1 | **Visitors' day**: three children visit Old MacDonald; at each animal they meet the babies, copy the animal's move, say thank you and walk on; goodbye at the gate | 5 | 4 | 5 | 4 | 4 | 4 | Read straight from "our friends / we'll come back" |
| P2 | Farmer's chore rounds: the children help feed, water and brush each animal | 4 | 4 | 3 | 4 | 2 | 3 | Many props and hand-overs (MOVE-14, STORY-02); chores fight the playful song |
| P3 | Animal parade: the animals come one by one to children standing still | 2 | 3 | 2 | 3 | 5 | 4 | No journey; fails "no activity unchanged over 40 s" (STORY-01) |
| P4 | Copy-me dance game: each animal teaches its move; the finale combines them | 3 | 5 | 4 | 3 | 4 | 4 | Best learning, weak story; kept as the **teaching thread** |
| P5 (own) | **The tag-along duckling**: one duckling chooses the middle child and follows the group through the farm, then goes home to its mother at "wave goodbye" | 4 | 3 | 5 | 4 | 3 | 4 | One story line across the whole film; continuity cost |
| P6 (own) | **Guess-who clues**: every opening chorus shows part of the next animal (tail, feather, curly tail, wool tuft, mane, wagging tail under a gate) before it is named | 4 | 5 | 4 | 4 | 4 | 5 | Builds anticipation for the held reveal word; visual only (no sound effects; song untouched) |

**Chosen: P1 as the backbone, P4 copy moves, P6 clues and the P5 duckling thread.** Every verse runs clue, then reveal, then copy, then touch and thank you. That repetition is what toddlers love. Progression comes from four rotating jobs: who spots the clue, who gets the touch, the energy curve, and how far the duckling has come.

Challenges to the choice:
1. "Four layers is too much for 1-5 year olds." Each section has **one** readable action at a time (STORY-02). The layers are spread across the 25 s of a verse, not stacked.
2. "The duckling costs continuity across five places" (SCENE-01). It is cut-first item 1; the fallback keeps it only in V2, C2 and the finale.
3. "Six verses with the same shape will repeat." The table in 2.5 gives each of the 14 chorus passes its own purpose. Copy moves never repeat in two consecutive 20 s windows (2.8).

### 2.3 Cast performance bible
These are **role slots**; Pass A casts them. Default candidates are the ep 61 v3 children (finger rigs, so they can clap and do open-palm points; identities already approved). Sizes come from the ep 61 plan, are marked as estimates (AL = arm length, shoulder to wrist), and every gate in arm lengths is recomputed from the rig measurement before keys are set.

| Role | Size (estimate) | Personality | Want → arc | Reaction delay | Resting habits (change every 6-10 s, blend ≥ 0.6 s) | Signature |
|---|---|---|---|---|---|---|
| **LEAD** (oldest, about 6-7; default Ama) | 1.15 m, AL 0.362, shoulder about 0.71, eye about 0.95 | Responsible, warm guide | Looks after the toddler → lets loose in the gallop → steps back so the toddler meets the puppy first → leads the promise "we'll come back" | 0.20 s | Hand on the toddler's shoulder (declared contact); hands clasped side by side at the waist; weight shift | The hush hand (flat palm down, lowered 0.08 m over 0.8 s); hand on heart at the promise |
| **MIDDLE** (about 4-5; default Pip) | 1.00 m, AL 0.293, shoulder about 0.58, eye about 0.81 | Eager noticer, bouncy | Spots first and rushes (the ducks flee) → learns to wait, and the duckling chooses her → teaches the toddler the slow stroke → hands over the spotter role → best dancer in the clap | 0.15 s (fastest) | Heel rise 0.02 m every 8-12 s; fingers laced side by side at the tummy; looks around | The "look!" open palm (0.5 AL, chest height, never above shoulder + 0.15 m) |
| **TODDLER** (about 3; default Teo) | 0.90 m, AL 0.245, shoulder about 0.50, eye about 0.72 | Shy, then delighted | Holds the leader's hem and side-leans to peek (V1) → first brave step (C1) → first big laugh (C3) → chooses a hand (break) → first to spot (O4) → first touch (C4) → puppy friendship (V6) → **waves first** (F3) → sleepy and held (outro) | 0.35 s (watches the others first) | Holding the leader's hem (declared contact); hands on his tummy; knee bob 0.02-0.03 m on the half note | The toddler wave: whole arm out to the side, hand ≤ shoulder + 0.10 m, 3 waves of 0.35 s |
| **FARMER** (Old MacDonald; new adult or elderly identity from Pass A: round, kind, hat, braces, boots) | About 1.65-1.75 m, AL about 0.55 (measure); round build needs `armClear` | Proud host, playful, gentle with shy children | Proud host → crouches to the toddler → muddied and laughs at himself → joins the copy moves (a small gallop) → moved at the goodbye (hand on heart, hat tip) | 0.30 s | Thumbs behind the braces; hands on the hips; belly-pat chuckle; weight on one leg | A different response every time his name is sung (2.5); hat tip **only** in the outro |
| **Hero calf** (+1 sibling; mother cow optional) | Young calf, about 0.75 m at the withers (A sets) | Sleepy chewer, curious | Grazing → turns to the children → lowers its head for the leader's stroke | 0.50 s | Chewing cycle about 1.3 s; tail swish and ear flicks on irregular schedules | Head lift "moo call" |
| **Hero duckling** (+2 siblings + **mother duck, required for the reunion**) | About 0.12 m | Brave little explorer | Paddles behind its mother → chooses the middle child → tags along with comic flap-hop catch-ups → sniffed by a puppy → home under its mother's wing | 0.30 s | Head bob, tiny wing shuffle, preening | The catch-up flap-hop |
| **Hero piglet** (+1) | About 0.30 m | Mischief | Hides with its tail showing → belly-flops in the mud → splashes the farmer → chases its sibling | 0.25 s | Snuffling nose, tail spin | The belly-flop |
| **Hero lamb** (+1; ewe for the reveal) | About 0.45 m at the back | Shy → springy | Rises behind its mother → pronks → hops round the children → leans into the toddler's hand | 0.30 s | Ear flick, head tilt | The pronk (all four feet off, 0.15-0.20 m) |
| **Foal** (+ mare, optional) | About 1.0 m at the withers | Wobbly → free | Wobbly trot with a stumble and recovery → canter loop → buck → nuzzles the leader's palm | 0.40 s | Mane toss, weight shifts, tail flick | The mane toss and the small buck |
| **Hero puppy** (+1) | About 0.30 m at the shoulder | Eager best friend | Peeks during the break → finds the children under the gate → picks the toddler → play-bows → sits by the farmer at the end | 0.20 s | Tail wag (2 Hz calm, 3 Hz excited), head tilt, sniffing | The play-bow |

Gates for every person (the ep 61 gates carried over, MOVE-15):
- (a) A resting habit changes at least every 10 s when nothing is keyed.
- (b) Weight shift of 0.02-0.03 m at the hips every 3.0-4.5 s while standing.
- (c) The second hand on two-hand actions is 0.09 s late.
- (d) Group moves are staggered by the reaction delays above (0.08-0.15 s apart, never within 0.10 s unless it is the copyable core move).
- (e) Nobody is frozen for more than 12 s; gaze changes every 4-6 s.
- (f) Animal heads are never frozen for more than 6 s.
- (g) The children's eyes stay open; happy eyes are lower-lid arcs (CAST-08).

Rest motion is undamped. Report the played-vs-raw amplitude ratio per body group (MOVE-15).

### 2.4 Singer map (a gate, not a guess)
**The voice has not been measured** (BRIEF: "a singer map is NOT yet measured"). Run the voice check first: demucs plus `singers.py`, as in faces.md "Bunny and Robin V2". Then pick the singer (S):

| Voice found | Singer S | Others |
|---|---|---|
| One child or light voice | **LEAD** sings every line | Everyone else's mouth closed |
| One adult male voice | **FARMER** sings (the proud host singing about his own farm) | The children's mouths closed |
| One adult female voice | **STOP and report.** A woman must be on screen (Pass A: a guide or Mrs MacDonald, a new identity). Do not cast anyone yet. | |
| A lead plus a group on E-I-E-I-O or the final chorus | Lead as above | All children mouth **only** the measured group spans |

Sung spans, where S's mouth is on at ≥ 85 % of the sung amplitude with lag between 45 ms early and 125 ms late (FACE-02), and m/b/p closed (the "M" of "MacDonald"):
12.22-18.30, 19.04-24.90, 25.50-31.96, 32.20-37.34, 37.96-43.94, 44.70-50.48, 50.48-57.60, 57.82-62.96, 63.54-69.68, 70.32-75.92, 75.92-82.96, 83.36-88.58, 95.78-101.56, 101.56-107.73, 108.34-114.88, 115.38-120.62, 121.12-127.26, 127.26-133.32, 133.92-140.66, 141.00-146.18, 146.56-152.70, 152.70-159.22, 159.52-166.14, 166.56-171.96, 172.56-178.30, 179.28-184.88, 184.96-190.96, 192.08-198.88.

- **All mouths closed:** 0-12.22, 88.58-95.78 and 198.88-208.32 (the outro yawn is allowed because no line is sung).
- **Non-singers:** jaw ≤ 5 %. Laughs and delight are closed or barely parted smiles (parting ≤ 0.008 m, never on a word onset), as in ep 61.
- **The farmer never calls out loud** (STORY-03). He beckons with his body only.
- **Heard singer in the picture on every sung line:** S stays at the lens-side end of the group, face to the lens (yaw ≤ 30°, pitch ≤ 25°) on their lines. S never goes behind an animal or another head (CAM-03).
- **Animal mouths on sound words (Moo, Quack, Oink, Baa, Neigh, Woof):**
  - **Default: closed.** The animal answers with a body call (head lift 10-15°, ear flick, tail) on the word. The words are the singer's line, and STORY-03 says only the named singer's mouth moves.
  - **Opt-in for the user to decide:** a hinged mouth or beak opening ≤ 30 % on the first sound word of each pair. Toddlers would learn the sound-animal link better from it. The jaw bone is "Not supported" in the engine, so this would need a code-built hinged part.

### 2.5 The 14 chorus passes: one purpose each
"E1/E2/E3" means the E-I-E-I-O of the opening, the animal line and the closing.

E-I-E-I-O body move, changing through the film (the copyable core):
- V1-V2: shoulder and head sway left-right on E-I-E-I, arms up on O.
- V3-V4: knee bounces, a small hop on O.
- V5-V6: side-steps (r60_sidestep), arms wide on O.
- Final: claps.
- E2 is always the preview of that verse's animal copy move.
- E1 is done walking (head bob only; the arms keep their natural walk swing).

| Pass | Time | Purpose | Clue spotter / main beat | Farmer's response to "MacDonald" |
|---|---|---|---|---|
| O1 | 12.22-18.30 | Welcome and first clue | MIDDLE spots the calf's tail and ear over the grass (17.15) | Proud thumbs behind the braces, chest out (13.22) |
| C1 | 32.20-37.34 | First brave step | LEAD strokes the calf; TODDLER steps out (35.2) | Crouches beside the toddler, hand on his shoulder (32.2-35.8) |
| O2 | 37.96-43.94 | Onward, the feather clue | MIDDLE follows a drifting yellow feather (from the mother duck's flap; it lands on the water, it never vanishes) | Wink and nod (38.76) |
| C2 | 57.82-62.96 | The duckling chooses MIDDLE | MIDDLE crouches slowly (her lesson); the duckling hops out to her shoe | Delighted brows, hands on his hips |
| O3 | 63.54-69.68 | The tag-along and the curly-tail clue | **LEAD** spots it; TODDLER is first to look back at the duckling | Mock surprise at the duckling, then a chuckle (64.38) |
| C3 | 83.36-88.58 | Mud and laughter | The piglet splashes the farmer's boots; everyone reacts (MOVE-05) | Belly laugh (84.6) |
| O4 | 95.78-101.56 | Uphill, the wool clue | **TODDLER** spots it first and looks to LEAD for approval | Open palm toward the hill (96.58) |
| C4 | 115.38-120.62 | TODDLER's first touch | He strokes the lamb; MIDDLE shows the slow stroke in the air | Proud nod, hand on heart |
| O5 | 121.12-127.26 | Wind and the farmer's beckon | **FARMER** brings the horses in (arm beckon, mouth closed) | Big beckoning arc (121.96) |
| C5 | 141.00-146.18 | The foal says thank you | The foal nuzzles LEAD's palm | Laughs and wipes his brow (hand ≥ 0.05 m from the face) |
| O6 | 146.56-152.70 | The animal finds us | **The puppy itself** pushes its nose under the gate (149.5) | Hand on the gate rail, then opens it (147.6, 151.5-152.7) |
| C6 | 166.56-171.96 | All friends together | Every animal walks in to the shared yard | Arms wide, gathering everyone (167.74) |
| Final (F1-F3) | 172.56-190.96 | Clap and invite, recap, farewell and promise | See 2.6 | Claps, waves, hand on heart |
| F4 | 192.08-198.88 | Walking home, looking back (the song slows) | The children walk toward the lens and look back | Waves from the gate (behind them) |

The spotter role passes MIDDLE → LEAD → TODDLER → FARMER → the animal itself. Each closing gives a different character the touch: LEAD, MIDDLE, the farmer (comedy), TODDLER, LEAD, TODDLER, then everyone.

### 2.6 Word-keyed performance
Times are from words.json and will move to the forced-aligned times. Copy-move peaks land within ±0.10 s of the word onset.

**Intro 0-12.22 (arrival; mouths closed)**
- 0.0-1.0: the three children walk into frame side by side, every face showing. They are visible by 1.0 s (STORY-02 cast within 3 s). Children walk at ≤ 0.45 m/s; TODDLER holds LEAD's hem.
- 1.0: the farmer, waiting at the entrance role-place, faces them.
- 2.0-3.6: the farmer's big welcome wave (wave_big), with a 0.30 s delay after he sees them.
- 3.4-4.5: the children's two-step stop. LEAD gives a small wave back (wave_short), MIDDLE does a double heel rise, TODDLER side-leans to peek around LEAD's hip. His face stays ≥ 80 % visible; he never hides behind a head (CAM-03).
- 5.5-7.5: the farmer's open-palm sweep toward the farm (arm on the farm side, 0.8 AL), a stepped turn, and he leads.
- 8.0-12.2: walk on (farmer ≤ 0.6 m/s but held to the toddler's pace ≤ 0.45 m/s; side by side; lanes ≥ 0.45 m centre to centre).

**V1 Cow 12.22-37.34 (gentle, shy-to-brave)**
- O1:
  - 13.22 "MacDonald": the farmer's proud thumbs.
  - 15.28 "farm": his arm sweep.
  - 16.14-18.30 E1: walking head bob.
  - 17.15: MIDDLE spots the calf's tail and ear (stops, "look!" palm). LEAD looks at 17.35, TODDLER at 17.5, the farmer at 17.45.
- 19.58 "cows" (reveal): the hero calf raises its head from the grass, the sibling 0.4 s later. **Both calves fully in frame** (SCENE-08). MIDDLE's delight (0.15 s), LEAD's smile (0.20), TODDLER shrinks to LEAD's hip (0.35).
- 20.76-21.94 "eating grass": the calves tear grass (head down 20.76, chewing up 21.5). LEAD and MIDDLE do the "yum" tummy-rub circles (mouths closed: no chewing mime, STORY-03). TODDLER watches.
- 22.52-24.90 E2: tummy rub on E-I-E-I, a pat on O (24.06).
- 25.50/25.98 and 27.34/27.60 "Moo moo": the calf's call (head lift). The children do moo-nods (head pitch -12° to +12° per moo).
  - 25.6: TODDLER peeks out and gives his first small smile.
  - 27.34: he joins with one slow nod (0.35 s late).
- 28.92-29.50 "Wagging tails": calf tail swish (fixed-frequency oscillator about 1.5 Hz). The children sway their hips ±6°.
- 29.72-30.38 "walking round": the hero calf walks a half circle with planted hooves until its nose points at the children.
- 30.48-31.96 "having lots of fun": the farmer's belly-bounce chuckle (2 cycles); the children bounce on the half note.
- C1:
  - 32.2-33.0: the farmer crouches beside TODDLER (knees ≥ 50°, descent ≥ 0.4 s). His hand rests on TODDLER's shoulder 33.0-35.0, with an encouraging nod.
  - 33.0: the calf lowers its head to LEAD's chest height.
  - 34.0-35.6: LEAD's two strokes on the calf's forehead.
  - 35.2: **TODDLER's first step** out from LEAD's side, smiling.
  - 35.22-37.34 E3: sway, arms up on O (36.92). The farmer rises 35.8-36.6 and lifts his arms small.
  - 37.0: a stepped group turn toward the next place (head leads).
  - The interaction holds 33.0-36.3 (≥ 3 s, CAM-01).

**V2 Duck 37.96-62.96 (splashy, giggly; learning to be gentle)**
- O2:
  - 38.76: the farmer's wink.
  - 40.0: the feather drifts down. MIDDLE follows it with her eyes and an open palm beneath it (no catch, no contact).
  - 41.68-43.94 E1: walking bob.
  - 43.9: two-step stop at the pond edge role-place. TODDLER now walks **between** LEAD and MIDDLE.
- 45.36 "ducks": the mother duck and three ducklings paddle out in a line, all in frame. 45.88 "swim": they glide past.
- 46.2: MIDDLE takes one quick step toward the edge. 46.7: the ducklings veer away. MIDDLE freezes and looks at LEAD.
- 47.10 "pond": LEAD's hush hand. MIDDLE nods and steps back (stepped, no slide).
- 48.12-50.48 E2: first duck flaps (hands on the hips, declared contact gap ≤ 1.5 cm; elbows abduct 20-45°, one flap per syllable, staggered).
- About 51.0 and 52.92 "Quack quack" (align these): the ducklings dabble their heads in the water. The children flap twice per pair.
- 54.30-55.08 "Flapping wings": the mother duck rises in the water and flaps; spray (Pass C particles). The children flap bigger.
- 55.24 "splashing": droplets sparkle. The children's delighted flinch (shoulders up, happy-eye arcs, eyes open).
- 56.16-57.60 "Happy ducks are swaying": the ducklings rock; the children and the farmer sway one per half note.
- C2:
  - 57.82-58.6: MIDDLE crouches **slowly** (0.8 s descent) with her palm resting on her knee.
  - 58.5-60.4: the smallest duckling paddles to the edge, hops out in two hops onto a visible bank step ≤ 0.05 m (MOVE-03: no float), and waddles to 0.15 m from her shoe.
  - 60.40 "farm": MIDDLE's wonder turns into a big smile. LEAD and TODDLER lean in (≤ 10°, heads ≥ 0.20 m apart).
  - 60.92-62.96 E3: MIDDLE rises gently (r60_squat_rise) first. The duckling flaps on O (62.52).
  - The interaction holds 58.5-61.5.

**V3 Pig 63.54-88.58 (cheeky, first energy peak)**
- O3:
  - Walk on. The duckling follows MIDDLE 0.6-1.0 m behind, falls behind, then catches up with a flap-hop at 65.9.
  - 65.4: TODDLER is first to look back at it and grins; the others follow his look.
  - 64.38: the farmer's mock surprise at the duckling.
  - 67.0: LEAD spots a curly pink tail wiggling above the straw (shares a grin and a "look" palm).
  - 67.36-69.68 E1.
- 70.94 "piggies": two piglets pop up and trot to the mud. 72.70 "mud": the hero piglet belly-flops (small splash). The children's "oh!" (both palms open at chest height, fingers spread, hands ≥ 0.12 m below the chin).
- 73.72-75.92 E2: snuffle bob (hands on the knees, a 15° bend, one bob per syllable).
- About 76.3/76.76 and 78.10/78.36 "Oink oink": the piglets snuffle nose-up; the children snuffle-bob.
- 77.64 "puddles": the second piglet stamps in the puddle.
- 79.88-81.58 "Wiggling their curly tails": the piglets' tails spin. The children do the bottom wiggle (r60_wiggle_bottom); the farmer does a small comic wiggle. TODDLER's shoulders shake with laughter.
- 81.68-82.96 "playing all the day": the piglets chase one loop round the puddle (radius ≥ 0.6 m, never within 0.3 m of a foot).
- C3:
  - 83.6: the hero piglet belly-flops near the farmer; mud lands on **his boots and trouser hems only**. This mud state persists to the end (continuity).
  - 83.9: he looks down (0.3 s). 84.4: surprise brows. 84.6 "MacDonald": big belly laugh, hands on his belly, 3 bounce cycles.
  - The children react at 84.05 (MIDDLE), 84.10 (LEAD) and 84.25 (TODDLER: **his first big laugh**, leaning back, closed smile).
  - 86.34-88.58 E3: knee bounces, a small hop on O (r60_hop_happy, children only).
  - The interaction holds 83.6-86.6.

**Break 88.58-95.78 (catch breath, plant the puppy; mouths closed)**
- 88.6-90.5: the farmer stamps the mud off his boot twice (lift and place, planted-foot rules). The children giggle with their shoulders.
- 90.5-91.3: TODDLER reaches for **MIDDLE's** hand (his own choice). A standing hand-hold, released before walking.
- 91.3-95.5: walk on, with a duckling catch-up.
- 92.5-94.0: a puppy's head and wagging tail peek out at the far gate role-place and duck back. MIDDLE glances at it for 0.6 s; nobody else notices (MOVE-06: the pet arrives before it matters).

**V4 Sheep 95.78-120.62 (soft, contented)**
- O4:
  - A gentle uphill walk (foot IK on the slope).
  - 96.58: the farmer's palm toward the hill.
  - 97.0: **TODDLER spots** a wool tuft first, stops (two-step by 97.4), shows an open palm, and looks back at LEAD. 97.6: LEAD's proud nod.
  - 99.40-101.56 E1.
- 101.56-102.94 "Fluffy" (held 1.38 s, the slow reveal): the ewe rises slowly behind the hilltop. 102.94 "sheep": two lambs pop up beside her.
- 103.46 "jump": the lambs pronk. 104.74 "hill": they land on the top. The children's eyes widen 0.2 s before their smiles.
- 105.72-107.73 E2: hop preview. One hop on O (107.32). TODDLER's hop ≤ 0.03 m, or a knee bounce.
- 108.34/108.72 and 110.20/110.34 "Baa baa": the lambs tilt and lift their heads. The children tilt their heads left, then right, on each pair.
- 109.66 "meadow": the lambs trot down. 111.22 "tree": they pause ≥ 0.6 m from the children.
- 111.74-113.54 "Little lambs are hopping round": the lambs hop a half ring on the far side of the children (radius ≥ 1.0 m, no animal within 1.5 m of the lens). The children hop at 112.88 and 113.14.
- 113.78-114.88 "happy as can be": a happy squeeze (hands clasped side by side at the chest, shoulders up, eyes in arcs). No crossed arms (MOVE-13).
- C4:
  - 115.4-116.6: the hero lamb walks to TODDLER and stops at his side at a quarter turn (toddler-scale rule).
  - 115.62-117.0: MIDDLE shows the slow stroke in the air beside him, without contact.
  - 117.5-119.6: **TODDLER's two slow strokes** on the lamb's back. The lamb leans into his hand by 0.02 m and flicks an ear.
  - 119.0: TODDLER turns his face to the lens, proud and amazed.
  - 118.36-120.62 E3: LEAD and MIDDLE do the knee-bounce E-I-E-I-O (TODDLER keeps stroking). The farmer gives a proud nod and hand on heart.
  - The interaction holds 116.6-119.8.

**V5 Horse 121.12-146.18 (wide, free, second peak)**
- O5:
  - 121.2: the breeze (A/C). The children spread their arms (shoulder height, 0.9 AL, palms down) and lean into it.
  - 121.96 "MacDonald": the farmer's big beckoning arcs toward the far field, mouth closed.
  - 123.92 "farm": the mare and foal turn their heads and trot in from the frame edge (a shown entrance, SCENE-01).
  - 124.92-127.26 E1: arms-wide sway.
- 127.26-128.54 "Little" (held): the foal trots in on long wobbly legs with one stumble-and-recover step (128.0).
- 128.54 "horses": the foal stops, head up, tosses its mane. 129.34 "run": it bursts into a canter loop (≥ 2.5 m from the nearest child, ≤ 3 m/s). 130.34 "play": a small buck. The children cheer with their arms up.
- 131.12-133.32 E2: gallop-in-place preview (hands at the chest holding imaginary reins; knees up on the quarter notes).
- 133.92/134.36 and 135.74/135.96 "Neigh neigh": the foal tosses its head. The children toss their heads back (pitch +15°) with their reins hands.
- 136.86 "breeze": the arms-wide sway returns (a link back to O5).
- 137.48-139.16 "Running through the fields of green": **everyone gallops in place, the energy peak.** The farmer does a gentle version on the half notes. The foal and mare canter a big loop behind the group, never crossing a face.
- 139.16-140.66 "under shady trees": the gallop slows to a stop with a reins pull-back, the children lean back and laugh with their shoulders, and their chests heave (mouths closed).
- C5:
  - 141.2: the foal walks to LEAD and lowers its head to her chest.
  - 142.12: LEAD holds out a flat palm (0.6 AL, chest height). 143.1-144.1: the foal nuzzles it.
  - 143.5: LEAD giggles with her shoulders and looks at the others.
  - 144.16-146.18 E3: side-steps, arms wide on O (145.62). The foal bobs its head.
  - The interaction holds 141.2-144.6.

**V6 Dog 146.56-171.96 (warmest: friendship)**
- O6:
  - Walk to the gate role-place.
  - 147.6 "MacDonald": the farmer's palm on the gate's top rail.
  - 148.5: a wagging tail shows through the slats. 149.5: **the puppy's nose pushes under the gate**: the animal finds them.
  - 150.0: TODDLER laughs and crouches to look (knees ≥ 50°, ≥ 0.4 s).
  - 150.56-152.70 E1: LEAD and MIDDLE sway.
  - 151.5-152.7: the farmer opens the gate. His hand stays on the rail through the swing and the gate's rotation follows his hand path (MOVE-14). Cut fallback: the gate is already open.
- 152.70-154.16 "Little" (held 1.46 s, the longest reveal): the puppies tumble out one at a time (152.9, 153.5).
- 154.0: **LEAD steps back** half a step and turns her hand toward TODDLER: "you first" (her generosity beat).
- 154.16 "puppies": the hero puppy bounds straight to the crouched TODDLER (≤ 1.0 m/s near the children, stops ≥ 0.30 m away).
- 154.82-156.44 "wag their tails": tails at 3 Hz. The children make puppy paws (both hands at the chest, wrists bent down) and wag their hips. TODDLER stays crouched.
- 156.86-159.22 E2: puppy-paw bounces on the syllables.
- About 159.6/160.0 and 161.4/161.9 "Woof woof" (align these): the puppies play-bow. LEAD and MIDDLE make two small hops in puppy paws.
- 162.44 "gate": the hero puppy sits in front of TODDLER.
- 163.02 "Playing": TODDLER holds his palm out low (0.30 m high). 163.2-164.0: the puppy sniffs and nuzzles it. 164.0-165.4: two strokes on its head.
- 164.42 "friends": the second puppy circles LEAD and MIDDLE (their heads follow it, staggered), then sniffs the duckling, which flap-hops (gentle comedy).
- 164.8-166.14 "every day is great": TODDLER looks up to the lens, radiant. LEAD watches him proudly.
- The interaction holds 162.4-165.9.
- C6:
  - 166.6: TODDLER rises (r60_squat_rise).
  - 167.74: the farmer's arms open wide to gather everyone.
  - 166.6-172.5: the calf, lambs, piglets, ducks, mare and foal **walk in** from the frame edges to the shared yard role-place (shown walks only, no pops).
  - 169.80-171.96 E3: the biggest E-I-E-I-O (four bounces, arms up on O at 171.22).

**Final chorus 172.56-190.96**
- F1 "Clap your hands and sing along":
  - Everyone faces the lens and claps on the half-note pulse: about 172.6, 173.3, 174.0, 174.8 (snapped to the beat grid within ±0.06 s).
  - TODDLER claps every other beat.
  - 174.34-175.48 "sing along": S opens both palms to the lens (the invitation) while the others keep clapping. The animals bounce and wag.
  - 176.04-178.30: claps on E (176.04), E (176.86) and O (177.64), then arms up.
- F2 "Happy animals everywhere":
  - 179.28: everyone turns to look around (head, then chest, staggered).
  - 180.6-181.88 "everywhere": one slow arms-wide sweep (1.2 s).
  - **The recap:** each hero baby repeats its signature once in song order: calf head lift 179.4, duckling flap 180.2, piglet tail spin 181.0, lamb pronk 181.8, foal mane toss 182.6, puppy play-bow 183.4.
  - The children's eyes lead, the head follows (≤ 300°/s), tracking each one: the viewer's "spot them all" game.
  - 182.12-184.88: E-I-E-I-O bounce, arms up on O.
- F3 "Wave goodbye ... We'll come back again":
  - 184.96 "Wave": **TODDLER waves first** (his arc complete); MIDDLE at +0.15 s, LEAD at +0.20 s; the farmer's soft adult wave.
  - 186.0-188.52: they wave toward each animal group in turn (gaze sequence).
  - 186.0-188.0: the duckling waddles from MIDDLE back to its mother. 188.2: the mother's wing spreads over it. MIDDLE's face goes from a small sad-happy look to a smile.
  - 188.82 "We'll": LEAD's hand on heart (gap 1-3 cm) and a nod to the farmer. 189.6: the farmer mirrors her. 189.96 "again": TODDLER's big nod "yes!".
  - The interaction holds 186.0-189.0.

**Last line 192.08-198.88 (slowing; looking back)**
- 192.1: a stepped turn. The children walk **toward the lens**, side by side, not holding hands (a hand-in-hand walk is not Lab-proven for children).
- 193.36: MIDDLE looks back over her shoulder (head ≤ 60°, chest ≤ 6°) and gives a small wave. 194.34 "farm": TODDLER looks back.
- On the stretched E-I-E-I-O (195.36-198.88) the stride shortens until they stop by 198.16.
- If S is LEAD, she faces the lens until 198.88 and looks back only after the line.
- If S is the farmer, he waves from the gate behind them with his face to the lens.

**Outro 198.88-208.32 (rest; mouths closed)**
- 199.0: all three look back (staggered).
- 199.5-202.0: the farmer closes the gate gently (palm on the rail). 202.5: **the hat tip** (hand to the brim, contact 0-1.5 cm; first and only time).
- The animals settle: the calf lowers to graze (or lies down if the rig allows), the lamb leans on the ewe, the puppies sit by the farmer, the duckling stays under its mother's wing.
- 203.0-204.2: TODDLER yawns.
- 204.3: LEAD's arm goes round his far shoulder (hand gap ≤ 1.5 cm, from the side, never across his face).
- MIDDLE clasps her hands at her chest and gives a happy sigh (shoulders rise and fall).
- 206-208.32: all faces to the lens, soft smiles, one slow blink.

### 2.7 Teaching, clue and contact actions with numeric gates
Reach is measured shoulder to contact point, in arm lengths (AL), each character's own (re-measured on the rig).

| # | Action (time) | Who | Gate |
|---|---|---|---|
| T1 | Calf forehead stroke (34.0-35.6) | LEAD + calf | Reach ≤ 0.90 AL (hard limit 0.98); palm on hair 0.4-1.0 cm, never > 1.5 cm in or off (MOVE-16); the stroke path snapped to the posed mesh; the calf's head lowered to her chest |
| T2 | Farmer's hand on TODDLER's shoulder (33.0-35.0) | FARMER | Crouch knees ≥ 50°, descent ≥ 0.4 s; palm gap ≤ 1.5 cm; farmer's head ≥ 0.25 m from TODDLER's head; hand comes from the side |
| T3 | Duck flaps (48.12-57.6) | children | Hands on the hips (gap ≤ 1.5 cm), elbow abduction 20-45°, hand vertices ≥ 0.5 cm outside the clothing (MOVE-13) |
| T4 | Duckling to MIDDLE (58.5-61.5) | duckling | Hop onto a bank step ≤ 0.05 m (no float); stops ≥ 0.15 m from the shoe; never within 0.25 m of a moving foot |
| T5 | Snuffle bob, bottom wiggle (73.72-81.58) | children, farmer | Hands on the knees (gap ≤ 1.5 cm); wiggle from the r60 clip played at 0.9-1.1x |
| T6 | Mud splash (83.6) | piglet → boots | Particles never cross a child's body; the boot mud state persists 83.6-208.32 |
| T7 | Boot stamps (88.6-90.5) | FARMER | Each stamp lifted and placed; foot drift ≤ 1 cm during stance |
| T8 | Standing hand-hold (90.5-91.3) | TODDLER + MIDDLE | Palms meet with gap ≤ 1.5 cm; arm extension ≤ 0.88 AL; release before the first step |
| T9 | Lamb stroke (117.5-119.6) | TODDLER | Quarter turn first; lamb's back within 0.90 AL of his shoulder (about 0.22 m); palm on wool 0.4-1.0 cm |
| T10 | Gallop in place (131.12-140.66) | all | Knee lift 0.06-0.10 m (children), 0.04 m (farmer); planted foot drift ≤ 1 cm; steps on the quarter notes (children about 2.8 Hz, inside the toddler cadence of 150-180/min) |
| T11 | Foal nuzzle (143.1-144.1) | LEAD + foal | Palm 0.6 AL out at chest height; nose-to-palm gap ≤ 1.5 cm; the foal's head lowered (never level with her face) |
| T12 | Gate rail and opening (147.6-152.7, 199.5-202.0) | FARMER | Palm on the rail through the swing (gap ≤ 1.5 cm); gate rotation driven by the hand path |
| T13 | Puppy sniff and stroke (163.2-165.4) | TODDLER + puppy | Palm 0.30 m high; nose gap ≤ 1.5 cm; strokes on fur 0.4-1.0 cm; puppy head speed ≤ 250°/s |
| T14 | Claps (172.6-177.64) | all | Palms side by side (no crossing), contact gap 0-1.0 cm, penetration ≤ 1.0 cm; clap height at the chest, ≥ 0.12 m below the chin; peaks within ±0.06 s of the beat; TODDLER ≤ 1.4 Hz |
| T15 | Waves (2.0-3.6, 184.96-188.5) | all | Children's hand ≤ shoulder + 0.15 m (TODDLER + 0.10 m, out to the side); adult soft wave |
| T16 | Hand on heart (188.82-190.5) | LEAD, FARMER | Gap 1-3 cm above the cloth, no sinking |
| T17 | Hat tip (202.5) | FARMER | Hand to brim 0-1.5 cm; the hat stays attached (attachment check); arm clears the round body (`armClear`) |
| T18 | Arm round TODDLER (204.3-208.3) | LEAD | Hand on his far shoulder (gap ≤ 1.5 cm); forearm ≥ 0.05 m from his face |
| T19 | Clue spotting (17.15, 40.0, 67.0, 97.0) | MIDDLE, LEAD, TODDLER | "Look" palm at 0.5 AL, chest height; the clue object fully in frame on the spot beat; the others look with staggered delays |
| T20 | Named animal on its word | all animals | Whole body in frame on "cows" 19.58, "ducks" 45.36, "piggies" 70.94, "sheep" 102.94, "horses" 128.54 and "puppies" 154.16; at least the head on every sound word (STORY-02, SCENE-08) |

Gates for every shot:
- **Walking:**
  - Children ≤ 0.45 m/s (TODDLER) and ≤ 0.55 m/s (others); the farmer ≤ 0.6 m/s.
  - Heading ≤ 95°/s; stepped turns (head 0.2-0.3 s ahead, chest 0.1 s ahead).
  - Cadence: TODDLER 150-180/min, MIDDLE 145-160, LEAD 135-150. Stride: TODDLER 1.38 L, MIDDLE 1.52 L, LEAD 1.60 L.
  - Play rate 0.9-1.1x; planted foot drift ≤ 1 cm; flat planted yaw ≤ 10°.
  - No lockstep (two walkers' foot strikes within 2 frames for 6+ strikes).
- **Clearance:**
  - Hands ≥ 0.05 m from one's own face unless the contact is declared; ≥ 0.10 m from anyone else's head.
  - Child centres ≥ 0.45 m apart.
  - Animals' heads lower to a child's chest, never level with their face.
- **Heads visible:**
  - Every cast member in the shot has ≥ 90 % of the head in frame and ≤ 20 % occluded (check-vis).
  - S's head ≥ 8 % of frame height in group shots on sung lines.
  - Listeners turned ≤ 60° from the lens; S ≤ 30° on their lines.
  - No head behind another head, the farmer or an animal; no animal rump to the lens on its named word.
- **Faces:**
  - Gaze hit rate ≥ 80 % (correlation ≥ 0.3); head ≤ 300°/s outside cuts.
  - Blinks 160-240 ms, every 2.8-6 s (children); no face unchanged for more than 12 s.
- **Animals:**
  - Every weight-bearing hoof or paw planted by IK on its real support each frame; heading rate limited.
  - Tails and wags as fixed-frequency oscillators cross-faded; idles on seeded irregular schedules.
  - Breathing at species rates: cow 26-50, sheep 16-34, dog 10-35 per minute (Merck, movement.md). **Pig, horse and duck rates are not in the learnings: look them up, do not guess.**
  - Puppy head speed ≤ 250°/s.
- **Dance class:** gallop, clap and hop exceed the 1.6 m/s hand and 95°/s guides that apply to walking and gestures (as the ep 57 dance did). Declare them as dance; they stay inside the anatomy and clipping gates.

### 2.8 New-action ledger (one new body action per 20 s; no gesture in two consecutive windows)
| Window | New actions | Copy move |
|---|---|---|
| 0-20 | Walk in, farmer's welcome wave, side-lean peek, arm sweep, clue spotted | none |
| 20-40 | Tummy rub, moo-nods, farmer crouches with a hand on the shoulder, calf stroke, first step | cow (rub, nod) |
| 40-60 | Feather follow, eager step and the ducks flee, hush hand, flaps, sway, slow crouch | duck flap |
| 60-80 | Duckling tags along, look back, tail clue, "oh!" palms, snuffle bobs | pig snuffle |
| 80-100 | Wiggle, mud splash and laugh, boot stamps, chosen hand, puppy peek, uphill walk | pig wiggle |
| 100-120 | Wool spotted (TODDLER), pronk reveal, head tilts, hops, happy squeeze, lamb stroke | lamb hop |
| 120-140 | Breeze arms, farmer's beckon, foal stumble and canter, gallop in place | horse gallop |
| 140-160 | Reins stop, foal nuzzle, side-steps, gate, nose under the gate, crouch, puppy paws | dog paws |
| 160-180 | Play-bows, puppy sniff and stroke, LEAD steps back, animals gather, claps, open-palm invite | claps |
| 180-200 | Animal recap, arms sweep, waves, duckling reunion, hands on hearts, walk toward the lens, look back | none |
| 200-208 | Gate closes, hat tip, yawn, arm round the shoulder, settle | none |

The longest unchanged activity is under 10 s; STORY-01 allows 40 s. Before review, check every action in this table against the timeline events (story.md: "A shot title is not a performance").

### 2.9 Artistic risks, and what to cut first
1. **Unknown singer.** Use the branches in 2.4. With an adult female voice, stop and report.
2. **Repetition across six verses.** Rotate spotters and touch-givers, vary the copy moves and the energy curve, and run the duckling thread (2.5, 2.8).
3. **Toddler and animal contact clipping.** Quarter-turn approaches, animals lowering their heads, palm-gap probes every frame, `check-clipping` on every frame (MOVE-01).
4. **New keyed moves not yet proven in the Lab:** duck flap, snuffle bob, moo-nod, gallop in place, puppy paws, breeze arms, hat tip. Build each as a short Lab-style test on the actual rigs and watch 12 fps front and side strips before using it in the film (MOVE-15 rule 6). Under "complete to v1" these go into the v1 report for the user to review, not ahead of v1 as approvals.
5. **Child run and hand-in-hand walk are not Lab-proven** (MOTION-NEEDS #27, #38). Avoided: the gallop is in place, hand-holds are standing only.
6. **Laughs open the mouth on sung lines.** Closed-mouth laughs only (body laugh).
7. **MOVE-06 says pets are out of frame at the emotional climax.** Here the animals are the receivers of the goodbye, so they must be in frame at 184.96-190.96. My reading: they stay behind or beside the children and never cross between a face and the lens. The user should confirm this reading.
8. **Whisper timing errors at segment starts.** Use forced alignment before keys (±60 ms).

Cut-first list:
1. The duckling tag-along (keep it only in V2 and F3).
2. The gate opening (gate already open).
3. The mare (foal alone).
4. LEAD's arm round TODDLER (stand side by side).
5. The farmer's gallop (he claps in rhythm instead).

## 3. Evidence
**Song facts:**
- All times are from `projects/ep62-old-macdonald-farm/music/words.json`.
- The section correction comes from segments 32.20-43.94, 57.82-69.68, 115.38-127.26 and 141.00-152.70, each of which holds two "Old MacDonald" lines.
- Held reveal words: "Fluffy" 101.56-102.94, "Little" 127.26-128.54 and 152.70-154.16.
- The final ritardando: syllables 195.36-198.88 last 0.54-0.80 s each.
- "Woof" is missing from segment 159.52.

**Rule ids applied:**
- PROC-01/02: v1 only, no 4K.
- PROC-06/07: parallel pass B; complete new work.
- PROC-11: no new sources; Meshy 0.
- STORY-01: arcs, a purpose for every chorus, the 20 s ledger, story links (feather source and sink, mud persists, duckling reunion, puppy planted in the break).
- STORY-02: one action per beat; named animal in frame on its word; cast in frame by 1.0 s.
- STORY-03: singer branches; non-singers' jaw ≤ 5 %; animal mouths closed by default; the farmer beckons silently.
- CAST-01/02/08: role slots of different sizes and silhouettes; drawn happy-eye arcs; eyes open.
- CAM-01/03 (performer side): facing limits, no head behind a head, interactions held ≥ 3 s, the walk-away turned toward the lens.
- SCENE-01: shown entrances (horses, puppies, the gathering), the duckling's continuity.
- SCENE-02: no orange mood.
- SCENE-05: a turn for each child, faces of giver and receiver.
- SCENE-08: named animal in frame on its word.
- MOVE-01/02/03/04/05/06/09/11/13/14/15/16: the gates in 2.7.
- FACE-02: ≥ 85 % amplitude, lag window, m/b/p closures.
- FACE-03: noted for the builder.
- GATE-03: V1 validation listed in section 8.

**Topic sections read:** listed in section 1. Clip names were checked in `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\tools\motion\library\library.json`.

## 4. Assumptions
- The default cast is the ep 61 v3 children (finger rigs) plus a new farmer. Pass A may recast; the arcs and gates move with the roles.
- Sizes and arm lengths are estimates from the ep 61 plan until measured.
- Tempo (about 160-170 bpm in quarter notes) and the energy column are inferred, not measured.
- The world has a shared yard where all the animals can gather for the finale (Pass A decides).

## 5. Unresolved issues
- Who sings: needs the voice check (2.4).
- Animal mouths on sound words: a decision for the user. Default closed.
- The MOVE-06 reading for the farewell: for the user to confirm.
- The emotion-map energy needs the loudness envelope.
- Breathing ranges for pig, horse and duck are missing from the learnings.

## 6. Technical dependencies
**Measurement and timing:**
- Voice check: demucs plus `singers.py`.
- Forced alignment per line against `LYRICS.txt`.
- Beat grid (`beats.json`).
- Vocal loudness envelope (FACE-02, and to confirm the energy column), like the ep 64 energy frames.

**People and motion:**
- Child and toddler walk on the v3 rigs (Lab test 24).
- A gesture layer: wave, clap, hand on heart, open palm (test 25).
- The keyed moves listed in 2.9 item 4.
- Crouch clips for the children and the farmer (m61_crouch_to_child, r60_squat_rise).
- `armClear` for the round farmer.

**Animals (procedural, planted feet, no Meshy):**
- Existing bases: calf from the `Manger61Beasts`/`TwelveAnimals` cows; lamb from `Manger61Beasts`; puppy from `Manger61Pets`; ducks from the `TwelveAnimals2` birds.
- New builds for Pass A to confirm: piglet and foal (a horse base exists in `Jingle5Ride`).
- Asset needs for performance: hero plus 1 sibling where the lyric is plural; a mother duck is **required**; the ewe and mare are optional.
- **Meshy: 0 calls, 0 credits.**

**Engine:**
- Expression presets on a per-line timeline, with a strength per character.
- A jaw cap for non-singers.
- A persistent mud state on the boot material.
- A V1 validation adapter for ep 62 (GATE-03, mandatory from ep 62).

## 7. Next actions
1. The main session saves this text as `projects/ep62-old-macdonald-farm/PLAN-B-performance.md`.
2. Run the voice check and forced alignment, then fix the singer branch and the word times.
3. Reconcile with Pass A's cast and places and Pass C's camera; Pass A wins conflicts.
4. Run the Lab-style tests for the new keyed moves and watch the 12 fps strips.
5. Build, then run the gates in section 8. Deliver one v1 and stop.

## 8. Validation status
**What to run before v1:**
- `node tools/checks/v1-validation.mjs 62` (movement, foot sliding, clipping, attachment, gaze, animals, faces, contact).
- `check-clipping.mjs` on every frame.
- `check-lipsync.js` on every sung line.
- `check-vis.js` on every group shot.
- `check-hand-head.js`, `check-hand-body.js`, `anatomy.js`.
- Palm-gap probes for T1-T18.
- Stills on each named animal word (T20).
- 12 fps front and side strips of every movement class and every animal (MOVE-11/15), with what was seen written down.
- Re-check of the 20 s ledger against the timeline events.

**What I inspected:** the project files, the learnings and docs listed in section 1, and the clip names in the library.

**What I could not inspect:**
- The audio itself (voice, loudness, beats).
- My World (it needs the studio API, and no server was started, per PROC-12).
- `STUDIO-STANDARDS.md` and `MODEL-ORCHESTRATION.md` (not opened).
- The actual rig measurements.
- Whether the duck, pig and horse builds are available at the needed quality.
