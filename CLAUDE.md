# Production Studio: rules for every session
1. Start from `docs/WORK-IN-PROGRESS.md`. Read `docs/learnings/INDEX.md`, then only the topic file the task needs. Update both as you learn.
2. Every rhyme follows `docs/standards/STUDIO-STANDARDS.md` (open the sections you need).
3. Never give final approval, publish, submit copyright claims or disputes, enable irreversible storage locks, or start paid generation without the user's explicit instruction.
4. Don't change files an approved project depends on; make new versions. Engine changes must be opt-in per shot so delivered videos render the same.
5. Test standards or archive changes on a copy of storage (`STORAGE_DIR`, another `PORT`).
6. Folders: see `docs/FOLDERS.md`. Production files in `projects/`, execution logs in `logs/`; never rename anything in `storage/`.
7. Use the skills in `.claude/skills/` for rhyme workflows; run checks through the `qa-runner` agent.
