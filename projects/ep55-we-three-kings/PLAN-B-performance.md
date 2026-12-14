# Ep 55 "We Three Kings": PERFORMANCE PASS (Pass B, creative director, 12 Dec 2026)
Task: `handoffs/2026-12-12T17-00-43-creative_director-B.md`. Builds on the locked concept `PLAN.md` (Pass A wins conflicts). Scope: arcs, habits, singer map, chorus choreography, teaching actions with numeric gates. No set design and no shot list (Pass C). Times are song seconds from `music/timing.json`; word times are quoted as `word@t`.
Build target: one builder, the existing `Person`/`Journey` rig (footfall walk, two-bone IK with keyed hand targets plus `palmLevel`, gaze blend, `kneel`/`crouch`/`seat`, mood smile/joy/surprise, visemes, `touch {self}` arm-only moves, `base:'kneel'` gestures). No new rig features except the items marked **NEW** (§8).

**Pass A corrections forced by measurement (§6).** Four Pass A walk windows break MOVE-02 (peak ≤ 0.6 m/s), and two reaches are out of arm length. These are the only changes. The Pass A story beats, marks and words stay, and only the start times move earlier.
| # | Pass A | Measured problem | Correction (Pass B) |
|---|---|---|---|
| X1 | Caspar A2→K2 99.6-106.2 | 5.62 m in 6.6 s = 0.94 m/s peak | walk **94.6-105.4** (peak 0.55), kneel 105.4-106.6 |
| X2 | Balthazar A3→K3 141-147.8 | 5.86 m in 6.8 s = 0.94 m/s | walk **135.4-146.4** (peak 0.56), kneel 146.4-147.5 |
| X3 | Lila enters 82-96 | 8.27 m in 14 s = 0.62 m/s (a 4 y child) | start **78.0**, still off-frame, arrive at L 96.0 (peak 0.48) |
| X4 | Melchior presents at the threshold on "Gold" 68.0, then opens the lid at K1 on "crown" 70.8 | threshold to K1 is 1.50 m, which leaves 2.8 s minus a kneel: impossible | present (68.0) **and open the lid standing at the threshold** (70.82); walk to K1 71.2-74.6; kneel 74.6-75.6; set it on slot 1 on "ceasing"@75.78 (gift one lands 76.4) |
| X5 | Mary lifts the baby while seated (157.7) | from the hay seat to the swaddle is about 0.81 m; her reach is 0.50 m, or 0.67 m with a lean | Mary **stands** 156.2-157.6, lifts 157.7-159.5, **sits back** holding him 159.6-161.0; the dawn stand at 168 stays as planned |
| X6 | Joseph's hand on Mary's shoulder (161-163) from his mark | 1.26 m away | Joseph walks 0.82 m to **J2 (-41.3, 0, -3.68)** 155.0-157.4 and kneels on one knee 157.6-158.8. The hand lands at 161.06 |
Pass A's intro line "Tobi walks to the tents (9-16)" crosses all three king routes between the tents and the bench. It is replaced by X7: Tobi beckons from the pool and then walks to the caravan-head mark (§5, Act 1). If the set pass can measure a clear wake route that stays ≥ 0.45 m from every king, the original line can come back.

