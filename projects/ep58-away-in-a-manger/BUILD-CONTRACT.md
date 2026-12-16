# Ep 58 build contract (interfaces between parallel builders)

Root: `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow` (never another copy). Episode id 58, its server on http://localhost:5198 (running, serves
`client/dist-xmas` for now; do NOT restart it or any server; the lead builds `client/dist-manger`). Plans: `PLAN.md` (concept, set, marks: WINS conflicts),
`PLAN-B-performance.md` (actions, gates), `PLAN-C-camera-light.md` (shots, light; may still be arriving). Timing: `music/timing.json`; lip data at
`client/src/engine/manger58-data.json` (`{duration, lines, env60}`). Learnings: run `node tools/learnings/brief.mjs build --ep 58` and follow every rule.
Stage flag `setting.manger58`, opt-in only. Change NO existing engine file except the two registration spots in `SceneEngine.js` (PERFORMANCE builder only).
Delivered films (ep 55/56/57...) must render unchanged: copy code, never edit it. No paid services, no Meshy. Do not run `vite build`, previews, exports or
`check-clipping` (the lead does). Do not edit `registry/`, `client/dist*`, or other builders' files. Style: ONE drawn face for the whole cast (CAST-08), cloth as
one continuous surface per garment (CAST-09), near-white light (SCENE-02), no kneeling (adults crouch <= 0.2 or sit), nobody floats or glides.
Coordinates: metres, y up, +x east, +z south (toward the main camera side), heading 0 faces +z, 90 = +x (PLAN.md 2.4 is exact).

## Files and owners (edit only your own)
| Builder | Owns |
|---|---|
| CHARACTERS | `projects/ep58-away-in-a-manger/chars/**`, `storage/media/episode-58-cast/**` (mary.glb, joseph.glb) |
| SET | `client/src/engine/Manger58Set.js` (+ `Manger58Tex.js` if needed) |
| CREATURES | `client/src/engine/Manger58Baby.js`, `client/src/engine/Manger58Beast.js` |
| PERFORMANCE | `client/src/engine/Manger58.js`, `Manger58Hands.js`, the `SceneEngine.js` registration, `projects/.../check.mjs` |
| SHOTS | `projects/ep58-away-in-a-manger/direction.mjs`, `shots.json` |

## CHARACTERS (Mary, Joseph)
Copy `projects/ep57-we-wish-you-a-merry-christmas/chars/` (drawn-face builder: make.py, face57.py, cloth57.py, outfit57.py, v2lib/v2helpers, run.sh, stills.py,
checks.py, facesheet.py) into `chars/`; identities (face, hair, height, head ratio, build) of Mary and Joseph from `projects/ep56-joy-to-the-world/v6/chars/specs/`
(Mary 1.50 m headRatio ~0.255, Joseph 1.66 m ~0.245). Re-dress as the user asked: MARY dusty-blue wool robe over cream under-tunic, ivory head covering with soft
drape (ONE continuous garment each, painted weave, side seam, never-level hem), warm-brown eyes, dark-brown hair under the veil, gentle smile, sandals. JOSEPH
brown hair, neat solid beard mass (no strands, CAST-08), gentle round eyes, beige tunic + woven earthy-brown sash + brown wool cloak, sandals. Same rig, 26 bones,
40 face shape keys, bone names and height convention as ep 57 v3 cast. Soft short five-finger hands clear of clothes (sleeves end ~1% short of the wrist and narrow,
as ep 57 v4 `snug`). Output `storage/media/episode-58-cast/<id>.glb` (served `/media/episode-58-cast/<id>.glb`). Add `rig` clip rows to `assets` if the pipeline
needs them (CAST-05; see how ep 57 did it). Write `chars/CAST.md` (id, file, height, headRatio, build, measured arm length, extra nodes, what the engine must do).
Check close front-on stills of faces (neutral, smile, sleepy gaze down), hands, robe/veil/cloak front, side, back, a sit pose and a crouch pose; fix faults before
reporting. Mary must read warm and maternal, Joseph kind and protective, both young.

