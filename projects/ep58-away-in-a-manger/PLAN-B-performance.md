# Ep 58 Away in a Manger: PLAN B (performance pass)
Task `2026-12-16T00-37-12-creative_director-B`, Creative Director (Opus), 15 Dec 2026. Planning only: no files edited except this plan, no credits, no servers, builds or renders.
Scope: arcs and habits per character, singer map, the purpose of each of the four song passes, teaching and clue actions with numeric gates. Everything is keyed to song times (`music/timing.json`, beats `phase 0.4334 + n x 0.6502 s`, 92.3 bpm; a 3-beat bar = 1.95 s, bars start 0.43, 2.38, 4.34 ...). No set and no shot list here. **Pass A (PLAN.md) owns the concept and places, and wins every conflict.** Places named below ("the manger", "the door", "the resting place") are performance roles that A can move; the times, gates and arcs should stay.
Direction mode: complete new work (PROC-07). Only the song and the user's five identities are kept.
Face style: one clearly drawn face for every human (CAST-08, BRIEF style decision); realism comes from cloth, wool, hair and fur. Natural adult proportions, eyes not oversized.

---

## 1. Completed work
- Read the handoff, BRIEF, `music/timing.json` (32 lines, every word time used here), the beat grid, the ep 57 pass B (format), PRODUCTION-CAPABILITIES, learnings (story.md "Ep 57 v4 review"; scenes.md "Ep 56 v6", "Ep 55 carried back", "Ep 57 v1", baby-lift lines of "Ep 2 V7 round 3"; movement.md baby carry and kneel lines; characters.md "Ep 55 v8", "Ep 56 v6", "Ep 57 v1"-"v3"; export.md baby fingers through cheek).
- Checked what the engine already has: the ep 56 code-built swaddled baby in a cradle (`Joy6Set.js`: breathing scale only), the ep 55 lamb (`Kings2Beast.js`, gentle realistic look), a jointed beast with a jaw and per-leg hip/knee/foot groups (`Kings1Beast.js`), cows in `TwelveAnimals2.js`.
- Compared five performance directions and chose one (2.1); wrote the cast bible, the singer map, the purpose of each pass with word-keyed actions, 18 teaching/clue actions with numeric gates, the clipping-by-design table and the interaction list.

## 2. Recommendations

### 2.1 Directions considered (score 1-5: story / learning / emotion / beauty / feasibility / asset cost, higher is better)
| # | Direction | S | L | E | B | F | A | Note |
|---|---|---|---|---|---|---|---|---|
| P1 | **One night, four gifts of care**: each pass someone gives the baby something (a bed, a friend, a mother's arms, the star's blessing); the cow's lowing is the clock that stirs the baby each pass, each time a little differently | 5 | 4 | 5 | 5 | 4 | 5 | the song's repeat becomes a gentle progression; one place, few props |
| P2 | Journey film: Mary and Joseph travel through the village for two passes and reach the stable in pass 3 | 3 | 2 | 3 | 4 | 3 | 4 | too close to ep 55's journey; the baby is unseen for half the film, breaking "asleep in the hay" |
| P3 | Animals' night: lamb and cow are the heroes, the family mostly still | 3 | 3 | 4 | 4 | 3 | 4 | animals have no sung lines (no brows, capabilities: partial faces); people become props |
| P4 | Lullaby teaching: Mary teaches the viewer bedtime steps (blanket, rock, hush, sleep) each pass | 4 | 5 | 3 | 3 | 5 | 5 | clear for toddlers but devotional tone gets lost; the same four steps four times is flat |
| P5 (own) | Star-led: the star's light moves across the stable and each pass lights a new member | 3 | 2 | 4 | 5 | 3 | 4 | a light event, not a performance; little for hands and faces |

**Chosen: P1, with P4's bedtime habits as the copyable toddler core (tuck, rock, hush, look up) and P5's star light as the pass-4 event.** Challenge to P1: the same "cattle lowing / baby wakes" lines come four times. Answer: each time the cow's call, the baby's waking and the comfort are different and grow (2.4): a tiny stir -> a smile at the lamb -> fully awake and held in Mary's arms -> a stretch under the star and back to sleep. The repetition is the toddler's handrail; what changes is who comforts and how.

### 2.2 Cast performance bible (3 people + 2 animals; nobody else)
Sizes are provisional: **arm length (AL), shoulder height, seat height and head radius are MEASURED on the built rigs before any key is written** (learnings "H is not the height", "reach is measured in arm lengths").

