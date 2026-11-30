# Production studio enhancement: implementation summary (28 November 2026)

## 1–3. Before, strengthened, new
- **Already there** (kept): kids-first direction and calm animation rules, contact checks, original-lyrics prompt, locked My World versions, per-shot camera control, Shot Doctor, export checks, paid-call guards, learnings log. See `PLAN.md`.
- **Strengthened:** lyric, music, art and director prompts now carry the standards; the director prompt keeps the camera still on spinning subjects; approved library items can no longer be removed by deleting the item; the server listens on this computer only; Suno prompt copies include gentle-delivery guidance.
- **New:** everything in sections 6–18 below.

## 4. Files changed
- New server modules in `server/src/standards/`: store, libraries, project, assets, screening, qc, release, archive, routes.
- Edited: `server/src/index.js`, `providers.js`, `media.js`; `client/src/App.jsx`, `pages/Project.jsx`, `stages/StageMusic.jsx`, `styles.css`; `.gitignore`.
- New UI: `pages/Standards.jsx`, `pages/StandardsParts.jsx`, `stages/StageRelease.jsx`.
- New docs: `docs/standards/STUDIO-STANDARDS.md`, `CLAUDE.md`, this folder; README and LEARNINGS updated.

## 5. Preserved
No change to `client/src/engine/*`, the studio database schema, approved characters, assets, projects or videos. Nothing regenerated, approved, archived or published. On real data the work added `storage/governance.sqlite`, an asset registry scan, and one quality-check run on project 6.

## 6–8. Libraries
- **Direction:** 12 styles; offline recommendation with reasons; primary plus optional styles, notes, approval, history; sent with AI prompts.
- **Camera:** 21 techniques with parameters, age suitability and engine support; apply per shot; suggestions follow the direction. Manual setup only: rotate pan, dolly-out, over-the-shoulder, point of view, focus transition. Tilt is upward only.
- **Per project (your decision, 28 Nov):** every project asks for its direction until you choose one; **Cinematic** is used meanwhile. The signature combination stays an unapproved library suggestion.

## 9. Licensing evidence
Per file content (SHA-256): provider, IDs, URL, dates, prompts, lyrics, human work, plan, proof, terms, commercial use, rights, restrictions, uploaded files, review state. Meshy task data and Suno file tags are suggested automatically where present. Bulk entry per provider. Records are git-ignored. All current files start as **incomplete**: no evidence has been entered.

## 10. Screening
Local only: identical-file match, near-identical image match against `storage/screening-references/`, lyric word runs against your projects and reference texts, audio and frame extraction, report, manual review. Results are reused for unchanged files. **Not available:** audio fingerprinting, web or reverse-image search, melody similarity, Copyscape (listed as disabled providers; no code calls them). It runs when you screen a project, not automatically when a file arrives.

## 11–12. Monitoring and incidents
Manual records of publications, YouTube checks and suspected copies. Incident records with types, deadlines, steps, priority and an evidence-package builder. No YouTube API link, no automatic detection, submission or outside notification: alerts show inside the app.

## 13–14. Asset library and preservation
Every media file gets an ID, version, SHA-256, category, source, approval state and project usage; changed content becomes a new version and changed approved files raise an alert. The registry keeps hashes of old versions, but old bytes survive only in snapshots and backups. Character and world bible with download. A "deprecated" state is not implemented.

## 15. Final approval and snapshot
Release stage → checks → screening → approve one exact video. Approval is refused while mandatory checks are open (licensing alone can be escalated with a written reason). Then: dependency capture, content-addressed copy, signed manifest (JSON and Markdown), verification, read-only. Creative approval and archive status are separate; failures are shown and can be retried. A failed check can be overridden only by a named person with a written reason.

## 16. Immutability limits
**Not immutable.** Read-only attributes, SHA-256 and a local Ed25519 signature make changes detectable, not impossible. The key sits on the same computer. No trusted timestamp. True WORM needs hardware or a cloud object lock that you choose and pay for.

## 17. Backup and restore
Configured folders; incremental; copies verified; earlier copies of changed files kept; database snapshots with integrity check; restore test; optional schedule while the server runs; warnings for 3-2-1, overdue and failures. Restore creates a separate runnable copy with a database for that project. Not included: encryption, ransomware-proof or offline copies, outside alerts, and `storage/secrets*.json`.

## 18–19. Quality control
35 release checks plus the YouTube check. **Automatic:** shot overlap, pace, resolution/frame rate/black gaps, loudness and peaks, screening coverage, licensing completeness; obvious failures for line length, ending, flashing, spinning-orbit, timing approval, audio length. **Manual:** creative, educational, musical, animation, contact, visual-match, metadata and policy checks. The delivery standard is 4K, so 1080p videos fail the resolution check.

## 20. Gaps (see backlog) · 21. What you need to provide
Your decisions of 28 November 2026:
- Backups: **offline for now**; none configured, so there is one copy (the app keeps warning).
- Evidence (Meshy and Suno plan, invoices, terms): **you will add it later**; each project and the project list show a warning until it is complete and marked reviewed.
- Archive stays in OneDrive; local storage only; no paid WORM storage or screening service.
- Still open when you wish: a backup folder, font files in `storage/fonts`.

## 22–23. Cost
No paid API or machine calls were made. Running the new features costs nothing. A test snapshot of project 6 (1080p) was 225 files, 350 MB; identical files are stored once. The first backup copies all media (several GB). The archive sits in `storage/archive`, inside OneDrive, so OneDrive may upload it.

## 24. Tests
`tools/checks/standards.mjs` on a copy of storage: **71 passed, 0 failed** (covers libraries, evidence, path safety, screening with a planted match, quality checks, blocked approval, archive, tamper and damage detection, archive failure and retry, restore and reopening, backups, incidents). New screens were checked in a headless browser. **Not tested:** AI prompt effect (no Claude call made), automatic backup timer over time, a 4K production end to end, an external backup drive, every form's save button in the browser.

## 25. Backlog
| Item | Why not yet / needs |
|---|---|
| True WORM storage, trusted timestamps | Your choice of hardware or cloud, cost |
| ACRCloud, Vision, TinEye, Copyscape adapters | Accounts, keys, budget, current terms |
| YouTube API for checks and publications | API access; copyright check results may not be exposed |
| Encryption at rest, login, offline backup copies | Security design; use BitLocker meanwhile |
| Email or phone alerts | A mail or notification service |
| Screen and require evidence as files arrive | Hook into every import path |
| Enforce direction approval before Stage 4 | Workflow change to agree with you |
| Deprecated asset state; per-asset dependency view | Next library pass |
| Camera: rotate pan, dolly-out, POV, over-shoulder presets | Engine work, opt-in per shot |
| Audience analytics feedback | Published videos and YouTube data |
| Package web fonts and installed packages in snapshots | Download fonts; larger snapshots |
| Verify current provider and YouTube policies | A research pass before first publication |
| Topbar shows "5/4 stages" (older small bug, noticed during testing) | One-line fix |

## 26. How this applies to future projects
`CLAUDE.md` makes sessions follow `docs/standards/STUDIO-STANDARDS.md`; prompts carry the standards and each project's age group and direction; every project has the Release & Archive stage; final approval always archives.
