# Ep 65 O Holy Night: handover (Claude to Codex, 20 Dec 2026)

**User's request** (verbatim in `BRIEF.md`): new project; very cute, expressive characters, take time on character building and rigging; apply all learnings; Opus creative director plan. Singer (user answered): **a woman**. Goal: preview v1, then stop. No 4K. No AI picture review.

## Read in this order
`BRIEF.md`, `PLAN.md` (concept "Star Hill"; wins conflicts), `PLAN-B-performance.md`, `PLAN-C-camera-light.md`, `BUILD-CONTRACT.md` (merge decisions, file owners, interfaces), `BUILD-NOTES.md` (**lead decisions that amend the plan: read all**), `LEARNINGS-BUILD.md`, `chars/CAST.md`, `motion/MOTION-NOTES.md`.

## Done (none of it loaded in the engine or seen yet)
- Episode 65 in `storage/studio.sqlite` with the song, 34 timed lyric lines (`create-episode65.mjs`, `load-lyrics65.mjs`); dashboard map (register number 23) and a WORK-IN-PROGRESS entry.
- Music analysis: `music/words.json`, `timing-lines.json`, `analysis.json` (lines 32-33 approximate).
- Cast: `storage/media/episode-65-cast/*.glb` (9 people + baby65), pictures for the user in `chars/stills/`. Checked by script only. `chars/RIG-ROWS.json` needs no registry step (stage loads by path).
- Set: `client/src/engine/Holy65{Set,Tex,Flora,Sky,Lights,Props}.js`; builds in node; shaders never ran.
- Motion: `client/src/engine/motion/v2/skills/holy65*.js`, `motion/lab/scenes/holy65*.js`; Lab 32 of 54 pass. v2 walk/idle sinks soles 4-7 cm: use v1 for walks and idles (combination with the skills untested). `docs/animation/MOTION-CATALOGUE.md` was regenerated and lists failing scenes too.

## To do
1. ANIMALS: `client/src/engine/Holy65Animals.js` (donkey Pita new, ep56 puppy Pip, 3 camels, cow), API documented at the top.
2. PERFORMANCE: `Holy65.js`, `Holy65Face.js`, `Holy65Gaze.js`, `Holy65Hands.js`, `Holy65Baby.js`, `holy65-data.json`, `check.mjs`, `amplitude.mjs`; register `setting.holy65` in `SceneEngine.js` (not registered yet). Base: copy ep61 `Manger61*` / ep64 `Twinkle64*`, never edit originals. Only Mama's mouth moves; face layers receiveShadow=false.
3. SHOTS: `direction.mjs` (about 52-58 shots, PLAN-C families, `setting: { holy65: true, motionKey, motionVersion }`), measure the star sightline against the real grotto and tree meshes.
4. Lab renders for new movements (commands in `motion/MOTION-NOTES.md`), draft previews, numeric checks, then `learnings/brief.mjs check --ep 65`, fill the applied file, `gate.mjs 65`, `preview.mjs 65` (v1), report and STOP.
5. Report with v1: actions reused / new / fallbacks, motion versions used, what was not checked; point the user to `chars/stills/` (never approve them for the user). Propose the `registry/RHYME-STATUS.md` row (#23, In progress) and ask.
6. New learnings to record in `docs/learnings/`: star/sky sightlines must be checked against real roof and tree meshes, not the crest line; v2 idle and walk sink soles 4-7 cm (v1 1-2 cm) on the ep65 bodies; a bigger iris can swallow the pupil on layered eyes (check by ray test).

## Shared with another live session (Claude, Silent Night, ep 66)
- Ports/folders: ep65 = `client/dist-holy65`, preview port 5217; ep66 = `client/dist-silent66`, port 5218, register number 24.
- Blender lock: `mkdir client/.blender-lock` before, `rmdir` after; never remove one you did not create.
- `SceneEngine.js`, `coverage.json`, `WORK-IN-PROGRESS.md`: own lines only, exact edits after re-reading. Tell each other before builds and renders.
- Ep66 motion actions (its own): angel wings, seated toddler peek, tie-loop hold, two-palm fleece place, smoothing stroke. Never edit `*66*` files.
- Helpers: ep65 and ep66 agreed 2 slots each.