| Role | Size (provisional) | Personality | Want -> arc | Reaction delay (start -> end) | Resting habits (change every 6-10 s, blend >= 0.6 s) | Signature gesture | Lullaby movement |
|---|---|---|---|---|---|---|---|
| **Mary** | young adult, 1.60 m, headRatio 0.25, AL ~0.62 m | tender, calm, sings to the baby | tired, watchful, holds the baby close -> trusts the night: lets the lamb and cow near, ends at rest beside Joseph | 0.25 s throughout | one hand resting on the manger rim or on the linen (gap 0.01-0.02 m above the cloth); hands folded side by side in her lap; one hand smoothing her head covering's edge (hand >= 0.05 m from the face) | the tuck: two fingers-together hands smooth the linen from the baby's chest to his feet in 1.2 s | a slow side rock of the upper body, one per bar (1.95 s), +-5 deg, from the hips, never spine-only (MOVE-10) |
| **Joseph** | young adult, 1.74 m, headRatio 0.245, AL ~0.68 m, neat short beard (mouth fully visible) | quiet, practical, protective | busy keeping everyone safe (hay, lantern, lamb, door) -> stops working and simply watches; holds Mary's hand (pass 4) | 0.40 s -> 0.20 s (measured arc) | thumbs tucked in the belt cord; one hand on a beam or the manger post (contact declared); arms loose, weight on one leg | the open low hand: palm up at knee height, held still, for the lamb | a slower rock than Mary's (one per 2 bars, +-3 deg), starting 0.5 beat after her (never in unison) |
| **Baby Jesus** | code-built swaddled baby, 0.50-0.55 m long, head radius ~0.065 m, one tiny hand outside the linen by the chest | peaceful | asleep -> stirs -> smiles -> held and comforted -> blessed sleep | n/a | breathing 0.3 Hz (scale 1.0-1.012, existing); head rests turned 10-15 deg toward Mary's side | the wake: eyes open over 0.5 s, tiny hand opens, head turns <= 15 deg; never a cry (mouth only small O or smile) | rocked by Mary in pass 3 |
| **Little Lamb** | ep 55 lamb rig, ~0.55 m at the shoulder | shy, curious | outside, unsure -> trusts the family, sleeps beside the manger | 0.30 s (animal head turns) | ear flick every 4-7 s; head lift and sniff; tail wag on arrival only | the peek: head tilt 15 deg, one step forward, stop | none (animals do not dance) |
| **Gentle Cow** | rig per TwelveAnimals2 / Kings1Beast family, ~1.35 m at the shoulder | calm guardian, slow | already at home at its resting place -> keeps watch over the baby, last to sleep | 0.50 s (slow) | chewing (jaw 0.02 m open, 1 cycle per 1.3 s) in calm windows only; tail swish every 5-8 s; ear flick | the low: head lifts 15-20 deg over 1.0 s, jaw opens 0.03-0.04 m, held 1.0 s, settles over 1.2 s (no moo in the song: the lowing is shown, not heard) | none |

Gates per character: (a) a person's resting habit changes at least every 10 s while not performing a keyed action; (b) a weight shift (hips sideways 0.02-0.03 m, standing only) every 3.0-4.5 s (slower than ep 57: lullaby); (c) chest takes 40% of every look yaw (MOVE-12); (d) on every two-hand action the second hand is 0.09 s late with a small offset; (e) Mary's and Joseph's gesture peaks never within 0.10 s of each other; (f) nobody holds one spot more than 12 s without a stated reason, and seated or kneeling people still breathe (chest 0.005 m) and shift their gaze every 4-6 s; (g) animal heads never freeze longer than 6 s (MOVE-05: no frozen-doll idles).

### 2.3 Singer map (0-288.9 s)
The voice is not identified (BRIEF). **Before lip keys are written the builder listens once to 32.5-40.0 and 65.0-72.4: if the recording is clearly one woman, every line is Mary's and Joseph's mouth stays closed (he listens); if there is a man's voice or a choir, use the map below.** Mouths move only for the listed singers (STORY-03); the baby, lamb and cow never mouth words. Mouths closed (jaw <= 5% of sung amplitude) in all instrumentals: 0-16.70, 47.84-49.28, 80.74-86.38, 149.80-151.48, 215.04-217.34, 283.54-288.92.

