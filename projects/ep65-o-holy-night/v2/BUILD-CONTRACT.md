# Ep 65 v2 build contract (lead merge of the three director passes, 20 Dec 2026)

Read: `USER-FEEDBACK-v1.md` (the user's words; every item must be fixed), `PLAN.md` (pass A: WINS every conflict), `PLAN-B-performance.md`, `PLAN-C-camera-light.md`, all in this folder. v1 build notes `../BUILD-NOTES.md`, `../chars/CAST.md`, `../motion/MOTION-NOTES.md` still hold for what is unchanged.

## Merge decisions
- Story, places, coordinates, marks, shot list, who does what: PLAN.md. So: no step bale at all; Mama lifts the bundle; B's Mary/Joseph personalities and the baby schedule (B 2.8) apply where they do not contradict A.
- Posture, wrist limits, keep-out zones and numeric gates: PLAN-B 2.9 and 2.10. Camera rules: PLAN-C 2.2 (rejections, not weights). Light, haze, colour: PLAN-C 2.7-2.9 (no dawn).
- Meshy: 0. No paid service. No AI picture review (no looking at renders or stills to judge).

## Versioning (PROC-04)
v1 stays as delivered. All v2 engine code is NEW files `client/src/engine/Holy65v2*.js` (copy from Holy65*.js where useful), opt-in `setting.holy65v2`. Never edit `Holy65*.js` (v1), `holy65-data.json` may be imported read-only. New motion code in NEW files `client/src/engine/motion/v2/skills/holy65b*.js` and `motion/lab/scenes/holy65b*.js`; do not edit existing package files.

## Owners
| Builder | Owns |
|---|---|
| CHARACTERS | `projects/ep65-o-holy-night/v2/chars/**`, `storage/media/episode-65-cast/{mary65b,joseph65b,baby65b}.*` (new names only) |
| SET | `Holy65v2Set.js`, `Holy65v2Tex.js`, `Holy65v2Flora.js`, `Holy65v2Sky.js`, `Holy65v2Lights.js`, `Holy65v2Props.js` (lane, farmhouse, sheepfold walls, well, loose hay, cradle CR, benches, trough, sheepskin, lantern, mist, fireflies; no bales) |
| MOTION | `motion/v2/skills/holy65b*.js`, `motion/lab/scenes/holy65b*.js`, `projects/ep65-o-holy-night/v2/motion/**` |
| ANIMALS | `Holy65v2Animals.js` (Pita and Pip stations and jobs of PLAN 2.6, three sheep, two lambs, cow, camels) and `v2/animals/**` |
| PERFORMANCE (wave 2) | `Holy65v2.js`, `Holy65v2Face/Gaze/Hands/Baby.js`, `v2/check.mjs`, the SceneEngine registration of `holy65v2` |
| SHOTS (lead) | `v2/direction.mjs`, camera solver |

## Interfaces
- `export function buildHoly65v2()` returns `{ group, update(t, camera), ground(x,z), OBSTACLES, props, marks, sky }`, coordinates of PLAN 2.5. `props.<name>` for every movable/held prop, with `userData.grips`; `props.cradle.userData.rock(angle)` and `.babySlot` (head position (2.95, 0.40, -5.0), head west, pillow 18 deg). `update` drives mist, fireflies and sky by song time t.
- `loadHoly65v2Animals()` returns `{ group, update(t, ctx), point(id, part) }`, API documented at the top of the file (write the header FIRST).
- CHARACTERS: same 26 MotionCast bones, finger bones and morph names as `../chars/CAST.md`; baby65b is skinned with arm, finger, head, kick bones and morphs `eyeBlinkL/R, sleepyHalf, happyArc, smile, openSmile, coo, yawn, pout, suck, browUp, breathe`. Write `v2/chars/CAST.md` with measured sizes, bones, morphs.

## Rules for builders
Source and own assets only. No server start/stop, vite build, render or preview. No git commits. Blender only under the lock `mkdir client/.blender-lock` / `rmdir client/.blender-lock` (never remove one you did not create); check `node tools/resources.mjs` first. Never edit any `*66*` file or another episode's files (copy). Do not read or reuse `logs/codex-ep65-backup-2026-12-20/`. Check scripts finish in about a minute (split long ones). Report briefly: files, API, numeric results with worst values, what is unverified, learning rule ids applied.
