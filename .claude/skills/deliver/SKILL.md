---
name: deliver
description: Review a preview or an approved final video, write the report and update logs, notes and learnings.
---
A **preview** round does steps 1, 4, 5 and 6 on the preview only; steps 2, 3 and publishing files are for an approved final.
1. Review frames from the MP4 itself (every shot, singing and blink runs). Use `visual-review`.
2. Put the video in `storage/media/exports/episode-<ep>/final/`.
3. Run `tools/checks/release-gate.mjs`; it must pass before the word "complete" is used.
4. Write `projects/<project>/QA-REPORT.md` with a "Creative self-review" section (is it beautiful, does the story progress muted and with sound, does every character perform, are choruses varied, is it at least as good as our best earlier film) and: status for every requested item (including partly done), limits, and what was not checked. Follow the review views in the studio standard.
4. Update `logs/<project>/EXECUTION-LOG.md` and `docs/WORK-IN-PROGRESS.md` (move finished detail to `docs/history/`), then run `track-production` (new episode id into `tools/dashboard/coverage.json`, propose the register change, confirm the dashboard shows no UNTRACKED).
5. Add every new lesson to the right topic file in `docs/learnings/`; a lesson that must hold in every film becomes ONE rule line in `INDEX.md` (format at the top of that file; `node tools/learnings/gate.mjs --lint`). Mandatory every round; if there are none, write "no new learnings" in the report and log. The report lists the rule ids applied (from `logs/learnings/episode-<ep>/applied-*.md`).
6. Run `node tools/assets/episode-index.mjs`.
7. Status stays "Awaiting User Review". Never approve, publish, or claim rights. Commit or push only when asked.
