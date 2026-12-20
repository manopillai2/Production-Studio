> **19 Dec 2026:** AI visual and artistic reviews are off unless the user asks (CLAUDE.md rule 0c). This wins over any review step below.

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
| 1 | Orange Peel Prayer | episode 24 | **Bunny and Robin's Christmas** (user's rename) | DONE 30 Nov: episode 29, committed and pushed |
| 2 | What's Beneath the Christmas Tree? | episode 23 | same | DONE 30 Nov: episode 30, committed and pushed |
| 3 | My Little Home (latest) | episode 20 (Starlight Show) | same | DONE 30 Nov: episode 31, committed and pushed |
| 4 | Mira and Mango: Playground Party! (latest) | episode 17 | same | DONE 30 Nov: episode 32, committed and pushed |
| 5 | Riding over the Rainbow Hill | episode 15 (no video yet) | same | DROPPED by the user, 30 Nov ~08:25 |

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
- 30 Nov: project 1 = episode 29 (version2.mjs). Checks clean except one 8 cm planted-foot slide (shot 6). 4K render started, pid 15324, log export29.log. Next: tools/render/finish.mjs 29 Bunny-and-Robins-Christmas-4K.mp4
- 30 Nov 01:25: render of 29 stalled at 1,426/3,576 (memory full, headless Chrome at 10 GB). Killed, server restarted, render restarted (log export29b.log, pid 8988).
- 30 Nov ~02:00: StageExport.jsx edited (fresh engine every 500 frames) but NOT built yet; after project 1 render ends: npx vite build, then verify frames at 499/500 look identical in the next render.
- 30 Nov 02:00: second stall at 1,801. Built the exporter fix and restarted (log export29c.log, pid 13156).
- 30 Nov ~03:05: render with engine-reset fix gave BLACK textures after ~2,000 frames (rejected, StageExport reverted). New: tools/render/export-segments.mjs (fresh Chrome every 600 frames, one job). Rendering 29 with it (log seg29.log, pid 14128). ALWAYS check late frames of every render.
- 30 Nov ~03:55: project 2 = episode 30 (version4.mjs in ep21-23). A check run was stopped by Claude Code for low memory. Pending: re-run 'node version4.mjs' (loosens 4 framings, moves Leo off the kitten), then shot sheet + checks, run DETACHED, one at a time.
- 30 Nov ~04:15: episode 30 checks: quality clean; clearance 5 cm kitten stroke contact; motion flags are the train ride (seated) + 2 head turns eased. 4K segmented render started (seg30.log, pid 17004). Next: finish.mjs 30 Whats-Beneath-the-Christmas-Tree-v4-4K.mp4, thumbnail, review file, commit, push.
- 30 Nov ~06:40: project 3 = episode 31 (starlight2-make.mjs). Quality: one 0.6 s shot (as before), edges fixed; clearance 5 cm seated contact on the sofa. 4K render started (seg31.log, pid 9360). Next: finish.mjs 31 My-Little-Home-Starlight-v2-4K.mp4.
- 30 Nov ~07:05: episode 31 render slowed to a stop at frame ~820; resumed job 160 from 600 with 400-frame pieces and retry (seg31b.log, pid 24504). Resume syntax: export-segments.mjs 31 4k 400 <job> <frame>.
- 30 Nov ~09:25: project 4 = episode 32 (version2.mjs in ep17). Clearance: 2-5 cm seat/handle contacts on rides; motion: foot slides/head turns inherited from the move library. 4K render started (seg32.log, pid 11420). Next: finish.mjs 32 Mira-and-Mango-Playground-Party-v2-4K.mp4, thumbnail, review, learnings, commit, push, FINAL REPORT. User asked at 09:20: after all, update learnings and commit+push.
- 30 Nov ~09:50: QUEUE COMPLETE (project 5 dropped by the user). Resume timer deleted.
