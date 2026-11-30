# Rework queue (user instruction, 29 November 2026, late evening). Resume from here.

## The instruction
Do these one by one, without waiting for the user. For each: take the LATEST version, self-review it against all learnings,
enhance it as well as possible, make a NEW version (never change a delivered one), render a new 4K file with the channel
package, then **commit and push** before starting the next. One heavy job at a time (memory). If memory is short or the
usage limit is reached, set a timer, check again and resume.

Not allowed without the user: approval, publishing, paid generation (Meshy etc.), rights claims, irreversible locks.

## Queue
| # | Rework | Based on | New title | Status |
|---|---|---|---|---|
| 0 | Little by Little V4 final with channel package, commit + push | episode 28 | same | DONE 30 Nov: final verified, committed, pushed |
| 1 | Orange Peel Prayer | episode 24 | **Bunny and Robin's Christmas** (user's rename) | to do |
| 2 | What's Beneath the Christmas Tree? | episode 23 | same | to do |
| 3 | My Little Home (latest) | episode 20 (Starlight Show) | same | to do |
| 4 | Mira and Mango: Playground Party! (latest) | episode 17 | same | to do |
| 5 | Riding over the Rainbow Hill | episode 15 (no video yet) | same | to do: check what exists first |

## Per-project steps
1. Read `docs/learnings/INDEX.md`, the project's notes/log and its open items. Watch frames of the delivered video.
2. Write a short numbered review register in `projects/epNN-*/REWORK-REVIEW.md`.
3. Duplicate the episode (gets the channel look), freeze any engine file before changing it (opt-in only).
4. Fix, then check: `node tools/checks/check-all.mjs <ep>`, `tools/checks/anatomy.js`, frame review, preview overlays.
5. Restart the server after server changes; confirm saved look `watermark: true, lettering: 'brand'`, `title_text`, `end_text`.
6. Detached 4K render, then `tools/render/add-intro.mjs`; verify (ffprobe, full decode, loudness, frames).
7. Report in the project folder, update learnings, WORK-IN-PROGRESS, execution log. Make a thumbnail draft.
8. `git add -A` (check no file over 100 MB), commit, push the current branch. Record the result here.

## Log
- 29 Nov ~23:45: user allows closing unnecessary processes that use memory (never VS Code, Claude, the studio server or a running render; same safe list as earlier). Log every step here and in each project's execution log. Give ONE final report when the whole queue is done.
