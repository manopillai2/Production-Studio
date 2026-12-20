# Ep 66 "Silent Night": handover from Claude to Codex (19 Dec 2026)

User's words: "i'm going to handover you to codex". Original request, verbatim, is in `BRIEF.md`
(priority: very cute, expressive characters; take care over character building and rigging; apply past learnings).

## Where it stands
| Step | State |
|---|---|
| Plan | Done: `PLAN.md`, `PLAN-B-performance.md`, `PLAN-C-camera-light.md`, `BUILD-CONTRACT.md` (binding rulings, incl. the new Act 4 marks) |
| Shot list | Done: `SHOTS-S1.md`, `SHOTS-S2.md`; `direction.mjs` stored 39 shots in episode 66 (0-149.92 s) |
| Characters | Built (GLBs `storage/media/episode-66-cast/j/`, `chars/CAST.md`). Never looked at |
| Set, animation, faces | Built (`client/src/engine/Silent66*.js`, five new `motion/v2/skills/*66.js`, `SceneEngine.js` registration, `check.mjs`) |
| Build | `npx vite build --outDir dist-silent66` passed |
| Draft render | Finished: `storage/media/previews/episode-66/draft-1.mp4` (960x540, 149.96 s, all 39 shots rendered in 164 s). NOT reviewed, no checks run on it |
| Preview v1 | NOT made, NOT delivered |

## Next actions, in order
1. The draft is finished (`draft-1.mp4`); the full render log showed all 39 shots.
2. Server for this build (it was stopped at handover): in the project root
   `CLIENT_DIST=client/dist-silent66 PORT=5218 node server/src/index.js`, then `STUDIO_URL=http://localhost:5218` for tools.
   Rebuild after any engine edit. Never start a studio server while a render runs.
3. Local checks on the draft (GATE-01): `node projects/ep66-silent-night/check.mjs`, `node tools/checks/check-all.mjs 66`,
   lipsync, camera obstruction, check-vis on group shots, `node tools/motion/scene-check.mjs silent66`, then
   `node tools/motion/catalogue.mjs`. No picture review by an AI (PROC-14).
4. Known faults, measured by the animation builder, not yet fixed:
   - Planted-foot slide: worst 1.4 m/s at 110.2 s (Grandpa stepping into the kneel); also Joseph, Glory, Ama, hosts at several times.
   - Hand in hand on the path: gap up to 6.6 cm (limit 1.5), worst 92.8 s. Mary's smoothing stroke: 4.8 cm at 133.9 s.
   - Walking over the speed cap: Joseph ~0.9 m/s, Glory ~0.72, hosts ~0.68 (plan distances do not fit the times).
   - Head speed 1.8 m/s at 68.6 s (Grandpa).
   - Position jumps at cuts (106.74 most; also 29.94, 91, 94.1, 103, 112.42).
   - Shot 1 shows only Glory in the first 3 s (check STORY-02). Shot 109: heads of Mary/Ama/Teo at the top edge
     (try fov ~22, look y ~0.62 in `direction.mjs`). Occlusion not measured anywhere.
   - Grandpa's crook not built; Ama's hand-to-basket fit after setting it down not done.
   - Browser-untested before the draft: JSON import, per-frame light override, envMap. The stage overrides `shot.lighting`
     in memory, so do not save shots from the editor during preview.
   - Folded wings only 8-9 mm from upper sleeves; arm clearances checked in rest pose only; baby 0.549 m (plan 0.52).
5. Learnings: fill `logs/learnings/episode-66/applied-v1.md` (42+ rules; `node tools/learnings/brief.mjs check --ep 66`
   was loaded). Record new lessons: Sheep63Animal asks the ground for a NaN position; gaze targets must not read a prop
   left over from the previous frame; act staging must be checked for face visibility from one lens side BEFORE marks are
   fixed. (Already recorded: merged small meshes swallow chain parts, in `docs/learnings/characters.md`.)
   CAST-05 rig rows: n/a, the stage loads GLBs by path. Then `node tools/learnings/gate.mjs 66` must PASS.
6. Deliver ONE preview v1: `node tools/render/preview.mjs 66 --size 960x540` (the draft's shot cache is reused), report,
   STOP. No 4K, no publishing, no paid generation (0 Meshy credits used).
7. After delivery: report reused and new movements (Lab clips), v2 candidate motion used (unapproved; the user reviews it),
   fallbacks, unchecked items, singer voice unidentified. Propose register row #24 and ask before writing the registry.
   `tools/dashboard/coverage.json` and `docs/WORK-IN-PROGRESS.md` already carry ep 66.

## Sharing
Ep 65 (O Holy Night) was also handed to Codex; its agreements are in `projects/ep65-o-holy-night/HANDOVER.md`
(its build `dist-holy65`, port 5217). `SceneEngine.js` is shared: exact-match edits only. One Blender at a time
(`client/.blender-lock`). A third session owns the motion package's existing files.
