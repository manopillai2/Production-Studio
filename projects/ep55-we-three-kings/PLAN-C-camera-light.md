# Ep 55 "We Three Kings": CAMERA, LIGHT AND RENDER-TIER PASS (Pass C, creative director, 12 Dec 2026)
Task: `handoffs/2026-12-12T17-00-43-creative_director-C.md`, plus the lead's instruction to write the shot list (about 90-110 shots). Pass A asked for this list too (`PLAN.md` §8.7).
Builds on `PLAN.md` (locked; it wins conflicts) and `PLAN-B-performance.md`. Its corrections X1-X7 are applied: Caspar walks 94.6-105.4, Balthazar walks 135.4-146.4, Lila starts at 78.0, Melchior opens the lid standing at 70.82 and lands the gift at 76.4, Mary stands to lift the baby, Joseph uses J2, and Tobi beckons from the pool.
Cuts land on song seconds from `music/timing.json`: word onsets in the verses and choruses (the reprise now has word times, so 210.54-236.02 cuts on them) and `beats.json` grid beats in the instrumentals (8-beat phrases of 3.344 s in the swell and outro). Nothing was rendered. Every row is a starting value that the per-shot stills sweep must confirm (CAM-01, CAM-02).

---
## 0. Row format (machine use)
- **Coordinates** are world metres from PLAN.md §4: x is east, y is up, z is south. Heading 0 is north and 180 is south. The ground is y 0 in Zones A and C. **In Zone B (rows 16-18) y is the height above the dune ground under that xz.** The builder adds the sampled ground height.
- **Proposed stage key** `shot.camera.kings`, the same as Toy5's `camera.toy` (Toy5.js l.363-375): `{from:[x,y,z], look:[x,y,z], fov, to?, look2?, fov2?, follow?, linear?}`. Easing is 0.7 smoothstep plus 0.3 linear over the shot.
- `follow: '<actor>'` adds that actor's xz displacement since the shot start to both `from` and `look`. It is the full-weight version of Toy5's `frame:'santa'`. On follow rows, `to`/`look2` show the expected end and are used only if follow is not built.
- **Light** names a preset from §3 (`lighting.cine` plus `lighting.grade`). `A→B` means `lighting.keys` blended by song time over the shot. `lighting.keys[].t` is shot-local, so the builder subtracts t0.
- **HQ** holds the per-shot `lighting.hq` values from §4. Blank means the defaults: `ao 0.5, aoR 0.35, env false`, no shaft. `dof` is `camera.dof`; blank means `'auto'`.
- **Size** codes: EWS, WS, MS, MCU, CU, ECU, INS (insert). Lens rule (scenes.md "Toddler framing"): close-ups use fov 28-31 at 1.5-2.2 m, groups use fov 33-42 at 3-6.5 m, and nothing sits within 1.5 m of the lens inside the view.

## 1. Camera families and move vocabulary
| Family | Use | Height / lens | Rule |
|---|---|---|---|
| F1 Sky insert | the star on "star / light / heav'n" words | y 0.4-1.0, fov 38-52, looking up | ≤ 2.4 s, at most one per section, no cast in frame (exception list §6) |
| F2 Child eye | Tobi and Lila close-ups | y 0.75-0.95, fov 28-32 | lens on the side the child faces (CAM-01) |
| F3 Giver 3/4 | each king's gift beat | y 1.0-1.15, fov 30-34, 2.0-2.3 m SSW of the kneel mark | kneelers face 235, so the camera stands at a bearing of about 200-215 from the king (≤ 35 deg off his face) |
| F4 Stable front | group and chorus shots | y 1.3-1.6, fov 36-42, 4-6.5 m south | camera y ≥ 1.5 when the kids kneel, so Mary's head clears Tobi's (measured margin 0.068 rad) |
| F5 Inside reverse | arrivals and walk-ins, from inside the stable looking SE | y 1.25-1.45, fov 32-36 | only while W1/W2 are empty or out of view; the posts may frame the view (≥ 3 m away) |
| F6 Track | walks: caravan, Tobi, kings | y 1.1-1.6, fov 30-34, 3/4 front | follows the subject at the subject's speed (≤ 0.6 m/s); never crosses the walk line |
| F7 Crest silhouette | Zone B | y 0.5, fov 40 | dark figures against the moonlit pale dune, with the starfield above |
| F8 Count insert | the gift row, slots 1-3 | y 0.7, fov 32-36, 1.7 m south of the row | the giver's face at the top of the frame; all landed gifts in frame |
| F9 Town wide | geography, dawn sweep, ending | y 3-7.5, fov 40-42 | slow crane only |

Moves: a push-in or pull-out ≤ 0.15 m/s (≤ 0.10 in V4), a pan ≤ 6 deg/s (≤ 4 in V4), a crane ≤ 0.25 m/s, an fov change ≤ 2 deg/s, and a tilt to the star ≤ 10 deg/s. There is no roll, no hand-held float, no zoom snap and no whip pan. One move per shot at most. A shot with a lyric-timed action stays still, so the action reads (rows 9 and 61). Consecutive shots never repeat a camera position (the same-framing gate from scenes.md "Ep 52"). Reused setups are always separated by another shot.

