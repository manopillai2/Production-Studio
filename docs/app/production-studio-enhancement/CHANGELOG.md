# Change log: production studio enhancement
Newest entries at the bottom. Every change is logged here.

## 2026-11-28
- Reviewed LEARNINGS.md, WORK-IN-PROGRESS.md, database, server, export and approval flows.
- Closed idle apps to free memory (Edge, WhatsApp, Copilot runtime): free RAM 0.76 GB → 1.66 GB. Claude sessions and the studio server left running.
- Added `docs/app/production-studio-enhancement/` with MASTER-INSTRUCTIONS.md (verbatim copy), RESUME.md and this log.
- Added `PLAN.md` (gap analysis).
- New `server/src/standards/`: store.js (private database, settings, audit), libraries.js (12 directions, 21 camera techniques, signature, prompt text), project.js (dependency capture), assets.js (registry, evidence, bible), screening.js, qc.js, release.js (brief, YouTube check, publications, monitoring, incidents), archive.js (approval, snapshot, verify, restore, backup), routes.js.
- `server/src/media.js`: audio tags in `probe()`. `server/src/providers.js`: standards added to lyrics, music, art and director prompts.
- `server/src/index.js`: standards routes; approved library items protected from item delete; listens on 127.0.0.1 and ::1 only.
- `.gitignore`: governance database, evidence, archive, screening, incidents, secrets.
- UI: Studio Standards page, project Release & Archive stage, sidebar links, music prompt additions, styles, camera suggestions.
- Fixed in testing: evidence download path could escape its folder; styles missing; evidence panel off-screen; slow `localhost`.
- Real data: built `client/dist`, restarted the server (no render was running), scanned the asset library (469 files), ran quality checks once on project 6 while verifying the screen.
- Tests on a storage copy: 66 passed, 0 failed. Test kept as `tools/checks/standards.mjs`.
- Added `docs/standards/STUDIO-STANDARDS.md`, `CLAUDE.md`, `SUMMARY.md`; updated README and LEARNINGS section 15.
- Committed on branch studio-v0.5-faces-and-ideas and pushed to origin (user's request); includes the 3 earlier unpushed Project 07 commits.
- User decisions: offline/local storage for now; licensing evidence later; ask the direction every project, default Cinematic; archive stays in OneDrive.
- Added `stages/ProjectNotices.jsx`: on every project stage, a licensing-data warning and the direction question (Use Cinematic / choose another) until dealt with.
- Project list shows each project's missing licensing count; "Add the data" opens exactly those files.
- Routes `/projects/:id/notices` and `/licensing`; unchosen direction now means Cinematic in prompts, checks and the Plan tab (signature is no longer the fallback).
- Tests: 71 passed, 0 failed. Rebuilt the app and restarted the server.
