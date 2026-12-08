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

## Version 3 (episode 37), 1 Dec 2026
1. Server restarted after the Windows Update reboot. Meshy: preview (job 169, 3 credits), model + quadruped rig (job 170, about 35).
2. New opt-in engine files (setting.santa3): Santa3.js, Santa3Deer.js, Santa3Set.js; v3/direction.mjs (57 shots). V2 files unchanged.
3. Checks: check-all (clearance and motion clean; 3 short shots noted), v3/check-v3.js (hands in faces 0), hiding raycast, mitten surface gap 4-24 mm.
4. 4K render started (export-segments 37 4k 400; log render-v3-4k.log).
5. First 4K render + finish done; review found the sleigh filling the frame in 'Counting the lights'; camera moved. Re-render (job 172) stopped by Claude Code for low memory at 3200/4325. Not restarted without the user.
6. User asked to restart: render resumed from frame 2800 (809 s), finish.mjs done (154.17 s, decode clean, -16.2 LUFS), release gate 9/9. Sleigh fault gone. Hiding re-measured: unseen 48.8-76.7 s, shoulder visible 76.7-84. Anatomy, check-all, check-v3, check-front rerun. Screenshots, V2 comparison and V3-REPORT.md completed. Awaiting user review.

7. Preview-first workflow added (user instruction, 1 Dec): tools/render/preview.mjs and approve.mjs, server/src/render-gate.js (server, export-segments, finish refuse final sizes without approval); rules, skills, standards, notes and memory updated. Tested: gate on a storage copy (refuse, allow after approval, refuse after change) and on the live server (4K refused); preview of ep37 v1 382 s, unchanged rerun 73 s (57/57 reused), simulated app change 112 s (54 reused, 3 re-rendered).

## 7 Dec 2026: V8 round (user v2 feedback)
Sonnet 5.5 main session only, no helpers (corrections to a directed production). preview-v3 delivered 960x540. A first 640x360 v3 render was moved to the scratchpad before delivery and re-rendered at 960x540 (feedback.jsonl therefore has two entries for this round). Learnings: scenes.md, faces.md, INDEX.md.

## 7 Dec 2026: final 4K (user approved: "directly proceed with 4k including intro and outro")
Sonnet 5.5 only, no helpers. Job 185 stopped for low memory (4 browsers); job 187 with MAX_WORKERS=2 finished in 905 s. A retry before 187 stalled because dead job 185 still said running. Intro + end card added; release gate 9/9. Other sessions exported ep 43 and ep 5 the same day. Learnings: export.md (memory, dead job), scenes.md (cloud frame, star).

## 7 Dec 2026: final v2 white light
Sonnet 5.5, no helpers. 4K directly on the user instruction (no preview). Waited for the ep 43 export; MAX_WORKERS=2, 988 s. Release gate 9/9. v1 kept.

## 7 Dec 2026: publishing text and learnings
Title, description, tags written to final/PUBLISHING.txt. Learnings: scenes.md, faces.md, export.md, process.md; removed a duplicate white-light line from INDEX.md.
