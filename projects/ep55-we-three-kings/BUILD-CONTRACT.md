# Ep 55 build contract (interfaces between parallel builders)

Project root: `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow` (never another copy). Episode id 55, app server on :5175.
Plans: `PLAN.md` (concept, set, marks: wins conflicts), `PLAN-B-performance.md` (actions; X1-X7 apply), `PLAN-C-camera-light.md` (shots, light).
Build lead's answers to PLAN-C section 6: keep the short off-screen star shots; A3 moves to (-35.4, 0, 0.9); Joseph J2 moves 0.3 m west only if hidden.
Learnings: run `node tools/learnings/brief.mjs build --ep 55` and follow the rules. Stage flag: `setting.kings1`, opt-in only; change no
existing engine file except the two lines in `SceneEngine.js` (owner: PERFORMANCE builder). Do not restart the server, do not run
`npx vite build` (the lead does), no paid services. Another session may be rendering: keep GPU use small (stills only).

## Files and owners (edit only your own)
| Builder | Owns |
|---|---|
| SET | `client/src/engine/Kings1Set.js` |
| BEASTS | `client/src/engine/Kings1Beast.js` |
| CHARACTERS | `projects/ep55-we-three-kings/chars/**`, `storage/media/episode-55-cast/**` |
| PERFORMANCE | `client/src/engine/Kings1.js`, the `SceneEngine.js` registration, `projects/ep55-we-three-kings/direction.mjs` |

## Kings1Set.js
`export function buildKings1()` returns:
- `group` (THREE.Group): everything static for all three zones, the sky dome, mountains, stars and The Star (with beam).
- `ground(x, z)` -> floor height y (dune crest slope included).
- `OBSTACLES`: array of `{ name, x, z, r }` circles or `{ name, x0, z0, x1, z1 }` boxes (walkers must not cross them).
- `update(t)`: all time-of-song set changes: sky state (PLAN.md "Sky and light"), star position and brightness, water, flames/lamps.
- `props`: `{ gold, frank, myrrh, lantern, baby, crook }`, each `{ group, open?(k 0..1), smoke?(t, k), glow?(k) }`. Prop group origin = centre of its base.
  They start at their PLAN.md places; the engine moves them (into hands, to gift slots). Do not animate their position in the set.

## Kings1Beast.js
`export class Beast { constructor(kind, variant = 0) }` with kind `'camel' | 'donkey' | 'lamb'` (camel variants 0 gold/red, 1 teal, 2 purple).
- `group` (THREE.Group): origin on the ground under the body centre, facing +z at rotation 0.
- `pose({ pos: THREE.Vector3, heading (radians, rotation.y), walk: distanceWalked (m), walkK: 0..1 gait blend, t, headYaw = 0, headDip = 0 })`:
  deterministic (same inputs, same picture), planted hooves (no foot slip against `walk`), idle breathing/ears/tail from t.
- `length`, `radius` numbers for collision checks.

## Characters
Asset ids and files: `storage/media/episode-55-cast/<id>.glb` for `melchior, caspar, balthazar, tobi, lila, mary, joseph`, served at
`/media/episode-55-cast/<id>.glb`. Same rig, bone names, face/viseme shape keys and height conventions as the newest cartoon cast
(see `projects/ep52-jolly-old-saint-nicholas/chars/`, `client/src/engine/Nick6.js` create()). Cloned builder script in `chars/`, not edited in place.
Every character needs what CAST-05 names (a `rig` clip row in `assets`) if the engine path you copy needs it. Write `chars/CAST.md`: id, file,
height, any special node names (crown, turban, veil), and anything the engine must do for them.

## Kings1.js
`export class Kings1Stage { static async create(); ... }` with the same method surface SceneEngine uses for `Nick6Stage` / `Toy5Stage`
(`group`, `pose(t, camera)`, `camera(cam, shot, u, D)`, etc.: copy the pattern). Camera key `camera.kings` = Toy5's `camera.toy` plus optional `follow`.
`direction.mjs` writes the 90 shots of PLAN-C into episode 55 through the API (copy the pattern of `projects/ep52-jolly-old-saint-nicholas/direction.mjs`),
`setting: { kings1: true }`, mouths only on the words of `music/timing.json` per the singer map.
Until the other builders finish, code against this contract and tolerate missing files only during development, not in the final code.

## Reply
Short: files written, what was checked and how, what is not done or uncertain.
