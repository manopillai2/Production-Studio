---
name: new-rhyme
description: Start a new rhyme video - song intake, folders, plan, direction choice and paid-generation budget.
---
1. Learnings (enforced): run `node tools/learnings/brief.mjs plan,assets --ep <ep>` (create the episode first so `--ep` can be given: the gate only counts loads recorded for the episode) and follow every rule it prints. Detail on a rule: `node tools/learnings/find.mjs <words>` (never read a topic file whole). Skim `docs/standards/STUDIO-STANDARDS.md` headings and open the sections you need.
2. Create `projects/epNN-short-name/` and `logs/epNN-short-name/EXECUTION-LOG.md` (NN = episode id in the app).
3. Song: the user's file stays untouched unless they ask. Get lyric timing; check which singers the song really has.
4. Ask the direction for this project (default Cinematic).
5. Creative plan by Opus: write a short context file (brief, song analysis, singers, cast, engine limits), then call the `bunny-meadow-creative-director` agent once. Turn its plan into `PLAN.md`: lyric line, action, shot, characters, props. One action per shot, only the props the lyric needs. Report which model ran.
6. Paid generation (Meshy): state the estimated calls and credits and wait for one approval of the budget. After that, work inside it without asking again; ask only if more is needed. Never exceed it.
7. Before the first preview: every stage must be loaded for the episode (`plan,assets` above, `build` in `direct-shots`, `check` in `preview-video`). Fill the applied file (one answer per rule; `SKIP ID, ID: reason` for plan, asset and build rules that cannot apply); write new lessons into `docs/learnings/` first. `preview.mjs` refuses until `node tools/learnings/gate.mjs <ep>` passes.
8. Add the project to `docs/WORK-IN-PROGRESS.md` and run the `track-production` skill (map the folder and episode in `tools/dashboard/coverage.json`; propose the register row to the user). The dashboard flags untracked work. Next: `direct-shots`, then `preview-video`. 4K only after the user approves a preview and asks for it.
9. Characters' motion (rule 14, automatic; do not ask the user): follow `docs/animation/MOTION-WORKFLOW.md`. The creative director's plan must carry its Movement table (include `docs/animation/MOTION-CATALOGUE.md` in the context file); reuse through `loadMotion` + `MotionCast` + skills, set `setting.motionKey` on every shot, build missing actions in the package and Lab, and copy no motion code from earlier episodes.
