<!-- Ep 65 O Holy Night pass B performance; director pass, model: claude-opus-5-5 -->
# Ep 65 "O Holy Night": Pass B (performance) plan

I read the handoff and BRIEF, the lyrics, the line and word times and the loudness analysis, then the motion workflow, catalogue and system docs, the capabilities guide, the learnings and the face engine headers (`Xmas57Face.js`, `Twinkle64V2Face.js`).

I designed the performance only. Pass A owns the concept, set, props and cast names and wins any conflict. Characters are named by role; map them to Pass A's names.

Nothing was rendered, listened to or opened in the studio. No files were edited and no credits were spent.

## 1. Completed work
- Considered five performance directions and chose one.
- Wrote an emotion map for each section.
- Wrote the singer map and checked it against the measured timings.
- Wrote a character sheet for each role: build, face, habits and emotional arc.
- Defined an expression vocabulary with exact shape weights, and a matching body-emotion vocabulary.
- Wrote an expression and body track for each character, line by line, keyed to the word times.
- Gave each chorus, and each repeat inside it, its own purpose.
- Set numeric gates, a rig requirements table, the Movement table and a repeat-mistakes table.

## 2. Recommendations and results

### 2.1 Directions considered (scores 1-5)
| Direction | Story | Learning | Emotion | Beauty | Feasibility | Asset cost | Total |
|---|---|---|---|---|---|---|---|
| A. Still devotional tableau: the singer sings, the others only react with faces | 2 | 2 | 3 | 4 | 5 | 5 | 21 |
| B. Copycat ensemble: an adult shows each action, the children copy it, the toddler always one beat late | 3 | 5 | 4 | 4 | 4 | 5 | 25 |
| C. Three children's kindness journey: small tiff, share, help, free the lamb, ring dance; the baby answers each chorus | 5 | 5 | 5 | 4 | 3 | 4 | 26 |
| D. Angel choir sings the choruses | 3 | 3 | 4 | 5 | 3 | 3 | 21: rejected, breaks STORY-03 (one woman's voice) |
| E. (own) Gift relay: each chorus passes something hand to hand | 4 | 4 | 4 | 4 | 2 | 4 | 22 |

**Chosen: C, plus B's late-toddler gag, plus E's idea used only as the three chorus purposes** (reverence, then gifts, then joined hands).

- **The challenge to C:** it needs many child-to-child contacts (hand-holds, a hug, lifting the ribbon off the lamb). Every one of them has a fallback that uses an existing catalogue id (Movement table).
- **The tiff could read as negative.** It is capped at 2 s with no brow-down, is forgotten by 41.4 s and is paid off at 215.7 s.
- **It is clearly not a Silent Night lullaby.** The baby wakes at 1:33 and interacts: he looks at the guests, smiles at the gifts, reaches for the teddy and waves at the end. The energy climbs to a jumping ring dance.

### 2.2 Emotion map (loudness from analysis.txt; 0-1 scales)
| Section | Time | Loudness (rms) | Dominant emotion | Face intensity | Body energy | Purpose |
|---|---|---|---|---|---|---|
| Intro | 0-12.0 | .07-.10 | hushed wonder, cosy anticipation | .4 | .2 | whole cast on screen by 3 s; first star |
| V1a (L0-L1) | 12.0-28.2 | .07-.12 | wonder, then tender | .55 | .3 | stars; the birth |
| V1b (L2-L3) | 31.3-47.1 | .09-.12 | mild longing (2 s pout), then surprise, then warm self-worth | .6 | .35 | tiff forgotten when the light appears; hand on heart |
| V1c (L4-L5) | 47.1-64.9 | .08-.13 | thrill and hope, then anticipation | .7 | .55 | first joy; pointing "yonder" (plant the kings) |
| CH1 | 64.9-110.4 | .13-.15 | reverence and awe; listening delight; togetherness; settling | .75 | .4 (low but alive) | kneel; listen; the three "O night divine" passes |
| V2a (L12-L14) | 112.5-138.5 | .10-.12 | serene belonging; starry wonder | .6 | .4 | led by the light; standing at the cradle |
| V2b (L15-L17) | 138.5-163.5 | .11-.15 | surprise visit; toddler shy, then brave; friendship | .8 | .55 | the kings arrive; high-five on "friend" |
| CH2 | 163.5-207.2 | .15-.18 | care, help, homage, giving; the baby's reward | .85 | .5 | help; gifts from the kings, then from the children |
| V3a (L24-L27) | 211.1-244.3 | .065-.115 | intimate love; peace; kind rescue; everyone equal | .65 | .35, one lift at 231 | love one another; free the lamb |
| V3b (L28-L29) | 245.6-262.4 | .08-.17 | gratitude, rising praise | .75 | .6 | stand up; hands on hearts |
| CH3 | 263.0-295.4 | .12-.18 | glory, jubilant joy, unity | 1.0 | .9 | arms up, jumps, ring dance, unified final gesture |
| Outro | 295.4-310 | .04 to silence | tender farewell, peace | .6 | .1 | toddler waves, baby waves back; held picture from 298 |

### 2.3 Singer map (STORY-03, FACE-02)
- **All 34 lines (L0-L33) are one woman, solo: the SINGER.** Everyone else listens on every line. Nobody hums and nobody else's mouth moves.
- **Recommendation: the singer should not be Mary.** Make her a young shepherd mother who leads the children. She can face the lens on her lines while Mary's eyes stay on the baby.
  - If Pass A makes Mary the singer, merge the two tracks: Mary's listener beats (stroking, presenting) happen while she sings.
- **Before building, measure the voice.** Run the demucs voice check (`singers.py`, as in Bunny and Robin V2) to confirm one female voice on all lines.
  - If a backing choir shows up (for example in CH3), only the singer's mouth still moves unless the user says otherwise.
- **The singer is in the picture whenever she sings.** No cutaways without her are planned. Each named object shares the frame with her.
- **Her face on sung words:**
  - head yaw from the lens ≤115°, and ≤45° on held notes;
  - on a named-object word she looks at the object (gaze ≤10°) and her face stays readable;
  - head down ≤20° (her mouth must read on "bend").
- **Listeners:** jaw ≤5% and mouth-open ≤0.05 on 100% of sung frames. The two exceptions are declared yawns inside vocal gaps: the baby at 95.52-96.68 and the toddler at 226.6-228.2.
- **Angels**, if Pass A includes them, are silent light figures: closed smiles, slow open arms, no mouth motion.
- **Times to re-check:** L32/L33 (277.1-295.4) are merged by the transcriber. Before keying, re-locate the repeat (about 284.5 s) from the loudness, as in the ep 44 line-shift lesson. Key CH3 actions to the windows below, not to the exact transcribed words.

### 2.4 Character sheets
Costumes are Pass A's.

**Every face follows CAST-08 and ep 57 v3:**
- round, open eyes with a big iris (1.08-1.12 of the white);
- no lashes, teeth, moles or lid lines; no brow-down;
- happy eyes are the lower lid rising in an arc;
- faces differ only by iris colour, brows, head shape and hair.

Start from the ep 56 v6 cast and set with the ep 57 v3 drawn face, and take hands from ep 56 v6 `v2lib.py` with `Joy6Hands.js`. Strength numbers (mouth/brow/blush/lag) work as in `Xmas57Face` WHO.

| Role | Age, height, head ratio | Silhouette and face | Personality and habits (signature moves) | Emotional arc | Strengths: brow / blush / reaction lag |
|---|---|---|---|---|---|
| SINGER (woman) | ~28, 1.62 m, .26 | soft oval face, hazel iris, gentle arched brows, covered braid | warm storyteller. Habits: hand on heart on tender words, open palm toward what she names, slow head tilt at the end of each phrase. Eyes always open while singing | calm narrator, then invites (CH1), welcomes guests (V2), teaches love (V3), radiant (CH3) | 1.0 / 0.8 / 0 (she leads) |
| MARY | ~20, 1.55 m, .26 | round face, brown iris, light brows | tender, proud young mother. Hands only: strokes and tucks the blanket, nods to welcome | tender, then proud presenter (CH2), then joyful (CH3) | 0.9 / 1.0 / 0.2 |
| JOSEPH | ~30, 1.76 m, .25 | broad shoulders, short soft beard of fused locks (mouth corners visible), grey-blue iris | quiet guardian: walks, stops, looks, nods, kneels first (role model). No arm flourishes (MOVE-05) | guardian, then host, then gentle swaying joy | 1.1 / 0.6 / 0.3 |
| BABY | newborn, ep 61 baby61 | ep 61 detailed baby in the hay-bale crib | asleep until 92.9, then awake and reactive | asleep, wakes on "born", smiles at guests, bliss smile at 205, waves goodbye at 296 | n/a |
| SIS (girl) | ~5, 1.10 m, .31 | tallest child, two short braids, green iris, freckles light and warm | responsible little carer. Habits: hand on heart, holds the toddler's hand, hands to cheeks when moved | tiff with BRO, peacemaker, helper, the one who frees the lamb, ring leader | 1.0 / 1.0 / 0.15 |
| BRO (boy) | ~4, 1.02 m, .32 | round head, curly hair, amber iris, rounder build | curious and bouncy. Habits: points, rises on tiptoe, cups an ear | grabs at the lamb, then shares, carer, then the joyful jumper | 1.25 / 0.8 / 0.10 |
| TOT (toddler) | ~2, 0.90 m, .35 | biggest eyes, wisp of hair, blue iris, sturdy short neck, carries a teddy | shy copycat, always one beat late (copy lag 0.35-0.8 s). Habits: hugs the teddy, peeks around SIS, claps late | shy, then brave (high-five), then generous (gives his teddy), sleepy, then jubilant, waves goodbye | 1.1 / 1.3 / 0.35 |
| KING-OLD | ~65, 1.70 m, .27, round | smooth young skin, white soft beard locks, rosy apple cheeks, crown set high so the brows show | jolly. Habits: closed-mouth belly-laugh body, tips his crown | tired traveller, melted by the tiny king, kneels, sits on the floor with the children | 1.3 / 1.3 / 0.25 |
| KING-TALL | ~45, 1.82 m, .25, slim | dark short beard, deep brown iris, calm brows lifted +0.3 at baseline (never stern) | dignified and kind. Habit: slow full bow | awe, humble, dignified joy | 1.0 / 0.8 / 0.35 |
| KING-YOUNG | ~25, 1.74 m, .26 | clean-shaven, curly hair, hazel iris | playful. Habits: crouches to a child's height, small waves | wonder, toddler's friend (high-five), claps | 1.2 / 1.0 / 0.15 |
| LAMB | ep 63 lamb (`Sheep63Animal`) | big eyes, floppy ears, pom-pom tail | curious follower; its ears show its mood | follows, tangled in the gift ribbon, freed, joyful hops, rests by the toddler | n/a |
| PET-2 (optional, Pass A) | dog or donkey | — | calm: ear flicks, nods | present from the intro; out of frame at the climax (SCENE-05) | n/a |

Group size: at most 7 people plus the baby and 2 pets in one shot, so every face stays readable (CAM-03).

### 2.5 Expression vocabulary
Weights are shape keys; L/R are applied to both sides unless stated.

**Listeners: the mouth stays closed in every preset.** There is no grin or laugh opening and no open "oh".

**Singer:** the same presets act as an underlay beneath the visemes, with eyeSquint capped at 0.25.

| Id | Name | Face weights | Body layer (adults: head tilt and nods only, no chest pitch) |
|---|---|---|---|
| N | warm neutral | smile .30, cheekSquint .15, browOuterUp .10 | breathing, desynchronised idle |
| S | soft smile | smile .60, eyeSquint .25, cheekSquint .35, browOuterUp .15 | loose shoulders |
| G | glad (closed) | smile .75, eyeSquint .35, cheekSquint .50, browOuterUp .25 | children bounce their knees 1-2 cm on the pulse |
| J | joy peak (closed) | smile .84 (soft cap), eyeSquint .40, cheekSquint .60, browOuterUp .35, cheekBlush .3 | arms up or out, jumps, twirls |
| W | wonder | eyeWide .25, browOuterUp .50, browInnerUp .35, mouthPucker .20 (lips closed), smile .20 | head toward the target, chest lift 3° (children), weight onto the toes |
| R | reverence / awe | browInnerUp .35, browOuterUp .30, eyeWide .15, smile .35, cheekBlush .2; blink interval x1.3 | head tilt 4°, hands together low, sway amplitude x0.5 |
| T | tender | eyeSquint .30, browInnerUp .25, smile .55, cheekBlush .5 | head tilt 8-10° toward the target, lean 3-5° (children and singer only) |
| P | proud-shy | smile .70, browOuterUp .30, eyeSquint .20, cheekBlush .6, eyeLookDown .20 | chin down 6°, shoulders up 1 cm, small side sway |
| C | curious | smile L .60 / R .45, browOuterUp L .45 / R .20, browInnerUp .10 | lean 4° forward, head tilt 10°, step closer |
| Y | shy | mouthPress .30, smile .40, cheekBlush .8, eyeLookDown .35, browInnerUp .20 | chin down 8°, half a step behind an ally, teddy hugged close |
| U | pout (≤2.5 s, children only) | mouthPress .35, mouthPucker .20, cheekPuff .30 (NEW), browInnerUp .40, smile 0 | shoulders up 1.5 cm, chin down 6°, head turned away 20°. Never crossed arms (ep 56 v6) |
| K | kind concern (≤3 s, then resolves) | browInnerUp .45, smile .25, mouthPress .15 | lean toward, reaching hand |
| H | happy surprise | browOuterUp .60, eyeWide .30, smile .45 | quick 1 cm shoulder rise (0.2 s) then down; children rise onto the toes |
| Z | sleepy (toddler only) | smile .35, browInnerUp .10; eyes ≥75% open except blinks; blinks 350-500 ms | slow 5° head nod, leans on a partner |
| B | bliss arc (≤1.5 s, at most once per 20 s per character) | eyes = one soft upward arc (the blink scales the squint down, never stacks), smile .80, cheekSquint .7 | shoulder scrunch |

Rule from ep 39 v7: when the gaze is more than 10° up, eyeSquint ≤0.1. Squinting while looking up reads as smug.

### 2.6 Lyric-timed performance track (key words with their measured start times)
Lags are applied by the engine per character.

| Time | Lyric (key word at) | SINGER | SIS | BRO | TOT | MARY / JOSEPH / BABY | LAMB / KINGS |
|---|---|---|---|---|---|---|---|
| 0-3 | intro | S .5, with the children | S .5, looks at the sky | C .8; tiptoe point at the first star at 2.0 | Y .5, teddy hugged | Mary T .6 at the sleeping baby; Joseph N, nod | lamb follows BRO; ear flick |
| 6.0 | star twinkle | — | W .5 | H .6 | W .4 at 6.4 (late) | baby asleep (breath 30-60/min, a twitch every 6-15 s) | — |
| 9.5-12 | — | breath in (shoulders and chest up 0.4 s before 12.0), turns to the lens | — | — | peeks at the sky at 4.0 and 9.8 | — | — |
| 12.0-20.28 | L0 "stars" 15.9, "shining" 17.86 | R .6 at "O"; open palm up toward the star at 15.9, eyes ≤10° on it; S .7 held | R .6, then W .5 at 15.95; palms side by side, low | W .7, then H .6 at 17.9; small bounce | W .5 at 16.3; closed pucker | Mary looks up at the star at 16.0, back to the baby at 19; Joseph looks up, R .4, nods at 19 | lamb looks up at 16.2; kings (if shown, far away) walk with C .5 |
| 20.28-28.18 | L1 "night" 21.98, "dear" 24.06 | gaze to the cradle direction at 22.0; T .7 and hand on heart 24.1-27.5; head tilt 8° | T .5, follows the singer's gaze | C .6, leans 4° toward the stable | rocks his teddy like a baby 24.5-28 (T .6) | Mary T .8, strokes the blanket 24.1-27.5; Joseph T .5, nods at 27; baby: lip twitch at 25, hand flex at 27 | — |
| 28.2-31.3 | gap | breath | — | — | — | — | lamb wanders between SIS and BRO |
| 31.34-39.98 | L2 "world" 33.9, "sin" 35.68, "pining" 37.56 | K .35 (wistful, smile kept ≥.3); low open palm at 33.9; R .5 looking up at the star at 37.6 | reaches to cuddle the lamb 31.6, touches it 33.9; U .6 from 35.7 to 37.7; K .4 sideways glance | same, mirrored (other side of the lamb) | K .5, squeezes teddy, looks to the singer at 37.8 | Mary rocks the crib, T .5; Joseph R .3 | lamb steps away at 34.8; ears back and soft, head tilt (mildly confused) |
| 39.98-47.06 | L3 "appeared" 41.44, "soul" 43.7, "worth" 45.84 | W .6, then T .7 with hand on heart 43.7-46.8, then S .7 | H .6 at 41.6, turns head, then trunk, then feet; P .6 with hand on heart 43.8 | H .7; copies the hand on heart at 44.2 (P .7); first smile at SIS, G .5 at 45.9 | H .6; puts his hand on his tummy (cute mistake), then teddy to chest; P .8, blush 1.3 | Mary H .5, then T .8; Joseph H .4, then S .6; baby stirs at 42.0, sleep smile at 45.9 | lamb head up at 41.6, tail wags 42-44 |
| 47.06-57.0 | L4 "thrill" 49.5, "hope" 51.66, "rejoices" 55.3 | breath on the held "A"; palms open and lift waist to chest over 1 s at 51.7; T .5 at 53.6; G .7 at 55.3 | hands to cheeks 49.7-51.5 (H .6); G .6, holds BRO's hand at 55.4, one swing | shoulder scrunch and bounce at 49.5 (G .7); hand-hold with SIS | bounce at 50.2; 2 claps on the pulse at 56.0 and 57.0 | Mary G .5, glance to Joseph; Joseph S .6, nods | lamb hops at 55.5; KING-YOUNG points ahead at 51.7 |
| 57.0-64.88 | L5 "yonder" 57.66, "glorious" 62.38, "morn" 63.32 | W .5 at 58.8; S .6; chest lift; R .7 on "morn"; shifts weight to kneel | W .5, follows BRO's arm | points "yonder" at the distant light (plants the kings), C .8, on tiptoe | looks at BRO's finger first (C .6), then at the target at 59.0 (W .6) | Joseph stands straighter, R .5 | lamb trots 2 steps toward the point |
| 64.88-72.48 | CH1 L6 "Fall" 64.88, "knees" 69.42 | R .7, palm toward the baby; kneels 67.0-69.4; palms together 69.6-72.4, facing the lens | kneels 65.8-67.9; palms together at 68.2; R .7 | watches SIS at 66.0; kneels 66.5-68.6; R .6; playful side glance at TOT at 71.0 (C .4) | looks around 66-68 (C .7), hugs teddy and bows his head at 68.9 (P .6, blush 1.2) | Joseph kneels first, 65.2-67.4; Mary bows her head 10° at 69.5, hands on the crib rim | lamb lies down at 69.6 (copies the children); kings stop |
| | hold 69.4-72.5 | everyone kneels and is still (breath and blinks keep running) | | | | | |
| 72.48-79.7 | L7 "hear" 74.4, "angel" 76.46, "voices" 77.2 | W .6, gaze up; open palm up and out toward the sky 77.2-79.5 | W .6, then S .7 at 76.5 | cups his RIGHT hand to his right ear at 74.5 (C .8), head tilts toward the sound | cups both ears with both hands 75.4-77.5 (W .6); giggle body (shoulders) G .7 at 77.5 | Mary looks up, S .6; Joseph R .5, nods at 78.5; baby eyelid flutter at 77, smile twitch at 78 | lamb's ears swivel up toward the sound at 74.6 |
| 79.7-87.2 | L8 "night" 81.14, "divine" 84.68. **Pass 1: the sky** | R .7, star above the lens line; G .5 at 84.7 | R .7, gaze ≤10° on the star; slow awe blink at 83 | R .7 | sways side to side at 82.0, W .5, then S .6 | Mary and Joseph look up, R .6 | — |
| 87.2-95.52 | L9 "Christ" 91.76, "born" 92.94 | looks at the baby on "Christ" (T .8), back to the lens by 95.0 | T .8, head tilt 10° toward the baby | H .6; hands to cheeks 93.3-95.0 | leans to look on tiptoe at 93.4 (C .7) | **baby wakes at 92.9** (slow 0.8 s eye-open), looks at Mary; Mary T 1.0, strokes the blanket; Joseph T .7, hand on Mary's shoulder 93.5-101 | — |
| 95.52-96.68 | gap | — | — | — | — | baby yawns (gap only) | — |
| 96.68-102.08 | L10 "divine" 98.26 (peak 100). **Pass 2: together** | G .7; palms open at the chest; head up 5° | takes BRO's hand at 97.0; kneeling sway on the 2.0 s pulse; G .7 | takes TOT's hand at 97.6; G .7 | G .7; lamb nuzzles his back at 99, giggle body G .8 | Mary and Joseph look at each other, S .8; baby looks around, blinks, hand peeks out at 100 | lamb lifts its head and nuzzles TOT |
| 104.26-110.44 | L11 "divine" 108.34. **Pass 3: settle** | T .8 at the baby, slow nod to close the phrase | releases hands at 104.5; T .7 | S .6 | rests his head on SIS's shoulder at 105.5 (T .7) | baby looks at Mary, smile twitch at 108 | — |
| 110.5-113.5 | gap, rise | rises | rises at 110.8 | rises at 111.1 | (standing) | Joseph rises at 110.5 | — |
| 112.46-120.86 | L12 "light" 114.64 | S .6, walking toward the lens with TOT's hand (if Pass A moves the group); glance up at 114.6 | walks beside BRO, 0.85-0.95 m apart; glance up | same | hand in hand with the singer | Mary S .6 | lamb walks behind |
| 120.86-128.44 | L13 "glowing hearts" 121.52, "cradle" 124.36, "we stand" 126.3 | T .7, then T .8 toward the baby | hand on heart (P .7); then palms side by side | hand on heart (P .7); then on tiptoe peeking (C .6) | pats his tummy (callback), P .8; hand on the crib rim at 126.5 | baby awake, small smile .3 at 126.5; Mary P .7, welcoming nod at 125; Joseph nods at 126 | — |
| 129.7-138.54 | L14 "star" 134.68, "gleaming" 136.18 | W .6 at the star, then S .7 | W .6, eyes sparkle | W .7, tiptoe bounce | **his first point** at the star (copied from BRO): W .7, then G .6 | Mary W .5 | KING-YOUNG points at the star; KING-OLD G .6; KING-TALL R .6; kings walk in |
| 138.54-145.58 | L15 "came" 139.24, "wise men" 140.24, "land" 143.98 | H .5, then G .6 | turns at 140.5 (W .6); takes TOT's hand | turns at 140.3 (H .7); hands to cheeks 141-142.5 | turns at 140.9 (Y .7); hides half behind SIS, peeks out at 143.5 and 145.0 (Y and C alternate). **Face visible ≥80% of the line** | Mary H .5, then P .6; Joseph steps 2 paces to welcome, open palm at 143.5, nod; baby looks at the kings | kings stop ≥1.2 m from the children; KING-OLD tips his crown at 142.3 (G .8); KING-YOUNG small wave at 143.98; lamb sniffs KING-YOUNG's robe at 144 |
| 147.28-155.36 | L16 "King" 147.98, "Kings" 150.04, "manger" 153.86 | T .6, then T .8; open palm toward the crib at 153.9 | C .6, then T .6 | tiptoe peering, C .8 | braver peek at 151 (C .6) | baby looks at KING-YOUNG at 154, smile .4 at 154.8; Mary P .8 | KING-OLD leans to look into the crib (W .8, then T .9 at 150); KING-TALL bows at 152.4; KING-YOUNG puts his gift down at 153.9 and crouches by the crib (G .7) |
| 155.36-163.46 | L17 "trials" 157.8, "born" 159.6, "friend" 161.8 | S .6, K .3, then G .7 on "friend"; hand on heart | nods encouragement at 158.0, hand on TOT's back (T .7); P .8 at 162.2 | 2 claps at 162.5 and 163.5 (G .8) | Y .8 at 155.5; looks to SIS; walks 2 steps at 159.6; **high-five at 162.0 on "friend"**; B .8 at 162.2, then G .8 | baby watches, smile .4; Mary G .6; Joseph nods, S .7 | KING-YOUNG crouched with an open palm, patient (C .6), then closed-mouth chuckle G .9; KING-OLD belly-laugh body at 162.4; lamb hops at 162.6 |
| 163.46-170.78 | CH2 L18 "knows" 164.72, "need" 167.88 | T .9, hand on heart; S .7 held on "need" | watches BRO proudly (P .6), hand on heart | sits by the lamb and strokes it 165-170.5 (T .8): **the grabber becomes the carer** | G .6 beside KING-YOUNG | Mary tucks the blanket 164.7-167.4 (T .9) | lamb half-closes its eyes and leans into BRO |
| 171.46-177.72 | L19 "weakness" 173.78, "stranger" 175.52 | T .7, K .4 (smile ≥.3), G .6 toward the helpers | helps BRO up at 173.8-175.5 (K .4, then G .8) | is helped up; G .8 smile at SIS (the bond is complete) | on tiptoe, can't see over the crib rim (C .7): plants his gift | Mary T .8; baby watches the children | — |
| 177.7-180.6 | gap | — | — | — | — | — | kings step forward with their gifts |
| 180.66-185.2 | L20 "Behold" 180.66, "King" 183.46 | open palm toward the baby; G .7 to the lens | W .7 | W .7 | W .7 | **Mary presents: leans aside and opens her palm** (lifting the baby is optional NEW); P .8; **the baby looks into the lens 184-185.5**, smile .5; Joseph R .7 | kings R .8 |
| 187.58-192.84 | L21 "bend" 191.48 | R .8, bows 10° (face readable) | palms together, R .7 | C .6, then R .6 | on tiptoe, C .7 | Mary R .7 | kings kneel in turn at 187.6, 188.2 and 188.8 and lay their gifts by the crib; KING-OLD T .9 |
| 192.8-196.4 | **decision beat (3.6 s hold)** | — | takes the paper star from her sash at 193.5 | — | looks at his teddy, then at the baby; C .7, then P .7 with a resolved nod at 195.5 | — | — |
| 196.46-201.0 | L22 "Behold" 196.46, "King" 199.26. **Pass 2: the children give** | G .7, then G .8 at TOT; hand on heart | sets the star on the crib rim at 196.5; hands to cheeks at 200.6 (T .9) | walks the lamb to the crib side; the lamb lies there (his gift is the lamb's visit) | walks 2 steps; **puts his teddy beside the baby at 199.3** (P 1.0, blush 1.3); looks back at SIS at 200.5 | baby reaches toward the teddy at 200 (smile .6); Mary T .9 | KING-OLD T 1.0 with a small belly-laugh body; KING-YOUNG G .8 |
| 201.48-207.16 | L23 "Him" 204.24 | R .7, then T .9 | bows her head (R .7) | bows his head | bows, then peeks up | **baby's reward at 205.0: bliss arc, smile .8, both hands wiggle**; everyone looks up (G .8 / G .9) | kings bow while kneeling |
| 207.5-211 | settle | sits on a bale | sits on the floor | sits on the floor | sits beside the singer | — | lamb plays with the gift ribbon and the loop catches round its neck (shown; TOT giggles G .6 at 207.5) |
| 211.12-219.22 | V3 L24 "taught" 213.14, "love" 215.72 | looks at each child in turn: SIS at 213.2, BRO at 214.5, TOT at 215.5; each answers with S .7 | G .8 when BRO makes room; both stroke the lamb 216.8-219 | makes room for SIS at 216.0 (**the V1 tiff resolved**) | leans on the singer's side (S .7) | Joseph lays his hand over Mary's at 216.5 (T .8) | kings share a smile and nod at 217 |
| 219.8-226.56 | L25 "love" 221.0, "peace" 224.98 | T .7; G .6 at 221; T .9 on "peace"; slow blink at 226.0 | **hug with BRO** 221.0-223.0 (B .7, then S .8) | hug | Z .4 at 224 | baby: drowsy blinks at 225 (awake) | lamb lies down |
| 226.6-228.2 | gap | — | — | — | yawn (gap only), Z .5 | — | — |
| 228.22-237.08 | L26 "break" 230.9, "brother" 234.88 | S .5; on "break" her palms open outward ("release"); T .9 on "brother" | K .5; squats and **lifts the ribbon loop off the lamb at 230.9**; G .8; lays the ribbon on the crib rim 232.3-233.6 | G .9 at 231.3; holds hands at 234.9 | notices and points at the lamb at 228.6 (K .6); 2 claps at 231.8 and 232.8 | Mary G .7; baby smile .5 at 231.5 | lamb hops free at 231.3 and nuzzles SIS at 233; KING-YOUNG claps softly at 231.5 |
| | 234.9-237 | | the three children sit holding hands (T .8 / S .8) | | | | |
| 237.08-244.26 | L27 "name" 238.8, "cease" 242.64 | T .7, then S .7; sigh (chest lowers 1 cm over 1.2 s) | S .6, then S .7 | S .6, then S .7 | Z .3 at 240, leaning on the lamb | Mary and Joseph S .7 | **kings sit at the children's eye height**: KING-OLD sits on the floor (elderly sit); KING-YOUNG walks 2 steps and sits |
| 245.56-254.1 | L28 "joy" 248.7, "grateful" 250.6, "raise" 252.5 | S .7, then G .7 | seated sway on the pulse; G .7; thanks glance to BRO at 250.7; rises at 252.5 | thanks glance to TOT; rises | thanks glance to KING-YOUNG; rises at 252.6 | Joseph G .6; adults rise 253-255.5 | glances pass down the chain, 0.4 s apart |
| 254.1-262.4 | L29 "within us" 255.66, "praise" 258.58, "holy name" 259.58 | P .6, hand on heart; G .8; R .8 (breath in) | **hands on hearts (the V1 motif closes)**; open arms at 258.6 (G .8); looks up at 259.6 (R .8) | same | same (P .8); W .7 at 259.6 | Mary G .8 | — |
| 262.96-269.72 | CH3 L30 "Christ" 262.96, "is" 264.16, "Lord" 266.62 | R .8; palms rise to shoulder height (J .6, then J .7) | arms rise out and up over 1.5 s (J .9) | arms up; jumps at 267.4 | arms up; jumps at 267.0 and 268.6 | **baby smile .8, arms wiggle 266-269**; Mary J .8; Joseph G .8 | lamb hops at 267.2 and 268.8; kings raise open palms to the chest (J .8) |
| 269.7-272.6 | gap | — | joins hands with the others | joins | joins | — | — |
| 272.58-276.3 | L31 "praise" 272.58, "forever" 273.9 | J .7, sways, open palms | **ring dance** (J .9) | ring | ring | adults sway and clap at the chest on the 1.0 s pulse | — |
| 277.12-~284.5 | L32 pass 1: "glory" 282.38 (held) | J .8 | releases hands 0.6 s before; twirls left at 282.4 (J 1.0) | twirls right (J 1.0) | slow spin and bounce (J 1.0) | Mary J .8 | KING-OLD belly-laugh body (J 1.0); KING-YOUNG claps; KING-TALL sways (R .8) |
| ~284.5-295.36 | L33 pass 2: "evermore" ~285.8, "proclaim" ~290.1 | J .7; **unified open palms toward the baby and star** at ~290.1 (R .8, then T .8) | walks 1-3 steps into the final tableau (front row by height, TOT in the centre); same unified gesture | same | same | everyone faces the lens (CAM-03) | — |
| 295.4-297.5 | last sound | T .8 | T .8 | G .8 | **waves goodbye to the baby** (T 1.0, then B .8) | **baby waves back at 296.0**, smile .8 | — |
| 298-310 | silent | held tableau: S .7-.8 for all, breathing, blinks, small idle drift. No new actions after 300 | | | | | |

**Keys for the face engine** (`t PRESET intensity`; cross-fade 0.5-1.2 s with drift added after the smile cap, as in `Twinkle64V2Face` exprAt and `Xmas57Face` MOOD):

- **SINGER:** `0 S .5;9.5 S .6;12 R .6;15.9 W .6;17.9 S .7;20.3 S .6;24.06 T .7;28.2 S .5;31.34 K .35;37.56 R .5;41.44 W .6;43.7 T .7;45.84 S .7;47.06 R .5;49.5 H .5;51.66 S .7;53.6 T .5;55.3 G .7;57.66 W .5;61.42 S .6;63.32 R .7;69.42 R .8;72.48 W .5;77.2 S .7;79.7 R .7;84.68 G .5;87.2 S .6;91.76 T .8;95.52 S .6;96.68 G .6;100 G .7;104.26 T .6;108.34 T .8;110.44 S .6;114.64 W .4;116.4 S .6;121.52 T .7;124.36 T .8;126.3 P .6;129.7 S .6;134.68 W .6;136.18 S .7;140.24 H .5;143.98 G .6;147.28 T .6;150 T .8;155.36 S .6;157.8 K .3;159.6 S .7;161.8 G .7;163.46 T .9;167.88 S .7;171.46 T .7;173.78 K .4;175.52 G .6;180.66 W .6;183.46 G .7;187.58 R .7;191.48 R .8;196.46 G .7;199.26 G .8;201.48 R .7;204.24 T .9;205.5 G .7;211.12 T .7;213.14 S .7;215.72 G .6;219.8 T .7;221 G .6;224.98 T .9;228.22 S .5;230.9 G .6;234.88 T .9;237.08 T .7;242.64 S .7;248.7 G .7;254.1 G .7;255.66 P .6;258.58 G .8;259.58 R .8;262.96 R .8;264.16 J .6;266.62 J .7;277.12 J .7;282.38 J .8;285.8 J .7;290.1 R .8;292.5 T .8;298 S .7`
- **SIS:** `0 S .5;6 W .5;12.2 R .6;15.95 W .5;20.5 S .5;22.2 T .5;28.5 S .5;31.6 C .6;35.7 U .6;37.7 K .4;41.6 H .6;43.8 P .6;45.9 S .6;49.7 H .6;51.5 G .6;57.9 W .5;62 S .6;65.8 R .7;74.8 W .6;76.5 S .7;81.2 R .7;85 S .6;91.9 T .8;97 G .7;104.5 S .6;105.5 T .7;110.8 S .5;114.7 W .4;116 S .6;121.6 P .7;124.4 T .8;126.5 S .6;134.8 W .6;136 S .7;140.5 W .6;142 S .6;147.5 C .6;151 T .6;158 T .7;162.2 P .8;165 P .6;169 S .6;173.8 K .4;174.5 S .7;175.6 G .8;181 W .7;184 G .6;187.7 R .7;193 C .5;196.6 P .6;200.6 T .9;201.6 R .7;205.5 G .8;208 S .6;213.2 S .7;216 G .8;221 B .7;222.4 S .8;225 T .6;228.9 K .5;231.3 G .8;234.9 T .8;238.8 S .6;242.6 S .7;248.7 G .7;250.7 G .8;255.7 P .7;258.6 G .8;259.6 R .8;263 R .7;266.6 J .9;282.4 J 1;286 G .9;290.1 J .9;293 T .8;296 S .8`
- **BRO:** `0 C .8;2 H .6;12 S .5;15.95 W .7;17.9 H .6;20.5 C .6;31.6 C .6;35.7 U .6;37.7 K .4;41.5 H .7;44.2 P .7;45.9 G .5;49.5 G .7;57.7 C .8;60 W .6;66 C .5;66.5 R .6;71 C .4;74.5 C .8;76.5 G .7;81.2 R .7;84 S .6;93 H .6;95 G .7;104.5 S .6;111 S .5;114.7 W .5;116 S .6;122 P .7;124.4 T .7;126.5 C .6;134.8 W .7;136 G .6;140.3 H .7;142.5 G .7;147.5 C .8;151 G .6;155.5 C .6;162.4 G .8;165 T .8;170 S .7;173.8 K .3;174.5 S .7;175.6 G .8;181 W .7;184 G .6;187.7 C .6;189 R .6;196.6 P .6;201.6 R .6;205.5 G .8;208 C .6;214.5 S .7;216 G .7;221 B .7;222.4 S .8;228.9 K .5;231.3 G .9;234.9 S .8;242.6 S .7;248.7 G .8;255.7 P .7;258.6 G .9;259.6 R .7;266.6 J 1;286 G .9;290.1 J .9;293 T .7;296 G .8`
- **TOT:** `0 Y .5;4 C .5;6.4 W .4;12 Y .5;16.3 W .5;20.6 S .5;24.5 T .6;28.5 S .5;31.8 C .5;36 K .5;37.8 C .4;41.8 H .6;45 P .6;46 P .8;50.2 G .6;52 S .6;55.8 G .7;58 C .6;59 W .6;62 S .6;66 C .7;68.9 P .6;72.6 S .6;75.4 W .6;77.5 G .7;82 W .5;85 S .6;93.4 C .7;95.5 G .6;97.6 G .7;99.3 G .8;101 S .7;105.5 T .7;110 S .6;114.8 W .5;116 S .6;121.8 P .8;124.6 T .7;126.5 S .6;134.9 W .7;136.5 G .6;140.9 Y .7;143.5 C .5;144.3 Y .6;145 C .5;151 C .6;155.5 Y .8;158.2 Y .6;159.6 C .7;162 G .9;162.2 B .8;163 G .8;173.8 C .7;181 W .7;184 G .6;188 C .7;195.5 P .7;199.3 P 1;200.5 G .8;201.7 R .6;205.5 G .9;207.5 G .6;215.5 S .7;224 Z .4;226.6 Z .5;228.6 K .6;231.3 G .9;234.9 S .8;240 Z .3;242.6 S .7;248.7 G .7;255.7 P .8;258.6 G .9;259.6 W .7;266.6 J 1;286 G .9;290.1 J .9;295.4 T 1;296.2 B .8;297.2 G .9;299 S .8`
- **MARY:** `0 T .6;16 W .4;19 T .6;24.06 T .8;31.6 T .5;41.6 H .5;43.8 T .8;55.4 G .5;61.5 S .6;64.9 R .6;76.5 S .6;81.2 R .6;93 T 1;97.5 S .8;101 T .7;108 T .8;112.5 S .6;125 P .7;134.8 W .5;136 S .6;140.3 H .5;141.5 P .6;147.5 S .6;154 P .8;158 T .6;162.3 G .6;164.7 T .9;170 S .7;175.6 T .8;181 P .8;184 G .7;188 R .7;193 T .7;199.5 T .9;201.6 R .6;205.5 G .8;208 S .7;216.5 T .8;222 S .7;225 T .7;231.3 G .7;235 T .8;238.8 S .7;248.7 G .7;254.7 S .7;258.6 G .8;263 R .7;266.6 J .8;290.1 T .9;299 S .8`
- **JOSEPH:** `0 N .5;8 S .5;16 R .4;19 S .5;24.5 T .5;28.5 N .5;31.6 R .3;41.6 H .4;43 S .6;55.6 S .6;62.4 R .5;65.2 R .6;76.7 R .5;81.2 R .6;93.2 T .7;97.5 S .8;101 S .6;108 T .6;112.5 S .6;126 P .5;134.8 R .5;136.5 S .6;140.5 H .4;141.5 S .7;150 T .6;155.5 S .6;162.3 S .7;164.7 T .7;170 S .6;175.6 S .7;181 R .7;184 G .6;188 R .7;193 S .6;200 T .8;201.6 R .6;205.5 G .7;208 S .6;216.5 T .8;222 S .7;226 T .6;231.3 G .6;235 S .7;242.6 S .7;250.7 G .6;254.7 S .7;258.6 G .7;263 R .7;266.6 G .8;282.4 G .9;290.1 R .7;293 T .8;299 S .7`
- **KING-OLD** (from 129.7): `129.7 S .6;134.7 G .6;138.6 S .6;140.3 G .7;142.3 G .8;147.98 W .8;150 T .9;155.5 S .6;162.4 G 1;165 S .7;170 S .6;175.6 S .7;181 R .8;188 T .9;193 S .6;199.3 T 1;201.6 R .7;205.5 G .9;208 S .7;217 G .6;222 S .7;226 T .7;231.3 G .8;238.8 S .7;250.7 G .7;254.7 S .7;258.6 G .8;263 R .7;266.6 J .8;272.6 J .9;282.4 J 1;290.1 R .7;293 T .8;299 S .7`
- **KING-TALL:** the KING-OLD keys +0.4 s, intensities x0.85, and R in place of G at 140.3, 162.4, 205.5 and 282.4.
- **KING-YOUNG:** the KING-OLD keys -0.1 s, intensities x1.1, with C .6 for 155.5-159.6 and G .9 at 161.8.
- **BABY** (states, not presets):
  - asleep 0-92.9: breath 30-60/min, a twitch every 6-15 s, sleep smile at 45.9, eyelid flutter at 77;
  - awake from 92.9 (eye-open over 0.8 s), yawn 95.5-96.6;
  - looks at: Mary 93.5, around 100, the children 126.5, KING-YOUNG 154, the lens 184-185.5;
  - smiles: .3 at 126.5, .4 at 154.8 and 162.5, .5 at 183.5, .6 with a reach at 200, bliss .8 at 205.0, .5 at 231.5, .8 with arm wiggles 266-269;
  - drowsy blinks at 225; hand wave with smile .8 at 296.

### 2.7 The three choruses (STORY-01)
- **CH1, "first reverence" (kneel and listen).** The three "O night divine" passes each do something new:
  - pass 1 (79.7 s): the sky;
  - pass 2 (96.7 s): hands joined, at the loudness peak;
  - pass 3 (104.3 s): settle and look at the baby.
  - The reward is the baby waking on "born" (92.9 s).
- **CH2, "care and giving."** It opens with care and help: BRO strokes the lamb, SIS helps BRO up.
  - "Behold / bend" pass 1: the kings present and kneel.
  - Pass 2: the children give what they love (the paper star, the lamb's visit, the toddler's teddy), then everyone bows.
  - The reward is the baby's bliss smile at 205.0 s.
- **CH3, "glory together."** Arms rise and the children jump; then the ring dance. Babies' favourite motion, per the ep 60 lesson.
  - "Glory" pass 1: twirls.
  - Pass 2: everyone in one tableau making the same open-palm gesture. It is the first time the whole cast acts as one.
  - The reward is the goodbye wave and the baby's wave back.

### 2.8 Teaching actions and numeric gates
| # | Gate | Threshold | Check |
|---|---|---|---|
| G1 | Singer lip-sync | per-line correlation ≥0.5 (target median ≥0.75); lag 45 ms early to 125 ms late; mouth ≥85% of sung amplitude; jaw open on ≤10% of m/b/p frames; jawOpen ≤0.34 | `tools/checks/check-lipsync.js` on the mesh that has the viseme keys; `faces.mjs` lip-sync; the v1-validation adapter needs `meta.singers` |
| G2 | Listener mouths | jaw ≤5% and mouth-open ≤0.05 on 100% of sung frames; declared yawns only (95.52-96.68 baby, 226.6-228.2 toddler) | `faces.mjs` mouthing |
| G3 | Friendly eyes | singer eye opening ≥85% on sung words; eyeWide ≤0.45; eyeSquint ≤0.45; browDown = 0; blink plus squint never stacked; bliss arcs ≤1.5 s; squint ≤0.1 when the gaze is more than 10° up | weight dump per frame |
| G4 | Blinks | 160-240 ms (toddler sleepy blinks 350-500 ms); intervals 2.8-6 s for children, 2-6 s for adults; never 2 within 2 s; the awake baby blinks | `faces.mjs` |
| G5 | No frozen face | no on-screen face with all weights changing by less than 0.02 for more than 15 s; a new key every 5-15 s | `faces.mjs` frozen-face |
| G6 | Gaze on the named object | every on-screen character within 10° of the target on: star 15.9 and 134.68; night 14.02, 81.14, 88.82, 96.82, 104.34 and 107.68; Christ 91.76; cradle 124.36; manger 153.86; King 183.46 and 199.26. Eye-to-target correlation ≥0.3, hit rate ≥80%; eye-look weight ≤1.3 (ellipse); head ≤300 deg/s. Children's head limits: yaw ≤68°, down ≤32°, up ≤26°, tilt ≤12° (22° when leaning on a shoulder); so the star sits ≤34° above children's eye height | `gaze.mjs` |
| G7 | Faces read | on every beat in 2.6 the featured face (crown to chin) is ≥10% of frame height at the ≥2.8 m camera distance; yaw to the lens ≤60° (singer per 2.3); no head more than 10% hidden; every character in the scene has a face in frame; TOT's face visible ≥80% of 138.5-145.6 | `projects/ep33-where-is-santa/v6/check-vis.js` on every group shot |
| G8 | Kneel | knee joint ≤3 cm above its support (children both knees, adults one); descent ≥0.8 s with hip drop and knee flexion correlated ≥0.7; held ≥3.0 s (69.4-72.5); starts staggered 0.3-0.7 s; knee through a robe or coat ≤1.5 cm, otherwise use the fallback | `scene-check.mjs`, joint depth |
| G9 | Hands and contacts | palm on the surface: gap ≤1.5 cm, never more than 1.5 cm inside (heart, held hands, high-five at 162.0 ±0.1 s, shoulder, crib rim, lamb wool about 1 cm); ribbon and gift grip ≤0.4 cm; hand-over or reach ≤0.98 arm length; palms-together hands side by side and never crossing, 8-14 cm in front of the sternum and ≥6 cm below the chin; hands-to-cheeks fingertips ≥2 cm below the lower lid; ear cup 2-4 cm behind the ear, the same-side hand; pointing fingertip ≥15 cm from any face; claps meet ≥15 cm from the face; hand inside clothes ≤2 cm | `anatomy.js`, `check-hand-body.js`, `check-hand-head.js`, the ep 56 v6 `check-hands.mjs` approach |
| G10 | Walking | `walk_happy` cruise clip only; ≤0.6 m/s (toddler about 0.32 m/s at rate 1); play rate 0.9-1.1; heading ≤95 deg/s; planted-foot drift ≤1 cm per stance; flat planted yaw ≤10°; free walkers 0.85-0.95 m apart, a child ≥0.9 m from an adult unless holding hands; held hands released 0.6 s before any turn over 30° and at stops | `motion.mjs`, `v1-validation.mjs` |
| G11 | Action density | every on-screen character starts ≥1 new body action per 20 s stretch; no gesture repeats in 2 consecutive stretches; every shot title matches a timeline event | ep 61 window tool approach |
| G12 | Beat sync | claps within ±2 frames of the pulse grid (pulse 1.0 / 2.0 s from analysis.json); each action peaks within ±0.25 s of its word (anticipation 0.2-0.5 s earlier) | event dump against words.json |
| G13 | Baby | awake breathing 30-50/min, blinks when awake, a movement every 6-15 s; head supported ≤8 cm if lifted | baby measure, as in ep 61 |
| G14 | Lamb | head ≤250 deg/s; paws grounded ±1 cm on the real support; irregular ear and tail schedules; breathing 16-34/min | `animals.mjs` |
| G15 | Smile safety | summed smile soft cap .84 with drift added after the cap; mouth corners ≤0.15 of the head half-height | weights plus a geometry probe |
| G16 | Face layers | eyelid and mouth layer copies have receiveShadow false; faces get no room shadow (noShade) | property dump (FACE-03) |

### 2.9 Rig requirements
| Who | Needs | Exists? | How | Check (numeric; the face sheet goes to the user, no AI judging) |
|---|---|---|---|---|
| All people | eyeBlink, eyeSquint (lower-lid arc), eyeWide, browInnerUp, browOuterUp L/R separately, mouthSmile L/R, mouthPress, cheekSquint, cheekBlush, eyeLook U/D/L/R | ep 57 v3 cast (`face57.py`, `Xmas57Face` keys); cheekBlush only as a NEW_KEYS fallback | verify on the chosen cast GLB; build missing keys in the cast builder; cheekBlush as a morph or a material overlay with opacity 0-0.6 | key presence on the mesh with the visemes; at eyeSquint 1 the round top is kept; at eyeWide .45 the iris stays inside the white; at smile 1 the corners are ≤0.15 head half-height |
| SIS, BRO (TOT optional) | cheekPuff (pout) | NEW | cheeks out 3-4 mm, lips pressed, capped at .3 (ep 56 v4: pouches) | lip gap 0; no pouch beside the mouth |
| All listeners | mouthPucker, a closed small "o" | NEW if missing | lips forward, gap ≤1 mm, jaw 0 | lip gap measured |
| All | eyeSparkle (optional) | NEW, easy | iris highlight scale 1 to 1.3, eye emissive .32 to .45 (ep 45 v3) | highlight stays inside the iris |
| All | eyes lead, head follows | ep 61 gaze module (`Manger61Gaze`, `Twinkle64` gaze) | copy into a new file (never edit the originals) | `gaze.mjs`: correlation ≥0.3, hit rate ≥80%, iris overshoot ≤1 mm at weight 1.3 |
| SINGER | visemes sil/PP/FF/TH/DD/kk/CH/SS/nn/RR/aa/E/I/O/U plus jawOpen, mouth layers that move with the skin, no visible teeth (CAST-08) | partial: drawn-face cast mouth layers. Never a `jaw: true` toon id | voice envelope blended about half into viseme_aa (ep 44 method); visemes x0.6 if MPFB | G1 |
| All people | clavicles (shoulder scrunch ±1.5 cm), spine chain (lean and bow), neck/head (tilt) | yes (Mixamo naming) | body-emotion layer | no neck skin tear at ±1.5 cm |
| All people | five-finger hand poses: relaxed (bind curl, no added grip), prayer (curl .1), cup (.35), point (index 0, others .85, thumb .6), open palm (.1), clap (flat), ribbon grip (.55), stroke (.15 flat), hand-hold (.5 wrap), high-five (.05) | the ep 56 v6 cast has finger bones. **The motion package has mitten hands only (MOTION-SYSTEM.md)** | NEW finger-pose presets as a package skill in a new version; palm direction with `palmLevel` (no twist bones) | `anatomy.js`, hand-body and hand-head checks; G9 |
| BABY | open, half and closed eyes; eye-look; smile; yawn "o"; suck; brow twitch; head roll; one visible hand with curl; NEW hand wave (wrist yaw ±20° at 2 Hz, 3 cycles) | ep 61 baby61.glb (eye-look not verified) | add eye-look keys if missing | G13; eyes on their target |
| LAMB | head look (rate-limited), ear bones (flick, swivel toward a sound), tail wag, blink with eyelid shells on a bone (partial close .4 while stroked), lie down, hop, nuzzle (head lowered to a child's chest) | ep 63 `Sheep63Animal`, lamb.glb | NEW easy: ears toward a sound | G14 |
| KINGS | beard locks that leave mouth corners and cheeks visible, crown set high so the brows show, inner brows +.3 at baseline | builder work (Pass A assets) | soft_beard / soft_brows method from ep 44 v5 | weights dump; the face sheet goes to the user (CAST-03) |

### 2.10 Movement table
- Ids come from MOTION-CATALOGUE.md; "clip:" means a captured clip from the library list.
- Every package action except walking lives in **v2 (candidate)**, so the build sets `motionVersion: 'v2'` and says so in the delivery note.
- Animals use the ep 63 `Sheep63Animal` code, which is not part of the human package.

| Time | Character | Age profile | Action | Catalogue id or NEW | Emotion | Props and contacts |
|---|---|---|---|---|---|---|
| 0-12, desynchronised throughout | all people | all | breathing idles with different clips, rates and start offsets per person | emotion-calmness-child / -adult; clip:idle_stand_a/b | N/S | — |
| 0-3, 57.66, 134.68 | BRO (×2), TOT | child, toddler | point at the star / "yonder" with the same-side hand | clip:point_direction | C/W | — |
| 24.5-28 | TOT | toddler | rocks his teddy like a baby | NEW easy (from toy-toddler) | T | teddy held in both arms ≤1.5 cm |
| 24.1-27.5, 93-95, 164.7-167.4 | MARY | adult | strokes or tucks the swaddle (hands only) | NEW easy (from pet-adult; ep 61 stroke-path method) | T | palm on the swaddle ≤1.5 cm, approach over an arc |
| 31.6-35 | SIS, BRO | child | both reach to cuddle the lamb | pet-child (reach part), clip:curious_lean_reach | C | palms on the wool about 1 cm |
| 35.7-37.7 | SIS, BRO | child | pout and turn away | emotion-sadness-child at 0.35 weight + face U | U | none; no crossed arms |
| 41.5-42.3 | all | all | turn to the light: head, then trunk, then feet | look layer + walk-arc turn ≤60 deg/s (no spot-turn clip under 45°) | H | — |
| 43.7-47, 121.5-123.3, 255.7-258.5 | SIS, BRO, TOT, SINGER | — | hand on heart (left hand) | NEW easy | P/T | palm ≤1.5 cm on the chest |
| 49.5 | BRO | child | shoulder scrunch and bounce | emotion-excitement-child; clip:happy_bounce | G | — |
| 49.7, 93.3, 141, 200.6 | SIS, BRO | child | both hands to the cheeks | NEW easy | H/T | palms ≤1.5 cm; fingertips ≥2 cm below the lids; medium shots only (ep 63 v5) |
| 50.2, 55.8-57, 81-86, 231.8 | TOT | toddler | bounce, claps on the pulse, sway | dance-toddler | G/W | palms meet ±1 cm |
| 51.7, 77.2, 143.5, 153.9, 180.66, 230.9, 264-266, 290.1 | SINGER, JOSEPH, MARY | adult | open palm toward the named object / palms opening (hands only, elbows bent, below the shoulder) | NEW easy (arm IK over the idle) | S/R | gesture hand on the side of the target |
| 55.4-57, 97-102, 234.9-237, 270-272.4 | SIS, BRO, TOT | child, toddler | hand-holds standing, kneeling or seated | NEW medium. Fallback: side by side swaying without contact | G/T | palm gap ≤1.5 cm |
| 55.5, 162.6, 231.3, 267.2, 268.8 | LAMB | animal | hop | Sheep63Animal hop events | joy | — |
| 64.9-69.4 / 110.5 | SINGER, JOSEPH | adult | kneel on one knee, hold, rise | kneel-adult | R | knee on the support |
| 65.8-68.6 / 110.8-111.1 | SIS, BRO | child | kneel on both knees, hold, rise | **NEW hard** (no child kneel capture). Fallback shot: sit-floor-child with palms together, framed front-low from the waist up | R | knees ≤3 cm above the floor |
| 68.2-72.4, 187.6-191 | SIS, BRO, SINGER | — | palms together (prayer hands) | NEW easy | R | palms side by side, 0-1 cm apart |
| 66-69.4, 201.5-204.2 | TOT; SIS, BRO | toddler, child | head bow (TOT hugs his teddy while bowing) | NEW easy (neck and upper-spine layer over emotion-calmness-child) | P/R | — |
| 69.6, 219.8, 238 | LAMB | animal | lies down | Sheep63Animal lying posture | calm | on its real support |
| 74.5-77 | BRO (one hand), TOT (both hands) | child, toddler | cups an ear | NEW easy | C/W | palm 2-4 cm behind the ear |
| 93.4-95, 173.8-177 | TOT | toddler | leans to look / on tiptoe | NEW easy (spine 8° + heel lift over the idle) | C | — |
| 93.5-101 | JOSEPH | adult | hand on Mary's shoulder | NEW easy (hands-only touch) | T | ≤1.5 cm |
| 105.5-110 | TOT | toddler | head leans on SIS's shoulder | NEW easy | T | head to shoulder ≤2 cm, not inside |
| 112.5-121.5 | SINGER + TOT | adult + toddler | hand-in-hand walk | hand-walk-toddler | S | ≤1.5 cm; spacing from shoulders and reach |
| 112.5-121.5, 285.8-290 | SIS, BRO, TOT | child, toddler | walk (`walk_happy` cruise) | walk-child, walk-toddler | S/G | 0.85-0.95 m apart |
| 126.3-128.4 | TOT | toddler | touches the crib rim | clip:s63_tap_reach | C | ≤1.5 cm |
| 139.2-147, 177.7-180.6 | KINGS | adult | walk in carrying gifts | walk-adult + box-adult | H/R | grip points on the gift |
| 141-145 | TOT | toddler | peeks out from half behind SIS | NEW easy (side-lean peek) | Y/C | face visible ≥80% |
| 142.3 | KING-OLD | adult | tips his crown | clip:f62_hat_tip | G | hand on the crown ≤1.5 cm |
| 143.98, 295.4-297.5 | KING-YOUNG; TOT | adult; toddler | small wave | clip:wave_short | G/T | — |
| 147.5-150 | KING-OLD | adult | leans to look into the crib | clip:curious_lean_reach | W/T | no hand in the crib |
| 150.5-153 | KING-TALL | adult | bow (whole clip, played faster if needed, never cut) | clip:bow | R | — |
| 153.9-161 | KING-YOUNG | adult | puts the gift down, crouches to the toddler, offers a palm | box-adult (put down) + clip:m61_crouch_greet + open-palm NEW easy | C | the gift rests on its support |
| 159.6-161.5, 197-199 | TOT | toddler | walks 2 steps | walk-toddler (about 0.32 m/s) | Y/P | — |
| 161.8-162.3 | TOT + KING-YOUNG | toddler + adult | high-five on "friend" | **NEW medium** (retarget clip:high_five). Fallback: clip:s63_tap_reach, the toddler pats the palm | G/B | palms ≤1.5 cm at 162.0 |
| 162.4, 199.5, 282.4 | KING-OLD | adult | belly-laugh body, mouth closed | clip:f62_belly_laugh | G/J | — |
| 162.5-163.5 | BRO | child | two claps | clip:r60_clap_beat | G | ±2 frames of the pulse |
| 165-170.5, 216.8-219 | BRO; SIS + BRO | child | sits and strokes the lamb (two children with uncrossed hands) | sit-floor-child + pet-child | T/G | palm on the wool about 1 cm |
| 173.8-175.5 | SIS gives, BRO receives | child | help up | clip:r60_help_up_giver / clip:r60_help_up_receiver | K/G | grip ≤1.5 cm |
| 180.66-185 | MARY | adult | presents the baby by leaning aside with an open palm | NEW easy (primary). NEW hard (optional): lift the baby from the crib; fallback = the easy version | P | baby head supported ≤8 cm if lifted |
| 187.6-191 | KINGS | adult | kneel and lay the gifts down | kneel-adult + clip:place_down. Fallback (robe through the knee): clip:bow, gifts placed on a bale | R | gifts rest on their support |
| 193.5 | SIS | child | takes the paper star from her sash | NEW easy | C/P | prop source shown |
| 196.5-199 | SIS | child | sets the star on the crib rim | clip:m61_place_on_shelf | P | rests on the rim |
| 196.5-200 | BRO + LAMB | child + animal | walks the lamb to the crib side; the lamb lies down | walk-child + Sheep63 walk/lie | P | lamb ≥0.3 m from his legs |
| 197-201 | TOT | toddler | puts his teddy beside the baby | teddy-toddler (the put-down part) | P | teddy rests on the hay before release |
| 205-206, 266-269, 296 | BABY | baby rig | bliss smile, hand wiggle, wave | NEW easy (baby rig layer, ep 61 baby) | B/J | — |
| 207.5-211 | children; SINGER, JOSEPH; KING-OLD | child; adult; elderly | sit down | sit-floor-child; sit-stool-adult; sit-floor-elderly | S | seat height from measured knee height (ep 63 v5) |
| 207.5-210.5 | LAMB | animal | plays with the ribbon; the loop catches | Sheep63 nuzzle + ribbon prop | playful | ribbon source = King Old's gift |
| 213-216, 250.6-252.4 | SINGER; all | — | gaze tour; thanks glances passed along | look layer with eyes leading (no body) | S/G | staggered 0.4 s |
| 216.5-219 | JOSEPH | adult | hand over Mary's hand, seated | NEW easy | T | ≤1.5 cm, no crossing |
| 221-223 | SIS + BRO | child | hug | **NEW medium.** Fallback: shoulder lean with held hands | B/S | arm-to-back ≤1.5 cm, no arm through the body |
| 226.6-228.2 | TOT | toddler | yawn in the vocal gap only | clip:s63_yawn_slow | Z | — |
| 229.5-231.3 | SIS | child | squats and lifts the ribbon loop over the lamb's head | squat-pick-child + **NEW medium** two-hand lift | K/G | grip ≤0.4 cm; loop clears the ears by ≥2 cm |
| 232.3-233.6 | SIS | child | lays the ribbon on the crib rim | clip:m61_place_on_shelf | S | rests on the rim (prop sink) |
| 238-242.6 | KING-YOUNG | adult | walks 2 steps and sits | walk-adult + sit-stool-adult | S | — |
| 245.6-252.5 | children | child, toddler | seated sway on the 2.0 s pulse | NEW easy (seated sway layer) | G | — |
| 252.5-255.5 | all | all | get up | clip:r60_get_up_floor / r60_get_up_wide; sit-stool-adult (stand part); sit-floor-elderly (get-up part) | G | — |
| 258.6, 290.1 | children | child, toddler | open arms | clip:f62_open_arms_welcome | G/R | hands ≥15 cm from neighbours' faces |
| 264.2-266.6 | children | child, toddler | arms rise out and up | clip:f62_cheer_arms_out_up | J | — |
| 267.0, 268.6; 267.4 | TOT; BRO | toddler; child | jump | jump-toddler; jump-child | J | — |
| 272.6-282 | SIS, BRO, TOT | child, toddler | ring dance with joined hands | **NEW hard.** Fallback 1: a line holding hands with side-steps (dance-child-side, toddler toddle). Fallback 2: solo dance-child / dance-toddler | J | palm gap ≤1.5 cm; hands released 0.6 s before twirls |
| 272.6-295 | adults | adult | sway and clap at the chest on the pulse (no arm raises; Mary sways seated) | dance-adult (sway, clap only) | G | — |
| 282.4-285.8 | SIS, BRO; TOT | child; toddler | twirl; slow spin | clip:r60_twirl_wide_L / _R; dance-toddler | J | ≥1.2 m from others |
| 298-310 | all | all | held tableau, still alive | idles + face drift | S | no new actions after 300 |

**NEW actions in total:** 18 easy, 4 medium (child hand-holds, high-five, hug, ribbon lift) and 3 hard (child kneel, ring dance, Mary lifting the baby). Every hard one has a fallback shot.

**The toddler's CH1 bow is deliberately the low-risk version.** The package has no toddler kneel or sit, so he stays standing and bows while hugging his teddy.

### 2.11 Repeat mistakes and how this plan prevents them
| Past fault (source) | Prevention here |
|---|---|
| Faces frozen 20-100 s (ep 61 v1) | a key every 5-15 s, drift after the cap; G5 |
| A joy mood closed the eyes; the toon jaw broke the mouth (ep 5, ep 39) | eyes always open for singers; no `jaw: true` ids; FACE-01 head crops are made, but judged numerically only (no AI viewing) |
| Scary faces from lid, tilt and iris changes, laugh slits (ep 57 v2) | presets keep the round top; bliss arcs ≤1.5 s; G3 |
| A bearded man under a hat reads stern (ep 45) | kings' inner brows +.3, held smile, brows visible below the crown |
| Listeners mouthing, the fallback singer, copied sing flags (Christmas Tree V5, ep 5) | only the SINGER sings; listener jaw ≤5% (G2); never copy singing flags |
| Lip-sync from word times only (ep 44) | voice envelope blended in; G1 |
| Random eye saccades, head snaps, owl heads (ep 61, ep 63 v5) | eyes-lead gaze; ≤300 deg/s; children's head limits (G6) |
| A one-hand face gesture reads as a broken arm (ep 63 v5) | hands to cheeks always with both hands, medium shots only |
| Adults with flourishes, chest pitch, captured lean (ep 63, ep 64) | adults use hands-only gestures, nods, kneel and sit; captured trunk lean cancelled |
| Fussy children's moves without intent: "is he dancing?" (ep 63) | every move is tied to a lyric word (table 2.6) |
| A singer who never looks at what she sings about (ep 63, ep 64) | G6 named-object gaze |
| Joy shown for only 1 s (ep 42 v8) | held presets plus closed-mouth giggle bodies |
| Crossed arms that read as claws; hands sinking into clothes (ep 56 v6, MOVE-13) | no crossed arms; prayer hands side by side; G9 |
| Held hands not touching; holds kept during turns (ep 64) | palm ≤1.5 cm; release 0.6 s before turns |
| Lockstep and identical idles (ep 61) | lags per person, staggered kneels and rises 0.3-0.7 s |
| Pop-ins; props appearing or vanishing (ep 64, ep 60) | kings and the lamb walk in on screen; the ribbon, star and teddy each have a shown source and resting place |
| A speed-scaled toddler walk (ep 61, ep 64) | walk-toddler at rate 1, about 0.32 m/s, short routes |
| Kneeling knees pushing through coats (ep 57 v1) | G8 robe gate, with crouch or bow fallbacks |
| A toddler's hand swinging into the lamb (ep 61) | the lamb lowers its head to the child's chest; turn a quarter first |
| A sleepy child with lowered lids reads sly (Christmas Tree V6, ep 57 v3) | toddler Z uses long blinks and nods, eyes ≥75% open |
| Dark patch round the eye (ep 42) | G16 |

### 2.12 Paid assets
None. No Meshy calls are needed for the performance.

## 3. Evidence
**Rules applied:**
- **PROC-01, PROC-02:** the plan aims at one v1 preview with no 4K.
- **PROC-03:** the learnings were loaded before planning.
- **PROC-06:** this is parallel pass B; Pass A wins conflicts.
- **PROC-14:** every gate is numeric. Face sheets are for the user's eyes only, with no AI picture review.
- **STORY-01:** each of the three choruses and each internal repeat has its own purpose; no stretch over 40 s without a new action (G11).
- **STORY-02:** the cast is on screen by 3 s, and each action lands on its word.
- **STORY-03:** one woman sings; only her mouth moves.
- **CAST-01, CAST-02, CAST-07, CAST-08:** different ages, builds and silhouettes; friendly round eyes; uniqueness by iris, brows and hair.
- **CAM-01, CAM-03:** G7, faces toward the lens, important holds ≥3 s.
- **SCENE-01, SCENE-05, SCENE-08:** shown entrances, prop source and sink, gaze on named objects.
- **MOVE-01, MOVE-02, MOVE-04, MOVE-05, MOVE-09, MOVE-11, MOVE-13, MOVE-14, MOVE-15, MOVE-16:** G8-G10 and the Movement table.
- **FACE-01, FACE-02, FACE-03:** G1-G3 and G16.

**Files read (project root `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow\`):**
- `projects\ep65-o-holy-night\handoffs\2026-12-20T04-10-27-creative_director-B.md`
- `projects\ep65-o-holy-night\BRIEF.md`, `LYRICS.txt`, `music\timing-lines.json` (word times above), `music\analysis.txt`
- `docs\animation\MOTION-WORKFLOW.md`, `MOTION-CATALOGUE.md`, `MOTION-SYSTEM.md`
- `docs\guides\PRODUCTION-CAPABILITIES.md`
- `docs\learnings\characters.md` (all)
- `docs\learnings\faces.md` (sections from 95 on)
- `docs\learnings\movement.md` (Ep 57 v2 to Shared motion package)
- `docs\learnings\story.md` (Ep 57 v4 review, Ep 58 v1, Ep 61 v2, Ep 61 draft-11, Ep 64 v2)
- `docs\learnings\scenes.md` (Ep 64 draft-3 feedback, Ep 64 camera angles)
- `client\src\engine\Xmas57Face.js` and `Twinkle64V2Face.js` (preset grammar and exprAt)

## 4. Assumptions
- **Cast:** the roles SINGER, MARY, JOSEPH, BABY, SIS, BRO, TOT, LAMB and three KINGS are my proposal; Pass A's cast and names replace them.
- **Singer:** she is separate from Mary.
- **Set:** Pass A's set lets the interactions I key at the cradle happen there (V2-CH3).
- **Ribbon, star and teddy:** these are my suggestions, to be confirmed or replaced by Pass A.
- **Pulse:** 1.0 / 2.0 s, from analysis.txt.
- **Cast base:** the ep 56 v6 / ep 57 v3 drawn-face cast with five-finger hands.

## 5. Unresolved issues
- **L32/L33 times** are approximate and must be re-located from the loudness.
- **The voice check (demucs)** has not been run.
- **Face keys:** I did not verify that the chosen cast GLB has cheekBlush, mouthPucker or separate L/R brows, or that baby61 has eye-look keys.
- **Hands:** the package has mitten hands only, so finger-pose presets for the five-finger cast are a dependency.
- **Package gaps:** it has no child or toddler kneel and no toddler sit.
- **v2 is a candidate**, not approved.
- **The tiff in V1** (31-40 s) could read as negative to the user. The swap-in is a "waiting" beat: TOT droops and SIS props him up.

## 6. Technical dependencies
- **Motion:** `motionVersion: 'v2'`. The NEW skills go into a new package version, never into locked or fingerprinted files.
- **Faces and gaze:** a new episode face module copied from `Twinkle64V2Face.js` and a new gaze module copied from the ep 61 one (originals untouched).
- **Lamb:** `Sheep63Animal` plus the ep 63 lamb.glb. This is a copy, so the PROC-13 note-back to ep 63 applies.
- **Baby:** baby61.glb.
- **Checks:** check-lipsync.js, faces.mjs, gaze.mjs, v1-validation.mjs (with `meta.singers`), check-vis.js, anatomy.js, check-hand-body.js / check-hand-head.js, motion.mjs, scene-check.mjs, guard.mjs.

## 7. Next actions
1. Merge with Pass A's locked concept: names, set positions and props.
2. Merge with Pass C's camera, to meet G6 and G7.
3. Builder: verify or build the face keys and produce a face sheet of every preset for the user (CAST-03).
4. Builder: build the NEW actions in the package and Lab (hard ones first, so fallbacks are chosen early).
5. Builder: key the face strings in 2.6, run G1-G16 on the draft, then deliver v1 and stop.

## 8. Validation status
I inspected text files and code headers only. Not seen: My World, the studio, the cast GLBs, the audio (I cannot hear), STUDIO-STANDARDS.md in full, MODEL-ORCHESTRATION.md, libraries.js and clipping.md. No gate has been run. Every number above is a target, not a measurement.
