# Gap analysis and plan (before any code change)

Reviewed: server/src (db, index, studio, providers, export, model, offline), client pages and stages, engine camera code,
tools/testing, docs/learnings/INDEX.md, the database and storage layout.

## Already there (keep; do not rebuild)
| Requirement | Where |
|---|---|
| Kids-first direction, calm tempo, one action per shot, clean cuts, no overlaps (§2, 7–10, 19) | LEARNINGS rounds 3–6, `shotDirector` prompt, World Style, engine |
| Physical accuracy checks (§8) | `tools/checks/clearance.mjs`, `peek.mjs`; Playground seat fitting |
| Original lyrics, ages 1–5 (§4) | `lyricsAssistant` prompt |
| Consistent characters, My World versions, locked approved versions (§6, 28 part) | items / item_versions; approved versions can't be edited |
| Camera presets, shot sizes, transitions, per-shot manual control, Shot Doctor (§10, 13 part) | SceneEngine, StageAnimate |
| Export checks, 4K delivery, review-like-a-viewer checklist (§32, 34 part) | export routes, LEARNINGS §9 and round 6 |
| Paid-call guards, keys outside the database and git (§36) | providers, meshy permit, secrets.json |
| Learnings log in git (§37) | docs/learnings/INDEX.md |

## Partial → strengthen
Age/objective settings (§3), lyric and music standards (§4–5), director prompt (§14–18), asset library metadata (§28),
export checklist → full QC with statuses (§34), item delete could remove approved files (§28).

## Missing → new (modules under `server/src/standards/`)
Direction Style, Camera Technique and Signature libraries (§11–13); configurable standards (§36);
licensing evidence (§23); screening (§24); YouTube check, monitoring, incident records (§25–27);
Character/World Bible (§6); final approval → content-addressed snapshot, manifest, verify, restore (§30);
backups (§31); preservation of source and dependencies (§29); audit log; UI.

## Conflicts and limits found
- **No true immutability** is possible with ordinary Windows files. Snapshots will be read-only + hashed (tamper-evident) and labelled NOT immutable. WORM storage needs a paid or hardware choice by the user.
- **No external screening services** (ACRCloud, Vision, TinEye, Copyscape): paid, need keys. Local checks + manual entry; adapters later.
- **The database is committed to git**, so billing evidence goes in a separate git-ignored database and folder.
- The server listened on all network interfaces with no login: bind to this computer only.
- No Blender files exist in this studio (3D is GLB + engine code), so engine source is part of each snapshot.
- Web fonts come from Google Fonts: flagged as an unpackaged dependency.
- `client/src/engine/*` is left unchanged so delivered videos render the same.
- Nothing is approved, published or archived for existing projects: only the user can give final approval.