## SET (`Manger58Set.js`)
`export function buildManger58()` returns `{ group, update(t), ground(x, z), OBSTACLES, props, marks }`. Static world of PLAN.md 2.4 (coordinates exact, sizes as
listed) plus all song-time changes inside `update(t)` as a pure function of t: sky states K1 0-60 / K2 60-215 / K3 215-289 (SCENE-02: near-white key and fill, deep blue
sky but readable, red/blue 0.85-1.3; warmth only on lanterns, windows and hay), star faint from 0, blazing at 33.5 (4 long soft rays + glow, 12.5 m above the ridge
at (0,12.5,-7), visible from the yard in open sky), star beam + sparkles from 233.7, hay glow near the manger from 36 (soft) and 203.6/233.7, halo behind the baby's
head, six village windows W1-W6 going dark at 274.0/275.6/277.2/278.8/280.4/282.0 (others stay dim), gate leaf opening 10.5-11.5 (hinge (1.2,0,2.0), inward to heading 30,
stays open), Joseph's lantern is a prop. Look: sandstone houses (varied, doors, small warm windows), stable of rough sandstone with grain texture, aged oak beams,
thatch, wooden fence, packed earth, scattered hay, rocky path, olive trees (twisted trunks, silver-green rounded crowns, all four different), 3 date palms of different
heights (SCENE-07: never one repeated shape), distant Bethlehem silhouette on the far rise, rolling hills with one continuous ridge, sky dome with twinkling stars,
3-4 thin clouds, quarter moon. Painted/procedural textures for stone, wood, thatch and straw (canvas textures, as other sets do). Rich but not cluttered; cheap
(instanced where possible). `OBSTACLES`: `{name,x,z,r}` or `{name,x0,z0,x1,z1}` for every solid (walls, posts, manger, bale, stool, nest, rail, rack, fence, trees, houses).
`marks`: Mary/Joseph/animal marks from PLAN.md 2.5 (MM, MB, JS, JH, JM, JF, LB, C1, C2 ...) with x,z,heading. `props`: `{ name: { group, ... } }` for things that move or
change: `lanternJoseph` (hand lantern, origin at its handle, with `.light`), `hayManger` (soft hay with `.level(k)`), `linenCloth`, `gateLeaf`. Also expose `halo` and `star`.
Manger interior must leave room for the people and animals (PLAN 2.4 clearances; manger 1.10 x 0.55, rim 0.62, hay top 0.70; interior x -4..4, z -8.5..-3.5;
back posts, lintel 2.4; open front south). Ground: `ground(x,z)` returns height (knoll rises to 0.6 at (-9.5,-3.2); play area flat).

## CREATURES (`Manger58Baby.js`, `Manger58Beast.js`)
BABY: `export class Manger58Baby` building a code-built lying baby figure (0.52 m): swaddle (lathe wrap, painted cream linen weave, a folded edge), drawn face (round
cheeks, closed-arc sleeping eyes and open round eyes, tiny smile, yawn mouth, soft dark-brown hair tuft), one tiny hand that can come out (states out/in/grip), halo
anchor. API: `group`, `set({ eyes: 0..1 open, smile: 0..1, yawn: 0..1, handOut: 0..1, headTurn: -1..1, breathe: t })`, grip points as world-space-resolved Object3Ds:
`gripBack`, `gripBottom` (for Mary's two hands), `fingerPoint` (where Joseph's finger enters the tiny hand), `headTop`. Origin = centre of the swaddle underside.
Must read clearly when lying in the manger on hay (head at west end, face rolled toward +z) and when held horizontally on Mary's forearms. Fully visible face when
the camera looks from the south.
BEASTS: copy `client/src/engine/Kings2Beast.js` (ToonBeast family) into `Manger58Beast.js` (do not edit the original). Lamb: ivory-white curl fleece all over, cream-pink
face and ears, rounded ears, tiny dark hooves, large gentle eyes (not oversized), 0.48 m at the shoulder, quadruped walk with planted hooves (copy the donkey/deer
gait rules from `Joy1Deer.js`/Kings: ground averaged over body length), `look(target)`, ear flick, optional fold-down rest (if it fails, stand with head low). Cow: new kind
`cow`, polled (no horns), soft brown hide with cream face/muzzle/belly, big brown eyes with small catchlights, soft ears, 1.15 m at the withers, 1.85 m long, calm;
actions: slow 4-beat walk (0.22 m/s), head lift, `low()` = jaw open + breath puff + neck extend, chew, eye close, tail swish. API for both: `static async create()`,
`group`, `pose(t)` driven by an `{x,z,heading,speed}` state set by the engine plus `setState({ ... })`; return world-space `headPoint`, `nosePoint`, and a `bounds` radius
for clearance. Same level of detail and style (CAST-02): smooth drawn animals, no fur hairs. Cow and lamb must look friendly from the front and 3/4.
Write a short `projects/ep58-away-in-a-manger/creatures-NOTES.md` with the API, measured sizes and what you checked (render stills with a small page or node-canvas
if possible; if you cannot render, say so).