| Time | Lines | Singer (mouth) | Listener does |
|---|---|---|---|
| 16.70-32.46 | P1 L0-L1 | Mary | Joseph works (2.5 P1), glances at her on "Jesus" 27.88 |
| 32.46-40.00 | P1 L2 "The stars in the sky..." | Mary | Joseph looks up with her |
| 40.00-80.74 | P1 L3-L7 | Mary | Joseph listens: gaze to Mary or the baby, small nods on bar starts |
| 86.38-101.40 | P2 L8-L9 | Mary | Joseph busy with the lamb |
| 101.40-108.96 | P2 L10 "The stars in the sky..." | **Joseph** (his first line: the star watcher) | Mary looks at Joseph, then up |
| 108.96-134.08 | P2 L11-L13 | Mary | |
| 134.08-141.58 | P2 L14 "I love Thee... look down from the sky" | **Joseph** | Mary holds his look on "Thee" 135.66 |
| 142.00-149.80 | P2 L15 | Mary | |
| 151.48-215.04 | P3 all | Mary (a mother's lullaby to the child in her arms) | Joseph at the door then back (2.5 P3) |
| 217.34-232.40 | P4 L24-L25 | Mary | |
| 232.40-240.18 | P4 L26 "The stars..." | Joseph + Mary together | |
| 240.72-265.78 | P4 L27-L29 | Mary | |
| 265.78-283.54 | P4 L30-L31 | Joseph + Mary together, side by side | |

Facing rule for a lullaby (resolves "singers face the lens" vs "people face what they sing about"): **the manger (or the baby in her arms) is placed between the singer and the lens side**, so looking at the baby keeps the face to the camera: singer face yaw <= 30 deg to the lens, head pitch down <= 25 deg so eyes and mouth stay readable; listeners yaw <= 60 deg. Gates: FACE-02 lip check on every sung line (mouth >= 85% of the sung amplitude: soft singing is still a full lip-sync), no mouth moving outside the rows, the heard singer is in the picture on every line (Pass C must frame them).

### 2.4 The four passes: one purpose and one discovery each
| Pass | Time | Purpose ("a gift of care") | Discovery | Cow's lowing -> baby's waking -> comfort |
|---|---|---|---|---|
| Intro | 0-16.70 | arrival: Mary and Joseph bring the newborn to the stable | the cow is already there, calm | |
| 1 | 16.70-80.74 | **a bed**: Joseph makes the hay bed, Mary lays the baby down | the stars through the opening | cow lifts its head and lows -> a tiny stir (eyes open 2 s) -> Mary's hand on the linen; Joseph sits to watch |
| Break | 80.74-86.38 | the lamb wanders in from the night | someone new at the door | |
| 2 | 86.38-149.80 | **a friend**: Joseph welcomes the lamb to its resting place beside the manger | the star's first beam on the manger (102.56) | cow lows, lamb answers -> baby wakes and smiles at the lamb -> the animals settle close |
| Break | 149.80-151.48 | Joseph rises and goes to the door (the protector's turn) | | |
| 3 | 151.48-215.04 | **a mother's arms**: the baby wakes fully and Mary holds and rocks him | Joseph at the door sees the star above the stable | cow lows -> baby fully awake, hand opens -> Mary lifts him, rocks, lays him down asleep |
| Break | 215.04-217.34 | stillness, everyone close | | |
| 4 | 217.34-283.54 | **a blessing**: the star's light settles on the manger; everyone at rest together | the star brightens on "stars" 233.66 and the halo glows on "look down" 237.24 | cow lows softly and lays its head down -> a sleepy stretch -> Mary and Joseph hold hands; lamb, cow and baby asleep |
| Outro | 283.54-288.92 | goodnight: stillness and breath | | |

Story links shown (STORY-01): the hay Joseph carries is the hay the baby lies on; the lamb Joseph welcomes is the lamb the baby smiles at; the star Joseph sees from the door (P3) is the star that blesses (P4). No activity runs over 40 s unchanged (longest: P3 Mary holding, 193-208 = 15 s, with three changes inside).

### 2.5 Word-keyed performance per pass (the copyable core + what changes)
**Copyable core (same every pass, so toddlers learn it):** "**Away** in a manger" = a look to the manger (head leads, chest follows); "**stars** in the sky" = both people look up (head pitch >= 20 deg) and one open hand lifts out-up (0.3 AL up, 0.6 AL out, never above shoulder + 0.15 m); "**look down**" = eyes return to the baby; "**asleep** in the hay" = a soft hush: Mary's hand flat on the linen, head tilt 8 deg; "**lullaby**" = the slow rock (Mary). What changes per pass is who acts, the object of care and the place of the hands.

**Intro (0-16.70)**: cast on screen within 3 s (STORY-02). Mary carries the swaddled baby in both arms (hands at the baby's sides, baby at chest height, his head on her left upper arm), Joseph beside her holding a lit lantern in his far-from-Mary hand (lanes >= 0.55 m apart: robe widths); they walk in from outside the frame (SCENE-01) <= 0.5 m/s, 2-step stop by 8.2; 8.24 Joseph sets the lantern on a post or ledge (A places it; height 1.0-1.3 m, reach <= 0.85 AL); 10.19-12.6 Mary sits on a hay bale by the manger (staged sit: turn, step back, lower, 2.0-2.5 s, robe weighted to the thighs); 14.09 the cow turns its head to them (0.5 s delay); 16.04 Mary looks at the manger. The cow is at its resting place from 0 s; the lamb is outside, out of shot (A places it on its route).

**Pass 1, "a bed" (16.70-80.74)**
- 18.10 "way" Joseph lifts an armful of fresh hay (two hands under it, carry ramp 0.9 s) -> 20.38 "manger" he lays it in the manger; 22.24 "crib" two flat-hand pats on the hay; 24.16 "bed" he smooths the cream linen over the hay (T1).
- 28.92 "laid" -> 30.44 Mary lays the baby down (T2), 30.90 "sweet" her hand smooths the linen by his head, 31.66 "head" she withdraws it down-and-out.
- 33.50 "stars" both look up (Mary yaw <= 30 deg to the lens), Joseph's open hand up; 37.26 "down" eyes to the baby.
- 41.28-47.84 "little Lord Jesus, asleep in the hay": Joseph steps to Mary's side (2 steps, <= 0.4 m/s) and rests one hand on her shoulder at 44.26 "asleep" (gap 0.01-0.03 m above cloth); Mary's hush on the linen.
- 50.68 "cattle" the cow lifts its head; 52.74 "lowing" the low (T5); Joseph turns his head to the cow (0.4 s delay), smiles.
- 56.32 "wakes" the baby's eyes open for 2.0 s, tiny hand opens (T6, level 1); 58.34 "little" Mary leans in (lean <= 12 deg).
- 62.10 "crying" Mary's gentle head shake (2 x +-6 deg yaw, 0.9 s) with a smile; 63.5 the baby's eyes close.
- 66.04 "love" Mary's hand on her heart (hand-chest gap 0.01-0.03 m); 69.88 "down" (from the sky) Joseph looks up, then to the baby.
- 73.52 "stay" Joseph sits on a second low bale or step beside Mary (staged sit, done by 76.2 "crib"); 78.20 "lullaby" Mary's rock begins; Joseph's rock starts 0.33 s later.

**Break (80.74-86.38): the lamb arrives.** The lamb walks in from outside the frame (calm diagonal-pair walk, <= 0.4 m/s, heading <= 95 deg/s), stops at the threshold (2-step stop by 83.5); 83.9 its peek (head tilt 15 deg); 84.3 Joseph notices (head 0.4 s delay, then chest) and smiles; 85.2 Mary looks too.

**Pass 2, "a friend" (86.38-149.80)**
- 86.38-89.5 Joseph stands up (staged stand 2.0-2.5 s); 91.02 "crib" he crouches (<= 0.2, robe: no kneel, characters.md Ep 57 v1) at >= 1.0 m from the lamb with the open low hand (T7); 92.94 "bed" the lamb takes two steps to him.
- 94.44-99.4 Joseph walks the lamb to its resting place beside the manger (lamb on his far side from the lens; both <= 0.35 m/s; Joseph's hand over the lamb's back at 0.02-0.04 m, never inside the wool); 99.36 "down" the lamb settles (T8); 99.82 "sweet" Mary's hand to the lamb's head (pat T9); 101.0 Joseph returns to his seat (stand -> 2 steps -> sit, finished by 104.5; he may sing standing if the sit cannot finish: then he sits at 109-111).
- 102.56 "stars" **Joseph's first line**; the star's first beam reaches the manger (light event, A/C choose how); everyone looks up, the lamb and cow too (staggered by their delays); 106.20 "down" all eyes to the baby.
- 113.14 "asleep" the cow lowers its head toward the manger (muzzle stops >= 0.35 m from the baby, T10); Mary sees it and smiles (no fear).
- 119.74 "cattle" + 121.72 "lowing" the cow lows; 122.5 the lamb lifts its head in answer (the duet).
- 125.36 "wakes" the baby's eyes open (level 2), head turns 15 deg toward the lamb; 131.16 "crying" the baby smiles (T6); 131.8 the lamb's ear flick and step closer (stops >= 0.25 m from the manger and from Mary's robe).
- 134.08-141.58 **Joseph's second line** "I love Thee...": 135.10 "love" his hand on his heart; 135.66 "Thee" Mary meets his eyes (held 1.2 s, smiles); 139.04 "down" (from the sky) Joseph's open hand up to the star.
- 142.70 "stay" the cow's head returns to its rest, the lamb's head lowers onto its forelegs (or head-low stand, 2.9); 145.32 "watching" all gazes to the baby; 147.46 "lullaby" the rock; baby's eyes closed by 148.5.

**Break (149.80-151.48):** Joseph rises (stand begins 149.0) and turns toward the door (step-turn, head leads).

**Pass 3, "a mother's arms" (151.48-215.04)**
- 151.48-158.5 Joseph walks to the door or opening (<= 0.45 m/s, faces his travel <= 75 deg); 158.48 "bed" he stops and looks out at the village and the night (his back may be to the lens only in a shot of the view; on Mary's lines the camera is on Mary, C).
- 159.8-166.86 Mary alone with the baby: 164.14 "down" she tucks the linen (the tuck); 166.08 "head" hand at the linen by his head (gap 0.01-0.02 m).
- 168.16 "stars" Joseph at the door looks up and sees the Star of Bethlehem directly above the stable (the discovery, T11); 171.68 "down" he looks back toward the manger and smiles; Mary looks up through the opening at 168.5 (0.25 s later than her cue would be on her own line: she follows his gaze).
- 174.54-182.6 Joseph walks back (<= 0.45 m/s), stands behind-beside Mary (not behind her head from the lens: CAM-03) by 180.0; 178.42 "asleep" Mary's hush.
- 186.50-188.34 the cow's longest low; 190.96 "wakes" the baby fully awake (level 3: eyes open, hand opens and lifts 0.04 m, head turn 15 deg, a small O mouth 0.6 s, never a cry face).
- 192.44 "But" -> 195.70 Mary lifts the baby from the manger into her arms (T3, 2.0-2.5 s), holds him at her chest, his face toward the lens side.
- 196.92 "crying" the baby looks up at Mary and smiles; Mary smiles back; 198.44-207.0 Mary rocks him (one rock per bar, +-6 deg, the baby moves with her arms, no relative slip > 0.01 m).
- 200.58 "love" Mary bows her head toward his (faces 0.06-0.10 m apart: never touching, T4); 202.54 "Jesus" Joseph crouches beside them (<= 0.2) and rests his hand on Mary's shoulder; 204.54 "down" both look up to the star.
- 208.22 "stay" -> 210.12 "crib" Mary lays him back in the manger (T3 reversed); 210.62 "watching" both lean over (lean <= 12 deg); 212.96 "lullaby" Mary's hand on the linen, the baby's eyes close 213.5-214.5.

**Pass 4, "a blessing" (217.34-283.54)**
- 217.34 "Away" the star's light begins to grow over 4 s (light event, A/C); Mary notices first (0.25 s), then Joseph (0.20 s: his arc has caught up), the lamb, the cow (0.5 s).
- 220.16 "manger" the light settles on the manger; everyone looks at the baby; 229.64 "down" Mary's last tuck.
- 233.66 "stars" (sung by both) everyone looks up, the star sparkles (T12); 237.24 "down" everyone to the baby; the soft halo behind his head brightens over 1.5 s (SCENE-07).
- 244.38 "asleep" the lamb's eyes close (lids held, breathing continues).
- 252.22 "are" -> 253.24 "lowing" the cow's soft last low (half height: lift 8-10 deg), then it lowers its head to rest and closes its eyes (by 257).
- 256.90 "wakes" level 4: a sleepy stretch only (hand opens, eyes half-open 1.2 s, then closed); 262.98 "crying" a sleeping smile.
- 266.90 "love" (both sing) Joseph places his hand beside Mary's on the manger rim, then over hers (T13); 271.18 "down" a last look up to the star together.
- 275.12 "stay" Mary leans her head slightly toward Joseph (tilt 8-10 deg; heads >= 0.08 m apart); 280.44 "lullaby" both rock slowly together (Joseph 0.33 s later), smiles held, eyes on the baby.

**Outro (283.54-288.92):** no mouths; stillness and breathing; the star twinkles once at 285.0; Mary's eyes soften (half-lids 30% at most, never closed: she keeps watch); Joseph's head tilts toward Mary; the baby breathes. No walk-off.

### 2.6 Teaching and clue actions with numeric gates
Common gates for EVERY action below (measured on the posed rigs, not by reading code):
- **Word timing:** the action's peak within -0.05 / +0.15 s of the word's start in `timing.json`; actions longer than a word START before it so that the meaningful frame (contact, look, smile) lands on the word.
- **Reach:** palm target 0.55-0.85 AL from the shoulder, never above 0.90 AL; gesture hand = side of the target (MOVE-04); seated reach measured from the seated shoulder.
- **Hand and face clearance:** hand surface >= 0.05 m from any head except the listed touches; held objects (lantern, hay) >= 0.10 m from faces; hand inside clothes <= 0.02 m, 0% of frames over (`check-hands.mjs` method, MOVE-13); clasped or laid hands side by side, never crossed; **the baby's own hand >= 0.01 m from his own face and linen surface (export.md: baby fingers through the cheek)**.
- **Speeds:** watched hands <= 0.8 m/s (lullaby), peak <= 1.2 m/s; walkers <= 0.5 m/s (<= 0.35 m/s with the lamb); turns planned at 70 deg/s, gate 95; travel vs facing <= 75 deg; turn keys before every walk; sit/stand 2.0-2.5 s staged (MOVE-03/09).
- **Visibility (for C; performers must allow it):** singers' faces yaw <= 30 deg to the lens on their lines; every head >= 90% unoccluded; the baby's face fully visible (not under the rim, not behind a hand or the cow's head) on every "Jesus", "baby", "head", "asleep", "wakes" word; the named object (manger, star, hay, baby) fully in frame and >= 4% of frame height on its word (STORY-02, SCENE-08).

| # | Time (word) | Action | Who | Specific numeric gate |
|---|---|---|---|---|
| T1 | 18.10 / 20.38 / 22.24 / 24.16 | **making the bed**: hay carried, laid, patted, linen smoothed | Joseph | hay armful held between both palms (palm-to-hay <= 0.02 m), at belly height 0.20-0.30 m in front; laid from >= 0.10 m above the rim; pats: palm stops 0.00-0.01 m above the hay surface (declared contact), travel 0.06 m; hay level rises 0.08-0.12 m (prop state) and stays; linen lies on the hay with 0.00-0.01 m gap, no corner inside the manger wood |
| T2 | 28.92-30.44 "laid down" | **laying the baby down** | Mary (seated) | hands at the baby's sides/under (hand-baby <= 0.05 m every frame, never free of both hands); lowering 1.5-2.0 s on an arc, baby >= 0.05 m above the rim when crossing it, head never lower than the hips; contact with the linen at 30.44 +- 0.10; hands withdraw down-and-out over 0.6 s; baby on hay: gap 0.00-0.01 m, sinking <= 0.01 m |
| T3 | 192.44-195.70 lift; 208.22-210.12 lay | **lift into arms and lay back** | Mary | as T2, plus: one hand under the bottom and one behind the back/head (scenes.md Ep 2 V7); held at chest, baby centre 0.18-0.25 m in front of the sternum, no part of the baby inside her robe (0% frames > 0.01 m); Mary leans back 3-5 deg while holding (weight reads); baby face toward the lens side |
| T4 | 200.58 "love" | **mother's bow** | Mary + baby | head bows 10-15 deg; nose/forehead gap to the baby's head 0.06-0.10 m (no touch); held 1.2 s; both faces visible (yaw <= 45 deg) |
| T5 | 52.74, 121.72, 187.28, 253.24 "lowing" | **the cow lows** (4 forms: full, duet, longest, soft) | Cow (+ lamb at 122.5) | head lift 15-20 deg (P4: 8-10) over 1.0 s, jaw 0.03-0.04 m, held 1.0 s (P3: 1.8 s); muzzle >= 0.35 m from any head and from the baby; no neck or head inside the stall, beam or manger (collision with the real set mesh) |
| T6 | 56.32, 125.36, 190.96, 256.90 "wakes"; 62.10, 131.16, 196.92, 262.98 "crying" | **the baby wakes, never cries** (levels 1-4) | Baby | eyes open over 0.5 s; head turn <= 15 deg; hand opens/lifts <= 0.04 m, hand >= 0.01 m from face; mouth: small O <= 0.6 s or a smile, never a cry shape (no downturned corners, no squeezed eyes); on the "crying" word a smile is visible (smile morph >= 0.6); eyes closed again by the times in 2.5 |
| T7 | 91.02 "crib" | **Joseph welcomes the lamb** | Joseph, lamb | crouch <= 0.2 (no kneel in a long robe); open palm up at knee height, 0.55-0.70 AL forward, held still >= 1.5 s; lamb stops with its muzzle 0.08-0.15 m from the palm (no contact needed) |
| T8 | 99.36 "down" | **the lamb settles at its resting place** | Lamb | if the rig gets a staged fold (new code: front knees, then hind, 1.5 s, hooves planted, belly 0.00-0.02 m above the straw), else a head-low rest stand; resting place 0.8-1.0 m from the manger, >= 0.25 m from any robe |
| T9 | 99.82 "sweet" | **Mary's pat** | Mary, lamb | hand arrives from above-out, rests on the wool with 0.00-0.01 m gap (declared contact) for 1.0 s, leaves down-and-out; seated reach <= 0.85 AL (if not, the lamb settles closer: A moves the resting place, not the arm) |
| T10 | 113.14 "asleep" | **the cow looks into the manger** | Cow | head lowers 15-25 deg over 1.5 s; muzzle >= 0.35 m from the baby's head and >= 0.10 m from the manger wood; the cow's head never between the lens and the baby's face (C) |
| T11 | 168.16 "stars" | **Joseph sees the star from the door** | Joseph | standing still (no look while walking); head pitch up 25-35 deg, chest 40% of it, held >= 2.0 s; the star is in the same or the next shot, large, no roof over it (SCENE-08) |
| T12 | 233.66 "stars" | **the blessing** | everyone | all heads up within their delays (Mary 0.25, Joseph 0.20, lamb 0.30, cow 0.50 s); the star light event and halo on 237.24 (C); everyone's face lit near-white, red/blue 0.85-1.3 |
| T13 | 266.90 "love" | **hands together** | Mary, Joseph | Joseph's palm 0.00-0.01 m above Mary's hand (declared contact), hands side by side then his over hers, never crossing or inside each other; both on the manger rim (rim contact declared); held to 283.5 with gentle breathing only |
| T14 | every "stars" (33.50, 102.56, 168.16, 233.66) | **look up** (copyable) | people + animals | head pitch >= 20 deg, no yaw flicker overhead (Ep 55 v3 rule), open hand out-up 0.3 AL up / 0.6 AL out, children-safe: never above shoulder + 0.15 m |
| T15 | every "asleep" (44.26, 113.14, 178.42, 244.38) | **the hush** (copyable) | Mary | flat hand on the linen, gap 0.00-0.01 m (declared), head tilt 8 deg, held 1.5 s |
| T16 | every "lullaby" (78.20, 147.46, 212.96, 280.44) | **the rock** (copyable) | Mary (+ Joseph P1, P4) | one rock per bar (1.95 s; confirm the 3/4 bar by ear), +-5 deg from the hips; Joseph +-3 deg starting 0.33 s later |
| T17 | 0-16.70 | **arrival with the baby** | Mary, Joseph | carry as T3 while walking (no other body action), <= 0.45 m/s, lanes >= 0.55 m apart; sit with the baby: baby height change <= 0.20 m over the 2.0-2.5 s sit, hand-baby <= 0.05 m throughout |
| T18 | 8.24 | **the lantern set down** | Joseph | lantern grip handle across the palm (bind pose kept), set on its post or ledge with 0.00-0.01 m gap, then the hand leaves; lantern >= 0.10 m from his face during the carry, warm light only in the lantern itself (SCENE-02) |

### 2.7 Clipping by design (MOVE-01; `check-clipping.mjs 58` must report zero before v1)
| Risk | Designed out by |
|---|---|
| Robe or knees through the bale or the floor when sitting | measured seat height 0.40-0.45 m for Mary and Joseph; robe skirt weighted to the thighs (CAST-06/ep 57 v1); look at close front and side stills of the seated pose before keying |
| Kneeling in long robes | no kneels at all; crouches <= 0.2 only (characters.md Ep 57 v1) |
| Mary's knees or hands inside the manger | seated hip-to-manger edge >= 0.30 m; manger rim at 0.55-0.65 m (her seated elbow height +- 0.05; measure); reach into the manger <= 0.85 AL |
| Baby inside the hay or floating | baby's bottom surface 0.00-0.01 m on the linen; hay surface a prop state, not a sculpted guess (T1) |
| Baby's fingers in his cheek | baby hand pose with >= 0.01 m face clearance in every state (asleep, stir, wake, held) |
| Mary and Joseph overlapping | shoulder-to-shoulder gap >= 0.20 m when side by side; Joseph's hand on her shoulder is the only touch (declared) |
| Cow's head into the manger, a beam or a person | muzzle >= 0.35 m from heads and baby, >= 0.10 m from wood; cow body stays at its resting place (no walk) |
| Lamb into robes or the manger | >= 0.25 m from robes and manger; walk route planned through the stable's free floor (A) |
| Hands into wool, hay, linen | all contacts declared in the contact manifest with 0.00-0.01 m gap: hay pats, linen tuck/hush, lamb pat, shoulder hand, hands together, manger rim |
| Lantern into hands or face | handle-in-palm grip, >= 0.10 m from the face |

Every declared contact is listed (2.8); everything else is a solid. Re-run the check after any change (MOVE-01), never hide a clip with the camera.

### 2.8 Physical interactions (contact manifest input for the builder)
Carries: baby (Mary, 0-12.6 walking and sitting; 192.4-210.1 in her arms), hay armful (Joseph 17.5-20.6), lantern (Joseph 0-8.6). Lays: baby into the manger (28.9-30.4, 208.2-210.1); lift (192.4-195.7). Touches (declared, 0.00-0.01 m): hay pats 22.24; linen smoothing 24.16, 30.90, 164.14, 229.64; hush 44.26, 113.14, 178.42, 244.38; Joseph's hand on Mary's shoulder 44.26-49 and 202.54-207; lamb pat 99.82; Joseph's hand over the lamb's back 94.4-99.4 (0.02-0.04 m, not a touch); hands together 266.90-283.54; manger rim (Mary's resting habit). Sits: Mary 10.2-12.6; Joseph 73.5-76.2, stand 86.4-89.5, crouch 91.0-94.0, sit 101.0-104.5, stand 149.0-151.5, crouch 202.5. Animals: lamb walk 80.74-83.5 and 92.9-99.4, settle 99.36; cow head moves only. Nobody lies down (engine limit; the baby is a prop-like figure).

### 2.9 Movement requirements (summary for the build)
Engine family: `Xmas57.js` / `Joy6*.js` (`Person`/`Journey` rig: footfall walks from routes, step-turns with head and chest leading, staged sit/stand, crouch, two-bone IK hands, gaze, visemes, smile), `Joy6Hands.js` hand-body guard, ep 56 v6 baby prop from `Joy6Set.js` (adds new states), `Kings2Beast.js` lamb, a cow from the `TwelveAnimals2.js` / `Kings1Beast.js` family (jaw and leg groups exist). New code this pass needs: (1) baby states keyed to words: eyes open/closed, smile/small-O, hand open/lift, head turn; (2) baby attach/detach to Mary's hands for carry, lay and lift (hand-baby distance measured every frame); (3) hay level and linen as prop states; (4) lamb staged fold-down (optional; fallback head-low stand); (5) cow head-lift/jaw "low" clip and chewing idle; (6) a reaction-delay table that changes over time (Joseph 0.40 -> 0.20). Everything else exists. MOVE-11: frame strips of every movement class (walk, turn, stop, sit, stand, crouch, carry, lay, lift, pat, look up, rock, lamb walk/stop/fold, cow low) before any full draft.

### 2.10 Lighting (performance side only)
Faces read in every state: near-white key on faces, red/blue 0.85-1.3 (SCENE-02); warmth only in the lanterns and small windows. The star beam (102.56), the star's discovery (168.16) and the blessing (217.34-237.24) are light EVENTS the performers react to; Pass C owns how. The night stays deep blue but readable.

### 2.11 Asset needs
No paid calls, 0 Meshy credits. Code-built: hay armful, manger hay with levels, cream linen, lantern, two hay bales (seats). Characters: Mary and Joseph from the drawn-face builder (`projects/ep57-we-wish-you-a-merry-christmas/chars/`, cloth recipe `cloth57.py`/`outfit57.py`), new identities per the user's descriptions (dusty-blue robe, ivory head covering; beige and earthy-brown robes, neat beard); baby from the ep 56 v6 code baby with new states and the user's look (cream linen, soft dark-brown hair, round cheeks, one tiny hand outside); lamb from `Kings2Beast.js` (ivory wool); cow from the existing cow code, restyled brown-and-cream with a soft face. Each needs a `rig` clip row in `assets` before the first draft (CAST-05). Pass A decides the final list.

### 2.12 Artistic risks and how to avoid them
| Risk | Avoid it by |
|---|---|
| Four identical passes | each pass has its own gift, discovery and waking level (2.4); cow's low changes form each time |
| Lullaby reads static or "frozen dolls" | habits, breathing, weight shifts and gaze changes are gated (2.2 a-g); animals always have an idle |
| Baby waking looks like crying | mouth limited to small O or smile, eyes open not squeezed, a smile on every "crying" word (T6) |
| Baby handling looks unsafe or floats | both hands on the baby every frame, head support, chest-height hold, measured (T2, T3) |
| Cow is big and fills the foreground | stays at its resting place, only head moves, kept behind the manger line from the lens (scenes.md Ep 57 v1) |
| Joseph turns his back too long at the door | his door moment is 151.5-174.5 with Mary carrying the lines; his look-up is shown in profile or from outside (C) |
| Long robes clip when sitting or crouching | no kneels, measured seats, robe thigh weights, still checks before keys (2.7) |

## 3. Evidence
Files read: the handoff B, `BRIEF.md`, `music/timing.json` (all word times above), beat phase/period from `timing.json`, `projects/ep57-we-wish-you-a-merry-christmas/PLAN-B-performance.md` (format), `docs/guides/PRODUCTION-CAPABILITIES.md`, `client/src/engine/Joy6.js` and `Joy6Set.js` (baby prop: breathing scale only, cradle), `Kings2Beast.js` (lamb), `Kings1Beast.js` (jaw, leg groups), the cow file list (`TwelveAnimals2.js` and others).
Learning sections: story.md "Ep 57 v4 review" (all 18 points); scenes.md "Ep 56 v6", "Ep 55 carried back", "Ep 57 v1", baby lift (Ep 2 V7 round 3), baby scale in a pram; movement.md baby carry (`sideL/sideR`), kneel staging, gift giving; characters.md "Ep 55 v8", "Ep 56 v6" hands, "Ep 57 v1" coats (no kneels), "Ep 57 v2/v3"; export.md baby fingers through the cheek.
Rule ids applied:
- PROC-01/02: plan only; one draft preview later, no 4K. PROC-03: learnings loaded; new lesson below. PROC-05/12: no server, build or render started. PROC-06/07: Opus pass B of a split; complete new work (only song and identities kept). PROC-11: no new sources. PROC-13: ep 55/56/57 used only as builder and learning sources.
- STORY-01: four passes with a purpose and discovery each, arcs, singer map, actions written first; no activity over 40 s unchanged; links shown (hay -> bed, lamb -> smile, star -> blessing). STORY-02: cast within 3 s, one action per word, the named object in frame. STORY-03: song untouched, mouths only for the listed singers, closed in every instrumental, animals and baby never mouth words.
- CAST-02: three people differ in age, build, hair, silhouette; animals in one style. CAST-05: rig rows required. CAST-06/09: robes weighted, stills before keys. CAST-07: superseded by CAST-08 (BRIEF style decision), not applied to faces. CAST-08: drawn faces, the baby's cry never shown.
- CAM-01/03: face yaw and head-visibility gates, the lullaby facing rule (manger between singer and lens). SCENE-01: entrances are walks from outside the frame, cow present from 0 s, lamb walks in. SCENE-02: near-white faces, warmth only in lanterns. SCENE-05: every character has a station and a job. SCENE-07: sheltered, devotional manger place, halo. SCENE-08: star large and unroofed on its words.
- MOVE-01: clipping table and contact manifest (2.7, 2.8). MOVE-02/10: walk speeds, turns, staged stops. MOVE-03: staged sits and stands, no kneels. MOVE-04/13/14: gesture-hand side, side-by-side hands, both hands on the carried baby. MOVE-05: blended reactions, everyone reacts to the cow's low. MOVE-06: lamb arrives before it matters; animals out of the singer's frame at the climax 200.6-207 (C). MOVE-09/11/12: habits, rock styles that differ, frame strips of every class. FACE-02: 85% amplitude. FACE-03: builder default.
New lesson for the learnings (PROC-03): "In a lullaby the singer looks at the baby, not the lens: place the cradle between the singer and the camera so looking down keeps the face readable (yaw <= 30, pitch <= 25); and when the song repeats the same event every pass (the baby wakes), grade it in levels so it grows." (to add to story.md by the builder; this pass edits no learnings file).

## 4. Assumptions
- The recording can carry a second singer (Joseph's four lines); if it is clearly one woman, Mary sings everything (2.3).
- Pass A keeps one stable with a manger, a door or opening that shows the star, two resting places and a seat; if A's places differ, the times, levels, gates and arcs apply to its places.
- The song is in 3/4 (bar 1.95 s); confirm by ear before keying the rocks.
- AL, seat heights and head radii are provisional until measured on the built rigs.
- The cow and lamb rigs can lift and lower their heads and open the jaw without new rigging.

## 5. Unresolved issues
- Singer identity (one listen needed).
- The lamb's fold-down does not exist (fallback: head-low rest stand); the cow lying down is not planned.
- Baby states (eyes, smile, hand) and the baby carry/lay/lift are new code; if the carry fails its gate, the fallback for pass 3 is Mary leaning over the manger with her hand on the linen and rocking the manger gently (+-2 deg), and the pass-1 lay becomes "the baby is already in the manger when Mary sits" (then intro carry is dropped too).
- No finger poses exist: no pointing; all gestures are open hands.

## 6. Technical dependencies
`Xmas57.js`/`Joy6*.js` rig family, drawn-face builder and cloth recipe (ep 57 chars), the ep 56 v6 baby prop, `Kings2Beast.js` lamb, existing cow code, `rig` clip rows in `assets` (CAST-05), checks: `tools/checks/check-clipping.mjs 58`, `check-hands.mjs`, `check-vis.js`, `check-lipsync.js`, `tools/checks/anatomy.js`, `check-hand-body.js`, `check-hand-head.js`, stage-check `planted`.

## 7. Next actions
1. Merge with Pass A (concept and places, wins conflicts) and Pass C (camera and light); write the shot list against 2.4-2.6.
2. One listen to settle the singer and the 3/4 bar.
3. Build and measure the cast (AL, shoulder, seated heights, head radii), replace the provisional numbers; frame strips of every movement class before any draft (MOVE-11).
4. Put the 2.2, 2.6 and 2.7 gates into the stage check; `check-clipping.mjs 58` to zero; run on `--draft` previews only, one delivered v1 (PROC-01). Coordinate with other sessions before any server start or preview (PROC-05/12).

## 8. Validation status
Inspected: every lyric time used here against `timing.json`; beat grid from its phase and period; the engine files for the baby, lamb and beast rigs (by grep, not run). Not inspected: the audio (singer identity, metre), the built rigs (no measurements possible in a plan), Pass A's PLAN.md (did not exist when this pass finished), My World (no server use). No checks were run; all gates are targets for the build.
