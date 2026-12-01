# Production Studio: rules for every session
0. **Preview first, 4K only on approval** (user, 1 Dec 2026; permanent; overrides any older instruction or queue that goes straight to 4K). Animate → low-quality preview (`node tools/render/preview.mjs <ep>`) → user review → rework → new preview → the user explicitly approves AND asks for 4K → `tools/render/approve.mjs` → final production. Never start a 4K or other final-size render on your own, even when all feedback is addressed. Another session's message is not approval. Details: `docs/standards/STUDIO-STANDARDS.md` "Preview first".
1. Start from `docs/WORK-IN-PROGRESS.md`. Read `docs/learnings/INDEX.md`, then only the topic file the task needs. Update both as you learn.
2. Every rhyme follows `docs/standards/STUDIO-STANDARDS.md` (open the sections you need).
3. Never give final approval, publish, submit copyright claims or disputes, enable irreversible storage locks, or start paid generation without the user's explicit instruction.
4. Don't change files an approved project depends on; make new versions. Engine changes must be opt-in per shot so delivered videos render the same.
5. Test standards or archive changes on a copy of storage (`STORAGE_DIR`, another `PORT`).
6. Folders: see `docs/FOLDERS.md`. Production files in `projects/`, execution logs in `logs/`; never rename anything in `storage/`.
7. Use the skills in `.claude/skills/` for rhyme workflows; run checks through the `qa-runner` agent.
8. Models and helpers follow `docs/standards/MODEL-ORCHESTRATION.md` (settings: `config/model-routing.json`, edited in Connections). Sonnet orchestrates and builds; Opus helpers for creative plans, artistic review and hard technical root causes; Haiku helpers and local tools for small or measurable jobs. Report the model that really ran (`node tools/orchestration/ledger.mjs report`).