## PERFORMANCE (`Manger58.js`, `Manger58Hands.js`)
`export class Manger58Stage { static async create(); ... }` with the method surface of `Xmas57Stage` / `Joy6Stage` (copy `Xmas57.js`, `Joy6Hands.js`; `group`, `pose(t, camera)`,
`camera(cam, shot, u, D)`, `environment`, walker, IK hands, gaze, faces, mouths). Camera key `camera.toy` as Joy6/Xmas57. Register `setting.manger58` in `SceneEngine.js`
exactly like xmas57 (both places). Mouths only on heard words; singer per PLAN.md (Mary sings every sung line; Joseph hums, mouth closed). Performance per
PLAN-B-performance.md (18 actions with numbers) on PLAN.md marks and times: arrival walk, gate, lantern hook, lay baby (hands under bottom and back, MOVE-14: baby never free of
both hands), sit on bale / stool (staged, planted feet), Joseph's watch walk, welcome palm, lift/hold/rock/lay back, finger grip, tuck swaddle, look-ups on "stars"/"sky". The
baby re-parents between manger, Mary's hands and arms through the grip points. Light: near-white per PLAN-C when it exists (the lead merges); keep a `light` hook per shot.
Walks per PLAN.md 2.6 (<= 0.6 m/s peak, turns <= 95 deg/s). Write `check.mjs` (copy `projects/ep57-.../check.mjs`) for speed, turn, overlap, hidden heads, hand-to-baby <= 5 cm.
Until the other parts exist, code against these interfaces (read the owners' files as they appear).

## SHOTS (later, after PLAN-C and the parts exist)
`direction.mjs` writes about 60-75 shots into episode 58 through the API on :5198 (copy `projects/ep57-.../direction.mjs`): `setting: { manger58: true }`, `camera.toy
{from,to?,look,look2?,fov}`, per-shot lighting from PLAN-C, covering 0-288.9, no shot under 2 s (pickups excepted); `DRY=1` prints the count.

## Reply
Short: files written, what was checked and how, what is not done or uncertain.

## AMENDMENTS (lead, after PLAN-C; these override PLAN.md marks where they differ)
1. Star words: Mary and Joseph look up and OUT through the open front (the star is above the roof, not visible from inside). Gaze targets = the star position (0,12.5,-7) from the yard side; heads stay <= 30 deg off the lens.
2. Joseph's star moment (166.5-174.5, esp. 168.16): he steps out to about (1.0, 0, -1.6) and turns north (heading 180) to look up, then returns to JS. Add the walk to the route budget (<= 0.5 m/s).
3. Lamb's nest LB moves to (-2.6, 0, -4.6) so Mary's smile at the lamb faces the cameras; lamb route ends there (SET moves the nest; PERFORMANCE uses `marks.LB`).
4. Joseph walks to Mary's side before the finger grip (196.6) and before the climax at 266.9: stand at (0.95,-6.0)->(-0.45,-5.6) beside Mary (>= 0.6 m from her, never into the manger); he returns to the stool after. All walks <= 0.5 m/s, staged stand/sit.
5. Mary is the only singer; Joseph hums mouth closed (PLAN.md wins over PLAN-B). Shots 60-61 (village going dark) may be village wides without her face.
6. Light, shots and camera lens positions: PLAN-C-camera-light.md (8 presets, 62 shots, 11 named lens positions).
