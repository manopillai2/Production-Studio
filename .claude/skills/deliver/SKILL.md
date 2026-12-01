---
name: deliver
description: Review the finished video, write the QA report and update logs, notes and learnings.
---
1. Review frames from the MP4 itself (every shot, singing and blink runs). Use `visual-review`.
2. Put the video in `storage/media/exports/episode-<ep>/final/`.
3. Run `tools/checks/release-gate.mjs`; it must pass before the word "complete" is used.
4. Write `projects/<project>/QA-REPORT.md` with a "Creative self-review" section (is it beautiful, does the story progress muted and with sound, does every character perform, are choruses varied, is it at least as good as our best earlier film) and: status for every requested item (including partly done), limits, and what was not checked. Follow the review views in the studio standard.
4. Update `logs/<project>/EXECUTION-LOG.md` and `docs/WORK-IN-PROGRESS.md` (move finished detail to `docs/history/`).
5. Add new lessons to the right file in `docs/learnings/`.
6. Run `node tools/assets/episode-index.mjs`.
7. Status stays "Awaiting User Review". Never approve, publish, or claim rights. Commit or push only when asked.