## 2. Shot list (90 shots, 269.3 s, average 3.0 s)
| # | t0 | t1 | cut on | Size | Subject and action (word@time) | from | look | fov | move | Light | HQ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 3.19 | start / beat 7 | EWS | Oasis camp at lavender dusk: tents, pool, palms, camels at the hitch | [55.0,5.5,14.0] | [39.0,2.0,-3.0] | 40 | to [53.5,4.2,12.8] (crane down) | L1 | ao .45 aoR .5 |
| 2 | 3.19 | 6.12 | beat 7 / 14 | MS | Balthazar steps out through his tent door centre (5.0) | [44.1,1.5,-3.4] | [45.1,1.3,-6.2] | 32 | to [44.2,1.48,-3.7] | L1 | |
| 3 | 6.12 | 8.63 | beat 14 / 20 | INS | The star fades in low in the west over the lane dunes (no cast) | [38.4,0.45,1.9] | [20.0,5.0,-2.4] | 38 | still | L1→L2 | dof off; sparkles star rate .35 |
| 4 | 8.63 | 10.30 | beat 20 / 24 | MS 2-shot | Tobi at the pool gasps (9.0) and points west with his right hand; Balthazar behind, hand on heart (9.2) | [36.0,1.3,1.5] | [42.5,0.9,-3.0] | 34 | to [36.6,1.25,1.1] | L1→L2 | |
| 5 | 10.30 | 12.39 | beat 24 / 29 | WS | The camp wakes: Caspar steps out (11.0) and bounces (11.4); Tobi beckons (10.5); Balthazar walks | [31.5,1.6,2.5] | [40.5,1.3,-5.5] | 38 | look2 [41.5,1.3,-5.0] | L1→L2 | ao .45 |
| 6 | 12.39 | 15.32 | beat 29 / 36 | MS | Tobi beckons toward Melchior's tent (14.5), lantern in his left hand | [38.6,0.9,-0.4] | [40.6,0.85,-0.9] | 30 | still | L2 | |
| 7 | 15.32 | 19.08 | beat 36 / 45 | MCU→MS | Melchior steps out slowly, stretches (15.2-16.4) and walks toward the bench; belly pat (19.0) | [35.0,1.4,-0.6] | [35.3,1.35,-4.2] | 30 | to [34.8,1.4,0.0], fov2 33 | L2 | |
| 8 | 19.08 | 21.46 | beat 45 / We | WS | The kings reach their bench marks facing south; Tobi walks past in front | [37.6,1.35,4.2] | [37.6,1.2,-2.0] | 34 | still | L2 | |
| 9 | 21.46 | 26.10 | We / are | MS | COUNT: on three@22.86, kings@23.68, of@24.44 each king in turn steps forward, hand on heart; all three heads in frame | [37.6,1.4,1.7] | [37.6,1.3,-1.95] | 33 | still | L2 | |
| 10 | 26.10 | 29.88 | are / We | MS 3/4 | "Bearing gifts": each lifts his gift with both hands on gifts@28.62 | [38.6,1.0,1.0] | [37.6,0.8,-1.7] | 32 | to [38.45,1.0,0.6] | L2 | |
| 11 | 29.88 | 33.26 | We / field | MS | Tobi at the head of the caravan, lantern high ("afar"); the kings behind turn west | [37.0,0.95,1.7] | [35.6,0.9,-0.7] | 31 | still | L2 | |
| 12 | 33.26 | 35.32 | field / moor | WS | Field and fountain: pan from the barley to the fountain as heads turn; the caravan sets off (34) | [30.0,1.7,9.6] | [34.0,0.6,3.5] | 36 | look2 [41.5,1.0,-2.0] (5.8 deg/s) | L2 | ao .45 aoR .5 |
| 13 | 35.32 | 37.72 | moor / following | MS | The caravan walks west toward the lens; Tobi's hand sweeps to the scrub (35.32) and the ridge (36.18) | [27.5,1.2,2.8] | [33.5,1.1,1.6] | 34 | to [26.2,1.2,3.0] (backs away on the lane) | L2 | |
| 14 | 37.72 | 39.76 | following / star | MS track | Tobi and the kings in 3/4 front, camels behind | [31.8,1.1,5.0] | [33.4,1.15,1.6] | 34 | follow tobi (to [30.6,1.1,5.2], look2 [32.0,1.15,2.0]) | L2 | |
| 15 | 39.76 | 41.40 | star / zone cut | INS | The star over the dunes twinkles on star@39.76 (sky insert) | [31.0,0.4,4.2] | [11.0,5.0,-0.1] | 40 | look2 [11.0,5.7,-0.1] | L2 | dof off; sparkles star times [39.76] |
| 16 | 41.40 | 44.48 | Oh (zone B) / wonder | EWS | Dune crest: the caravan in a line under the star, dark against the moonlit dune, starfield above; lantern lift star@41.96 | [16.0,0.5,12.0] | [2.0,3.5,2.0] | 40 | still | L3 | shaft star [-150,45,-40] k .3; ao .4 aoR .5; dof .3 |
| 17 | 44.48 | 48.00 | wonder / star | MCU track | Tobi walking; lantern lift on star@45.24; smiling up | [4.8,1.15,4.8] | [7.1,1.0,2.5] | 30 | follow tobi (to [2.9,1.2,4.7], look2 [5.2,1.05,2.4]) | L3 | |
| 18 | 48.00 | 51.80 | star / Westward | MS track | The three kings with gifts, chin lift on star@48.0; Tobi at frame left | [2.6,1.6,6.2] | [7.5,1.5,2.6] | 34 | follow melchior (to [1.4,1.6,6.0], look2 [6.0,1.55,2.5]) | L3 | |
| 19 | 51.80 | 53.58 | Westward (zone C) / leading | WS | Bethlehem lane: the caravan comes in from the east and Tobi points ahead; lit windows | [-37.5,1.5,4.6] | [-30.0,1.3,1.6] | 36 | still | L4 | ao .45 |
| 20 | 53.58 | 55.18 | leading / still | MS | Balthazar at the back of the kings; the three camels follow (gold camel with its head high) | [-29.5,1.5,5.2] | [-26.0,1.4,2.5] | 36 | look2 [-27.0,1.4,2.4] | L4 | |
| 21 | 55.18 | 57.00 | still / Guide | INS | The star sinks toward the stable roof (sky insert) | [-36.5,1.0,11.0] | [-41.5,9.5,-5.0] | 50 | look2 [-41.0,8.5,-4.5] | L4 | shaft star k .35; dof off |
| 22 | 57.00 | 59.78 | Guide / perfect | WS F5 | From inside the stable: the caravan slows and stops on the arrival marks, faces lit | [-37.6,1.3,-4.2] | [-34.8,1.3,0.6] | 36 | still | L4 | ao .6 |
| 23 | 59.78 | 62.80 | perfect / Born | CU | Tobi in awe: looks up on light@60.88, gasps 61.0-62.7; kings soft behind | [-38.9,0.85,0.0] | [-37.2,0.9,1.0] | 29 | fov2 27 | L4 | dof 1.4 |
| 24 | 62.80 | 66.04 | Born / Bethlehem | WS | **REVEAL 1**: the holy family in the star beam; Mary smiles (63.4), Joseph nods (63.6), the donkey turns (63.0); Melchior walks into frame right at about 65.3 | [-40.2,1.3,2.2] | [-39.0,1.0,-2.2] | 42 | to [-40.0,1.25,1.4], fov2 40 | L4 | shaft star k .35; ao .6; motes |
| 25 | 66.04 | 68.00 | Bethlehem / Gold | MS F5 | Melchior carries the casket to the threshold; kings and Tobi behind | [-38.9,1.45,-3.4] | [-37.0,1.35,-0.8] | 34 | still | L4 | ao .6 |
| 26 | 68.00 | 70.82 | Gold / crown | MS | Melchior presents the casket on Gold@68.0; Mary and Joseph (nod 68.6) look on; giver and receivers in one frame | [-39.6,1.35,1.6] | [-38.9,1.05,-2.2] | 38 | still | L4 | env@[-38.0,0.9,-1.45] rate 2; shaft .3; ao .6 |
| 27 | 70.82 | 72.80 | crown / King | MCU | The lid opens on crown@70.82 and the gold gleams; Melchior smiles and starts toward K1 (71.2) | [-39.3,1.15,-0.6] | [-37.95,1.0,-1.45] | 30 | look2 [-38.4,1.0,-2.5] | L4 | env@[-38.0,0.9,-1.45] rate 4; sparkles [70.82] at casket; dof 1.4 |
| 28 | 72.80 | 75.78 | King / ceasing | MS | "King forever": he carries the open casket to K1 and kneels (74.6-75.6); Mary watches | [-40.5,1.05,-0.2] | [-39.4,0.8,-3.1] | 38 | still | L4 | ao .6 |
| 29 | 75.78 | 78.20 | ceasing / over | INS F8 | **GIFT ONE** on slot 1 (let go 76.4), an open palm and a nod; his face at the top of the frame | [-39.6,0.7,-1.3] | [-39.0,0.5,-2.9] | 32 | to [-39.5,0.68,-1.6] | L4 | env@[-39.15,0.2,-3.0]; sparkles [76.4] slot 1; dof 1.2 |
| 30 | 78.20 | 81.86 | over / O | MS | Melchior bows (77.2-79.6) and rises (80.0-81.4, belly pat 81.0); Mary and Joseph smile; all three faces 3/4 | [-40.9,1.25,0.4] | [-39.5,0.85,-3.2] | 38 | still | L4 | ao .6 |
| 31 | 81.86 | 84.82 | O / wonder | WS | Welcome chorus: the stable group sings; the adults' Star Gesture on star@83.34; Melchior walks to W1 | [-41.4,1.3,1.4] | [-39.0,1.1,-3.2] | 38 | still | L4 | shaft .3 |
| 32 | 84.82 | 87.86 | wonder / Star | MS | Lila walks INTO frame from the left (about 85.5) with her lamb, shy, past the well | [-43.0,0.9,3.9] | [-44.2,0.8,0.4] | 30 | look2 [-43.6,0.8,0.2] | L4 | |
| 33 | 87.86 | 93.04 | Star / Westward | WS | Tobi walks in from frame right and Lila from the left; they meet at the stable front | [-42.0,1.2,4.4] | [-41.4,0.9,0.2] | 36 | still | L4 | |
| 34 | 93.04 | 96.24 | Westward / still | MS | "Westward": Mary and Joseph turn to the newcomer with slow smiles | [-39.5,1.2,-1.0] | [-40.9,1.1,-3.5] | 34 | still | L4 | ao .6 |
| 35 | 96.24 | 100.90 | still / perfect | MS 2-shot | The kids: Lila sings from still@96.24, Tobi holds out an open palm (98.12), Lila peeks (98.6) | [-41.3,0.85,1.0] | [-41.1,0.75,-0.9] | 30 | still | L4 | |
| 36 | 100.90 | 103.09 | perfect / beat 246 | WS | "Light": the children turn to the manger (102.02); the beam glows; Caspar comes in between the posts (right) | [-39.4,1.25,3.2] | [-39.4,1.0,-2.6] | 40 | to [-39.4,1.5,3.3] | L4 | shaft .4; motes |
| 37 | 103.09 | 105.40 | beat 246 / kneel | MS F5 | Break: Caspar walks toward the inside lens to K2 | [-39.3,1.35,-4.7] | [-37.0,1.2,-1.4] | 34 | still | L4 | ao .6 |
| 38 | 105.40 | 108.36 | kneel / offer | MCU F3 | Caspar kneels (105.4-106.6) and holds up the box on Frankincense@106.24 | [-39.0,1.0,-0.7] | [-38.5,0.85,-2.9] | 32 | still | L4 | env@[-38.6,0.9,-2.9]; ao .6 |
| 39 | 108.36 | 110.64 | offer / Incense | MCU low | The lid opens on offer@108.36; the white smoke ribbon rises (109.0), and the lens tilts up with it | [-38.9,0.7,-0.8] | [-38.35,1.25,-2.9] | 34 | look2 [-38.9,2.4,-3.6] | L4 | shaft .35; motes |
| 40 | 110.64 | 112.94 | Incense / a | WS | Caspar very still (profile, face up); Mary and Joseph watch the smoke reach the roof gap | [-36.8,1.25,-0.9] | [-39.2,1.4,-3.2] | 36 | still | L4 | shaft .35; ao .6 |
| 41 | 112.94 | 115.74 | a / Prayer | INS F8 | **GIFT TWO** on slot 2 beside the gold (let go 113.0); an open palm | [-39.3,0.7,-1.3] | [-38.85,0.5,-2.95] | 32 | to [-39.2,0.68,-1.6] | L4 | env@[-38.8,0.2,-3.0]; sparkles [113.0] slot 2; dof 1.2 |
| 42 | 115.74 | 119.58 | Prayer / Raising | WS F4 | "Prayer and praising, all men raising": everyone's palms lift; only Caspar's mouth moves | [-40.0,1.35,3.6] | [-39.2,1.05,-2.3] | 40 | still | L4 | ao .6 |
| 43 | 119.58 | 122.06 | Raising / God | MS | Caspar rises (121.0-122.2) toward W2; Melchior behind; palms come down | [-39.0,1.1,-0.5] | [-38.0,1.2,-3.0] | 34 | still | L4 | ao .6 |
| 44 | 122.06 | 124.34 | God / O | WS tilt | "God on high": all look up; tilt from the group to the roof gap and the star | [-40.2,1.6,3.6] | [-39.4,1.0,-2.6] | 40 | look2 [-39.8,3.2,-4.0] | L4 | shaft .45 |
| 45 | 124.34 | 127.18 | O / wonder | MS F2 | Children's turn: Tobi and Lila kneel and give the baby the Star Gesture (125.64); Lila's first full smile | [-38.6,0.75,-1.6] | [-40.9,0.7,-2.6] | 34 | still | L4 | ao .6 |
| 46 | 127.18 | 130.26 | wonder / Star | WS | The adults sing and sway, watching the kids; the beam brightens on star@128.52 | [-41.4,1.3,1.4] | [-39.0,1.1,-3.2] | 38 | still | L4 | shaft .35→.45 keys |
| 47 | 130.26 | 132.92 | Star / beauty | MCU | Mary and the baby, smiling at the children | [-39.3,1.15,-1.4] | [-40.6,1.0,-3.7] | 28 | still | L4 | ao .6; dof 1.3 |
| 48 | 132.92 | 135.30 | beauty / Westward | INS | The star over the roof, its beam through the gap (sky insert) | [-37.0,0.8,6.0] | [-40.0,9.0,-4.0] | 52 | look2 [-40.0,8.0,-4.0] | L4 | shaft .5; dof off |
| 49 | 135.30 | 138.30 | Westward / still | WS F5 | Balthazar starts his walk from A3 (135.4), singing, jar in both hands; Caspar at W2 in the foreground | [-38.8,1.35,-4.6] | [-34.6,1.2,-0.4] | 34 | still | L4 | ao .6 |
| 50 | 138.30 | 140.48 | still / Guide | MCU F2 | Tobi kneeling and singing, lantern on the straw beside him | [-38.8,0.75,-1.4] | [-40.9,0.7,-1.95] | 28 | still | L4 | dof 1.3 |
| 51 | 140.48 | 143.24 | Guide / perfect | WS | The kids fold their hands; the lamb ambles out of frame left toward the well (140-146) | [-39.8,1.35,2.6] | [-39.8,1.0,-2.6] | 40 | still | L4 | shaft .3 |
| 52 | 143.24 | 146.40 | perfect / kneel | MS F5 | Balthazar comes in between the posts toward K3 | [-39.3,1.25,-4.4] | [-36.8,1.2,-1.4] | 32 | still | L4→L5 | ao .6 |
| 53 | 146.40 | 150.76 | kneel / bitter | MCU F3 | Balthazar kneels (146.4-147.5) and raises the purple jar on Myrrh@147.88, eyes on the baby | [-38.7,1.0,-0.7] | [-38.1,0.85,-2.95] | 32 | to [-38.6,1.0,-0.95] | L5 | env@[-38.0,1.0,-2.9]; ao .6 |
| 54 | 150.76 | 152.46 | bitter / Breeds | ECU high | The stopper lifts 4 cm on bitter@150.76 and goes back (151.6); the glaze shines | [-38.3,1.55,-1.5] | [-37.95,0.95,-2.6] | 28 | still | L5 | env rate 4; dof 1.4 |
| 55 | 152.46 | 156.72 | Breeds / gloom | INS F8 | **GIFT THREE** on slot 3 (let go 153.4): one, two, three in a row; hand on heart and a slow nod (154.2) | [-38.9,0.7,-1.2] | [-38.8,0.45,-2.95] | 34 | to [-38.85,0.68,-1.5] | L5 | env@[-38.8,0.2,-3.0]; sparkles [153.4] soft (opacity .6) |
| 56 | 156.72 | 160.08 | gloom / sighing | WS | Mary stands and lifts the baby on Sorrowing@157.7, then sits back with him; Joseph to J2, kneels; Balthazar kneels at right | [-39.6,1.5,1.6] | [-39.6,1.0,-3.0] | 34 | to [-39.6,1.48,1.3] | L5 | shaft .25; ao .6 |
| 57 | 160.08 | 162.94 | sighing / Sealed | MCU | Joseph's hand settles on Mary's shoulder on bleeding@161.06; heads bow and eyes close; Mary rocks the baby | [-38.75,1.05,-3.75] | [-40.9,0.95,-3.35] | 30 | still | L5 | ao .6; dof 1.2 |
| 58 | 162.94 | 166.54 | Sealed / O | WS F4 | Stillness; the star dims (163-166.5); Balthazar rises at K3 (165.0-166.5) | [-40.2,1.6,3.6] | [-40.0,0.95,-2.8] | 36 | to [-40.1,1.55,3.25] | L5 | shaft .25→.08 keys |
| 59 | 166.54 | 170.58 | O / behold | WS | DAWN: pale lilac to soft pink in the east; heads lift on glorious@167.88; Mary stands with the baby (168.0-170.5) | [-38.5,1.3,6.5] | [-39.5,2.2,-3.0] | 42 | to [-38.5,1.6,6.6] | L5→L6 | ao .5 |
| 60 | 170.58 | 172.60 | behold / King | MS crane | **REVEAL 2**: Mary raises the baby to shoulder height; the kids rise; Joseph stands behind her left shoulder | [-38.6,0.95,-3.9] | [-40.9,1.25,-3.35] | 32 | to [-38.6,1.25,-3.9], look2 [-40.9,1.55,-3.35] | L6 | ao .6 |
| 61 | 172.60 | 177.40 | King / heaven | MS low F8 | The 1-2-3 recap: each giver opens a palm to his gift on King@172.6 / God@174.5 / sacrifice@175.68; each gift glints on its word | [-39.4,0.8,-0.9] | [-38.4,0.75,-3.4] | 36 | still | L6 | env@[-38.8,0.2,-3.0] rate 4; sparkles [172.6] slot 1, [174.5] slot 2, [175.68] slot 3 |
| 62 | 177.40 | 179.46 | heaven / hallelujah | INS | "Heav'n": the star in the dawn sky over the roof (sky insert) | [-37.4,0.8,6.4] | [-40.0,9.0,-4.0] | 50 | look2 [-40.0,10.5,-4.0] | L6 | shaft .4; dof off |
| 63 | 179.46 | 181.58 | Hal / Hal | WS F4 | First Hallelujah: everyone's arms rise up and open; Caspar bounces | [-40.2,1.6,3.6] | [-39.6,1.2,-2.4] | 40 | still | L6 | |
| 64 | 181.58 | 183.52 | Hal / Hal | MCU | Caspar's playful joy; Melchior behind | [-37.7,1.45,-1.5] | [-36.6,1.45,-3.3] | 30 | still | L6 | |
| 65 | 183.52 | 185.60 | Hal / earth | MS | Melchior and Caspar, arms up, grandfatherly delight | [-39.25,1.4,-4.2] | [-36.7,1.4,-3.95] | 34 | still | L6 | ao .6 |
| 66 | 185.60 | 187.60 | earth / voice end | MS F2 | The kids clap on earth@185.6 / replies@186.28; Tobi hops | [-38.6,0.85,-1.5] | [-41.0,0.85,-2.2] | 32 | still | L6 | |
| 67 | 187.60 | 190.86 | voice end / beat 456 | EWS F9 | The first sunlight sweeps Bethlehem from the east; everyone begins to walk out | [-54.0,6.5,12.0] | [-34.0,2.5,-3.0] | 40 | to [-52.0,4.5,10.5] | L6 sweep | shaft sun [200,15,-20] k .45; ao .45 aoR .5 |
| 68 | 190.86 | 194.20 | 456 / 464 | MS low | The kids walk out toward the lens to the dance circle; the lamb trots back from the well | [-41.5,0.9,5.2] | [-41.3,0.8,0.6] | 34 | to [-41.5,0.9,5.6] | L6 sweep | |
| 69 | 194.20 | 197.55 | 464 / 472 | MS | Mary walks out of the stable with the baby into the morning light | [-39.0,1.35,2.6] | [-40.2,1.25,-1.6] | 32 | to [-38.9,1.35,3.1] | L6→L7 | |
| 70 | 197.55 | 200.89 | 472 / 480 | MS | Slow circle dance: Tobi and Lila with arms out, the lamb hop-bouncing; hop on the swell peak (200.4) | [-39.4,1.1,4.6] | [-41.5,0.7,2.0] | 34 | to [-40.2,1.1,5.0] (arc ≤ 4 deg/s) | L7 | |
| 71 | 200.89 | 204.23 | 480 / 488 | WS | The kings walk out of the stable to their finale marks, toward the lens | [-34.6,1.45,3.6] | [-38.4,1.3,-0.3] | 36 | still | L7 | |
| 72 | 204.23 | 207.58 | 488 / 496 | MS | Village life: the camels at the trough in the sun; the teal camel sniffs toward the lens | [-26.0,1.4,2.2] | [-27.6,1.6,-2.2] | 34 | still | L7 | |
| 73 | 207.58 | 210.54 | 496 / Glorious | WS | Everyone settles on the finale marks facing the lens | [-43.5,1.8,5.0] | [-39.6,1.1,-0.3] | 42 | still | L7 | |
| 74 | 210.54 | 212.84 | Glorious / behold | WS | Family-picture tableau, all singing; Mary lifts the baby 0.15 m | [-39.8,1.3,6.1] | [-39.8,1.05,0.1] | 42 | to [-39.8,1.3,5.5], fov2 40 | L7 | |
| 75 | 212.84 | 215.04 | behold / King | MCU | Mary and the baby smiling to the lens; Joseph at her shoulder | [-40.0,1.35,1.8] | [-40.0,1.3,-0.6] | 30 | still | L7 | dof 1.3 |
| 76 | 215.04 | 218.26 | King / sacrifice | MS pan | The kings in turn on King@215.04 / God@217.04 / sacrifice@218.26 (open palms) | [-37.7,1.45,3.0] | [-38.7,1.4,-0.1] | 30 | look2 [-36.6,1.4,-0.3] (≈ 4 deg/s) | L7 | |
| 77 | 218.26 | 222.04 | sacrifice / hallelujah | MS F2 | Tobi and Lila look up and do the Star Gesture (220.0); the lamb at Lila's side | [-41.95,0.9,3.1] | [-41.9,0.85,0.6] | 32 | still | L7 | |
| 78 | 222.04 | 224.44 | Hal / Hal | WS | Hallelujah arms, from the south-east | [-35.8,1.6,4.8] | [-40.0,1.1,-0.2] | 40 | still | L7 | |
| 79 | 224.44 | 226.34 | Hal / Hal | MS | Joseph, proud, and Mary, arms up | [-40.6,1.55,2.4] | [-40.5,1.35,-0.8] | 28 | still | L7 | |
| 80 | 226.34 | 231.44 | Hal / Hal | WS crane | The brightest Hallelujahs: tableau, claps on the beat, the crane rises into the morning | [-39.8,0.9,5.2] | [-39.8,1.1,0.0] | 40 | to [-39.8,1.8,5.6], look2 [-39.8,1.6,-0.5] | L7 peak | |
| 81 | 231.44 | 236.02 | Hal / Hal | MS F2 | The kids clap on every 2nd beat, Hallelujah arms | [-42.9,0.85,2.9] | [-41.8,0.8,0.6] | 30 | still | L7 peak | |
| 82 | 236.02 | 239.76 | Hal / beat 573 | MS | The last Hallelujahs; the kings turn to Mary and bow (237.2-239.6); Mary and Joseph nod | [-43.2,1.4,2.8] | [-38.2,1.3,-0.2] | 34 | still | L7 | |
| 83 | 239.76 | 243.10 | 573 / 581 | WS | The kings walk east along the lane to their camels, toward the lens | [-26.5,1.5,3.6] | [-34.0,1.3,0.4] | 34 | to [-25.5,1.5,3.8] | L7 | |
| 84 | 243.10 | 246.45 | 581 / 589 | MS track | Walking with the kings (3/4 front) | [-29.5,1.4,4.8] | [-33.0,1.3,1.0] | 34 | follow melchior | L7 | |
| 85 | 246.45 | 249.79 | 589 / 597 | MCU track | Tobi walks east last, looks back and waves (248-250) | [-41.6,0.9,2.6] | [-39.2,0.85,1.0] | 30 | follow tobi | L7 | |
| 86 | 249.79 | 253.13 | 597 / 605 | WS | Lila and Joseph wave with full waves; Mary lifts the baby (251); Tobi passes at right | [-37.0,1.4,4.6] | [-41.0,1.1,0.0] | 32 | still | L7 | |
| 87 | 253.13 | 256.48 | 605 / 613 | MS | Melchior takes the gold camel's rope; the camel U-turns (254.0) | [-28.5,1.3,4.6] | [-30.0,1.2,-0.6] | 36 | still | L7 | |
| 88 | 256.48 | 259.82 | 613 / 621 | MS | The second waves (258-262): Lila, Joseph, and Mary lifting the baby (259) | [-41.2,1.35,3.2] | [-41.0,1.15,-0.3] | 32 | still | L7 | |
| 89 | 259.82 | 263.17 | 621 / 629 | WS | The caravan walks east toward the lens, the sleepy purple camel last (260.5) | [-17.0,1.6,5.4] | [-25.0,1.35,2.2] | 34 | to [-13.5,1.6,5.6] | L7 | |
| 90 | 263.17 | 269.30 | 629 / end | EWS F9 | The last wide: Bethlehem in the morning, the star's sparkle, the caravan small on the lane; end card 265.9 | [-36.0,3.0,14.0] | [-38.0,3.0,-2.0] | 42 | to [-36.0,6.5,16.0], look2 [-36.0,6.0,-4.0] | L7 | sparkles at star rate .35; ao .45 aoR .5 |

