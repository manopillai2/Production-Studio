# Work in progress: read this first after any interruption

**Standing rule (1 Dec): preview first. No 4K without the user's explicit approval and request (`docs/standards/STUDIO-STANDARDS.md` "Preview first"). Queued and ongoing work ends at a low-quality preview.**

## "Where Is Santa?" VERSION 3 (episode 37): 4K delivered 1 Dec, awaiting the user's review
Report and open limits: `projects/ep33-where-is-santa/v3/V3-REPORT.md`; video `storage/media/exports/episode-37/final/Where-Is-Santa-V3-4K.mp4`. Engine `Santa3*.js` (setting.santa3). Release gate passed. Meshy about 38 credits; keep card 168. Not approved, locked or committed.

## QUEUED (start only after Where Is Santa V3 is complete): "Ring Your Little Bells" VERSION 3
User asked on 1 Dec. Feedback (verbatim): `projects/ep34-ring-your-little-bells/v3/FEEDBACK.md`; it refines the V2 plan "The Bells That Wake the Lights". New episode duplicated from 35; V1 and V2 unchanged. Meshy: 0. Ends at a low-quality preview (preview-first rule). No new creative plan document.
**Unattended queue (user away; Bells, then episodes 38, 39, 40): follow `docs/QUEUE-UNATTENDED.md`.**

## "Where Is Santa?" VERSION 2 (episode 36): 4K delivered 1 Dec, awaiting the user's review
`projects/ep33-where-is-santa/v2/V2-REPORT.md`; video `storage/media/exports/episode-36/final/Where-Is-Santa-V2-4K.mp4`. Engine `Santa2*.js` (setting.santa2). Release gate passed. Next if asked: final-chorus camera so the three singing faces show, then re-render. Not version-locked.

## Awaiting the user's review (nothing approved or published)
| Episode | Production | Notes |
|---|---|---|
| 32 | Mira and Mango: Playground Party, version 2 (4K) | `projects/ep17-playground-party/REWORK-REVIEW.md` |
| 31 | My Little Home, Starlight version 2 (4K) | `projects/ep18-20-my-little-home/REWORK-REVIEW.md` |
| 30 | What's Beneath the Christmas Tree, version 4 (4K) | `projects/ep21-23-christmas-tree/REWORK-REVIEW.md` |
| 29 | Bunny and Robin's Christmas, rework of Orange Peel Prayer (4K) | `projects/ep24-orange-peel-prayer/REWORK-REVIEW.md` |
| 28 | Little by Little, Version 4 (final with the channel package, 30 Nov): hands and claps fixed; 5 thumbnails to choose from. Open items in V4-REPORT.md | `projects/ep25-27-little-by-little/V4-REPORT.md` |
| 27 | Little by Little, Version 3 (4K, 29 Nov). Open: "Round red ball" shot starts on the empty tree (~43 s); quick head turn ~109-112 s. Not watched in full motion | `projects/ep25-27-little-by-little/` |
| 25, 26 | Little by Little, Versions 1 and 2 | same folder (`V2-REPORT.md`) |
| 24 | Orange Peel Prayer (4K) | `projects/ep24-orange-peel-prayer/` |
| 21, 22 | Christmas rhyme, Versions 1 and 2. Open: a shoe shows under the toy train (22, ~69 s). Version 3 (23) was reviewed | `projects/ep21-23-christmas-tree/` |
| 18-20 | My Little Home and two cinematic versions | `projects/ep18-20-my-little-home/` |
| 17 | Playground Party, round 6 | `projects/ep17-playground-party/` |
| brand | Bunny Meadow logo v1 (awaiting approval; then integrate into the studio) | `projects/brand-logo/`, `assets/brand/v1/BRAND-GUIDE.md` |
| app | New interface (branch `ui-redesign`); studio standards enhancement | `docs/app/` |

## Current task
Rework queue COMPLETE; BM-H02 and BM-H04 delivered (30 Nov). Nothing running. Waiting for the user's review.

Folder restructure, skills and agents (29 Nov). Done; see `docs/FOLDERS.md`.

## BM-H04 "Where Is Santa?" (episode 33): 4K delivered 30 Nov, awaiting the user's review
`projects/ep33-where-is-santa/QA-REPORT.md` (differences from the brief, open limits), `CUE-SHEET.md`. Video in `storage/media/exports/episode-33/final/`. Meshy: 3 calls, about 38 of 150 credits. Engine: `client/src/engine/Santa.js`, `SantaSet.js`. Not committed. Not version-locked until the user's final approval.

## BM-H02 "Ring Your Little Bells" (episode 34): 4K delivered 30 Nov, awaiting the user's review
`projects/ep34-ring-your-little-bells/QA-REPORT.md`, `CUE-SHEET.md`. Video in `storage/media/exports/episode-34/final/`. Meshy: 0 credits. Engine: `client/src/engine/Bells*.js`, `bells-data.json`. Not watched with sound by a person. Not committed. Not version-locked until the user's final approval.

## BM-H02 Version 2 (episode 35): 4K delivered 1 Dec, awaiting the user's review
`projects/ep34-ring-your-little-bells/v2/QA-REPORT-V2.md` (faults found; a fix round is recommended). Video in `storage/media/exports/episode-35/final/`. Meshy 0. Not committed after the last changes. Not approved or locked; no Version 3 without the user.

## How to resume
- Server: `node src/index.js` in `server/` (port 5175 serves `client/dist`; rebuild with `npx vite build` in `client/`).
- Rebuild a direction: `node projects/<project>/direction.mjs` (episode 27: `VERSION=3`).
- Checks: `node tools/checks/check-all.mjs <episodeId>`. Preview: skill `preview-video`. Final (approved only): skill `export-4k`.
- Workflows: skills `new-rhyme`, `direct-shots`, `visual-review`, `export-4k`, `deliver`, `fix-from-screenshots`, `engine-change`; agents `qa-runner`, `log-searcher`.
- Meshy: no calls without asking. Another session may share the server: check before restarting or building.
- Older detail: `docs/history/`.
