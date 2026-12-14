---
name: track-production
description: Keep the status dashboard truthful - register every new production, map its folders/episodes, and verify the dashboard shows no UNTRACKED work. Use when a production starts, changes episode id, or is delivered, and before reporting status.
---
**UPDATE 11 Dec 2026 (automatic discovery):** the dashboard no longer depends on `coverage.json` to notice a production. Any `projects/ep<N>-<name>/` or `logs/ep<N>-<name>/` folder is linked to its register row by title words (or episode number) and shown ACTIVE with the last line of its `EXECUTION-LOG.md`; the page refreshes when anything under `logs/` or `projects/` changes. A folder that matches no row appears as its own "NEW PRODUCTION" card. So: name the folder `ep<N>-<rhyme-title-words>` and keep `logs/<same name>/EXECUTION-LOG.md` current. `coverage.json` is still honoured and is only needed when a folder name does not contain the rhyme title.

The dashboard (`node tools/dashboard/server.mjs`, http://localhost:5180) reads `registry/RHYME-STATUS.md` and scans the disk. It shows a red UNTRACKED banner for any `projects/` folder or `storage/media/previews|exports/episode-N` that `tools/dashboard/coverage.json` does not map to a rhyme. A hand-kept log (`docs/WORK-IN-PROGRESS.md`) can be stale; the disk cannot. Never report status from the log alone.

**When a production starts (right after `new-rhyme` creates the folders):**
1. Add its project folder (and every later episode id it uses) to `tools/dashboard/coverage.json` (`folders`, `episodes`), mapped to the rhyme's # in the register.
2. Register row: `registry/RHYME-STATUS.md` belongs to the user (CLAUDE.md rule 9). Do NOT edit it on your own. Tell the user the exact row you propose (title, episode, version, location; Status and My remarks blank) and add it only when they say so in their own message.
3. Add the entry to `docs/WORK-IN-PROGRESS.md` (new-rhyme step 8).

**When a new version, episode id, preview or 4K is delivered (`deliver` skill):** add the new episode id to `coverage.json`, update WORK-IN-PROGRESS, and propose the register "Latest version" and "Location" change to the user.

**Before any status report or "what is ongoing?" answer:**
1. Open http://localhost:5180/api/register (start the server if it is down). Read `untracked` and each row's `_active` and `_last`; list `projects/` and `storage/media/previews/` by newest file as a second check.
2. Anything untracked or active but missing from the register: tell the user first, with the folder name and last activity time.
3. Never say "nothing is ongoing" from the log. Only from the disk check, and name what you checked.

**Verification:** `untracked` is `[]`; every `_active` rhyme is in the register.

**Workspaces (dashboard home page):** the dashboard also reads `stories-ta/stories/*` (Tamil stories) and `projects/shorts-bunny-meadow/` + `storage/media/shorts/<film>/` (Shorts) straight from disk; no registration is needed. A new Shorts film appears when its `shorts*.json` exists; a new story when it has a folder in `stories-ta/stories/`. Server: `tools/dashboard/server.mjs` (`/api/workspaces`), restart it after changing the dashboard code.

**Publish Tracker (12 Dec 2026):** http://localhost:5180/#tracker lists every Short from the register S rows, the `shorts*.json` specs and the upload folders. Dates and published marks set by the user live in `registry/publish-tracker.json`; like the register, do not edit that file unless the user asks.
