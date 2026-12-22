# Motion needs: what every rhyme asks the bodies to do (survey, 17 Dec 2026)

Read-only survey of every rhyme in `registry/RHYME-STATUS.md`, every `projects/*` folder and `docs/WORK-IN-PROGRESS.md`,
compared with the Human Motion Library (`tools/motion/library/library.json`, 116 clips today) and the engine procedures.
Purpose (user): build each movement correctly ONCE in the Motion Lab, then reuse it for every character.
Machine-readable copy: `docs/animation/motion-needs.json`.

---

## One-screen summary

**Fix first (already built, user flagged it):** the Lab walk. Hands sank into the body (fixed in draft 5 for tests 01/02 only;
the same clip still clips in 03, 04, 05, 11) and the elbow barely bends forward (the capture has 20 degrees of elbow bend; a
cartoon walk reads better with about 35-45 degrees on the forward swing). Every film walks, so this comes before anything new.

**The 10 most-needed motions that are missing or not yet proven in the Lab**

| # | Motion | Films it unblocks (rhyme, episode) | Today |
|---|---|---|---|
| 1 | **Child and toddler walk / run** on child bodies (5-8 y, 2-3 y) | 15 films: nearly all (Santa 42, Bells 43, Little by Little 1, Home 54, Playground 32, Housetop 45, Jingle 49, Up and Down 16, Jolly 52, Deck 50, Twelve 51, Kings 55, Joy 56, Wish 57, Manger 61, Ringa 60) | adult clips + AGE presets exist; never shown to the user on a child rig |
| 2 | **Gesture layer** on top of the Lab body: wave (adult / child / toddler / seated), clap, hand on heart, "me / you", beckon, shh, cupped ear, arms-up cheer, open-palm welcome, look-up-and-reach | every film (lyrics are taught with gestures) | each film hand-keys its own; library has wave, shrug, talk, clap (ep 60) |
| 3 | **Hand poses** (index point, finger count 1-2-3, flat hush hand, cupped hands, fist grip) | Ringa 60, Wish 57, Kings 55, Joy 56, Jolly 52, Deck 50, Manger 61, every "point" in older films | point pose does not exist; the 26-bone drawn cast has only index+thumb bones |
| 4 | **Hand-in-hand walk with a height difference** (adult with child, child with toddler, chains of children) | Manger 61, Ringa 60, Home 54, Twelve 51 (dancers' chains), Jingle 49, Little by Little 1 | `walk_hand_hold` is adult-with-adult only |
| 5 | **Hug** (adult kneels to child, child-child, cheek-to-cheek, hug a toy/teddy) | Housetop 45, Little by Little 1, Home 54/31, Jolly 52, Twelve 51, Deck 50 | no hug clip anywhere (CMU has none); Lab test 18 uses hands on shoulders |
| 6 | **Hand-over (give / receive) at mixed heights** | Wish 57 (8 hand-overs), Manger 61 (3), Jolly 52, Deck 50, Kings 55, Joy 56, Bunny 5, Housetop 45 | `m61_give/receive` built 17 Dec, untested by the user, adult heights only |
| 7 | **Baby handling**: lift from a crib, lay down, rock in arms, crouch to show, pass the baby | Manger 58/61, Kings 55, Joy 56, Little by Little 1 | `hold_baby_idle` (Lab 14) only; lift/lay are procedural in `Manger58Hands.js` |
| 8 | **Climbing**: step stool up/down, onto sofa or bed (toddler), into a sleigh, chimney steps | Deck 50, Jolly 52, Housetop 45, Jingle 49, Home 54, Playground 32, Santa 42 | no climb clip (Lab README says so) |
| 9 | **Floor sit / get up, twirl and ring dance for children without leg overlaps** | Ringa 60 (gate FAIL now), Deck 50, Jingle 49, Kings 55, Joy 56, Wish 57, Twelve 51 | r60 clips exist but leave 44 clipping faults (thigh/thigh, foot/thigh) |
| 10 | **Dog and kitten gait set** (walk, trot, sit, lie, play-bow, tail, curl, stretch) on one shared quadruped rig | 12 films: Manger 61, Ringa 60, Wish 57, Joy 56, Jolly 52, Deck 50, Twelve 51, Jingle 49, Housetop 45, Bells 43, Little by Little 1, Playground 32 / Up and Down 16 | procedural per film (`Xmas57.posePet`, `Manger61Pets.js`), no library |

**Recommended order** (detail and hours in section 6): 23 walk arms fix -> 24 child and toddler walk -> 25 gesture layer ->
26 hand poses -> 27 hand-in-hand walk -> 28 hand-over -> 29 baby handling -> 30 floor sit and ring dance -> 31 hug ->
32 climbing -> 33 jump/hop/tumble -> 34 open/close/knock/hang -> 35 lie down, sleep, wake -> 36 dog and kitten gaits ->
37 lamb and cow rest. About 85-110 hours in all. The user is needed for: a Lab review after every test (rule 6), and Mixamo
downloads for hug, climbing, lying down and falls (about 15 clips, list in section 7).

---

## 1. Films surveyed

How the motion list was read: from each film's latest performance plan (PLAN-B / DIRECTION-PLAN) and, for films built with
the old move catalogue, by counting the move ids in the direction script. The studio database (`storage/studio.sqlite`) was
**not** queried (not needed; the plans hold the actions). "Inferred" = read from lyrics or plan prose, not from shot data.

| Key | Rhyme (register row) | Episode / project | Status | Cast (type) | Engine and rig today | Source of this list |
|---|---|---|---|---|---|---|
| BR | Little Bunny, Little Robin (1) | ep 5 (= ep 40 V7 "House in the Old Oak"), `ep05-orange-peel-prayer-hq`, `ep24-orange-peel-prayer/v2-v7` | Completed | Holly, Leo (children); bunny; robin | SceneEngine + `Oak6*/Oak9.js`; toon children skinned on a My World (Meshy) skeleton, poses from `MoveMaker.js`; bunny = Meshy card 127; robin = code-built `Oak6Robin.js` | ep05 PLAN-B, ep24 v2 DIRECTION-PLAN (inferred from prose) |
| WS | Where Is Santa? (2) | ep 42, `ep33-where-is-santa/v6, v9` | Completed | Santa, Mommy (adults); daughter, son (children); reindeer; sleigh | `Santa6/Santa9*.js`; My World cards + procedural; reindeer `Santa2Deer` family | v2/v9 DIRECTION-PLAN (inferred) |
| RB | Ring Your Little Bells (3) | ep 43, `ep34-ring-your-little-bells/v4` | Completed | Leo, Girl, Boy (children); Toymaker, Mommy (adults); baby in pram; kitten; robins, ducks | `Bells5/Bells6*.js` (Glow family rigs via MoveMaker) | v4 DIRECTION-PLAN (inferred) |
| LL | Little by Little, Watch It Glow! (4) | ep 1 (= ep 38 V5 "Lantern House"), `ep25-27-little-by-little/v5` | Completed | Daddy, Mommy; Girl, Boy; baby; kitten | `Glow5*.js` (Glow family rigs) | v5 DIRECTION-PLAN (inferred) |
| CT | What's Beneath the Christmas Tree? (5) | ep 39, `ep21-23-christmas-tree/v5, v7` | Completed | Mommy; Leo (toddler); kitten | `Den.js`, `Xmas5*.js`, `Tree5Pet.js` | v5/v7 plans (inferred) |
| MH | My Little Home (6) | ep 31 (delivered), ep 54 rework, `ep18-20-my-little-home`, `ep54-my-little-home-new` | Completed; rework in preview | Mommy; Leo (toddler 2.5 y) | ep 31: SceneEngine move catalogue; ep 54: `Home54*.js`, cast 26-bone drawn rig | ep 54 PLAN-B (detailed); ep 31 move-id counts |
| PP | Mira and Mango: Playground Party! (7) | ep 32, `ep17-playground-party` | (no status) | Mira (child, card 50); Mango (puppy, card 51) | SceneEngine move catalogue (`moveCatalog.js`), Meshy rigs with clips | move-id counts in `direction-v7.mjs` |
| UH | Up on the Housetop (8) | ep 45 v5, `ep45-up-on-the-housetop` | Completed | Santa, Mormor (adults); Mia, Aksel, Nils (children); puppy, kitten; reindeer | `Toy5*.js`; cast `episode-45-cast-v5` (26-bone humans, 21-22-bone pets, `tools/local-ai/cartoon/build_cartoon.py`) | PLAN-B (v1-era) + PLAN.md (inferred for v5) |
| JB | Jingle Bells (9) | ep 49 = v5, `ep44-jingle-bells/v5` | Completed | Santa lead; three children (one very small); horse/pony; puppy | `Jingle5*.js` + `Jingle5Ride.js`; own builders `build_cast.py`, `build_horse.py`, `build_puppy.py` | PLAN-B + v5 PLAN (inferred for v5) |
| UD | Up and Down! (10) | ep 16, `ep16-up-and-down` | Direction only, not built | Mira (child); Mango (puppy) | none yet (planned for the old catalogue) | `animation-direction.md` (inferred, never built) |
| JN | Jolly Old Saint Nicholas (11) | ep 52 v7, `ep52-jolly-old-saint-nicholas` | Completed | narrator girl, Johnny, Susy, Nelly (children); Santa; puppy, kitten; reindeer | `Nick12*.js`; cast `episode-52-cast-v6` (26-bone drawn rigs) | PLAN-B (detailed) |
| DH | Deck the Halls (12) | ep 50 v12, `ep50-deck-the-halls` | Completed | Ivy (adult); Oskar 6, Ama 5, Lulu 3.5, Pip 2; Biscuit puppy, Mitten kitten | `Hall50v12.js`, `Hall50Nav12/Routes12`; cast `episode-50-cast-v4` (26 bones; pets 22) | PLAN-B (detailed) |
| TD | The Twelve Days (13) | ep 51 v2, `ep51-twelve-days` | Completed | 3 children (0.85-1.12 m); ~60 villagers (maids, ladies, lords, pipers, drummers); 8 cows, puppy; 7 bird groups; rolling rings | `TwelveCast2*.js` (own rig), `TwelveAnimals2.js`, `TwelveCrowd2*.js` | PLAN-B (detailed) |
| TK | We Three Kings (14) | ep 55 v8, `ep55-we-three-kings` | Completed | 3 kings, Mary, Joseph (robed adults); Tobi, Lila (children); baby; 3 camels, donkey, lamb | `Kings1*.js`, `Kings3Gait/Move.js`; cast v5 (26-bone drawn); `Kings2Beast.js` | PLAN-B (detailed) |
| JW | Joy to the World (15) | ep 56 v6, `ep56-joy-to-the-world` | Completed | Mary, Joseph; Mira, Kai, Anaya, Ren, Lumi, Pip (children); baby; deer; puppy | `Joy6*.js`, `Joy6Hands.js`; cast v6 (26 bones) | PLAN-B (detailed) |
| WW | We Wish You a Merry Christmas (16) | ep 57 v4, `ep57-we-wish-you-a-merry-christmas` | Completed | Grandma, Mr Pim (elderly), Santa; Hana 6, Jonah 8, Omar 4, Tilly 2; puppy, kitten, reindeer | `Xmas57*.js` (+Dance, Hands, Props); cast v4 (26 bones) | PLAN-B (detailed) |
| AM | Away in a Manger (17) | ep 58 (4K made, not approved) and **ep 61 redesign (building now)** | In progress | Mary, Joseph (rig v3, 77 bones); baby (code-built); lamb, cow; ep 61 adds Ama ~7, Pip ~5, Teo ~3 (v3, 71 bones), dog, kitten, 3 doves | ep 58: `Manger58*.js`, `Manger58Natural.js`; ep 61: `Manger61*.js` + `Manger61Lab.js` (Lab body) | ep 58 and ep 61 PLAN-B (detailed) |
| RR | Ringa Ringa Little Roses (18) | ep 60, `ep60-ringa-ringa-little-roses` | In progress (gate FAIL) | Nico, Pip, Teo, Ama (children); Granny Rose (elderly, seated), Bea (adult); pup, kitten; butterflies | `Rose60*.js` + `Rose60Lab.js` (Lab body, 16 r60 clips); cast 26 bones | PLAN-B (detailed) |
| HT | Human Motion Test (19) and the Motion Lab | ep 59, `human-motion-lab` (lab ep 33) | Internal | Mary, Joseph v3 | `HumanTest59.js`, `HumanLab.js` | README, VALIDATION |

Not counted as separate films: `ep02/03/04 *-hq` (earlier "studio quality" versions of Little by Little, Bells and Santa that the
register does not list as latest; their motions are a subset of LL, RB, WS); YouTube Shorts (re-renders of the films above, same
motions); `brand-*` and `welcome-poster` (no character motion); Tamil stories (still pictures).

---

## 2. Character types and the rigs that drive them

| Type | Who (films) | Rig today | Can the Human Motion Library drive it? |
|---|---|---|---|
| Adult human, robed | Mary, Joseph (AM, TK, JW), 3 kings (TK) | **rig v3** (77 bones: 26 core + fingers, twist, robe/veil/hair) for AM; 26-bone drawn rig in TK, JW | **Yes, directly** (the Lab cast). Robes limit sits/kneels (ep 58 lesson: robed adults stand, crouch <= 0.2, bow <= 0.3) |
| Adult human, everyday clothes | Santa (WS, UH, JB, JN, WW), Mommy (WS, RB, LL, CT, MH), Daddy/Toymaker (LL, RB), Ivy (DH), Bea (RR), Grandma, Mr Pim (WW), Mormor (UH), Granny Rose (RR) | 26-bone drawn rig (`build_cartoon.py`, same bone names and bind orientations as Mary/Joseph) for ep 45 onwards; My World (Meshy) rigs in LL, RB, CT, WS | **Yes** for every 26-bone drawn rig (proved in ep 60 with `Rose60Lab.js`). Older Meshy rigs: only after a proper retarget or a rebuild on the drawn rig (recommended for any rework) |
| Elderly | Mr Pim, Grandma (WW), Granny Rose (RR), Mormor (UH) | 26-bone drawn | Yes; `walk_elderly` exists. Round build (Santa, Grandma) needs wider arm clearance (`armClear`) |
| Child 4-8 y | most films | 26-bone drawn (ep 45+), v3 71-bone (ep 61) | **Yes with AGE `child`** (`HumanBody.js`: wider stance, stride x0.9, cadence x1.06, swing x1.1). Big heads and short arms: every reach and gesture target must be re-measured (arm length 0.23-0.40 m vs adult 0.50-0.57 m). No child mocap exists anywhere (CMU performers are all adults) |
| Toddler 2-3 y | Leo (CT, MH), Pip 2 (DH), Tilly (WW), Teo (RR, AM), smallest children (JB, TD) | same rigs | **Yes with AGE `toddler`** (stride x0.78, cadence x1.15, toe-out) plus `m61_toddler_walk` (CMU 133_21 "baby styled walk"). Toddler arms cannot reach above the head: gestures go out to the side |
| Baby, swaddled | Baby Jesus (AM, TK, JW) | code-built `Manger58Baby.js` (no limbs), carried as a prop | No (procedural: breathing, eyes, tiny hand). Only the carrier needs library motion |
| Baby, crawling age | Glow baby (LL, RB) | My World rig | Possible (raw CMU 111_03 crawling, 133_01 walk-crawl downloaded, not baked) |
| Dog / puppy | Biscuit, Mango, pup (12 films) | named quadruped rig (Hips, Spine, Chest, Neck, Head, front/rear legs, ears, tail), 21-22 bones | **No.** Needs its own gait set (section 4) |
| Kitten | Pepper, Mitten, kitten (9 films) | same quadruped family, 22 bones; older `Tree5Pet` uses `joint_xx` bones | No (own set; share the dog's skeleton logic) |
| Hoofed: lamb, cow, camel, donkey, reindeer, deer, pony | AM, TK, WS, UH, JN, WW, JW, JB, TD | distance-field meshes skinned to pose groups with leg IK (`Kings2Beast.js`, `Manger58Beast.js`), per-film deer files, `Jingle5Ride.js` horse | No (procedural with planted hooves works today; needs only a few rest/lie poses) |
| Birds | robin (BR), doves (AM 61, TD), partridge, hens, colly birds, geese, swans (TD), robins/ducks (RB) | code-built (`Oak6Robin.js`, `TwelveAnimals2.js`) | No (procedural flight/perch is fine) |
| Bunny | BR | Meshy card 127 | No (one film, completed) |
| Butterflies | RR | `Rose60Butterfly.js` | No |

**Rigs usable by the Human Motion System today:** every human built with a `build_cartoon.py` (episodes 45-61: 26 bones; ep 58
and ep 61 v3 rigs: 71-77 bones). The difference that matters: only rig v3 has finger chains (point, finger count, true grip).
The 26-bone drawn cast has `LeftHandIndex1`/`Thumb1` only, so hand poses need the v3 rig upgrade for that cast.

---

## 3. The motion matrix

Columns: **Films** (keys from section 1), **Types** (A adult, R robed adult, E elderly, C child, T toddler), **Weight** (M = main
action on a lyric word, B = background/habit; count = rough number of films), **Library today** (clip ids or "procedure"),
**Gap**, **Source** (CMU = free, downloaded or downloadable; MX = Mixamo, needs the user's Adobe login; ACCAD CC BY; 100S =
100STYLE CC BY; Q = Quaternius CC0; KEY = our own keyframing), **Retarget** (what each rig needs), **P** (P1 blocks several
films, P2 one film or a fix, P3 nice), **Lab test** (proposed acceptance video in `storage/media/motion-lab/`).

### 3a. Walking and travelling

| Motion | Films | Types | Weight | Library today | Gap | Source | Retarget | P | Lab test |
|---|---|---|---|---|---|---|---|---|---|
| Adult walk (normal, brisk, slow, careful) | all 19 | A R E | M, 19 | walk_brisk, walk_normal, walk_slow, walk_careful, walk_relaxed, walk_elderly, start/stop/turn clips | hands into robe/cloak in 03/04/05/11 (armClear only on 01/02); elbow forward bend small (user's question) | CMU (have); additive elbow layer KEY | v3: none; 26-bone: none; Meshy: full retarget | P1 fix | 23 Walk arms - elbow bend and clearance |
| Child walk (happy, shy, childish) | WS RB LL UH JB UD JN DH TD TK JW WW AM RR PP | C | M, 15 | walk_childish, walk_happy, walk_shy + AGE child | never reviewed on a child rig; big heads change balance; arm clearance on puffy coats | CMU (have); 100S styles optional | stride/cadence by AGE; arm swing re-check on short arms | P1 | 24 Child and toddler walk |
| Toddler walk / toddle / start-stop | CT MH DH WW RR AM JB TD | T | M, 8 | m61_toddler_walk, m61_toddler_walk_start_stop | untested by user | CMU 133_21 (have) | AGE toddler; wide stance | P1 | 24 |
| Hand-in-hand walk, height difference; chains | AM RR MH TD LL JB WS | A-C, C-T, C-C | M, 7 | walk_hand_hold (adult-adult) | held arm must rise (child) and drop (adult); shared grip point | CMU 22_08 (have) + arm IK KEY | per pair: shoulder height ratio | P1 | 27 Hand in hand - adult and child, two children |
| Tiptoe, creep, sneak | JN AM RR DH LL CT WS | A C T | M, 7 | walk_sneak, m61_tiptoe_walk, curious_lean_reach | untested on children | CMU (have) | AGE | P2 | 24 (add a tiptoe pass) |
| Run / jog, run in and skid to a stop | JB PP UD UH WS | C (A) | M, 5 | run_jog, run_fast, run_start, run_stop | child run never shown; skid stop missing | CMU (have); skid KEY | AGE child | P2 | 38 Child run and stop |
| Skip | TD PP MH UD | C | M, 4 | none (raw CMU 56_07 contains skips) | bake from 56_07 | CMU 56_07 (have) | AGE child | P2 | 33 Skip, march, side-step |
| March (in place and travelling) | DH TD | C A | M, 2 | none | no clip | CMU search "march" (not downloaded); MX "Marching" | none | P2 | 33 |
| Side-step / step-touch / heel-toe rock | RR JN WW DH TD MH UH | all | M, 7 | r60_sidestep_R/L | step-touch and heel-toe rock are hand-keyed per film | CMU 111_26 (have); step-touch KEY or MX "Step Touch" | none | P2 | 33 |
| Climb step stool / steps up and down | DH JN UH WS | C A | M, 4 | none | no climb clip | CMU playground/step trials (search; 14_31/14_32 are stool sits only); MX "Climbing Stairs", "Step Up" | step height to leg length | P1 | 32 Climbing - stool, step, sleigh, sofa |
| Climb onto sofa / bed (toddler, staged knee-up) | MH (ep 54), MH 31 | T | M, 1-2 | none | no clip | KEY (staged by footfalls) | toddler only | P2 | 32 |
| Board / step out of a sleigh, chimney top | JB UH JN WS | A C | M, 4 | none | no clip | MX "Climbing", KEY | sleigh step height | P2 | 32 |
| Crawl | LL (baby), none main | baby | B | none (raw 111_03, 133_01) | not baked | CMU (have) | baby proportions far off | P3 | - |

### 3b. Body postures

| Motion | Films | Types | Weight | Library today | Gap | Source | Retarget | P | Lab test |
|---|---|---|---|---|---|---|---|---|---|
| Sit on chair/bench/sofa and stand | JN LL MH RR(Bea, Granny) JB WW DH | A E C | M, 7 | sit_chair_down/idle, stand_up_chair(_b), sit_stool_* | children's seats (0.10-0.30 m) untested; robed adults cannot sit (AM) | CMU (have; 75_17/18/20 low-medium-high seats downloaded, not baked) | seat height to leg length | P2 | 39 Sit - child seats, low seats |
| Sit on the floor/grass and get up; plop | RR DH JB TK JW WW | C T A | M, 6 | r60_sit_ground_down, r60_sit_floor_wide, r60_get_up_floor(_full), r60_get_up_wide | ep 60 gate: 44 leg-overlap faults (thigh/thigh, foot/thigh, 2.5-4.5 cm) | CMU (have); spread-knee variant KEY | child thigh volume vs CMU adult | P1 | 30 Floor sit, plop, help up, ring dance |
| Help up (pull up by two hands) | RR JB | C A | M, 2 | r60_help_up_giver/receiver | pull-up clasp fault in ep 60 | CMU 22_01/22_02 (have) | height pair | P2 | 30 |
| Kneel / crouch / squat to child height | WS UH JN WW DH RB BR TK JW AM MH | A R C | M, 11 | kneel_down, kneel_inspect_ground, crouch_inspect_ground_b, m61_crouch_to_child, squat_pick_up, r60_squat_rise | robed and coated kneel clip (ep 57, 58 lessons); crouch with a baby in arms (AM 61) | CMU (have) | garment weights; crouch cap 0.2 for robes | P2 | 21 exists; 29 adds crouch with baby |
| Squat up/down on the beat (UP/DOWN games) | UH DH TD RR | C A | M, 4 | r60_squat_rise | ok | CMU (have) | AGE | P3 | 30 |
| Lie down, sleep, wake, sit up | MH JN CT LL | C T | M, 4 | stretch_yawn only | lying down and getting up missing (raw 140_08 get up from lying on back, not baked) | CMU 140_08 (have); MX "Lying Down", "Getting Up" | bed/sofa height | P2 | 35 Lie down, sleep, wake and stretch |
| Fall asleep seated (yawn, head drops), wake stretch | JN TK(Melchior) | C A | M, 2 | stretch_yawn | head-drop layer | KEY (procedural) | none | P3 | 35 |
| Tumble / topple / fall in snow and get up | JB RR | C A | M, 2 | r60 plop only | sleigh tip-over fall, rolling landing | MX "Falling", "Stumble"; KEY | AGE | P2 | 36 Jump, hop, leap, tumble |
| Hide / duck behind furniture, peek out | JN RR TK CT BR | C | M, 5 | crouch clips, peek_a_boo | duck-and-rise and lean-out-to-peek | KEY on crouch | none | P3 | 30 |

### 3c. Hands, arms and gestures

| Motion | Films | Types | Weight | Library today | Gap | Source | Retarget | P | Lab test |
|---|---|---|---|---|---|---|---|---|---|
| Wave (adult soft, child, toddler whole-arm, seated, from a sleigh) | all 19 | all | M, 19 | wave_hello, wave_big, wave_short | child/toddler/seated styles; waves above the shoulder stretch child tunics | CMU (have) + KEY styles | short arms: cap at shoulder + 0.15 m | P1 | 25 Gestures |
| Point (index finger) | RR WW JN DH TD JW TK UH BR LL WS CT UD | all | M, 13 | point_direction (whole arm, no finger) | **no finger pose**: ep 57 and ep 60 fell back to an open palm | KEY hand pose | needs finger bones (v3) | P1 | 26 Hand poses |
| Clap (standing, seated, big counted clap, partner clap) | RR WW JW TK MH TD DH JB UH LL PP UD | all | M, 12 | r60_clap_beat | seated clap; counted "one, two" clap held | CMU 18_15 (have) + KEY | palm gap per hand size | P2 | 25 |
| Hand on heart / "me" / "you" reach / open-palm welcome / beckon / shrug / shh / cupped ear / call / hands to cheeks / hush palm-down / palms-up prayer / arms-up cheer / rainbow arc / look up and reach | every film (the teaching gestures) | all | M, 19 | shrug, talk_explain, talk_story, curious_lean_reach; the rest is hand-keyed per film (Joy6 G1-G10, Xmas57 T4, Rose60 core) | no shared gesture layer on the Lab body: every film re-keys them | KEY (one shared additive layer), CMU talk clips as the base | arm length per character | P1 | 25 |
| Finger count 1-2-3, flower hands, nose boop, giggle hand over mouth | TK RR JN | C | M, 3 | none | finger poses | KEY | v3 fingers | P2 | 26 |
| Hug (adult-child kneeling, child-child, cheek-to-cheek, hug a toy) | UH LL MH JN TD DH | A C T | M, 6 | none (comfort_hands_on_shoulders, shelter_child are the nearest) | **no hug anywhere** | MX "Hugging" (2-3 clips, user download) or KEY | two-body contact solve per height pair | P1 | 31 Hug |
| Give / receive (hand-over) | WW AM JN DH TK JW BR UH LL | A C T | M, 9 | m61_give_object_L/R, m61_receive_object(_L) | adult-to-child and child-to-adult heights; overlap of both owners' hands | CMU 22_13, 23_13 (have) + IK | meeting height per pair | P1 | 28 Hand-over |
| Pick up / put down (one hand, two hands, from ground, from table) | nearly all | all | M, 15+ | squat_pick_up, squat_place_down, bend_pick_up, bend_waist_pick_up_box, lift_box_knees, lift_from_ground, place_down, lean_pick_up, m61_lean_pick_low, m61_place_on_shelf | user: "12 not holding it correctly" (draft 5 fixed with `hold:'sides'`, waiting for the user); small objects need finger grip | CMU (have) | grip needs fingers | P1 | 12 (re-review) |
| Carry while walking (basket, box, bowl, tray, gift, lantern raised, tree on shoulder) | LL DH WW TK JN AM RB BR | A R C | M, 8 | carry_box_walk, carry_basket_walk, carry_heavy_box, carry_suitcase_walk, carry_pick_up_walk | lantern held up while walking (TK), tree on shoulder (LL), child-size carries | CMU (have) + upper-body KEY | prop size to arm span | P2 | 13 exists; extend in 28 |
| Two-person carry (yule log, sled pull) | DH TD | C A | M, 2 | none | no clip | KEY | pair | P3 | - |
| Hold, lift, lay down, rock a baby; crouch with baby; pass the baby | AM(58, 61) TK JW LL | R A | M, 4 | hold_baby_idle | lift from crib and lay down are procedural (`Manger58Hands.js`); rock and crouch untested with the Lab body | CMU 79_89 (have) + KEY | baby = prop between hands | P1 | 29 Baby: lift, lay, rock, show |
| Pat / stroke (animal, head, back, bench, snow) | BR WS CT JB WW RR AM DH | all | B/M, 8 | none (procedure per film) | hand-to-surface layer with flat palm | KEY | fingers flat | P2 | 34 |
| Open/close door, lid, box, book, fridge; knock; pull a cord; switch | MH WW LL RB CT DH JN WS | all | M, 8 | none | no clip | CMU search "open door" (not downloaded); MX "Opening Door", "Knocking"; KEY hinge | handle height | P2 | 34 Doors, lids, knocking, hanging |
| Hang / place up high (bauble, bough, star on top, stocking) | DH LL JN UH | C A | M, 4 | m61_place_on_shelf, curious_lean_reach | tiptoe reach to a hook | CMU 13_10, 80_27 (have) | reach in arm lengths | P2 | 34 |
| Ring a handbell / shake wrist bells / shake a gift | RB WW JB CT LL | C A | M, 5 | none (Bells engines procedural) | forearm-and-wrist ring on the Lab body | KEY | wrist | P2 | 40 Bells and instruments |
| Instruments: drum, pipe, harp pluck, baton conducting | TD DH | A C | M, 2 | none | one film each | KEY | - | P3 | 40 |
| Kitchen: stir, pour, rolling pin, icing, sip from a cup, nibble | WW MH | C T A | M, 2 | none | one film each (done in ep 57 by hand) | KEY | - | P3 | - |
| Push / pull: pram, sled, rope, lead an animal on a rope | RB TD JB BR | A C | M, 4 | none | push-walk, pull-walk | CMU search "push"; MX "Pushing", "Pulling" | - | P3 | - |
| Ride (sleigh seat, toy train, swing, seesaw, merry-go-round, slide) | JB UH JN WS CT PP | C A | M, 6 | none (old catalogue rides) | seated sway on a moving seat | KEY | - | P3 | - |
| Kick ball, throw/catch, hold kite/balloons | PP UD JB | C | M, 3 | none | one-offs | CMU/MX | - | P3 | - |
| Mimes: reins, skating, milking, breaststroke, wings, airplane | JB JN TD | C | M, 3 | airplane_play | one-offs | KEY | - | P3 | - |

### 3d. Dance, play and emotion

| Motion | Films | Types | Weight | Library today | Gap | Source | Retarget | P | Lab test |
|---|---|---|---|---|---|---|---|---|---|
| Ring dance holding hands (circle, sway, side-step) | RR JW TD TK UH | C A | M, 5 | r60_sidestep, ring solver in `Rose60*.js` | needs to work for any group size and height mix | CMU 111_20 "ring around the rosie" (have, not baked), 111_26 | pair heights | P1 | 30 |
| Twirl / spin / slow 360 / step-turn | RR TD JN WW DH PP UD | C A E | M, 7 | r60_twirl_R/L, r60_twirl_wide_R/L, turn_in_place clips | ep 60 twirl leg overlaps | CMU 55_01 (have) + abducted variant | AGE | P1 | 30 |
| Jump, hop, bounce, leap (child; adult big leap; boarding hops) | RR MH TD JB UH DH TK JW UD PP | C A | M, 10 | r60_jump_land, r60_jump_big, r60_hop_happy, r60_jump_forward_small, happy_bounce, hopscotch | lords' 0.9 m leap, Santa's two-foot jump, landing on a step | CMU (have) | AGE | P2 | 36 |
| Sway / lullaby rock / knee bounce / belly pat and chuckle (habits on the beat) | almost all | all | B, 18 | idle_stand_a/b + per-film code | a shared beat layer on the Lab idle (never damped) | KEY | - | P2 | 25 |
| Dance styles (step-touch, shimmy, wiggle, stomp, march in place, tick-tock lean) | WW DH JN RR TD MH | all | M, 6 | r60_wiggle_bottom, r60_clap_beat | step-touch, shimmy, stomp | CMU 18_15 (have); MX dance clips | AGE | P2 | 33 |
| Emotions: happy, sad, scared, laugh, shiver/brrr, surprise | MH DH BR JN WW + all | all | M/B | happy_bounce, laugh, sad_slump, scared, sit_sad_face_in_hands | shiver missing; children's versions | CMU (have) + KEY shiver | AGE | P3 | 20 exists |
| Bow / curtsey | DH TK UD PP | A C | M, 4 | bow, curtsey | robed bow cap 0.3 rad | CMU (have) | - | P3 | 17 exists |
| Peekaboo | BR TK | C | M, 2 | peek_a_boo | - | CMU (have) | - | P3 | - |

### 3e. Animals (not served by the human library)

| Motion set | Animal | Films | Today | Gap | Source | P | Lab test |
|---|---|---|---|---|---|---|---|
| Walk (diagonal pair, planted paws), trot, run, sit, lie (legs folded), play-bow, sniff, tail wag, ear flick, front-paw hops, roll over | dog / puppy | AM61 RR WW JW JN DH TD JB UH PP UD (and RB pets) | procedural per film (`Xmas57.posePet`, copied into `Manger61Pets.js`) | one shared, reviewed gait set for the named quadruped rig; trot and run never reviewed | KEY (no free dog mocap with a commercial licence was found) | P1 | 36 Dog and kitten gaits |
| Sleep/curl, wake-stretch, walk, sit, head rub into a hand | kitten | AM61 RR WW JN DH UH RB LL CT | procedural; older `Tree5Pet` uses another skeleton | same rig family as the dog: share the code | KEY | P2 | 36 |
| Walk/follow, fold down to lie (front knees then hind), hop-bounce, nibble | lamb | AM TK | procedural (`Kings2Beast`, `Manger58Beast`); lie-down "if the rig allows" | the staged fold-down | KEY | P2 | 37 Lamb and cow rest |
| Head lift and low, chew, lower head into the manger, lie down | cow | AM TD | procedural | lie down | KEY | P3 | 37 |
| Planted walk, trot, flight with sleigh, hoof tap | reindeer, deer, pony, camels, donkey | WS UH JN WW JW JB TK | per-film procedural (`Santa2Deer`, `Toy5Deer`, `Hill45Deer`, `Joy1Deer`, `Jingle5Ride`, `Kings1Beast`) | works; no need now | KEY | P3 | - |
| Fly, land, perch, hop, peck, waddle, swim | robin, doves, partridge, hens, geese, swans, ducks | BR AM61 TD RB | procedural code | fine as is | KEY | P3 | - |

---

## 4. Bodies that differ from Mary and Joseph

- **Children (4-8 y) and toddlers (2-3 y): yes, the library can serve them**, by retarget plus the AGE presets already in
  `client/src/engine/human/HumanBody.js` (`child`, `toddler`), because every child built since ep 45 uses the same 26 bone names
  and bind orientations, and ep 60 already plays library clips on four children (`Rose60Lab.js`). What must be added or checked:
  1. **Proportions:** heads are 0.36-0.45 of height and arms 0.23-0.40 m. Every hand target (gesture, reach, hand-hold, hand-over)
     must be scaled by the character's own arm length, never copied from the adult clip. Big heads make "hands near the face"
     gestures collide early.
  2. **Clearance:** children's coats, tunics and pinafores need the same measured `armClear` cross-sections as Mary and Joseph
     (run `bodyw.mjs` per child); ep 60 faults are legs, not arms.
  3. **Character:** no child mocap exists with a usable licence. Childlike motion comes from adult clips with shorter stride,
     higher cadence, bigger arm swing, head bob (MOTION-SOURCES.md). Toddlers: `m61_toddler_walk` (CMU "baby styled walk").
  4. **Fingers:** the 26-bone drawn cast cannot point or count. Either rebuild those characters on rig v3 (fingers, as ep 61
     did for Ama, Pip, Teo) or accept open-palm fallbacks.
- **Babies:** the swaddled baby stays a code-built prop; library work is for the person holding it (test 29).
- **Dog and kitten:** must be authored. One quadruped rig family (named bones, 21-22 bones) is already shared by ep 45, 50, 57,
  60, 61 pets, so one reviewed gait set (walk, trot, sit, lie, play-bow, curl, stretch, tail) serves 12 films. Our own
  keyframing; build on `Xmas57.posePet`.
- **Lamb and cow:** procedural planted-hoof walks already work; author only the fold-down rest and the get-up.
- **Robin, doves and other birds:** procedural flap/glide/perch is enough; no library.
- **Older films (LL, RB, CT, WS, BR, PP, MH 31):** their people are My World (Meshy) rigs posed by `MoveMaker.js`. They are
  completed; for any rework, rebuild the cast on the drawn rig so the library applies, rather than retargeting every clip.

---

## 5. How often each family is needed (weight across the 18 rhymes)

| Family | Films needing it as a main action | Library coverage |
|---|---|---|
| Walk (adult) | 19 | good, but the arm fix is pending |
| Gestures on lyric words (wave, point, clap, heart, cheer...) | 19 | poor (per-film hand keys) |
| Child/toddler locomotion | 15 | clips exist, never reviewed on child rigs |
| Pick up / put down / carry | 15 | good clips; grip under review |
| Kneel / crouch | 11 | good |
| Jump / hop | 10 | partial (r60) |
| Hand-over | 9 | new, unreviewed |
| Dog gaits | 12 | none (procedural) |
| Doors, lids, knocking, pull cords | 8 | none |
| Hand-in-hand walking | 7 | adult only |
| Twirl / ring dance | 7 | r60, with faults |
| Sit and stand (child seats) | 7 | adult seats only |
| Hug | 6 | none |
| Floor sit / get up | 6 | r60, with faults |
| Climbing | 4-6 | none |
| Baby handling | 4 | hold only |
| Lie down / sleep / wake | 4 | stretch only |

---

## 6. Proposed Motion Lab build order: the next 15 tests

Numbering continues the Lab (tests 01-22 exist). Each test: both adults where it makes sense **and** two children of different
sizes (Ama 1.15 m and Teo 0.90 m, ep 61 v3 rigs, which have fingers), front and side views, 640x360, 12 fps strips watched, then
the user's review before any film uses it (MOTION-RULES rule 6). Hours are build hours for one session, not counting review rounds.

| # | Lab test (video name) | What it proves | Unblocks | Hours | Needs from the user |
|---|---|---|---|---|---|
| 23 | `23 Walk arms - elbow bend and clearance.mp4` | the user's two walk notes for EVERY walk: hands outside robe/cloak in all walk scenes (armClear by default), elbow bends forward on the front swing (additive, swing untouched, amplitude ratios reported) | all films | 3-4 | review |
| 24 | `24 Child and toddler walk.mp4` | walk, start/stop, turn, tiptoe on child and toddler rigs (AGE presets), arm swing not damped | 15 films (AM 61 first, RR) | 5-6 | review |
| 25 | `25 Gestures - wave, clap, heart, cheer.mp4` | one shared gesture layer on the Lab body (wave styles incl. seated, clap standing/seated, heart, me/you, beckon, shh, cupped ear, arms up, look up and reach), sized by arm length | every film | 7-9 | review |
| 26 | `26 Hand poses - point, count, flat, cup, grip.mp4` | finger poses on rig v3 (index point, 1-2-3 count, flat hush, cupped hands, fist grip on a handle) | RR WW JN DH TK JW AM | 5-7 | review; decide whether the 26-bone drawn cast gets finger bones |
| 27 | `27 Hand in hand - adult with child, two children.mp4` | height-mismatched hand-hold walk and chains (shared grip point, no arm stretch past 0.88 arm length) | AM RR MH TD LL JB | 5-6 | review |
| 28 | `28 Hand-over - give and receive at child height.mp4` | m61 give/receive between adult crouch and child, child and child, both owners' hands overlap 0.3 s, carry of a gift | WW AM JN DH TK JW | 3-4 | review |
| 29 | `29 Baby - lift, lay, rock, show to a child.mp4` | Mary lifts from the manger, lays down, rocks, crouches 0.15-0.20 with the baby; hands on the grip points every frame | AM 61 (now), TK, JW, LL | 4-6 | review |
| 30 | `30 Floor sit, help up, twirl, ring dance.mp4` | children sit on the grass and get up with no leg overlap (spread-knee variant), plop, two-hand help up, wide twirl, ring of four holding hands, side-step | RR (gate blocker), DH, JB, TK, JW, TD | 6-8 | review |
| 31 | `31 Hug - kneeling adult and child, two children, teddy.mp4` | a real hug with contact solved per height pair, cheek-to-cheek, hugging a toy | UH LL MH JN TD DH | 6-10 | **Mixamo downloads** (hug clips) or approval to key by hand |
| 32 | `32 Climbing - stool, step, sleigh, sofa.mp4` | up and down a 2-step stool, a 0.2-0.3 m step, into a sleigh seat, toddler onto a sofa (staged), feet planted on treads | DH JN UH JB MH WS PP | 8-10 | **Mixamo downloads** (stairs / step up / climb) |
| 33 | `33 Skip, march, step-touch, shimmy.mp4` | the dance and travelling styles children use on the beat | TD DH WW JN RR MH PP UD | 5-6 | optional Mixamo (march, skip) |
| 34 | `34 Doors, lids, knocking, hanging up high.mp4` | open/close a door and a lid, knock, pull a cord, hang a bauble on tiptoe, pat and stroke an animal (flat hand on the surface) | MH WW LL RB CT DH JN WS | 6-8 | optional Mixamo (door, knock) |
| 35 | `35 Lie down, sleep, wake and stretch.mp4` | lie on a bed or sofa, sleep breathing, wake, sit up, stretch; fall asleep seated with the head dropping | MH JN CT LL TK | 4-6 | **Mixamo downloads** (lying down, getting up) unless CMU 140_08 is enough |
| 36 | `36 Jump, hop, leap, tumble and get up.mp4` | child jumps and landings, a two-foot adult jump, a big leap, a soft tumble in snow and getting up | RR MH TD JB UH DH TK JW | 4-6 | optional Mixamo (fall) |
| 37 | `37 Dog and kitten - walk, trot, sit, lie, play, curl.mp4` | one shared quadruped gait set on the named pet rig (planted paws, no foot slide), plus the lamb's fold-down rest | 12 films | 7-9 | review |

Total about 85-110 hours. Tests 23-30 are all buildable from clips we already have (no user downloads). Later, lower priority:
child run and skid stop (38), child seats at 0.10-0.30 m (39), bells and instruments on the Lab body (40).

---

## 7. What the user does

1. **Review each Lab test** before it goes into a film (rule 6). Short notes are enough, as with tests 01-22.
2. **Mixamo (Adobe login), default character, no studio asset uploaded** (steps in `docs/animation/MOTION-SOURCES.md`
   section 6). Search terms to download, "with skin: no", 30 fps, keep root motion, saved in `tools/motion/raw/mixamo/`:
   hugging (2-3 variants incl. a kneeling hug if offered), climbing stairs, step up / climbing up, getting into a seat,
   lying down, getting up from lying, falling / stumble, knocking, opening a door, marching, skipping. About 12-15 clips.
   The exact clip names on Mixamo were not checked in this survey (the site needs a login).
3. **Decide** whether the 26-bone drawn cast (ep 45-60 characters) should get rig v3 fingers so they can point and count, or
   whether open-palm fallbacks are accepted for them.
4. Optional: allow the public downloads of ACCAD (CC BY 3.0) and 100STYLE (CC BY 4.0) for more walk styles (credit lines in the
   video descriptions), and Quaternius (CC0) for game-style idles.

---

## 8. What is uncertain (honest notes)

- **Inferred, not read from shot data:** Little Bunny Little Robin, Where Is Santa?, Ring Your Little Bells, Little by Little,
  Christmas Tree (from plan prose and word counts), Up on the Housetop and Jingle Bells (from the v1-era performance plans; the
  delivered v5 versions changed details), Up and Down! (direction text only, never built), Playground Party and My Little Home
  ep 31 (move-id counts in the direction scripts). The newer films (ep 50-61) have detailed, word-timed performance plans.
- The studio database was not queried; film counts per motion are from plan text and may be off by one or two.
- "Exists in the library" means a clip is baked; most clips have only been watched on Mary and Joseph, and the ep 60/61 clips
  (r60_, m61_) have not had a user review yet.
- Rig facts (bone counts, builders) come from the `.info.json` files beside each cast glb; the older My World (Meshy) rigs were
  not opened.
- No free, commercially usable dog or child motion capture was found in the earlier source research; animal gaits are planned
  as our own keyframing.
- Hour estimates assume the Lab pipeline as it is today (retarget, bake, foot lock, `armClear`, `hold:'sides'`) and one session
  working alone; review rounds are extra.

## Motion Lab backlog from ep 69 (user, 22 Dec 2026): record only, do not build yet
EP69-L15. Reusable actions the ep 69 film had to fake or build per episode: eating and biting; drinking; tooth-brushing; hand-washing; picking up and placing; carrying a basket; sharing a toy; watering plants; sitting and reclining; sleeping; hugging; natural stretching (up high, touch toes); ball rolling and bouncing; age-appropriate toddler dance. Start any of them only when the user asks (MOTION-WORKFLOW.md).
