---
name: deliver
description: Run local technical checks on a preview or an approved final video, write the report and update logs, notes and learnings.
---
A **preview** round does steps 1, 4, 5, 6, 7 and 8 on the preview only; steps 2, 3 and publishing files are for an approved final.
1. Local technical checks only (CLAUDE.md rule 0c): `node tools/checks/check-all.mjs <ep>` and `ffprobe` on the MP4 (size, frame rate, audio and video durations). No `visual-review`, no reviewer agent, no looking at frames unless the user asked for a review.
2. Put the video in `storage/media/exports/episode-<ep>/final/`.
3. Run `tools/checks/release-gate.mjs`; it must pass before the word "complete" is used.
4. Write `projects/<project>/QA-REPORT.md` (short; add `node tools/budget/budget.mjs <ep> metrics`: Fable and Opus handoffs, Fable planning and Opus implementation time/tokens (measured) and cost (not estimated), implementation, diagnostic and preview render time, corrections, time to v1): the CREATIVE-PERFORMANCE.md H checklist answers, local check results, status for every requested item (including partly done), limits, and what was not checked (picture, motion and artistic quality are for the user to judge).
5. Update `logs/<project>/EXECUTION-LOG.md` and `docs/WORK-IN-PROGRESS.md` (move finished detail to `docs/history/`), then run `track-production` (new episode id into `tools/dashboard/coverage.json`, propose the register change, confirm the dashboard shows no UNTRACKED).
6. Add every new lesson to the right topic file in `docs/learnings/`; a lesson that must hold in every film becomes ONE rule line in `INDEX.md` (format at the top of that file; `node tools/learnings/gate.mjs --lint`). Mandatory every round; if there are none, write "no new learnings" in the report and log. The report lists the rule ids applied (from `logs/learnings/episode-<ep>/applied-*.md`).
7. Run `node tools/assets/episode-index.mjs`.
8. Status stays "Awaiting User Review". Never approve, publish, or claim rights. Commit or push only when asked.
