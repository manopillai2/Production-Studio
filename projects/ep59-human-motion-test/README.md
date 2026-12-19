# Ep 59 Human Motion Test (low-res validation)

The movement test film of the Human Motion System (docs/animation/ARCHITECTURE.md): Mary and Joseph (cast v3, baby Manger58Baby)
on a plain neutral set, twelve scenes of 11-16 s (152.5 s), one caption per scene. Internal validation only: low-res drafts, never
4K, never published. Results: `VALIDATION.md`.

## Files
- `performance-test.json` - the whole performance: per scene `{ from, dur, routes, gaze, emotion, actions, cast?, baby?, manger?, armOrder? }`
  (times inside a scene are scene seconds), props (`seatbox`, `crate`, `box`, `basket`, `manger`, with the scenes they appear in),
  path strips, cast overrides (`sitH`, `lapY`, `padExtra` per person). Edit this file to change the test, not the engine.
- Stage: `client/src/engine/HumanTest59.js` (extends Manger58Natural; one baked performance per scene), set:
  `client/src/engine/HumanTest59Set.js`. Opt-in: shot setting `{ humanTest59: true, humanMotion: 'natural' }` (SceneEngine.js branch).
- `setup-episode59.mjs` - created episode 59 on the private studio server: silent track (`silence.mp3`, ffmpeg anullsrc), captions as
  lyric lines (`captions.json`), look. Rerun refreshes the captions only.
- `direction.mjs` - the 13 shots (one per scene, scene 11 has one cut), full-body cameras, near-white light. `DRY=1` prints only.
- Checks (node only, no browser): `smoke59.mjs` (create + pose purity), `check59.mjs` (per-scene numbers, `--scene n`, `--json`),
  `meshscan59.mjs` (clipping probe on skinned vertices and exact prop solids, seat contact; NOT check-clipping.mjs), `seatprobe.mjs`
  (vertices over the seat while seated), `dims.mjs` (rest dimensions of the v3 rigs). Harness: `harness59.mjs`.
- motion-qa: adapter `tools/checks/motion-qa/adapters/humantest59.mjs`, config `motion-qa.json`; run
  `STUDIO_URL=http://localhost:5198 node tools/checks/motion-qa.mjs 59`.
- `compare/` - before/after clips of ep 58 (delivered v1 vs natural draft-13) and the motion-qa report of ep 58 v1.
- `strips/final/` - frame strips (24 frames per scene) of the latest draft.

## Render (low-res only)
```
cd client && npx vite build --outDir dist-manger          # the :5198 server serves client/dist-manger
STUDIO_URL=http://localhost:5198 node projects/ep59-human-motion-test/direction.mjs
STUDIO_URL=http://localhost:5198 node tools/render/preview.mjs 59 --draft
```
Latest: `storage/media/previews/episode-59/draft-7.mp4` (640x360, 152.5 s).
