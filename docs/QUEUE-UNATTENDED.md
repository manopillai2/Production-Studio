# Unattended production queue (user's instruction, 1 Dec 2026)

## CHANGED 1 Dec, later (user's permanent preview-first instruction; overrides everything below)
Each production now **ends at a low-quality preview** (`tools/render/preview.mjs`) with its report. No 4K render, intro/outro, branding, thumbnails or publishing files. "Delivered" below now means "preview delivered, awaiting review"; then start the next production's preview. 4K only after the user explicitly approves that video and asks for it.

Owner: session production-studio-3b. The user is away. **No questions and no approval requests until all four are delivered.**

## Order (one at a time; deliver each before starting the next)
| # | Production | Copy from | New episode | Meshy limit | Input |
|---|---|---|---|---|---|
| 0 | Where Is Santa? V3 (other session, production-studio-93) | 36 | 37 | their 150 | wait for "Santa V3 complete" |
| 1 | Ring Your Little Bells, Version 3 | 35 | duplicate when starting | **0** (no budget given; if something needs Meshy, build locally and list it in the report) | `projects/ep34-ring-your-little-bells/v3/FEEDBACK.md` |
| 2 | Little by Little, Watch It Glow, Version 5 | 28 | **38** (created) | 100 credits, 10 calls (set) | latest report `projects/ep25-27-little-by-little/V4-REPORT.md` |
| 3 | What's Beneath the Christmas Tree?, Version 5 | 30 | **39** (created) | 100 credits, 10 calls (set) | `projects/ep21-23-christmas-tree/REWORK-REVIEW.md` |
| 4 | Bunny and Robin's Christmas, Version 2 | 29 | **40** (created) | 100 credits, 10 calls (set) | `projects/ep24-orange-peel-prayer/REWORK-REVIEW.md` |

## "Apply the new model" (my reading of the request)
New model structure per production: one Opus creative director plan for 2-4 (Bells already has its plan: no new plan document), Sonnet builds, Haiku helpers for checks and searches, one Opus artistic review of the preview. Also apply the newest standards and learnings (items 1-16 of the Bells feedback are reusable: faces, grips, free arms, asset quality gate, preview with audio).

## Character designs (user, 1 Dec)
For productions 2-4: if the Opus plan suggests a new character design, go ahead without asking, within that project's 100 credits (the limit covers everything in the project). Make it as new cards in the new episode only; shared and earlier characters stay unchanged. Bells stays at 0 credits.

## Per production: done means
New version folder and episode (title renamed), old versions untouched, opt-in engine changes, asset gate, direction, checks (`check-all.mjs`, anatomy), low-quality preview with song (`node tools/render/preview.mjs <ep>`) reviewed, one Opus artistic review, report with comparisons and honest open items, notes, learnings. Status "Preview awaiting review". **No 4K, intro/outro, branding, thumbnails or publishing files** (confirmed by the user in this session, 1 Dec: "complete all of these tasks only until preview for my review"). Claude cannot listen: say what was judged by measurement only. **Never approve, publish, lock, commit or push** (not asked).

## Not blocking the run
- Never use AskUserQuestion. Make the sensible choice and record it in the report.
- Meshy: only through the studio server inside the limits above. Never change a budget, never call Meshy directly (that prompts and would stall).
- Opus helpers: the limit is 6 per UTC day and the 7th prompts. Count allowed opus rows for today in `logs/orchestration/agent-requests.jsonl` first; at 6, do not call: continue building, call after the UTC day changes, or review in the main session and say so.
- Avoid commands likely to prompt for permission.

## Processes and memory (user authorised)
- Unnecessary or hung processes that slow this work (stale headless browsers, node/ffmpeg from finished runs, other heavy background programs): kill them. Check what each is first. Never kill: this session, the other Claude session while its work is unfinished, the studio server while in use, Windows/system processes.
- Memory stalled or render hung (no progress ~15 min): free memory, restart the render from the last finished piece.
- Run long previews detached with a watcher (about every 20%).

## Staying awake
- Keep-awake process: `keepawake.ps1` (scratchpad), prevents sleep for 72 h. Stop it when the queue is finished.
- Resume timer: session cron every ~30 minutes. Delete it when the queue is finished.
- After any interruption: read this file and the progress log below, check running processes and jobs, continue.

## Progress log (newest last)
- 1 Dec 15:28 UTC: episodes 38-40 created, budgets set. Waiting for Santa V3 (re-rendering one shot, ~45-50 min at that time).
- 1 Dec ~15:55 UTC: BLOCKED. Santa V3 4K re-render (job 172) was stopped by Claude Code for low memory at 3200/4325; that session may not restart it until the user asks, and this session must not restart it for them. Queue holds. Needed from user: in the Santa session, type 'restart the render'. No stale render processes left; ~2 GB free.
- 17:40 UTC: user restarted the Santa V3 render (from frame 2800). Holding until 'Santa V3 complete'.
- 18:13 UTC: Santa V3 confirmed complete. Starting Bells V3.
- Bells V3 = episode 41 (copy of 35). Folder projects/ep34-ring-your-little-bells/v3/.
- 18:47 UTC: preview-first rule received via production-studio-93 (user instruction): productions end at preview.mjs; no 4K. Bells V3 (episode 41) movement fixes measured; waiting for the preview tool test slot.
- 19:12 UTC: rule from production-studio-93: write each production's new lessons into docs/learnings/ + INDEX before reporting a round (or state 'no new learnings'). Bells V3 preview running; Opus plan for Little by Little V5 running; audio check passed (v3/audio-check.mjs).
