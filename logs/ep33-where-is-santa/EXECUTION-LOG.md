# BM-H04 "Where Is Santa?" execution log

App episode 33.

## 30 November 2026
1. Read learnings (story, scenes, faces, movement, music), World Style, character inventory (database read-only).
2. Song `assets/songs/Where Is Santa_.mp3`: 144.16 s, 48 kHz stereo (target 2:00-2:30). Not edited.
3. Analysis queued (`projects/ep33-where-is-santa/music/analyse.sh`) behind the other session's transcription (about 0.8 GB memory free).
4. No Meshy calls. No engine or storage changes.
5. User approved Meshy up to 150 credits. Meshy executed: Santa preview image (3), Santa 3D + two-legged rig (30 reported by the job). Nothing else bought.
6. Audio measured: word times (faster-whisper on the demucs vocal stem), voiced regions, voice similarity: `music/timing.json`.
7. Built: `client/src/engine/Santa.js`, `SantaSet.js`, `santa-data.json`; hook in SceneEngine.js; `export` added to Glow.js Performer. Episode 33, 36 shots (`direction.mjs`).
8. Preview rounds 1-5 fixed: sleigh height, sack removed, bare hands covered by studio mittens, reaching sleeve for the pat, boot props, reindeer positions, child staging, end greeting off, cameras.
9. `check-santa.js` over the whole film (10 samples a second): 0 fast head turns, 0 hands in faces, 0 body overlaps, 0 reindeer head in sleigh walls, 0 foot slides; mitten reaches the head at the pat.
10. Coordinated builds and renders with the other session (episode 34).
11. 4K render job 165 done and verified (3840x2160, 30 fps, 144.17 s, decode clean, -16.2 LUFS). Delivered to storage/media/exports/episode-33/final/. Awaiting the user's review.

## Version 2 (started 30 Nov)
1. Brief saved to v2/BRIEF.md; V1 reviewed from frame sheets every 3 s (audio not heard); rigs checked: Santa 68 joints with fingers; Mommy, Boy, Girl 66. No face bones or blend shapes.
2. Created .claude/agents/bunny-meadow-creative-director.md (Opus, read-only) and v2/DIRECTOR-CONTEXT.md.
3. Creative director subagent run (Opus requested). Transcript: all 31 replies were claude-sonnet-5-5; the user settings enforce an available-model list. Settings not changed; no second run. Plan saved to v2/DIRECTION-PLAN.md ("The Waking Tree"); 0 Meshy calls recommended.
4. Direction redone on Opus after the user allowed it. Transcript: 27 replies, all claude-opus-5-5 (verified). Plan: v2/DIRECTION-PLAN.md "The Surprise We Share" (52 shots, Mommy leads the singing, children join the hooks, viewer sees Santa on every "Santa's here", tree lit band by band by Santa, 0 Meshy calls). Earlier Sonnet draft kept as DIRECTION-PLAN-sonnet-draft.md.
5. Episode 36 created (duplicate of 33, renamed Where Is Santa? (version 2)). Engine: Santa2.js, Santa2Set.js, Santa2Deer.js, opt-in setting.santa2 (V1 untouched). 54 shots (v2/direction.mjs).
6. Preview rounds 1-7: blank follow shots (shot.start bug), cameras in firs, back-of-head shots, invisible prints (below ground), stable-corner restaging so the mitten reaches, tree spacing, fir moves. Whole-film check: hands in faces 0; pat mitten-to-forehead 0.10 m (wrist origin, contact seen in close-ups); remaining fast turns are Santa's unseen jumps and walk-end turns; kids walk 0.6 m/s.
7. New: tools/checks/release-gate.mjs; skills export-4k, direct-shots, deliver updated; learnings story.md, scenes.md, INDEX.md.
8. 4K render (export-segments 36 4k 400): 4325 frames in 1919 s. finish.mjs: intro + end card, 154.17 s, decode clean, -16.2 LUFS. release-gate: 9/9 PASS. Frames and singing moments viewed from the final file. Limit found: final chorus faces seen from the side/behind.