---
## 1. Numeric gates (every character, whole film; builder runs them before the first `--draft`)
| Gate | Value | Tool / method |
|---|---|---|
| Walk speed, peak | ≤ 0.60 m/s adults and camels; ≤ 0.55 m/s Tobi, Lila and the lamb. Use a trapezoid speed profile with 0.6 s ramps, not smoothstep (smoothstep peaks at 1.5x the average) | 30 fps root speed |
| Heading rate | ≤ 95 deg/s people; ≤ 40 deg/s camels (U-turn radius ≥ 1.5 m) | 30 fps |
| Head turn (gaze) | blended as an angle, ≤ 250 deg/s peak, ≤ 105 deg/s average; fade the gaze when the target is < 0.5 m horizontally or behind | MOVE-05 |
| Palm speed | ≤ 3.8 m/s; palm roll < 60 deg per 0.1 s (`palmLevel` after every IK) | anatomy.js, check-hand-body.js |
| Reach | every hand target ≤ 0.95 arm length from the shoulder (adult arm about 0.50 m, Tobi about 0.25 m, Lila about 0.23 m; **re-measure on this cast**); fix by moving the BODY (step, kneel, lean 0.2-0.4 rad), never the target | measure.js pattern (ep33 v7) |
| Prop held | palm-to-prop gap ≤ 2 cm through the hold, measured after the blend ends; gifts carried with **both** hands at 0.36-0.45 of body height (MOVE-09) | per-prop gap probe |
| Hand / prop to face | 0 events in `check-hand-head.js`; a lid, stopper or lantern ≥ 0.15 m from any face; lids open up and AWAY from the face | check-hand-head.js |
| Feet | stance-foot slip median ≤ 0.01 m/s; knee within 2 cm of the ground when kneeling (lift the rear foot target 0.1 H); no penetration | gates2.js pattern |
| Pair distance | ≥ 0.45 m between body capsules over every overlapping walk window (camels included) | capsule gate (MOVE-01) |
| Kneel / rise | down 1.0-1.2 s, rise 1.2-1.5 s (adults with a prop: 1.5 s); every gesture while kneeling uses `base:'kneel'` | frame strip |
| Clap | palm gap ≤ 2 cm on the clap word or beat, palm facing ≤ 25 deg; open, meet, part (wrist ≤ 40 deg) | check-v2 + palm-normal angle |
| Wave | hand 0.5 arm lengths above the shoulder and 0.6 out, elbow pole out, 2-3 swings at about 1 Hz, standing (never during a walk; while walking use arm-only `touch {self}`) | close still |
| Lip-sync | mouths only on heard words; visemes blended with the vocal loudness; mouth ≥ 85% of the sung amplitude; closed in the windows of §3 | check-lipsync.js |
| Heads on screen | every singing head inside 0.96 of the frame height, with no head behind another head (check-vis). Face height ≥ 1/10 of the frame on group shots and ≥ 1/5 on the featured face | check-vis.js, stills |
| Robot test | no pose or gaze switched by a time test; one minimum-jerk key track per hand, one hand leading by 0.07 s; idles use uneven holds (1.7 / 2.3 / 2.9 s) | palm and head speed log |

Calm tempo: one action per word and one cycle per gesture, never several shakes or waves squeezed into a word. The beat period is 0.418 s (`beats.json`), and the felt pulse is every 2nd beat (0.836 s). Children's claps use every 2nd beat; adults' claps and sways use every 4th beat (1.67 s).

