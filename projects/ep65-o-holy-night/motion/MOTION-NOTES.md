# Ep 65 motion notes (for PERFORMANCE, SHOTS and the lead)

Numbers only. Nothing was rendered or watched; do not call any of it natural. Files: `client/src/engine/motion/v2/skills/holy65{cast,hands,gesture,posture,contact,check}.js` (import directly), Lab scenes `motion/lab/scenes/holy65-{posture,together,gesture}.js` (54 scenes: 32 pass, 22 fail).

## Decisions the lead needs first

1. **v2 MotionCast puts the soles under the floor on every cast, also in idles.** Measured before the first walk: mama 6.1 cm, melchior 6.6, mira 4.1, lab child 4.6, lab adult 5.9. In walks: 1.8 to 5.0 cm. v1 on the same test: 1.0 to 2.2 cm. It is a package fault, not ep 65 art. Recommendation: `motionVersion: 'v1'` for walks and idles. The holy65 skills only use the actor, the library and v1 hands, so they run on top of a v1 cast (not separately tested on v1). The toe was not patched.
2. **The children's legs are very short** (mira hip 0.23 m, knee 0.124; kai 0.21, 0.114). The 14 cm step SB is higher than their knees: stepping onto it fails (ankle twist 156 deg, shin 8 cm through the step). A **5 cm step passes** up and down. Lower SB to 0.05 (`setTop` or scale, SET), or cut away from the climb.
3. **Crib slots are out of a child's reach.** From the feet a child places at most 0.26 m forward (mira) or 0.21 m (kai). SB (x 2.30) to the straw star slot (x 2.90) is 0.72 m, to the flower slot (x 2.95) 0.65 m. Move SB to about x 2.65 (against the rim), or move the slots west, or show only the arm going out with the slot off frame.
4. **Heads are 0.38-0.40 m wide, arms 0.26-0.30 m.** Children need centre spacing: stand hand in hand 0.51 m (mira-tobi walk 0.47); hug 0.39. A back-wrapping hug is not possible.
5. **Kings' kneel marks:** with the scene's 26 deg lean a gift lands 0.88 m in front of a king's kneel mark. PLAN K marks are about 0.6 m from GB: move the K marks east by about 0.25 m, or use less lean and recheck.

## How to call (in the film)
```js
import { prepare65 } from '../motion/v2/skills/holy65cast.js';   // once per Person at scale 1, before posing
import * as H from '../motion/v2/skills/holy65posture.js';        // kneel, sit, squat, step, tiptoe
import * as G from '../motion/v2/skills/holy65gesture.js';        // gestures and clip events
import * as K from '../motion/v2/skills/holy65contact.js';        // carry/place, hands, hug, embrace
import { fingers } from '../motion/v2/skills/holy65hands.js';
// setup: prepare65(A,'mira'); const S = posture.sizes(A)   (sizes() and capsules() reset the pose: setup only)
// per frame: cast.pose(t) -> [const snap = H.snapshot(A); posture skill; H.toWorld(A, mark, heading); H.blendFrom(A, snap, k)]
//            -> gestures / contacts (world targets) -> fingers -> gaze -> face
```
Posture skills replace the pose and work at the origin facing +z, so always `toWorld` afterwards; blend in and out over 0.4 s or more. `solveHands` and `placeHand` only curl the mitten: call `fingers(A, side, preset, w)` after them (`applyGestures`, `carry`, `touch` already do). Do not call `lockFeet`.
Finger presets (CAST.md axes and angles): relaxed, open, clap, prayer, cup, point, hold, ribbon, stroke, highfive, twoHand, pinch, carry, palm. The 2-chain and 5-chain paths exist; 2-chain was checked for curl direction only, 5-chain is untested (no such rig).

## PLAN 2.14, row by row

