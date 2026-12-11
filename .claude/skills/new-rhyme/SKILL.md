---
name: new-rhyme
description: Start a new rhyme video - song intake, folders, plan, direction choice and paid-generation budget.
---
1. Learnings (enforced): run `node tools/learnings/brief.mjs plan,assets --ep <ep>` (without `--ep` until the episode exists) and follow every rule it prints. Detail on a rule: `node tools/learnings/find.mjs <words>` (never read a topic file whole). Skim `docs/standards/STUDIO-STANDARDS.md` headings and open the sections you need.
2. Create `projects/epNN-short-name/` and `logs/epNN-short-name/EXECUTION-LOG.md` (NN = episode id in the app).
3. Song: the user's file stays untouched unless they ask. Get lyric timing; check which singers the song really has.
4. Ask the direction for this project (default Cinematic).
5. Creative plan by Opus: write a short context file (brief, song analysis, singers, cast, engine limits), then call the `bunny-meadow-creative-director` agent once. Turn its plan into `PLAN.md`: lyric line, action, shot, characters, props. One action per shot, only the props the lyric needs. Report which model ran.
6. Paid generation (Meshy): state the estimated calls and credits and wait for one approval of the budget. After that, work inside it without asking again; ask only if more is needed. Never exceed it.
7. Before the first preview: `node tools/learnings/brief.mjs check --ep <ep>` and fill the applied file it names (evidence per rule, new lessons or "none"); write new lessons into `docs/learnings/` first. `preview.mjs` refuses a delivered preview until `node tools/learnings/gate.mjs <ep>` passes.
8. Add the project to `docs/WORK-IN-PROGRESS.md` and run the `track-production` skill (map the folder and episode in `tools/dashboard/coverage.json`; propose the register row to the user). The dashboard flags untracked work. Next: `direct-shots`, then `preview-video`. 4K only after the user approves a preview and asks for it.
