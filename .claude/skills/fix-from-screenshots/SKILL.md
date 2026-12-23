---
name: fix-from-screenshots
description: Only when the USER gives feedback on preview v1 (their own words or screenshots): turn it into a numbered register, fix it in one round, then make the next preview with --feedback.
---
0. Learnings (enforced): run `node tools/learnings/brief.mjs rework,build --ep <ep>` (give the episode you are building, also when it is a new duplicated version: this marks the round as a rework) and follow every rule it prints. Detail on a rule: `node tools/learnings/find.mjs <words>` (never read a topic file whole).
0b. Open the new round from the user's own words FIRST (every episode): `node tools/orchestration/rounds.mjs feedback <ep> "<their exact words>"` (also restarts the budget counters; the same words never open a second round). Until then the code refuses every handoff, Agent call, preview and diagnostic for the episode (hard stop after the delivered preview). `preview.mjs --feedback` opens it too if it is not open yet.
1. Look in `assets/screenshots/` (new files only). Number every item and classify it (story, character, movement, scene, music, render).
2. For each, find the shot and time, then search for an earlier lesson: `node tools/learnings/find.mjs <words>` and read only the matching section (`--show file.md:line`). Use `log-searcher` only if that finds nothing and the logs are needed.
3. Find the real cause by measurement. Check the whole film for the same kind of problem.
4. Delivered videos must not change: make a new version; engine changes via `engine-change`. A rework that needs new creative choices (story, staging, camera, performance) gets its creative plan from the `bunny-meadow-creative-director` agent (Fable, one call per feedback round); technical fixes stay with Opus in the main session.
4b. Movement that this feedback changes or adds follows `docs/animation/MOTION-WORKFLOW.md` (Reworks): automatic, no need for the user to ask.
4c. Before the render, scan ALL shots, not only the changed ones (a feedback round has no candidate): nothing unplanned near the lens, nobody hidden, no body in a set piece, hands in view, faces free. Ep 70 scripts to adapt: `block`, `check`, `clear`, `hands`, `facecheck` .mjs in `projects/ep70-auld-lang-syne/`. Every line they print is fixed or reported as open.
5. Verify in the preview with the same local measurement that found the problem (close-ups only if the user asks, rule 0c).
6. Add every new lesson from this feedback round to `docs/learnings/` (topic file; a permanent rule as one line in `INDEX.md`) and name it on the `NEW:` line of the applied file (or "none"); the report names them and the rule ids applied.
7. Report a status for every number. Then `preview-video` (never 4K without the user's explicit approval and request).
