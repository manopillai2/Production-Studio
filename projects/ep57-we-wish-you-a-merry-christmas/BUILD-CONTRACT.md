# Ep 57 build contract (interfaces between parallel builders)

Root: `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow` (never another copy). Episode id 57, its server on http://localhost:5197
(already running, serves `client/dist-xmas`; do not restart it or any server). Plans: `PLAN.md` (concept, set, marks: WINS conflicts),
`PLAN-B-performance.md` (actions, gates), `PLAN-C-camera-light.md` (shots, light). Timing: `music/timing.json`; lip data already at
`client/src/engine/xmas57-data.json` (`{duration, lines, env60}`). Learnings: `node tools/learnings/brief.mjs build` and follow them.
Stage flag `setting.xmas57`, opt-in only. Change no existing engine file except the registration lines in `SceneEngine.js`
(PERFORMANCE builder). Delivered films must render unchanged. No paid services, no Meshy. Do not run `npx vite build`, previews or
exports (the lead does). Do not edit `registry/` or `client/dist*`.

## Files and owners (edit only your own)
| Builder | Owns |
|---|---|
| CHARACTERS | `projects/ep57-we-wish-you-a-merry-christmas/chars/**`, `storage/media/episode-57-cast/**` |
| SET | `client/src/engine/Xmas57Set.js` |
| PERFORMANCE | `client/src/engine/Xmas57.js`, `Xmas57Hands.js` if needed, the `SceneEngine.js` registration |
| SHOTS | `projects/ep57-we-wish-you-a-merry-christmas/direction.mjs` (and `shots.json`) |

## Characters (CHARACTERS builder)
Copy `projects/ep56-joy-to-the-world/v6/chars/` (builder, v2lib, v2helpers) into `chars/`; write `outfit57.py` and 8 specs. Same rig, bone
names, face shape keys and height convention as the ep 56 v6 cast. Files: `storage/media/episode-57-cast/<id>.glb`, ids
`pip, teo, ama, nico, granny, ono, bea, santa` (served at `/media/episode-57-cast/<id>.glb`). Pets: copy ep 56's puppy
`storage/media/episode-56-cast/pip.glb` to `pup.glb` there; copy the newest kitten glb (search storage/media and the engine for how it
loads) to `kitten.glb`. NOTE: "pip" here is the GIRL; the puppy is "pup". Write `chars/CAST.md`: id, file, height, headRatio, build,
measured arm length, special nodes (belt bells on Santa: named nodes so the engine can hide them), anything the engine must do.
Check front-on stills of all 8 faces, hands and clothes (CAST-05/06/08, MOVE-13) before reporting.

## Set (SET builder)
`export function buildXmas57()` returns `{ group, update(t), ground(x, z), OBSTACLES, props }`.
Static world of PLAN.md 2.4 (coordinates exact), all time-of-song changes inside `update(t)` (sky states S1-S4, first star at 53.5,
moon, lamps L1 89.5 / L2 100.3, arch bulbs 70.5, tree tiers 136/138/140 and star 142.1 plus PLAN-C extra light layers, prints visible from
67.8, snowfall from 150.9, oven glow, bell swing at 19.0/21.1/23.3 and the R6 rings, chimney smoke, village life). Pure function of t.
`OBSTACLES`: `{name,x,z,r}` or `{name,x0,z0,x1,z1}`. `props`: `{ name: { group, ... } }` for every item a hand moves or that changes:
`basket, bundleRed, bundleYellow, bundleGreen, cookieStar, cookieHeart, cookieTree (each with .iced(k 0..1)), tray, cutterStar,
cutterHeart, cutterTree, bagPink, bagGreen, bagYellow, doughBowl, lantern, sack, bell1..bell4, broom, wreath, rope`. Prop group origin =
centre of its base, placed at its PLAN.md starting place; the engine moves them, the set does not animate their position.
The kids' table top is 0.46. Colourful and varied (SCENE-07), near-white materials/light (SCENE-02). Keep it cheap: instanced snow and trees.

## Performance (PERFORMANCE builder)
`export class Xmas57Stage { static async create(); ... }` with the method surface of `Joy6Stage` (copy `Joy6.js`, `Joy6Hands.js`
patterns: `group`, `pose(t, camera)`, `camera(cam, shot, u, D)`, `environment`, walker, hands, gaze, faces, mouths). Camera key
`camera.toy` as Joy6. Register `setting.xmas57` in SceneEngine.js exactly like joy6 (both places). Mouths only on heard words, singers
per PLAN-B 2.3 (read timing.json). Cast specs: read `chars/CAST.md` (until then use PLAN.md 2.3 heights). Pets: pup, kitten, and Clover
(the `Joy1Deer.js` Deer). Props from `set.props`; carried props glued to posed palms (see Joy6 gifts()). Walks per PLAN.md 2.6 (<= 0.6 m/s,
turn <= 95 deg/s, no overlap with OBSTACLES or each other). Write `projects/ep57-we-wish-you-a-merry-christmas/check.mjs` (copy ep 56's) for
speed, turn, overlap, hidden heads; run it when the other parts exist.

## Shots (SHOTS builder)
`direction.mjs` writes about 60-66 shots into episode 57 through the API on :5197 (copy the pattern of
`projects/ep56-joy-to-the-world/v6/direction6.mjs`): `setting: { xmas57: true }`, `camera.toy {from,to?,look,look2?,fov}`, per-shot
lighting from PLAN-C's presets, covering 0-184.8 with no shot under 1.2 s. Cameras from the south side, faces to the lens (CAM-01/03),
every character in the scene visible in group shots, using PLAN.md marks and set coordinates. `DRY=1` must print the shot count.
Run it once to store the shots.

## Reply
Short: files written, what was checked and how, what is not done or uncertain.
