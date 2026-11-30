# Work in progress: read this first after any interruption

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
Rework queue COMPLETE (30 Nov). Nothing running. Waiting for the user's review.

Folder restructure, skills and agents (29 Nov). Done; see `docs/FOLDERS.md`.

## How to resume
- Server: `node src/index.js` in `server/` (port 5175 serves `client/dist`; rebuild with `npx vite build` in `client/`).
- Rebuild a direction: `node projects/<project>/direction.mjs` (episode 27: `VERSION=3`).
- Checks: `node tools/checks/check-all.mjs <episodeId>`. Export: skill `export-4k`.
- Workflows: skills `new-rhyme`, `direct-shots`, `visual-review`, `export-4k`, `deliver`, `fix-from-screenshots`, `engine-change`; agents `qa-runner`, `log-searcher`.
- Meshy: no calls without asking. Another session may share the server: check before restarting or building.
- Older detail: `docs/history/`.