| Time | Who / action | Call | Lab result / fallback |
|---|---|---|---|
| 0-57 | Mama seated, strokes, embraces | catalogue `sit-stool-adult` + `emotion-affection-adult`; palms `K.touch(A, side, p, n, w, {preset:'stroke'})` | catalogue, not re-run on mama65 |
| 57.7-59 | Mama stands, points east | `sit-stool-adult` stand, then `G.applyGestures(motion, A, [['point', w, {side:'Right', target}]])` | pass `h65-point-mama` |
| 65.2, 96.7 | Mama kneels one knee | catalogue `kneel-adult`, or `H.kneelOne(A,S,lib,k,{t})` | used in `h65-embrace-*` |
| 79.7-87.2 | Mama side embrace | `H.kneelOne` + `K.sideEmbrace(mama,[kai,mira],w,{onShoulders:true})`; kids at x +-(shoulder + 0.28), 0.10 m ahead of her | **use the shoulder fallback** (pass). Palms on backs: 11.6 cm short at the start of the hold |
| 0-47 | Mira holds star, compares | `['raise', w, {}]` two hands, or `K.carry(A, strawStar, t, ...)` | pass `h65-raise-two-mira` (`toy-child` not re-run) |
| 31.5-33 | Mira sits on the rug | `H.sitFloor(A,S,lib,k,H.sitHeight(A,S,lib))` or `sit-floor-child` | pass on kai only; mira not run |
| 49.5-57 | Mira gets up, jumps, twirls | `sitFloor` k back to 0; `emotion-excitement-child`, `dance-child` | catalogue, not re-run |
| 0-40 | Kai leans, yawns | `G.leanContact(A,w,{side,deg:14})`; `G.gestureEvent('yawn', t, {profile:'toddler'})` | lean pass. Yawn clip FAIL (hand 5.5 cm in head even with `G.armsOut` 10): use lean plus face yawn, no hand |
| 49.5-57 | Kai claps, bounces | `dance-toddler` | catalogue, not re-run |
| 66.9, 96.7 | Mira kneels on both knees | `H.kneelBoth(A,S,lib,k,{t})`, 2 s down; `['pray', w]` | pass `h65-kneel2-mira` |
| 69.5-72 | Kai plops, then knees | `H.sitFloor` (0.8 s) then `H.kneelBoth(..,1)` with `H.blendFrom` and a small hip lift (see scene `h65-sit-to-kneel-kai`), or `kneelBoth` straight from standing | pass `h65-sit-floor-kai`, `h65-sit-to-kneel-kai`, `h65-kneel2-kai`. Fallback `G.nodBow(A,w,18)` + pray (pass) |
| 72.5-79.7 | cup ear | `['cup', w, {side}]` | pass mira, kai |
| 93.2-95.8 | Kai squats, picks flower | `H.squat(A,S,lib,{u,w,minHip:0.54,wide:1.5})`; flower foot at x +0.08, z +0.19 from Kai's mark, right hand, grab at clip time about 0.7 s | **FAIL**: tunic 3.9 cm under floor, palm 4.4 cm from the pinch point. Use the PLAN fallback (tall flower on a 0.45 m stem, `K.touch` with 'pinch'), not Lab tested |
| 98.3-102 | raise star / flower | `['raise', w, {}]` / `['raise', w, {side:'Right', preset:'pinch'}]` | pass |
| 102.6-124 | Mama + Kai hand in hand | walk both, then `K.holdHands(mama, kai, w, {sideA:'Right'})`; lanes 0.51 m | hand gap 0.6 cm ok; FAIL only on v2 soles |
| 103-121.5 | Mira walks, waves | `walk-child`; `G.gestureEvent('wave', t, {profile:'child'})` | wave hand 1.9 cm (ok); FAIL only v2 soles. Walk toe slide 6 cm in v2 |
| 124-128 | hand on heart | `['heart', w]` | pass mama, mira |
| 130-131.5 | Kai tugs and points | `['point', w, {side, target}]`; tug: `K.holdHands` | point pass; tug not tested |
| 120.5-151 | Tobi carries bundle, sits on rock | `basket-child`, `sit-chair-child`; bundle `K.carry(.. grips:['handle'])` | catalogue, not run on tobi65. Rock top 0.127 |
| 127-152 | kings walk with gifts | `walk-adult` / `walk-elderly`; hands `['carrySmall', w, {s:0.12}]` or `K.carry` | gesture pass. Caspar walk was 0.7 m/s: give `vk` for 0.5 |
| 145.6 | kings' head bow | `G.nodBow(A,w,14)` | layer only |
| 152.4, 257.5 | kings kneel and rise | `kneel-adult` / `H.kneelOne` | |
| 155.8-161.7 | lay gift kneeling | `H.kneelOne(.., {lean})` + `K.carry(A, gift, t, {from:{p:chest}, to:{p:slot}, reach, move, release})` | palm and slot pass; robe 2.7 cm under floor during the knee going down. Fallback as PLAN (gifts already on GB, `K.touch`) |
| 145.5 | Mira steps up to SB | `H.step(A,S,lib,{h,dir:1,t,start,each:1.1})`, frame at the step's front edge | pass at h 0.05, FAIL at 0.14 |
| 161.8 | Mira lays straw star | `K.carry(.. to: hay slot)` from the step, lean 14 | pass when the slot is 0.26 m ahead (see decision 3) |
| 163.5-170.8 | Kai tiptoe peek | `H.stand(A,lib,t); H.tiptoe(A,S,w)` | pass |
| 172 | Mira steps down | `H.step(.., dir:-1)`: backwards, the small child's way | pass at 0.05 (forward walk-down failed the ankle limits) |
| 177.8 | Kai steps up, Mama's hand | `H.step` (kai, each 1.4) then `K.touch`/`holdHands` | step pass at 0.05; hand support not tested on the step |
| 187.6-192.8 | bows | `G.gestureEvent('bow', t, {profile})` | captured; hands clear of heads; FAIL only v2 soles |
| 202-204 | Kai lowers flower | `K.carry(A, flower, t, {grips:['pinch'], side:'Right', ...})` | pass for a point 0.21 m ahead and 0.23 m to the side of centre |
| 205.6-209.5 | Mama + Kai hug | catalogue `hug-adult-child` | **not run on ep 65 bodies**; with these heads expect to need retuning. Fallback `K.sideEmbrace` on shoulders |
| 209.6 | Kai steps down | `H.step(.., dir:-1, each:1.4)` | pass at 0.05 |
| 211-247 | children walk | `walk-child` / `walk-toddler` | v2 soles fail, see decision 1 |
| 228.4-232.3 | Mama bundle onto saddle | scene `h65-place-high-mama`: `H.squat` + 58 deg lean, `K.carry` floor to chest, then chest to saddle; she stands 0.33 m from the saddle centre | pass |
| 232.5 | Tobi stands, stretches | `sit-chair-child` up; `G.gestureEvent('stretch', ...)` | **stretch FAILS** (hand 6 cm in head): use `['raise', w, {u:0.3}]` or skip |
| 234.9 | Kai / Tobi side hug | `K.sideHug(kai, tobi, w)`, centres 0.39 m, heads tipped apart | pass `h65-hug-children` (palms on the partner's upper arm). Fallback `K.highFive(kai, tobi, w)` (pass, centres about 0.5 m, offset x 0.13 each) |
| 236-237 | Mama crouches, palm on shoulder | `H.squat(A,S,lib,{clip:'m61_crouch_to_child', u: dur*0.5*k, w:k})` + `solveHands` | pass `h65-crouch-mama` |
| 237.5-254 | children hand in hand | `K.holdHands(mira, tobi, w)` | standing pass; walking hand gap pass, v2 soles fail |
| 247 | Tobi steps up | `H.step` (tobi) | pass at 0.05 |
| 256-258.5 | Mary stands | `sit-stool-adult` stand; `K.touch` on the swaddle | catalogue, not run on mary65 |
| 272.6-276.3 | children arms up; Mama open arms | `G.gestureEvent('cheer'/'openArms', ...)` | hands clear of heads; FAIL only v2 soles |
| 273 | Melchior chuckle | `G.gestureEvent('belly', ...)` + `G.armsOut(A,16)` for its window | hands clear with armsOut; v2 soles |
| 277-291 | sway | `dance-child-side` / `dance-toddler` / `dance-adult` sway | catalogue, not re-run |
| 289.5-310 | Mama + Kai kneel and hug | `kneel-adult` + `hug-adult-child` | as 205.6 |

Not motion-package work: animals, baby (Holy65Baby: CAST.md gives the node rig and grasp angles), face, gaze.

## Lab clips for the lead (starts a Vite server and headless Chrome; not run)
```
node tools/motion/lab-render.mjs "Ep 65 kneel and sit" "Ep 65 steps" "Ep 65 place" --out projects/ep65-o-holy-night/motion/lab
node tools/motion/lab-render.mjs "Ep 65 together" "Ep 65 gestures" --out projects/ep65-o-holy-night/motion/lab
node tools/motion/lab-render.mjs "Ep 65 walks" --out projects/ep65-o-holy-night/motion/lab
node tools/motion/scene-check.mjs holy65-posture holy65-together holy65-gesture
```
