# Human Motion Lab (movement tests, low-res)

Short standalone movement tests of Mary and Joseph (cast v3) to iterate with the user before the motion goes into future films.
One review file per movement in `storage/media/motion-lab/` (its own README lists them). Internal: low-res, never 4K, never published.

## What is different from ep 58 / ep 59
The ep 59 natural stage rebuilds the body: legs from a footstep planner, pelvis from a balance model, arms re-solved by IK from the
clip's hand positions, then clamped (elbow minimum, reach, forearm clearance, guard) and repaired (ArmBake). The plots in `plots/`
show what that does to the curves: the elbow sits on its clamp with spikes, the arm swing and clavicle are jagged, the head bob is
less than half the capture's. The lab instead plays the retargeted mocap on all 26 core bones (pelvis twist, spine counter-rotation,
clavicles, elbows, head) with the clip's own root motion, and only layers small corrections on top: foot lock per stance, a few
degrees of arm abduction past the robe, an optional look, the face (blinks, saccades, mood, talking mouth: v3 morph targets),
robe/veil springs driven by the baked pelvis and head accelerations, and props placed from the baked body (seat under the lowest
pelvis, objects between the hands, the baby in the arms).

## Files
- `scenes.mjs` - THE LIST of tests (clips per person, timing, props, cameras). `node scenes.mjs` writes `performance-lab.json`.
- Stage: `client/src/engine/HumanLab.js` (opt-in shot setting `{ humanLab: true }`, SceneEngine.js branch). Extends HumanTest59 for
  the set/camera/light only; its own bake and pose.
- `setup.mjs` - episode 33 on the private studio server (a free id in a gap: the AUTOINCREMENT counter and the channel numbering
  are not touched; number = NULL), silent track as long as the lab, one caption line per test.
- `direction.mjs` - shots: cameras of scenes.mjs placed from the baked bodies (tracking or static, full body, people large).
- `cut.mjs <draft.mp4> [--strips]` - cuts a draft into `storage/media/motion-lab/<file>.mp4` and writes 12 fps frame strips.
- Checks (node only): `smoke.mjs` (create + purity), `check.mjs` (foot speed, slides, ankle vs floor, arm swing and twist vs the
  raw clip, head bob, hem and veil swing), `energy.mjs` (curves + PNG plot: raw clip vs lab vs the ep 59 system), `survey.mjs`
  (amplitudes of every gait clip). Harness: `harness.mjs`. motion-qa adapter: `tools/checks/motion-qa/adapters/humanlab.mjs`.
- Library additions for running: `run_jog`, `run_jog_b`, `run_fast`, `run_start`, `run_stop` (CMU 35_17, 35_18, 09_01, 143_03,
  143_02; raw BVH round 2 in `tools/motion/raw/cmu/INDEX.md`), manifest entries in `tools/motion/scripts/manifest.mjs`.

## Render (low-res only)
```
node projects/human-motion-lab/scenes.mjs
STUDIO_URL=http://localhost:5198 node projects/human-motion-lab/setup.mjs
STUDIO_URL=http://localhost:5198 node projects/human-motion-lab/direction.mjs
STUDIO_URL=http://localhost:5198 node tools/render/preview.mjs 33 --draft
node projects/human-motion-lab/cut.mjs storage/media/previews/episode-33/draft-N.mp4 --strips
```
The browser reads the library from `storage/media/motion-library/` (mirror of `tools/motion/library/`; mirror it after adding clips)
and the stage from the `client/dist-manger` build served by :5198.