Section counts: intro and V1 15, Chorus 1 8, V2 7, Chorus 2 6, break 1, V3 7, Chorus 3 8, V4 6, V5 8, swell 7, reprise 9, outro 8.
Zone cuts at 41.40 and 51.80: nobody is visible at the old spot (rows 15 and 18 end on the sky and on Zone B). Entrances from outside the frame (SCENE-01): Melchior at row 24 (about 65.3), Lila at row 32 (about 85.5), Tobi and Lila at row 33.
Group shots that must pass check-vis (CAM-03): rows 8, 9, 22, 31, 42, 44, 46, 51, 56, 58, 63, 73, 74, 78 and 80.

## 3. Light story and colour script (SCENE-02: the SKY tells the time; the light stays near white)
Every preset sets `hemi.ground` explicitly. The engine default `#886655` (SceneEngine.js, `cine.hemi`) is brown and would warm every frame. Grade is always `temp 0, highlights '#ffffff', shadows '#000000'`. Recipe base: scenes.md "White light" (hemi #F0F4FF, sun #FFFAF5, rim #EAF0FF, sat 1.12).
| Preset | Song time | Sky (set pass) | `lighting.cine` | `lighting.grade` | Story job |
|---|---|---|---|---|---|
| L1 Dusk | 0-9 | lavender top, pale lilac horizon | hemi {sky '#EEF0FF', ground '#D9D5DD', i .8}; sun {'#FFF9F4', i 1.5, pos [-1,.35,.3]} (low west); rim {'#E8EDFF', i .9}; env .45 | exposure 1.02, sat 1.08, contrast 1.04, vignette .22, bloom .3, threshold .85 | calm before the call |
| L2 Indigo | 9-41.4 (keys 9→14) | indigo, first stars, the west star | hemi {'#DCE3FF', '#BDB9C6', .5}; sun = moonlight {'#F3F6FF', 1.15, pos [.3,.8,.6]} (high, camera side, faces lit); rim {'#DDE5FF', .8}; env .3 | exposure 1.0, sat 1.06, vignette .24, bloom .38, threshold .8 (lantern glows) | the call; lanterns as small warm accents |
| L3 Crest | 41.4-51.8 | deep night, dense starfield | hemi {'#D3DBFF', '#A8A7B6', .35}; sun {'#F0F4FF', .95, pos [-.5,.6,.6]}; rim {'#EEF2FF', 1.3} (silhouette edge) | exposure .98, vignette .28, bloom .42 | the journey |
| L4 Bethlehem night | 51.8-146 | deep night blue with stars; the star at -40,16,-4 | hemi {'#E0E6FF', '#C9C5BF', .5}; sun {'#F5F7FF', 1.2, pos [-.25,.85,.55]}; rim {'#E4EAFF', .75}; env .35. Stable shots (camera in or looking in): hemi i .6 | exposure 1.0, sat 1.06, vignette .24, bloom .36 | arrival, welcome, giving; the beam is the warm-white heart |
| L5 Hush | 146-166.5 | the deepest blue | hemi .36; sun .95; rim .55 (colours as L4) | exposure .92, sat .98, vignette .30, bloom .30 | myrrh, tenderness; faces stay readable |
| L6 Dawn | 166.5-195 (keys by song time) | pale lilac → soft pink low in the EAST (#F2DCE6, never orange) | 166.5 = L5 → 170.6: hemi {'#F2F0FF', .7}, sun {'#FFFAF5', 1.4, pos [1,.2,.25]} (east, low) → 177.4: hemi .85, sun 1.7. Sweep 187.6-204: sun i 1.4→2.1, pos [1,.15,.2]→[.7,.75,.55] | exposure .95→1.03, sat 1.0→1.1, bloom .4 | the answer to V4: light returns |
| L7 Morning | 195-269.3 | clear morning blue | hemi {'#F0F4FF', '#D8D4CC', .9}; sun {'#FFFAF5', 2.0, pos [.7,.75,.55]}; rim {'#EAF0FF', 1.0}; env .55 | exposure 1.04, sat 1.12, contrast 1.04, vignette .2, bloom .35. **L7 peak** (228-240): exposure 1.06, bloom .45 | joy, goodbye |

Practical lights and set colour cues (owned by the set and stage, listed so the camera and light work as one):
- Star beam: Cine `sunbeam` {from [-40,3.15,-4.0], to [-40,0.55,-3.6], r0 .22, r1 .45, **color '#FFF8E8'** (the default '#FFD9A0' is orange), patch .5}. Opacity .14 in Acts 3 and 5, +10% pulses on the C3 star words (125.64 / 128.52 / 130.26, 0.8 s each), .14→.06 at 162.9-165.5 (the star dims).
- Motes in the beam: `motes` {at [-40,1.6,-3.8], box [.7,2.6,.7], n 60, size .02, **color '#FFF6EA'**, opacity .5}, live 62.8-166.5.
- Hanging lantern -37.4,2.1,-5.6 and the window glow: near-white `#FFF6E8`, dim. Oasis lantern poles: the same.
- Colour script: each king's colour is his gift's colour (Melchior red and gold, Caspar teal and silver, Balthazar plum and purple). Each verse's featured frames carry that one accent on a neutral stable (V2 gold, V3 teal-silver, V4 purple), then all three meet in the recap (row 61) and the morning tableau.

## 4. Where the high-quality tier is used, and the preview budget
**Episode setting:** `look.hq = {ss: 2, samples: 8, shadow: 4096, ao: .5, aoR: .35, env: true, envSize: 256, aniso: 16, maxPx: 16e6}` for the whole film. Supersampling, MSAA and the shadow map are episode-wide in `EngineHq._applyHq`, so they cannot be switched per shot. A mixed tier would also change the look at cuts. The tier needs `lighting.grade` on every shot (export.md); every preset has one.
**Per shot (`lighting.hq`), only where it earns its cost:**
| Feature | Shots | Values |
|---|---|---|
| Live reflections (`env: true`, `envAt` on the gift, which cube-captures the lit set) | gold 26, 27, 29; frankincense 38, 41; myrrh 53, 54, 55; recap 61 | `envRate` 2, and 4 on the lid, stopper and recap shots (27, 54, 61); every other shot `env: false` (its base map, no capture) |
| Light shafts (`shaft {pos, k, color '#FFF8E8'}`). The default colour '#ffd9a0' is orange, so always pass the colour | star: 16, 21, 24, 26, 31, 36, 39, 40, 44, 46, 48, 51, 56, 58, 62; sun: 67 | star pos [-40,16,-4] (Zone B: [-150,45,-40]); sun [200,15,-20]; k as in the rows. The shaft only shows when the source is in front of the lens (`v.z < 1`); reverse (F5) shots get none |
| AO | stable shots .6 (straw, manger, kneel contact); desert and town wides .45 with aoR .5 (no dirty sand); others .5 | |
| Instanced particles | starfield (set: one Points object, ≤ 4000 points, Acts 1-4); `sparkles` at rows 3, 15, 27, 29, 41, 55, 61, 70, 90 (n ≤ 22 a burst, ≤ 3 sets on screen); motes in the beam (n 60); smoke ribbon = a 3-strand prop mesh, not particles | |
| Depth of field | `camera.dof`: CU/ECU 1.3-1.4, inserts 1.2, sky inserts `off`, crest .3, else `auto` | |

**Preview budget (GPU PC, RTX 5060 Ti 16 GB):**
- Draft 640x360 with ss 2 renders 1280x720 internally (0.9 Mpx). A 1280x720 preview renders 2560x1440 internally (3.7 Mpx). Both are far under `maxPx` 16e6. 4K is never rendered in this round (PROC-02). If 4K is ever approved, look at a 4K still first: ss 2 at 4K came out black (export.md, `_applyHq()` caps ss at about 1.4).
- Frames: 269.3 s x 30 = 8,079. Measured references only: Bells4, 45 shots at 640x360 with look.hq, took 88 s for the draft (scenes.md). A full ep 52 draft at 640x360 took about 3 min. The tier costs about 1.8x frame time (export.md, measured at 4K). Expect a 640x360 draft of a few minutes. **This is an estimate: measure it, and quote only measured numbers.**
- Caps that keep it there: one live cube capture per 0.25 s at most (envRate ≤ 4), on 9 shots only; one shadow-casting sun; set `castShadow` off for houses and dunes more than 25 m from the look point; one shaft per shot; starfield in one draw call; at most 3 sparkle sets live at once.
- Order: run the stills sweep first (90 stills, about 15 s by the ep 52 measure), then one `--draft`, then the preview. Before any GPU job, check `node tools/resources.mjs` (CAST-04) and message the other sessions (PROC-05). Today memory is low, so nothing was run.

## 5. Checks this pass hands to the builder (numbers to meet)
1. **Stills sweep, one per row at its mid-time, plus 0.25 s steps on rows 24, 32, 33 and 60** (entrances and the reveal): faces to the lens (head yaw ≤ 60 deg off the lens on featured faces), no head behind a head, no prop or head within 1.5 m of the lens inside the view (CAM-01/02), every lyric object in frame on its word (STORY-02).
2. check-vis on the group rows listed in §2 (CAM-03). Face height ≥ 1/10 of the frame on group shots, ≥ 1/5 on the featured face (Pass B gate). The full tableau (rows 73, 74, 78) is about 1/10.7 at fov 40-42 from 6 m: measure it, and narrow to fov 38 if it fails.
3. Frame red/blue on every still, 0.85-1.3 and never 1.5+ (SCENE-02). Expected risks: **high** on red-and-gold-filled frames (rows 7, 26, 27: Melchior's red robe, the casket, the red tent; widen if > 1.3) and the camel-coat frames (20, 72, 87); **low** on the sky inserts and the crest (3, 15, 16, 21, 48, 62). Keep ≥ 35% of those frames on pale sand, stone or thatch, and keep the night dome desaturated (top about #1B2140), not saturated blue.
4. Face exposure at night (rows 16-58): the mean face luminance ≥ 0.35 (sRGB) on featured faces. If it falls short, raise hemi i before exposure.
5. Camera speed log: dolly ≤ 0.15 m/s (V4 ≤ 0.10), pan ≤ 6 deg/s (V4 ≤ 4), follow cameras never cross a walk line; no consecutive same framing (the quality check).
6. Shared checks that read `shot.actors` measure nothing on a one-stage film (scenes.md "Ep 44"). Use stage versions and say which shared checks did not apply.

## 6. Exceptions and conflicts (for the lead to accept or reject)
- **Heard singer off the picture** (STORY-03 read strictly): sky inserts 15 (0.7 s sung), 21 (1.8 s), 48 (2.4 s), 62 (2.1 s). They sit on star or sky words, where STORY-02 (the named object in frame) applies. Row 24: Melchior sings 62.8 and enters frame at about 65.3 (2.5 s). Row 57: Balthazar is off frame for 2.9 s ("bleeding, dying", the Joseph and Mary close-up). Fallback if rejected: replace 21, 48 and 62 with F4 group tilts (rows 44 and 58 pattern), and row 57 with row 56's framing at fov 30.
- **Joseph at J2 lines up exactly behind Mary from every south and south-east camera** (J2 is 0.08 m off her front-to-back line). Only the ENE camera (rows 57 and 60) separates them. Row 56 needs a measured check. If it fails, ask Pass B to move J2 0.3 m west.
- **A3 (Balthazar's arrival mark) is 7 m east of the manger** and faces the stable, so from 62 to 135 s he is seen only from inside (rows 22, 25, 49) and in no group frame. Proposal for Pass A: A3 -35.4, 0, 0.9 (≥ 0.5 m from A2), which also shortens the X2 walk.
- **Melchior's K1→W1 walk (81.6-86.6) heads away from every south camera**: row 31 shows him from behind at about 6 m (not within 1.5 m). The inside cameras would put him at 1.3-1.8 m from the lens, so they were rejected.
- In row 32 Lila passes north of the well. The well rim (0.6 m) hides her legs for about 1 s: check the still.
- Tobi's caravan-head mark in Act 1 is not given in PLAN-B. It was assumed to be **35.3, 0, -0.6**, and rows 7, 10 and 11 depend on it.

---
## Reply (handoff format)
1. **Completed work**: the Pass C plan. It has camera families and a move vocabulary with speed caps (§1). It has 90 machine-readable shots (§2: song-second cuts, from/look/fov, an optional move, subject and action, light preset, HQ values), with every cut on a word onset or a beat grid point. It has seven light presets with exact `cine`/`grade` values and a colour script (§3), tier placement and a preview budget (§4), builder checks (§5) and an exception register (§6).
2. **Recommendations**: build `camera.kings` like Toy5's `camera.toy`, plus `follow`. Turn look.hq on for the whole episode, with env, shafts and sparkles only on the rows listed. Accept or reject the §6 exceptions before the build. Move A3 closer, and check J2 on stills.
3. **Evidence (rule ids)**: CAM-01 (camera bearing worked out against each subject's heading for every featured face; kneelers at 235 shot from about 200-215; arrivals shot from inside, F5). CAM-02 (≥ 1.5 m clearance checked against the PLAN.md coordinates for the posts, lantern, well, camels, walls and pool; rows moved where it failed, e.g. row 10 off camel G, row 12 off the barley, row 13 onto the lane). CAM-03 (group list; Tobi-over-Mary head margin measured at camera y 1.6). SCENE-01 (zone cuts empty; three in-frame entrances). SCENE-02 (all presets near-white, `hemi.ground` set, warm default colours for shafts, beams and motes overridden; r/b risk list). SCENE-05 (giver and receivers in one frame: rows 26, 30, 40, 61). STORY-01/02/03 (one action per shot on its word; singer exceptions listed). MOVE-06 (the lamb leaves frame in row 51; no animals in V4 rows). PROC-01/02/05, CAST-04 (preview only, resources and messaging before the GPU). Learnings used: scenes.md "Toddler framing" (fov 28-31 at 1.5-1.9 m), "Ep 52" (stills first, same-framing gate, ≥ 1.5 m), "Ep 44" (stage checks, faces on giving beats), "White light" x2 (recipe), "Ep 45 v5" (props near the lens); export.md "High-quality render tier" and "HQ tier at 4K" (ss cap, black 4K frames, 1.8x, the grade is required). Code read: `EngineHq.js`, `Cine.js`, `SceneEngine.js` l.1368-1392 (cine keys, the brown hemi default), `Toy5.js` l.363-375 (camera format). Song: `timing.json` (all 36 lines, reprise words 210.54-237.1), `beats.json` (644 beats, period 0.418).
4. **Assumptions**: STORY-03 "heard singer in the picture" allows short sky inserts on star words. Tobi's Act 1 mark is 35.3, 0, -0.6. Zone B camera y is above the local ground. Head heights come from the PLAN cast heights (adult head about 0.28 H). `follow` can be added to the stage camera.
5. **Unresolved**: the §6 items. All bearings are worked out by hand from the plan coordinates; none are seen on stills yet. The reprise's last three Hallelujahs still collapse at 236.1-237.1, so no cut uses them. Render time is an estimate.
6. **Technical dependencies**: `camera.kings` with `follow`; `lighting.keys` translated from song time to shot time; sunbeam, motes and sparkle items with near-white colours; a stage check-vis, r/b and camera-speed log for `setting.kings1`.
7. **Next actions**: the lead settles §6. The builder builds the set and stage, runs the stills sweep (§5.1-5.3), fixes cameras by moving them (never by hiding cast or walls), then one `--draft` after the resources check and a message to the other sessions.
8. **Validation status**: inspected the agent file, the C handoff, PLAN.md, PLAN-B, BRIEF.md, timing.json, beats.json, PRODUCTION-CAPABILITIES.md, export.md (HQ sections), scenes.md (lines 537-626) and the engine files above. Not inspected: My World, the Kings1 set (not built yet), any still or render. No server, build, render or GPU job was run.