## 2. Characters: arc, emotion track, habit (each habit used only at the listed times, so it reads as character, not a loop)
| Who | Arc and emotion keys (time → face) | Habit (when) | Listening behaviour |
|---|---|---|---|
| **Balthazar** | wonder (5-9, first to see the star) → steady joy on the road → hush and tenderness in V4 (147.8-166.5: soft smile, slow blinks, eyes on the baby) → radiant joy at dawn (170.6) | hand on heart and a slow nod: 9.2 (sees the star), 24.4 (his count word), 154.2 (after setting the myrrh), 237.6 (goodbye bow) | turns his whole head slowly and settles before he nods |
| **Melchior** | sleepy (15-19: stretch, eyes half shut) → proud (68.0 presenting) → tender (75.8-81, kneeling) → grandfatherly delight (185.6, the kids clap) | pats his round belly and chuckles: 19.0 (awake now), 81.0 (rising after giving), 206.0 (finale mark); a 2-pat cycle in 0.9 s | rests his hands on his belly; smiles at the children |
| **Caspar** | eager (11, quick step out of the tent) → excited (106.24 "Frankincense", standing tall) → reverent (108.4-115, very still while the smoke rises) → playful joy (Hallelujah) | a quick happy toe-bounce (heels up 3 cm, 0.5 s): 11.4, 96.6 (Lila arrives), 179.46 (first Hallelujah), 225.08 | leans forward 0.1 rad; looks back and forth between the speakers |
| **Tobi** | discovery (9.0 gasp, then points) → responsibility (lantern high at the head of the caravan) → awe (61.0-62.7) → welcoming host (89-96 meets Lila) → joy (Chorus 3, dancing) → bittersweet goodbye (looks back from 248) | lifts the lantern high: each "star" in Chorus 1; hops when happy (feet 4 cm, landing squash): 17.0, 96.6, 185.6, 200.4 | knees soft; lantern hand low and still; head tilts up to the adults |
| **Lila** | shy (96-104: half-hidden behind the lamb or behind Tobi's shoulder, glancing) → warms up (Chorus 3, first full smile at 125.64) → dancing (196-204) → waves goodbye | the peek: hides her face behind both hands, then peeks out (98.6 and 104.0, on the way to L; standing) | hands clasped at her chest; sways 2 deg on the felt beat |
| **Mary** | calm welcome (62.8, a slow smile to each newcomer: kings 63.4, Lila 96.6) → hush (157.7-166.5, cheek near the baby's head, eyes half closed) → joy (170.6, raises him) | eyes go back to the baby after each look away (hold 2-3 s, then return; never a snap) | always angled toward the baby; never comic |
| **Joseph** | watchful → protective (161.06 hand on her shoulder) → proud (206+, chest up, small smile) | a small nod to each guest: 63.6 (kings), 68.6 (gold), 96.8 (Lila), 108.6 (frankincense), 151.0 (myrrh) | stands 0.15 rad toward Mary, hands folded |
| **Baby** | asleep | breathing swell of 1.5% at 0.3 Hz; nothing else | - |
| **Camels** G / T / P | G bossy (head high, first to move), T curious (sniffs toward the lens at 64-66 and toward the trough at 130), P sleepy (slow blinks, last to start walking) | head bob locked to the walk; idle: ear flicks and chewing, with uneven holds | turn their heads slowly to their own king when he moves |
| **Donkey** | idle | slow head turn to each new guest: 63.0, 96.0, 99.0 (Caspar passing); ears and tail | - |
| **Lamb** | follows Lila (78-96), nibbles straw at L, goes to the well 140-146, comes back 190-198 | a little hop-bounce in place, 196-204 (no circling) | - |

Everyone reacts to each gift (MOVE-05). On each lid opening and each set-down, every head in the stable turns to the gift within a 0.6 s blend, with smiles. The order is Mary first, then Joseph's nod 0.3 s later, then the kids leaning 0.1 rad. This happens at 70.8, 76.4, 108.4, 113.0, 150.8 and 153.4.

## 3. Singer map: check (one voice in the recording; everyone holds a closed calm mouth between lines)
| Window | Who mouths | Who listens (mouth closed) | Notes from the check |
|---|---|---|---|
| 0-21.4 | nobody | all | correct in Pass A |
| 21.4-40.6 V1 | Melchior, Caspar, Balthazar | Tobi (eyes on the kings), camels | correct; from 34 the kings sing while walking (mouth only, no full-body gesture) |
| 40.6-41.4 | nobody | | |
| 41.4-62.4 C1 | 3 kings + Tobi | camels | Zone B is a silhouette, so the mouths cannot be read there; they still move (the heard singer is in the picture) |
| 62.4-62.7 | nobody | | Tobi's gasp at 61.0-62.7 is a face (surprise brows, small "o" ≤ 30% open) and stays in the closed window after "light" ends at 62.3 |
| 62.7-81.8 V2 | **Melchior only** | Mary, Joseph, Tobi, Caspar, Balthazar | correct |
| 81.8-103.2 C2 | 3 kings, Tobi, Mary, Joseph; **Lila from "still"@96.24** (after she arrives at L, 96.0) | Lila while walking (78-96), lamb, donkey | correct (Pass A says "Lila from 96 s") |
| 103.2-106.2 | nobody | all | Caspar walks |
| 106.2-124.3 V3 | **Caspar only** | all others | "Prayer and praising, all men raising" (115.7-121) is a palms gesture by everyone, but only Caspar's mouth moves |
| 124.3-146.0 C3 | all 7 people | lamb, donkey, baby | Balthazar sings while walking (135.4-146.4) |
| 146.0-147.8 | nobody | | |
| 147.8-166.5 V4 | **Balthazar only**, soft | all | the mouth amplitude follows the softer voice (FACE-02 still ≥ 85% of the sung amplitude) |
| 166.5-187.6 V5 | all 7 | | |
| 187.6-210.4 swell | nobody | | dancing and walking only |
| 210.4-237.2 reprise | all 7 | | **Problem: lines 32-34 (210.4-225.0) have NO word times in `timing.json` or `words-mix.json`, and the last four Hallelujahs collapse to zero length at 236.1-237.1.** Lip-sync here must come from loudness-driven visemes over the known text, or from a re-run of `music/timing.mjs` on 210-237 before the build. Gestures in this window are keyed to `beats.json`, not to words |
| 237.2-269.3 outro | nobody | | |

## 4. Chorus choreography: one copyable gesture that grows each pass
**The Star Gesture** (copyable by toddlers): an open hand rises to the star, the fingers spread, and the wrist twinkles ±20 deg twice (0.8 s in all), then the hand comes down by the next word. Adult version: one hand (the side nearer the star) rises to 0.5 arm lengths above the shoulder and 0.3 out. Child version: both hands at shoulder height to at most 0.2 arm lengths above it, palms to the lens (the hands are capped for the clothing). If v2hands cannot spread its fingers, the fallback is an open palm with the wrist twinkle (unverified, §9).
It is triggered on the onset of each "star" word, starting 0.15 s before it (anticipation): C1 41.96, 45.24, 48.0; C2 83.34, 86.1, 87.86; C3 125.64, 128.52, 130.26.

| Pass | Purpose | Who does the Star Gesture | Other actions on words (times) |
|---|---|---|---|
| **C1 41.4-62.4 "Follow"** (walking) | the journey: the star pulls them on | **Tobi: a lantern lift** (arm-only, the lantern arm to 0.3 arm lengths above the shoulder, while walking). Kings: a chin lift of 15 deg, because their hands carry the gifts | "Westward"@51.8 (first frame in Zone C): Tobi's free right arm points ahead, arm-only. "Still proceeding"@55.18: the pace eases. "Guide us"@57.0: the walkers slow down and stop on their arrival marks by 61.8. "light"@60.88: every head tilts up to the star. 61.0-62.7: Tobi's gasp and the kings' soft smiles (the anticipation of Reveal 1) |
| **C2 81.8-103.2 "Welcome"** (standing) | the stable takes in a newcomer | **adults with a free hand**: Melchior (gift given), Mary (a small version, 0.3 arm lengths), Joseph. Caspar and Balthazar lift their gift 5 cm with both hands instead. Tobi: the lantern lift, standing at 83.34 and 86.1; at 87.86 he is walking, so arm-only | "Westward"@93.04: every head turns west to Lila coming in (the lyric points at her). "proceeding"@96.58: Mary smiles at Lila, Joseph nods (96.8), and Caspar bounces. "Guide us"@98.12: Tobi holds an open palm to Lila ("come"), and she peeks (98.6). "light"@102.02: both children turn to the manger |
| **C3 124.3-146.0 "Children's turn"** | the gesture is given to the baby | **Tobi and Lila only**, kneeling (`base:'kneel'`), the two-hand child version toward the manger; their timing is offset by 0.12 s so they do not look like twins (Ep 43 v2) | Adults sing, sway 2 deg on every 4th beat and look at the kids, smiling. The beam brightens +10% on each "star" (a set cue). "Westward leading"@135.3: Balthazar starts his walk (X2). "Guide us"@140.48: the kids fold their hands at the chest and look at the baby. 140-146: the lamb ambles to the well |
| **V5 / reprise "Morning"** (not a chorus; it is the payoff) | the star gesture grows into the sun | **everyone**: both arms rise up and out (adults 0.5 arm lengths above the shoulder, children at shoulder height), palms open, on each "Hallelujah" | claps follow in §5 |

## 5. Performance timeline (performance only; positions and marks are Pass A's, cameras are Pass C's)
### Act 1 (0-41.4): the star calls
| Time | Who | Action (one per beat; numbers to check) |
|---|---|---|
| 5.0-20.0 | Balthazar | steps out of his tent (through the door centre), sees the star low in the west at 7.5, hand on heart at 9.2, then walks his Pass A route to the bench mark (8.0 m, peak 0.55) |
| 9.0 | Tobi | crouched at the pool: gasps, stands (1.2 s), and points at the star with his RIGHT hand (the star is on his right; lantern in the left) |
| 10.5 / 14.5 (X7) | Tobi | a big "come!" beckon toward Caspar's door, then Melchior's (standing, one cycle each, 1.2 s); a hop at 17.0 |
| 11.0-20.5 | Caspar | quick step out, toe-bounce at 11.4, walks 5.14 m to the bench mark (peak 0.58) |
| 15.2-21.2 | Melchior | slow step out, a stretch with both arms (15.2-16.4, standing, hands ≥ 0.15 m from his crown), walks 2.83 m (peak 0.52), belly pat at 19.0 is arm-only while walking |
| 17.0-28.0 (X7) | Tobi | walks from the pool to the caravan-head mark at the west of the bench (5.5 m, peak 0.53, kept south of the bench and ≥ 1.0 m from the kings) |
| three@22.86, kings@23.68, of@24.44 | Melchior, Caspar, Balthazar in turn | **counting the kings**: on his word each king takes a 0.2 m step forward and lays his hand on his heart (the near hand), then steps back on the next word. Gate: only one king moves at a time, and all three heads are on screen |
| gifts@28.62 | each king | **bearing gifts**: lifts his gift from the bench with both hands to chest height (reach 0.40-0.50 m, which is ≤ 0.95 arm length; a slight bow from the hips of 0.3 rad), and holds it at 0.40 of his height |
| field@33.26 / fountain@33.66 | all | heads turn to the barley, then to the fountain (gaze only; the hands hold the gifts) |
| 34.0-41.4 | caravan | walks west: Tobi, Melchior, Caspar, Balthazar, then camels G/T/P. Spacing ≥ 1.6 m person to person and 2.4 m to the camels; peak 0.55 |
| moor@35.32 / mountain@36.18 | Tobi | his free hand sweeps (arm-only) toward the scrub, then the ridge |
| star@39.76 | all | heads up (blend 0.6 s); Tobi's lantern lifts |

### Act 2 (41.4-62.7): following the star. See §4 C1. Zone C walks: Melchior 5.57 m in 51.8-61.8 (peak 0.59, the trapezoid profile is mandatory here). Camels to C1-C3 by 64.

### Act 3 (62.7-146): gifts one and two
| Time | Who | Action |
|---|---|---|
| 62.8-64 | Mary, Joseph | Mary looks up from the baby and gives a slow smile (63.4); Joseph nods (63.6); the donkey turns its head (63.0) |
| 62.4-67.6 | Melchior | walks A1 to the threshold, singing (2.77 m, peak 0.60) |
| Gold@68.0 | Melchior | **presents**: standing, he lifts the casket with both hands to 0.55 of his height, about 0.35 m in front of his chest, and turns 0.2 rad toward the manger. Joseph nods at 68.6 |
| crown@70.82 (X4) | Melchior | holds the casket with his left hand under it and opens the lid with his right, lifting it up and away (the lid edge ≥ 0.15 m from his face); the gold gleams. Everyone looks |
| 71.2-74.6 | Melchior | walks to K1 (1.50 m, peak 0.54) holding it open with both hands |
| 74.6-75.6 | Melchior | kneels |
| ceasing@75.78 | Melchior | **gift one**: sets it on slot 1 (0.55 m WNW of him, so a reach of ≤ 0.9 arm length with a forward lean of 0.3 rad), lets go at 76.4, then an open palm toward it and a nod |
| 77.2-79.6 | Melchior | a bow from the hips while kneeling (spine 0.5 rad), eyes to the baby |
| 80.0-81.4 / 81.6-86.6 | Melchior | rises (1.4 s), belly pat at 81.0 as he rises (arm-only), walks to W1 (2.44 m, peak 0.55) |
| 78.0-96.0 (X3) | Lila + lamb | walks in from off-frame W (8.27 m, peak 0.48), the lamb 0.6 m to her side; she peeks at 98.6 after arriving (and again at 104.0) |
| 88.0-95.6 | Tobi | walks from his arrival mark to meet Lila (3.76 m, peak 0.54), then holds his open palm to her at 98.12 |
| 94.6-105.4 (X1) | Caspar | walks A2 to K2 (5.62 m, peak 0.55) through the gap between the posts (≥ 0.75 m from the east post), singing until 103.2; kneels 105.4-106.6 |
| Frankincense@106.24 | Caspar | kneeling, he holds up the round box with both hands at chin height (≥ 0.15 m from his face), standing tall from the hips |
| offer@108.36 | Caspar | opens the hinged lid away from himself; the smoke ribbon starts (109.0) and rises past his face ≥ 0.25 m in front of it, toward the roof gap. Caspar is very still, watching it rise (108.4-111.9) |
| 112.0-114.0 | Caspar | **gift two**: sets it on slot 2 (let go at 113.0); open palm |
| Prayer@115.74 → Raising@119.58 | everyone | **palms lift**: both palms up and forward at waist-to-chest height (adults to 0.4 of their height plus 0.25 m; kids at the chest), rising over 115.7-117.1 and held through "raising"; the kneelers use `base:'kneel'` |
| God@122.06 / high@123.34 | everyone | eyes and chin up to the star through the roof gap (15-25 deg), hands down by 122.0 |
| 120.4-123.4 / 121.6-124.6 | Tobi / Lila | walk to their kneel marks (1.33 m and 1.22 m, peak 0.55 / 0.51) |
| 121.0-122.2 / 122.6-127.0 | Caspar | rises, walks to W2 (1.94 m, peak 0.51) |
| 123.4-124.4 | Tobi | kneels and sets the lantern on the straw at his left knee (lantern ≥ 0.3 m from his face and knees) |
| 124.3-146.0 | children | see §4 C3. Lila's first full smile at 125.64 |
| 135.4-146.4 / 146.4-147.5 (X2) | Balthazar | walks A3 to K3 (5.86 m, peak 0.56), singing, jar in both hands; kneels |

### Act 4 (146-166.5): myrrh, the hush. Every move ≤ 0.5x normal speed, every blend ≥ 0.8 s. No animals in frame.
| Time | Who | Action |
|---|---|---|
| Myrrh@147.88 | Balthazar | kneeling, holds up the jar with both hands at chin height, eyes on the baby |
| bitter@150.76 | Balthazar | lifts the stopper 4 cm with his right hand, holds it 0.8 s, and puts it back (151.6). Joseph nods at 151.0 |
| 152.46-154.2 | Balthazar | **gift three**: sets it on slot 3 (let go at 153.4); hand on heart and a slow nod at 154.2 |
| 155.0-158.8 (X6) | Joseph | walks to J2 (0.82 m, peak 0.46) and kneels on one knee behind Mary's right shoulder |
| 156.2-157.6 (X5) | Mary | rises from the hay seat (1.4 s) and turns 0.3 rad to the manger |
| Sorrowing@157.7-159.5 | Mary | bends at the hips 0.5 rad, both palms under the swaddle (palms up, `palmLevel` want = up), lifts him to her chest; his head in the crook of her left arm, her cheek ≥ 0.06 m from his face |
| 159.6-161.0 | Mary | sits back on the hay seat holding him (the posture owns the legs; the arms keep the hold; swaddle gap ≤ 2 cm) |
| bleeding@161.06 → dying@162.42 | all | Joseph's right hand settles on Mary's shoulder (reach ≤ 0.9 arm length, blend 0.8 s). Every head bows 0.25 rad and the eyes close softly (lids over 0.8 s). Mary rocks the baby ±4 deg at 0.25 Hz until 166 |
| Sealed@162.94 → tomb@165.5 | all | stillness, breathing only; the star dims (a set cue). 165.0-166.5: Balthazar rises (1.5 s) and stays at K3 |

### Act 5 (166.5-269.3): dawn and Hallelujah
| Time | Who | Action |
|---|---|---|
| glorious@167.88 | all | eyes open, heads lift (blend 1.0 s), faces turn to the light; Joseph's hand leaves her shoulder (167.0) and he rises 167.0-168.3 |
| 168.0-170.5 | Mary | stands with the baby (both arms holding, 1.5 s, no hand change) |
| behold@170.58 → arise@171.72 | Mary; kids | **Reveal 2**: Mary raises the baby gently to shoulder height (+0.25 m, ≥ 0.15 m from her face). Tobi and Lila rise from kneeling 170.6-171.8 (1.2 s) |
| King@172.6 / God@174.5 / sacrifice@175.68 | Melchior / Caspar / Balthazar | **1-2-3 recap**: on his word each giver holds an open palm toward his own gift (the hand on the gift's side, the arm at 0.8 arm length; no touching) and nods. Tobi counts on his fingers 1, 2, 3 on the same words (NEW: finger poses; fallback is a lantern nod) |
| heaven@177.4 / sings@178.68 | all | heads up to the star |
| hallelujah@179.46, @181.58, @183.52 | all | the grown Star Gesture (§4): arms up and open, down by the next word. Caspar bounces at 179.46 |
| earth@185.6 / replies@186.28 | Tobi, Lila | **claps**: two claps on the words (palm gap ≤ 2 cm); Tobi hops; Melchior chuckles |
| 187.6-196.4 | kids | Lila walks to the circle's east point (4.46 m, 187.6-196.4, peak 0.54); Tobi to the north point (3.16 m, 188.4-195.0, peak 0.53) |
| 190-198 | lamb | walks from the well to the edge of the circle (2.28 m, peak 0.31) and hop-bounces there 196-204 |
| 193.0-200.0 | Mary | walks to her finale mark holding the baby (2.85 m, peak 0.44), after the kids have cleared the kneel marks (pair gap ≥ 0.45 m) |
| 196.0-206.0 | kings, Joseph | walk to their finale marks (Melchior 4.81 m peak 0.51; Caspar 3.98 m 0.45; Balthazar 2.81 m 0.38; Joseph 200.5-207.0, 2.71 m, 0.46); Melchior's belly pat at 206.0 |
| 196.4-204.0 | Tobi, Lila | **slow circle dance**: each walks half a lap of the r 0.8 m circle at 0.35 m/s, 90 deg apart, arms out at shoulder height, swaying; a hop at 200.4 on the swell peak. No hand-holding (the children's arms are too short to span the circle) |
| 204.0-209.0 | Tobi, Lila | walk to their finale marks (≤ 1.9 m, peak ≤ 0.45), turn to heading 180 (≤ 95 deg/s) |
| 210.4-237.2 reprise | all (tableau facing the lens) | a different featured face per line, keyed to the beats: **210.4** Mary raises the baby 0.15 m and smiles to the lens; **215.0** the three kings in turn (King / God / Sacrifice, open palms to the gifts as at 172.6, timed by the beats and the loudness peaks because there are no word times); **220.0** Tobi and Lila look up and do the Star Gesture; **225.08-237.1** everyone does the Hallelujah arms on each sung Hallelujah onset, kids clap on every 2nd beat and adults on every 4th, at their brightest 228-237 |
| 237.2-239.6 | kings | turn to Mary (≤ 95 deg/s), bow from the hips (0.5 rad), hand on heart; Mary and Joseph nod back |
| 239.8-260.5 / 240.0-254.0 / 241.0-258.0 | Balthazar / Melchior / Caspar | walk east along the lane line (z about +1.0, which passes ≥ 1.6 m from the camels' pickup points) to their camel's pickup point, 1.4 m south of the camel's head. The farthest king starts first so nobody overtakes (10.4-11.2 m, peak ≤ 0.56) |
| on arrival | each king, camel | the king's near hand takes the lead rope (target at the rope 1.0 m high, reach ≤ 0.9); the camel U-turns through the lane on a south arc (r ≥ 1.5 m, ≤ 40 deg/s, ≈ 4.5 s) and walks east beside him at 0.5 m/s. G 254.0, T 258.0, P 260.5 |
| 242.5-264 | Tobi | walks last, east along the lane at 0.45 m/s, lantern in hand; **looks back** (head yaw ≤ 70 deg) and waves arm-only at 248.0-250.0 and 256.0-258.0 |
| 250.0-253.5 / 258.0-262.0 | Lila, Joseph | full standing waves (2-3 swings). Mary does not wave: both her hands keep the baby, so she nods and lifts him 0.1 m at 251 and 259 |
| 264-269.3 | all | holds; the last wide and the end card |

## 6. Walk register (all measured by hand from the Pass A marks; the trapezoid peak = distance / (time - 0.6 s))
Pass: Balthazar tent→bench 7.99 m 0.55 · Caspar tent→bench 5.14 m 0.58 · Melchior tent→bench 2.83 m 0.52 · Tobi pool→caravan head 5.50 m 0.53 · Melchior Zone C→A1 5.57 m 0.59 (tight) · Melchior A1→threshold 2.77 m 0.60 (tight) · Melchior threshold→K1 1.50 m 0.54 · Melchior K1→W1 2.44 m 0.55 · Lila 8.27 m 0.48 · Tobi→Lila 3.76 m 0.54 · Caspar A2→K2 5.62 m 0.55 · Caspar K2→W2 1.94 m 0.51 · Balthazar A3→K3 5.86 m 0.56 · Lila→kneel 1.22 m 0.51 · Tobi→kneel 1.33 m 0.55 · Joseph→J2 0.82 m 0.46 · Mary→finale 2.85 m 0.44 · kids→circle 0.53/0.54 · kings→finale ≤ 0.51 · Joseph→finale 0.46 · outro walks ≤ 0.56.
Failed in Pass A: X1 0.94, X2 0.94, X3 0.62 (child). With the smoothstep easing every walk above would peak at 0.7-0.9 m/s, so the builder must use the trapezoid profile (or `needFor`) and then measure.
Pair conflicts to measure (not proven clear): the king routes in Act 1 between the tents and the bench (Caspar and Balthazar cross near 39, -3 at about 17-19 s); Tobi and the kings at the west end of the bench at 28-34; Mary and Tobi at 193-196; the kings passing camel G's pickup point at 249-253.

## 7. Animals
Camels use the Pass A one-quadruped class: a four-beat planted walk, hoof slip ≤ 0.01 m/s, the body pitch averaged over its length on the dune slope. They follow 2.4 m behind their king and start 0.6 s after him (P starts 1.2 s after, because it is sleepy). Their idles use uneven holds. The lamb hop-bounce is 3 cm up at 0.6 Hz; the lamb is out of frame 146-190 and never in the V4 shots (MOVE-06).

## 8. Build notes for the one builder (existing rig)
- One keyed track per hand (minimum-jerk), and gesture blends BEFORE held postures (kneel/seat own the legs). `base:'kneel'` on every kneeling gesture. `palmLevel` after every IK call; the default palm is inward. Write the hand-offset maths fresh (never copy the Bells hand-away-from-face line).
- Props follow the owner's hands while held (gift boxes, the lantern, the baby, the lead rope) and are released at the listed let-go times onto the slots. Lid, stopper and smoke are prop channels keyed to the word times above.
- Gaze is composed in order and blended as an angle; the look-ups at the star use the star's position at that moment.
- **NEW (small, optional):** Tobi's finger count (per-finger curl on v2hands) at 172.6-175.7; the fallback is lantern nods. Lila's peek (both hands to the face): the hands stop ≥ 0.05 m from her face, checked with check-hand-head.

## 9. Risks and cut order (performance only; this list adds to Pass A §7)
1. The outro camel U-turns: cut to the kings standing beside their camels with a hand on the rope and waving, while only Tobi walks east looking back.
2. The kids' circle dance: sway at the finale marks (same as Pass A cut 3).
3. Tobi's finger count: lantern nods.
4. Joseph kneeling at J2 with the hand on her shoulder: Joseph stays on his mark with a bow and a slow nod.
5. Mary standing to lift the baby: Pass A fallback 5 (lean over the manger, a hand on the baby).
Never cut: the three counted gifts on their words, the king count at 22.86-24.44, the Star Gesture in each chorus, the gift reactions, white light, faces to the lens.

---
## Reply (handoff format)
1. **Completed work**: the Pass B performance plan. It has the numeric gates (§1), arcs, emotion keys and timed habits for 11 characters (§2), the singer map check (§3), the chorus choreography with one copyable gesture and a distinct purpose per pass (§4), a word-timed performance timeline for all five acts (§5), the walk register (§6), the animals (§7), build notes (§8) and the cut order (§9).
2. **Recommendations**: accept corrections X1-X7. Without them three walks run at 0.62-0.94 m/s and two reaches are 0.3-0.8 m beyond arm length. Use the trapezoid speed profile for every walk.
3. **Evidence (rule ids)**: STORY-01 (arcs, singer map, a purpose for each chorus, teaching actions written first); STORY-02 (one action per word; gifts in frame on "Gold", "offer" and "Myrrh"); STORY-03 (closed windows; the reprise has no word times, which is flagged); MOVE-02/09 (every walk computed; 3 failures fixed; gifts held in both hands); MOVE-04 (near-side hands, `palmLevel`, fresh hand-offset maths); MOVE-05 (blended gazes, everyone reacts to each gift); MOVE-06 (the lamb is gone for V4, and camels follow); MOVE-01 (pair conflicts listed for the capsule gate); MOVE-03 (no climbing or mounting); FACE-02 (loudness visemes, soft V4); CAM-03 / SCENE-05 (heads-on-screen gate, a station for every character); SCENE-01 (every change of place is a walk). Learnings read: movement.md (ep33 v7 reach 0.25 / 0.50 m, smoothstep peak 1.5x, kneel `base`, the wave 0.5 / 0.6 rule, robot speeds 3.8 m/s and 255 deg/s, claps, the gift-sharing 35 deg turn, the Bells hand bug, the knit-top hand cap). Measured: `music/timing.json` word times, `beats.json` period 0.418 s, `words-mix.json` (no reprise words for 210-225).
4. **Assumptions**: the arm lengths of this cast are close to the measured children (0.25 m) and adults (0.50 m). The Pass A marks are final. The `Person` kneel works with a held prop, and seat works while holding the baby.
5. **Unresolved**: there is no word timing for 210.4-225.0, and the Hallelujahs at 236-237 collapse, so lip-sync needs a re-alignment or loudness-only visemes. The pair conflicts in §6 are not proven clear. Finger poses on v2hands are unverified. Kids' waves above shoulder height may stretch the tunics (check-v2 clothing stretch).
6. **Technical dependencies**: a trapezoid or `needFor` speed profile in the walk planner; a capsule gate that includes the camels; a per-prop palm-gap probe; check-hand-head, check-lipsync, check-vis and anatomy adapted to `setting.kings1`.
7. **Next actions**: Pass C fits its shots to these word times (an arrival from inside the stable, the gift beats at 3/4 from the south). The builder applies X1-X7, then runs the §1 gates and the stills before the first `--draft`.
8. **Validation status**: inspected the handoff, PLAN.md, BRIEF.md, timing.json, words-mix.json, beats.json, PRODUCTION-CAPABILITIES.md and movement.md (lines 215-309). Not inspected: My World, the rig source code, and the real arm lengths of the cast. No renders, servers or GPU jobs were run.
