---
name: fix-from-screenshots
description: Only when the USER gives feedback on preview v1 (their own words or screenshots): turn it into a numbered register, fix it in one round, then make the next preview with --feedback.
---
0. Learnings (enforced): run `node tools/learnings/brief.mjs rework,build --ep <ep>` and follow every rule it prints. Detail on a rule: `node tools/learnings/find.mjs <words>` (never read a topic file whole).
1. Look in `assets/screenshots/` (new files only). Number every item and classify it (story, character, movement, scene, music, render).
2. For each, find the shot and time. Ask `log-searcher` whether it was solved before.
3. Find the real cause by measurement. Check the whole film for the same kind of problem.
4. Delivered videos must not change: make a new version; engine changes via `engine-change`. A rework that needs new creative choices (story, staging, camera, performance) gets its creative plan from the `bunny-meadow-creative-director` agent (Opus, one call); technical fixes stay on Sonnet.
5. Verify in the preview with the same measurement that found the problem, plus close-ups.
6. Add every new lesson from this feedback round to `docs/learnings/` (topic file; a permanent rule as one line in `INDEX.md`) and name it on the `NEW:` line of the applied file (or "none"); the report names them and the rule ids applied.
7. Report a status for every number. Then `preview-video` (never 4K without the user's explicit approval and request).
