---
name: new-rhyme
description: Start a new rhyme video - song intake, folders, plan, direction choice and paid-generation budget.
---
1. Read `docs/learnings/story.md` and `docs/learnings/music.md`; skim `docs/standards/STUDIO-STANDARDS.md` headings and open the sections you need.
2. Create `projects/epNN-short-name/` and `logs/epNN-short-name/EXECUTION-LOG.md` (NN = episode id in the app).
3. Song: the user's file stays untouched unless they ask. Get lyric timing; check which singers the song really has.
4. Ask the direction for this project (default Cinematic).
5. Creative plan by Opus: write a short context file (brief, song analysis, singers, cast, engine limits), then call the `bunny-meadow-creative-director` agent once. Turn its plan into `PLAN.md`: lyric line, action, shot, characters, props. One action per shot, only the props the lyric needs. Report which model ran.
6. Paid generation (Meshy): state the estimated calls and credits and wait for one approval of the budget. After that, work inside it without asking again; ask only if more is needed. Never exceed it.
7. Before the first preview is reported, record new lessons in `docs/learnings/` (mandatory every round).
8. Add the project to `docs/WORK-IN-PROGRESS.md` and run the `track-production` skill (map the folder and episode in `tools/dashboard/coverage.json`; propose the register row to the user). The dashboard flags untracked work. Next: `direct-shots`, then `preview-video`. 4K only after the user approves a preview and asks for it.
