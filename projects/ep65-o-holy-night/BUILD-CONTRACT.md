# Ep 65 build contract (O Holy Night, "Star Hill"): merge decisions and file owners

Root: `C:\Users\manop\OneDrive\Desktop\Projects\Bunny Meadow` (never the old Desktop copy). Episode 65. Plans in `projects/ep65-o-holy-night/`: `PLAN.md` (concept, cast, set coordinates, marks, expression track, rig table, movement table: **WINS every conflict**), `PLAN-B-performance.md` (expression presets, numeric gates, face rig), `PLAN-C-camera-light.md` (camera families, light states, colour, render tier), `BRIEF.md` (the user's words), `BUILD-NOTES.md`, `music/timing-lines.json`. Rules: `LEARNINGS-BUILD.md` (build stage, follow every rule, report ids applied) and CLAUDE/AGENTS rules 13, 14, 0c (no AI picture review: numeric checks only; face sheets and stills are made for the USER, not judged by us).

The user's top priority: **very cute, highly expressive characters. Take time on character building and rigging.**

## Merge decisions (lead)
- Cast, names, set, marks, story actions: PLAN.md. PLAN-B's roles map: SINGER = Mama Nia, SIS = Mira, TOT (copy-cat, one beat late) = Kai, BRO = no separate person (ignore its lamb/ribbon/teddy/paper-star beats; there is NO lamb). Use PLAN-B's preset vocabulary (N..B) and its face gates; PLAN.md section 2.7 gives what each person feels when.
- Camera and light: PLAN-C numbers, PLAN.md 2.15/2.16 positions. Keep the ep 64 lens limits (>= 2.8 m, fov 44-60); no relaxation. Dawn arc accepted. Night sky inserts below R/B 0.85 are reported, not forced.
- Motion: package **v2** (`motionVersion: 'v2'`), no `lockFeet` calls, measure toe height on every visible walk (known defect). Fallbacks in PLAN.md 2.14 are used when a NEW action fails its Lab check twice.
- Meshy: 0 calls. No paid services.

## Rules for builders
Write SOURCE and your own assets only. Do NOT start/stop/restart any server, run `vite build`, build into any `client/dist*`, render, run previews, or touch `registry/`, `docs/WORK-IN-PROGRESS.md`, `coverage.json`, `SceneEngine.js` (lead only, except as stated), another builder's files, or any file of another episode (copy it, never edit it: delivered films must render unchanged). Never edit `ep66-*` / `*66*` files (another session). Another session builds ep 66 at the same time.
**Blender (CPU) only under the shared lock:** `mkdir client/.blender-lock` before a run (if it fails, wait and retry), `rmdir client/.blender-lock` after, also when the run fails. Never remove a lock you did not create. Check `node tools/resources.mjs` first.
No git commits. Scripts that check something should finish in about a minute. Downloaded nothing.

## Owners
| Builder | Owns |
|---|---|
| CHARACTERS | `projects/ep65-o-holy-night/chars/**`, `storage/media/episode-65-cast/**` (people + baby) |
| SET | `client/src/engine/Holy65Set.js`, `Holy65Tex.js`, `Holy65Flora.js`, `Holy65Sky.js`, `Holy65Lights.js`, `Holy65Props.js` (all static props and hand-held prop models of PLAN 2.17) |
| MOTION | new files `client/src/engine/motion/v2/skills/holy65*.js`, `client/src/engine/motion/lab/scenes/holy65*.js`, `projects/ep65-o-holy-night/motion/**`. Do not edit existing package files; if one must change, report it to the lead. |
| ANIMALS (wave 2) | `projects/ep65-o-holy-night/animals/**`, `storage/media/episode-65-cast/` animal GLBs (pita65), `client/src/engine/Holy65Animals.js` |
| PERFORMANCE (wave 2) | `Holy65.js`, `Holy65Face.js`, `Holy65Gaze.js`, `Holy65Hands.js`, `Holy65Baby.js`, `holy65-data.json`, `check.mjs`, `amplitude.mjs`, the SceneEngine registration (two spots, exact-match edits) |
| SHOTS (lead, after the parts) | `direction.mjs`, `shots.json` |

## Interfaces
- `export function buildHoly65()` (Holy65Set.js) returns `{ group, update(t), ground(x,z), OBSTACLES, props, marks, sky }`; coordinates exactly PLAN.md 2.9 (metres, y up, +z south; heading 0 faces +z). `props[name]` = Object3D for every movable or hand-held prop (strawStar, starFlower, bundle, giftGold, giftFrank, giftMyrrh, crib, stepBale, giftBench...), each with `userData.grips` (local grip points). All sky and light changes are functions of song time `t`; `sky.starDir` and star position (3, 53, -80) exported.
- CHARACTERS output: one GLB per person, `chars/CAST.md` with MEASURED height, head ratio, eye height, shoulder height, arm length, knee/seat height, hand size, the bone list and the morph-key list per GLB, plus `chars/RIG-ROWS.json` (the `rig` clip rows the lead must add to `assets`). Bone naming must load into the motion package `MotionCast` (read `client/src/engine/motion/v2/Cast.js` for the required map; verify by name, report gaps).
- Morph names every face must have: `eyeBlink_L/R, eyeSquint_L/R, eyeWide_L/R, browInnerUp, browOuterUp_L/R, mouthSmile_L/R, mouthPress, mouthPucker, cheekSquint, cheekPuff (children), eyeLookUp/Down/In/Out` (or the exact names of the reused ep 56 v6 / ep 57 v3 rig, listed in CAST.md), Mama also the viseme keys `viseme_sil,PP,FF,TH,DD,kk,CH,SS,nn,RR,aa,E,I,O,U` and `jawOpen`.
